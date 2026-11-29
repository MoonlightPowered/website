# Moonlight website: Nuxt server build on Node 24.
# Every setting is a NUXT_* environment variable read at container start (see README.md and
# docker-compose.example.yml), so one image runs in every environment.
#
#   docker build -t moonlight-website .
#   docker run -p 3000:3000 -e NUXT_PUBLIC_SITE_URL=http://localhost:3000 moonlight-website

ARG NODE_VERSION=24

# ---- build -------------------------------------------------------------------------------------------------------
FROM node:${NODE_VERSION}-slim AS build
WORKDIR /app

ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    NUXT_TELEMETRY_DISABLED=1
# pnpm at the version pinned in package.json's "packageManager"
RUN corepack enable

# Dependencies first, so source changes reuse this layer (in CI through the GitHub Actions layer cache). No BuildKit
# cache mount: the file also builds with the legacy builder (a Docker CLI without buildx).
# Lifecycle scripts are skipped: the only one that matters is the root `postinstall` (`nuxt prepare`), which needs
# the sources and which `nuxt build` runs itself. No dependency needs a native build (pnpm-workspace.yaml
# `allowBuilds`); sharp ships prebuilt binaries.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --ignore-scripts

COPY . .
RUN pnpm build

# ---- runtime -----------------------------------------------------------------------------------------------------
FROM node:${NODE_VERSION}-slim
WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000 \
    NUXT_TELEMETRY_DISABLED=1

# .output is self-contained (Nitro traces the server's dependencies into .output/server/node_modules) and stays
# owned by root, read-only for the app. /app/.data is the only writable path: Nuxt Content restores its SQLite
# database there (node:sqlite, built into Node 24) and Nitro's `data` storage lives in .data/kv.
COPY --from=build /app/.output ./.output
RUN mkdir -p /app/.data && chown node:node /app/.data

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]

CMD ["node", ".output/server/index.mjs"]

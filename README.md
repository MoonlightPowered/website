# Moonlight website

The website for [Moonlight](https://moonlightpowered.com): marketing pages, downloads, documentation and javadoc links for every Moonlight project. Built with Nuxt 4, Nuxt UI 4 and Nuxt Content 3.

## Commands

```bash
pnpm install     # install dependencies
pnpm dev         # dev server on http://localhost:3000
pnpm lint        # eslint
pnpm typecheck   # nuxt typecheck
pnpm test        # vitest
pnpm build       # production build (.output)
pnpm preview     # preview the production build
```

## Environment variables

All values are read at runtime (see `.env.example` and `docker-compose.example.yml`); changing one needs a restart, never a rebuild.

| Variable | Default | Purpose |
|---|---|---|
| `NUXT_PUBLIC_SITE_URL` | `https://moonlightpowered.com` | canonical URLs, OG tags, sitemap |
| `NUXT_PUBLIC_SANDRONE_URL` | `https://sandrone.moonlightpowered.com` | Build explorer links |
| `NUXT_SANDRONE_API_BASE` | empty (uses the Sandrone URL) | server-side GraphQL calls |
| `NUXT_SANDRONE_WEBHOOK_SECRET` | empty | verifies Sandrone webhooks (503 when empty) |
| `NUXT_PUBLIC_JAVADOCS_URL` | empty (javadocs off) | base for javadoc links; example `https://repo.moonlightpowered.com/javadoc/releases` |
| `NUXT_PUBLIC_DISCORD_URL` | `https://discord.biquaternions.me` | header, footer, contribute |
| `NUXT_PUBLIC_GITHUB_URL` | `https://github.com/MoonlightPowered` | header, footer |
| `NUXT_PUBLIC_DOCS_EDIT_URL` | `https://github.com/MoonlightPowered/website/edit/master/content` | "Edit this page" |

Javadocs are off until `NUXT_PUBLIC_JAVADOCS_URL` is set: `/javadocs` answers 404, the footer, software pages, docs resources block and sitemap carry no javadoc link, and `jd:` references in the docs render as plain text (the markdown keeps them). Set the variable (for example to `https://repo.moonlightpowered.com/javadoc/releases`) and restart to turn all of it on; no rebuild is needed. The switch is global, so registry `javadocs[].url` entries are hidden too while it is off. Docs prose that only makes sense with the hosted javadocs is wrapped in the `::javadocs-only` block (`:javadocs-only[inline text]` inline), which renders only while javadocs are enabled.

## Content layout

- `content/index.yml`: landing page copy.
- `content/projects/<key>.yml`: one file per project (the project registry).
- `content/docs/<project>/`: documentation, numeric filename prefixes set the order and are stripped from URLs.
- `public/assets/`: static images.

## Adding a project

Add `content/projects/<key>.yml`, a logo under `public/assets/projects/`, and, if it has documentation, `content/docs/<key>/`. No code changes are needed once the registry exists.

## Adding a docs page

Add a markdown file under `content/docs/<project>/` with `title` and `description` frontmatter (and `since` for the Minecraft version it applies from). Prefix file and folder names with numbers to order them, and use `.navigation.yml` for section titles and icons.

## Deployment

The site runs as one Docker container (Node 24, server-side rendering, no prerendering). Every URL is a runtime `NUXT_*` variable, so the same image serves every environment.

### Image

```bash
docker build -t moonlight-website .
docker run -d --name moonlight-website -p 127.0.0.1:3000:3000 \
  -e NUXT_PUBLIC_SITE_URL=https://moonlightpowered.com \
  moonlight-website
```

- Base `node:24-slim`, multi-stage: pnpm installs and builds in the first stage; the runtime image holds only `.output` (Nitro traces the server dependencies into it, including sharp's prebuilt `linux-x64` binaries for image resizing). The image is about 425 MB, of which about 70 MB is the app.
- Runs as the non-root `node` user, listens on port 3000 (`PORT` changes it), health check on `GET /api/health`.
- `/app/.data` is the only writable path: Nuxt Content restores its SQLite database there at start (`node:sqlite`, no native module), and Nitro's `data` storage lives in `.data/kv`. The downloads cache is in memory. Nothing in it has to survive a restart, so no volume is needed; the container also runs with a read-only root filesystem when `/app/.data` is a tmpfs (see `docker-compose.example.yml`).
- Image optimisation (`/_ipx/...`) runs in the container at request time and writes nothing to disk.
- Static assets under `/_nuxt` are served with `Cache-Control: immutable` and precompressed (brotli and gzip).
- The Dockerfile has no BuildKit-only syntax, so it builds with the legacy builder (a Docker CLI without buildx) as well as with BuildKit.

### Published images (ghcr.io)

`.github/workflows/docker.yml` builds the image on every pull request (without pushing) and publishes `ghcr.io/moonlightpowered/website`:

| Event | Tags |
|---|---|
| push to `master` | `latest`, `sha-<short commit>` |
| tag `v1.2.3` | `1.2.3`, `1.2`, `1` (the major tag only from `1.0.0` on), `sha-<short commit>` |

```bash
docker pull ghcr.io/moonlightpowered/website:latest
```

The workflow logs in with the built-in `GITHUB_TOKEN` (`packages: write` is granted to that job only) and caches layers in the GitHub Actions cache. One-time setup on GitHub:

- **Settings → Actions → General → Workflow permissions**: the default ("Read repository contents and packages permissions") is enough, because the workflow requests `packages: write` itself. If the organization restricts the token further, allow it there.
- After the first push, the package `website` appears under the organization's **Packages**. It is private by default: open it, **Package settings → Change visibility → Public** if anyone should be able to pull without logging in.
- The image's `org.opencontainers.image.source` label links the package to this repository. If the package was created some other way first, connect it in **Package settings → Manage Actions access** and give this repository the **Write** role, or the push is refused.

### Configuration

Copy `docker-compose.example.yml` to `docker-compose.yml`; it lists every variable with its default (table under [Environment variables](#environment-variables)). Set at least `NUXT_PUBLIC_SITE_URL` to the public URL; when Sandrone runs on the same host or Docker network, point `NUXT_SANDRONE_API_BASE` at its internal address so server-side calls skip the public route.

### Reverse proxy

Terminate TLS in front of the container and forward `moonlightpowered.com` to it. The site serves a single hostname; there is no `docs.` subdomain. Caddy:

```
moonlightpowered.com {
	encode zstd gzip
	reverse_proxy 127.0.0.1:3000
}
```

nginx (inside the `server` block for `moonlightpowered.com` with your TLS settings):

```nginx
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

### Sandrone webhook (optional)

Without it, downloads data is cached for five minutes and then refreshed in the background. With it, a new build shows up immediately:

1. In Sandrone, register a webhook with the URL `https://moonlightpowered.com/api/webhooks/sandrone`. The site acts on `build.published`, `build.promoted`, `version.created`, `version.updated` and `project.updated`; other events are acknowledged and ignored.
2. Sandrone shows the signing secret (`whsec_...`) once. Put it in `NUXT_SANDRONE_WEBHOOK_SECRET` (an environment variable or your secret store, never the repository) and restart the container.
3. While the variable is empty, the endpoint answers 503. With it, a correctly signed request gets 202 and purges that project's cached release; a bad signature or a timestamp more than five minutes off gets 401.

### Bun (experimental)

`Dockerfile.bun` builds the same site for Bun (`oven/bun:1`, Nitro preset `bun`, Nuxt Content on `bun:sqlite`): dependencies come from pnpm so they match the lockfile, the build and the server run under Bun. Trial on 2026-11-29 with Bun 1.4.5: the image builds (about 447 MB), and `/`, `/docs/selenium/dev/api/combat-profiles/knockback`, docs search, `/api/downloads/selenium` (against the dev mock) and the webhook signature check (202 signed, 401 bad signature) all pass, as do image optimisation and running as the non-root `bun` user. It is not the default: Node stays the supported runtime and the only image CI publishes.

```bash
docker build -f Dockerfile.bun -t moonlight-website:bun .
```

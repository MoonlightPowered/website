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

All values are read at runtime (see `.env.example`).

| Variable | Default | Purpose |
|---|---|---|
| `NUXT_PUBLIC_SITE_URL` | `https://moonlightpowered.com` | canonical URLs, OG tags, sitemap, redirect target |
| `NUXT_PUBLIC_SANDRONE_URL` | `https://sandrone.moonlightpowered.com` | Build explorer links |
| `NUXT_SANDRONE_API_BASE` | empty (uses the Sandrone URL) | server-side GraphQL calls |
| `NUXT_SANDRONE_WEBHOOK_SECRET` | empty | verifies Sandrone webhooks (503 when empty) |
| `NUXT_PUBLIC_JAVADOCS_URL` | `https://repo.moonlightpowered.com/javadoc/releases` | base for javadoc links |
| `NUXT_DOCS_REDIRECT_HOST` | `docs.moonlightpowered.com` | host redirected to `/docs/*`; empty disables |
| `NUXT_PUBLIC_DISCORD_URL` | `https://discord.biquaternions.me` | header, footer, contribute |
| `NUXT_PUBLIC_GITHUB_URL` | `https://github.com/MoonlightPowered` | header, footer |
| `NUXT_PUBLIC_DOCS_EDIT_URL` | `https://github.com/MoonlightPowered/website/edit/master/content` | "Edit this page" |

## Content layout

- `content/index.yml`: landing page copy.
- `content/projects/<key>.yml`: one file per project (project registry, planned).
- `content/docs/<project>/`: documentation, numeric filename prefixes set the order and are stripped from URLs (planned).
- `public/assets/`: static images.

## Adding a project

Add `content/projects/<key>.yml`, a logo under `public/assets/projects/`, and, if it has documentation, `content/docs/<key>/`. No code changes are needed once the registry exists.

## Adding a docs page

Add a markdown file under `content/docs/<project>/` with `title` and `description` frontmatter (and `since` for the Minecraft version it applies from). Prefix file and folder names with numbers to order them, and use `.navigation.yml` for section titles and icons.

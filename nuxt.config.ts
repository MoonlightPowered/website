// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxt/content',
    '@vueuse/nuxt',
    'motion-v/nuxt'
  ],

  $production: {
    /*
     * Server-side rendering with response caching, no prerendering: URLs stay runtime settings.
     * Production only: in development the cache would serve stale pages after content edits.
     */
    routeRules: {
      '/': { swr: 3600 },
      '/software/**': { swr: 3600 },
      '/docs/**': { swr: 3600 },
      '/javadocs': { swr: 3600 },
      '/contribute': { swr: 3600 }
    },
    // The Sandrone mock (server/routes/__mock) is for local development only and never part of a production build.
    nitro: {
      ignore: ['routes/__mock/**']
    }
  },

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  content: {
    /*
     * Runtime database of the production server, restored from the build's dumps at start. The path resolves against
     * .output/server/index.mjs, so it lands in .data/ next to .output (/app/.data in the Docker image, the only
     * writable path there). The default ('./contents.sqlite') would sit inside .output/server, which the image keeps
     * read-only. node:sqlite does not create directories, so the file sits directly in .data/.
     */
    database: {
      type: 'sqlite',
      filename: '../../.data/contents.sqlite'
    },
    build: {
      markdown: {
        toc: {
          searchDepth: 1
        }
      }
    },
    experimental: {
      // node:sqlite (built into Node 24, no native module). The Bun build (Dockerfile.bun) uses bun:sqlite instead.
      sqliteConnector: process.env.NITRO_PRESET === 'bun' ? 'bun' : 'native'
    }
  },

  mdc: {
    highlight: {
      noApiRoute: false,
      // Shared by the content build and runtime <MDC> rendering (e.g. the Dependency component).
      langs: ['bash', 'shell', 'json', 'yaml', 'md', 'mdc', 'html', 'css', 'js', 'ts', 'vue', 'java', 'kotlin', 'groovy', 'xml']
    }
  },

  /*
   * Every value can be overridden at runtime with the matching NUXT_* environment variable
   * (see .env.example and README.md). Nothing here is baked into the build.
   */
  runtimeConfig: {
    // NUXT_SANDRONE_API_BASE: server-side GraphQL base URL. Empty: falls back to public.sandroneUrl.
    sandroneApiBase: '',
    // NUXT_SANDRONE_WEBHOOK_SECRET: verifies Sandrone webhooks. Empty: the endpoint answers 503.
    sandroneWebhookSecret: '',
    public: {
      siteUrl: 'https://moonlightpowered.com',
      sandroneUrl: 'https://sandrone.moonlightpowered.com',
      // NUXT_PUBLIC_JAVADOCS_URL: base for javadoc links. Empty = javadocs are off: no /javadocs page, no javadoc
      // links, buttons or sitemap entry, and `jd:` references in the docs render as plain text. Set it (for example
      // https://repo.moonlightpowered.com/javadoc/releases) to turn everything on, no rebuild needed.
      javadocsUrl: '',
      discordUrl: 'https://discord.biquaternions.me',
      githubUrl: 'https://github.com/MoonlightPowered',
      docsEditUrl: 'https://github.com/MoonlightPowered/website/edit/master/content'
    }
  },

  compatibilityDate: '2026-06-30',

  nitro: {
    // Ship gzip and brotli copies of the static assets; the server picks one from Accept-Encoding.
    compressPublicAssets: true
  },

  hooks: {
    'build:manifest'(manifest) {
      /*
       * The landing page imports the hero shader (about 2.5 MB of JS) dynamically after its entrance
       * animation (app/pages/index.vue). Without this, Nuxt emits a <link rel="prefetch"> for it in the
       * page's HTML, so the download starts immediately and competes with the page's critical resources.
       */
      for (const chunk of Object.values(manifest)) {
        if (chunk.src === 'components/HeroShaders.client.vue') {
          chunk.prefetch = false
          chunk.preload = false
        }
      }
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})

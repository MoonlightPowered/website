<script setup lang="ts">
const colorMode = useColorMode()

const route = useRoute()
const { public: { siteUrl } } = useRuntimeConfig()

// Docs navigation (root `/docs`, children = projects) for the docs layout, header and search.
const { data: navigation } = await useAsyncData('docs-navigation', () => queryCollectionNavigation('docs'))
// Search sections are loaded when the search dialog is first opened.
const files = useDocsSearchFiles()
// One search group per project.
const searchNavigation = computed(() => docsProjectNodes(navigation.value))

provide('docs-navigation', navigation)

const color = computed(() => colorMode.value === 'dark' ? '#09090b' : 'white')

useHead({
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { key: 'theme-color', name: 'theme-color', content: color }
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' },
    { rel: 'canonical', href: computed(() => `${siteUrl}${route.path}`) }
  ],
  htmlAttrs: {
    lang: 'en'
  }
})

useSeoMeta({
  titleTemplate: '%s · Moonlight',
  ogSiteName: 'Moonlight',
  ogType: 'website',
  // The canonical URL doubles as og:url; pages only set their own title and description.
  ogUrl: computed(() => `${siteUrl}${route.path}`),
  ogImage: `${siteUrl}/og.png`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'Moonlight',
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <UApp :toaster="{ expand: false }">
    <AppHeader />

    <UMain>
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </UMain>

    <AppFooter />

    <ClientOnly>
      <LazyUContentSearch
        :files="files"
        :navigation="searchNavigation"
      />
    </ClientOnly>
  </UApp>
</template>

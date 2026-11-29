<script setup lang="ts">
const colorMode = useColorMode()

const route = useRoute()
const { public: { siteUrl } } = useRuntimeConfig()

// Docs navigation (root `/docs`, children = projects) for the docs layout, header and search.
const { data: navigation } = await useAsyncData('docs-navigation', () => queryCollectionNavigation('docs'))
// Search sections are only needed once the search opens, so they are loaded on the client.
const { data: files } = useLazyAsyncData('docs-search', () => queryCollectionSearchSections('docs'), {
  server: false
})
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
  ogImage: `${siteUrl}/og.png`,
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

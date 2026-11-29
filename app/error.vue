<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{
  error: NuxtError
}>()

useHead({
  htmlAttrs: {
    lang: 'en'
  }
})

useSeoMeta({
  titleTemplate: '%s · Moonlight',
  title: 'Page not found',
  description: 'We are sorry but this page could not be found.',
  robots: 'noindex, nofollow'
})

// Same docs navigation and search as app.vue, so the header works on error pages.
const { data: navigation } = await useAsyncData('docs-navigation', () => queryCollectionNavigation('docs'))
// Search sections are loaded when the search dialog is first opened.
const files = useDocsSearchFiles()
const searchNavigation = computed(() => docsProjectNodes(navigation.value))

provide('docs-navigation', navigation)
</script>

<template>
  <UApp>
    <AppHeader />

    <UError :error="error" />

    <AppFooter />

    <ClientOnly>
      <LazyUContentSearch
        :files="files"
        :navigation="searchNavigation"
      />
    </ClientOnly>
  </UApp>
</template>

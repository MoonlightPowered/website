<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'
import { findPageHeadline } from '@nuxt/content/utils'
import { withoutTrailingSlash } from 'ufo'

definePageMeta({
  layout: 'docs'
})

const route = useRoute()
const projectKey = route.params.project as string
const routePath = withoutTrailingSlash(route.path)

const { data: project } = await useProject(projectKey)
if (!project.value.docs) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const { data: page } = await useAsyncData(`docs:${routePath}`, () => queryCollection('docs').path(routePath).first())
if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

// Previous/next across the whole collection, then neighbours from other projects are dropped.
const { data: surround } = await useAsyncData(`docs-surround:${routePath}`, async () => {
  const items = await queryCollectionItemSurroundings('docs', routePath, { fields: ['description'] })
  // `UContentSurround` skips `null` entries, like the `null`s Nuxt Content returns at either end.
  return filterProjectSurround(items, projectKey) as ContentNavigationItem[]
})

const navigation = useDocsNavigationTree()
const headline = computed(() => findPageHeadline(navigation.value ?? undefined, page.value?.path))

const title = page.value.seo?.title || page.value.title
const description = page.value.seo?.description || page.value.description

useSeoMeta({
  titleTemplate: `%s · ${project.value.name} Docs · Moonlight`,
  title,
  ogTitle: `${title} · ${project.value.name} Docs`,
  description,
  ogDescription: description
})
</script>

<template>
  <UPage v-if="page">
    <UPageHeader
      :title="page.title"
      :description="page.description"
      :headline="headline"
      :links="page.links ?? undefined"
    >
      <DocsSinceNotice
        v-if="page.since"
        :since="page.since"
        :project-name="project.name"
      />
    </UPageHeader>

    <UPageBody>
      <ContentRenderer :value="page" />

      <template v-if="surround?.some(Boolean)">
        <USeparator />

        <UContentSurround :surround="surround" />
      </template>
    </UPageBody>

    <template #right>
      <UContentToc
        title="On this page"
        :links="page.body?.toc?.links"
      >
        <template #bottom>
          <div
            class="hidden space-y-6 lg:block"
            :class="{ 'mt-6!': page.body?.toc?.links?.length }"
          >
            <USeparator
              v-if="page.body?.toc?.links?.length"
              type="dashed"
            />

            <DocsPageLinks
              :page="page"
              :project="project"
            />
          </div>
        </template>
      </UContentToc>
    </template>
  </UPage>
</template>

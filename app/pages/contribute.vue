<script setup lang="ts">
definePageMeta({
  colorMode: 'dark'
})

const { data: page } = await useAsyncData('contribute', () => queryCollection('contribute').first())
if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const title = page.value.seo?.title || page.value.title
const description = page.value.seo?.description || page.value.description

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

const { data: projects } = useProjects()
const { public: { discordUrl, githubUrl, docsEditUrl } } = useRuntimeConfig()

// Link targets in contribute.yml may use runtime URLs as {placeholders}.
const placeholders: Record<string, string> = {
  discordUrl,
  githubUrl,
  docsRepoUrl: docsEditUrl.replace(/\/edit\/.*$/, '')
}

const sections = computed(() => (page.value?.sections ?? []).map(section => ({
  ...section,
  links: section.links.map(link => ({
    ...link,
    to: link.to.replace(/\{(\w+)\}/g, (_, key: string) => placeholders[key] ?? '')
  })),
  // The code section also lists every project repository from the registry.
  repositories: section.id === 'code'
    ? (projects.value ?? []).filter(p => p.repository).map(p => ({
        label: p.name,
        to: `https://github.com/${p.repository}`,
        icon: 'i-mdi-github'
      }))
    : []
})))

const { enterMotion, scrollMotion } = useMotionPresets()
</script>

<template>
  <div v-if="page">
    <UPageHero
      :ui="{
        root: 'pb-8 sm:pb-12',
        container: 'relative z-10 lg:py-32',
        wrapper: 'flex flex-col items-center',
        title: 'sm:text-5xl lg:text-6xl tracking-tighter leading-[1.05]',
        description: 'mt-5 max-w-xl mx-auto text-base sm:text-lg leading-relaxed text-default'
      }"
    >
      <template #top>
        <GradientGlow class="top-0 w-2/3 h-1/2" />
      </template>

      <template #title>
        <Motion
          as="span"
          v-bind="enterMotion(0.1)"
          class="inline-block"
        >
          {{ page.title }}
        </Motion>
      </template>

      <template #description>
        <Motion
          as="span"
          v-bind="enterMotion(0.25)"
          class="inline-block"
        >
          {{ page.description }}
        </Motion>
      </template>
    </UPageHero>

    <UPageSection
      v-for="(section, index) in sections"
      :id="section.id"
      :key="section.id"
      orientation="horizontal"
      :reverse="index % 2 === 1"
      :ui="sectionUiWith({ root: 'scroll-mt-(--ui-header-height)', title: 'max-w-lg', description: 'max-w-md text-dimmed' })"
    >
      <template #title>
        <Motion
          as="span"
          v-bind="scrollMotion()"
          class="inline-block"
        >
          {{ section.title }}
        </Motion>
      </template>

      <template #description>
        <Motion
          as="span"
          v-bind="scrollMotion(0.1)"
          class="inline-block"
        >
          {{ section.description }}
        </Motion>
      </template>

      <template #links>
        <div class="flex flex-wrap gap-3">
          <UButton
            v-for="link in section.links"
            :key="link.label"
            v-bind="link"
            size="lg"
          />
        </div>
      </template>

      <div class="flex items-center justify-center rounded-2xl border border-default bg-default p-8">
        <div
          v-if="section.repositories.length"
          class="flex w-full flex-col gap-3"
        >
          <p class="font-mono text-xs uppercase tracking-[0.12em] text-dimmed">
            Repositories
          </p>
          <UButton
            v-for="repo in section.repositories"
            :key="repo.to"
            v-bind="repo"
            target="_blank"
            color="neutral"
            variant="soft"
            size="lg"
            class="justify-start"
          />
        </div>
        <UIcon
          v-else
          :name="section.icon ?? 'i-mdi-heart'"
          class="size-24 text-primary/70"
        />
      </div>
    </UPageSection>

    <div class="pb-24" />
  </div>
</template>

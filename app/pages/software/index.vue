<script setup lang="ts">
definePageMeta({
  colorMode: 'dark'
})

// Interim: phase 3 replaces this page with the registry-driven /software and /software/[project].
const { data: project } = await useAsyncData('project:selenium', () => queryCollection('projects').where('key', '=', 'selenium').first())
if (!project.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const page = computed(() => ({
  selenium: {
    headline: project.value!.hero?.headline,
    title: project.value!.name,
    description: project.value!.tagline,
    links: [
      { label: 'Download', color: 'primary' as const, size: 'xl' as const, icon: 'i-mdi-download', to: `/downloads/${project.value!.key}` },
      { label: 'Documentation', color: 'neutral' as const, size: 'xl' as const, icon: 'i-mdi-book', variant: 'soft' as const, to: `/docs/${project.value!.key}` }
    ],
    items: project.value!.features ?? []
  }
}))

const title = 'Software'
const description = 'Get information about our software.'

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

const { enterMotion, scrollMotion, staggerMotion } = useMotionPresets()
</script>

<template>
  <div v-if="page">
    <!-- Selenium -->
    <UPageSection
      id="selenium"
      :ui="sectionUiWith({ root: 'scroll-mt-(--ui-header-height)', description: 'max-w-lg mx-auto text-dimmed' })"
    >
      <template #headline>
        <Motion
          as="span"
          v-bind="scrollMotion()"
          class="inline-block"
        >
          {{ page.selenium.headline }}
        </Motion>
      </template>

      <template #title>
        <Motion
          as="span"
          v-bind="scrollMotion(0.1)"
          class="inline-block"
        >
          {{ page.selenium.title }}
        </Motion>
      </template>

      <template #description>
        <Motion
          as="span"
          v-bind="scrollMotion(0.2)"
          class="inline-block"
        >
          {{ page.selenium.description }}
        </Motion>
      </template>

      <template #links>
        <Motion
          class="flex flex-wrap justify-center gap-6"
          v-bind="enterMotion(0.65)"
        >
          <UButton
            v-for="link in page.selenium.links"
            :key="link.label"
            v-bind="link"
          />
        </Motion>
      </template>

      <div class="rounded-2xl border border-default bg-default overflow-hidden">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px">
          <Motion
            v-for="(feature, index) in page.selenium.items"
            :key="feature.title"
            v-bind="staggerMotion(index)"
          >
            <UPageCard
              :icon="feature.icon"
              :title="feature.title"
              :description="feature.description"
              class="rounded-none duration-300"
              to="#"
              :ui="{
                leading: 'mb-5 flex size-9 justify-center rounded-lg bg-primary/10',
                title: 'text-sm tracking-tight',
                description: 'text-sm leading-relaxed sm:line-clamp-2 lg:line-clamp-3 text-dimmed'
              }"
            />
          </Motion>
        </div>
      </div>
    </UPageSection>
  </div>
</template>

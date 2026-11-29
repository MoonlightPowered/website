<script setup lang="ts">
definePageMeta({
  colorMode: 'dark'
})

// Javadocs are off until NUXT_PUBLIC_JAVADOCS_URL is set: the page does not exist.
if (!useJavadocUrl().enabled) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const title = 'Javadocs'
const description = 'API documentation for every Moonlight project.'

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

const { data: projects } = useProjects()
const withJavadocs = computed(() => (projects.value ?? []).filter(p => p.javadocs?.length))

const { enterMotion } = useMotionPresets()
</script>

<template>
  <div>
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
          {{ title }}
        </Motion>
      </template>

      <template #description>
        <Motion
          as="span"
          v-bind="enterMotion(0.25)"
          class="inline-block"
        >
          {{ description }}
        </Motion>
      </template>
    </UPageHero>

    <UContainer class="max-w-5xl pb-24">
      <ProjectGroups
        :projects="withJavadocs"
        mode="javadocs"
      />
      <p
        v-if="!withJavadocs.length"
        class="text-center text-dimmed"
      >
        No javadocs are published yet.
      </p>
    </UContainer>
  </div>
</template>

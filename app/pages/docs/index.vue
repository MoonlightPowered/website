<script setup lang="ts">
const title = 'Documentation'
const description = 'Guides and API references for every Moonlight project.'

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

const { data: projects } = useProjects()
const withDocs = computed(() => (projects.value ?? []).filter(project => project.docs))
</script>

<template>
  <div>
    <UPageHero
      :title="title"
      :description="description"
      :ui="{
        root: 'pb-8 sm:pb-12',
        container: 'lg:py-24',
        title: 'sm:text-5xl tracking-tighter',
        description: 'mx-auto max-w-xl'
      }"
    />

    <UContainer class="max-w-5xl pb-24">
      <ProjectGroups
        :projects="withDocs"
        mode="docs"
      />
      <p
        v-if="!withDocs.length"
        class="text-center text-dimmed"
      >
        No documentation is published yet.
      </p>
    </UContainer>
  </div>
</template>

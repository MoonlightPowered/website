<script setup lang="ts">
const { public: { sandroneUrl, discordUrl, githubUrl } } = useRuntimeConfig()
const { data: projects } = useProjects()
const { enabled: javadocsOn } = useJavadocUrl()

const columns = computed(() => [
  {
    label: 'Software',
    children: [
      ...(projects.value ?? [])
        .toSorted((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name))
        .map(project => ({ label: project.name, to: `/software/${project.key}` }))
    ]
  },
  {
    label: 'Resources',
    children: [
      { label: 'Docs', to: '/docs' },
      ...(javadocsOn ? [{ label: 'Javadocs', to: '/javadocs' }] : []),
      { label: 'Downloads', to: '/downloads' },
      { label: 'Build explorer', to: sandroneUrl, target: '_blank' }
    ]
  },
  {
    label: 'Community',
    children: [
      { label: 'Discord', to: discordUrl, target: '_blank' },
      { label: 'GitHub', to: githubUrl, target: '_blank' },
      { label: 'Contribute', to: '/contribute' }
    ]
  }
])
</script>

<template>
  <UFooter
    :ui="{
      top: 'border-t border-default',
      container: 'border-t border-default lg:py-8'
    }"
  >
    <template #top>
      <UContainer>
        <UFooterColumns :columns="columns" />
      </UContainer>
    </template>

    <template #left>
      <p class="text-sm text-muted dark:text-dimmed">
        © {{ new Date().getFullYear() }} Moonlight. Not affiliated with Mojang or Microsoft.
      </p>
    </template>
  </UFooter>
</template>

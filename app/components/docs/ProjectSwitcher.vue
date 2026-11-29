<script setup lang="ts">
/** Select menu of every registry project with docs; choosing one opens `/docs/<key>`. */
const route = useRoute()
const { data: projects } = useProjects()

const items = computed(() => groupProjects((projects.value ?? []).filter(project => project.docs))
  .flatMap(group => group.projects)
  .map(project => ({
    label: project.name,
    value: project.key,
    typeLabel: PROJECT_TYPE_META[project.type].singular,
    avatar: project.logo ? { src: project.logo, alt: '' } : undefined,
    icon: project.logo ? undefined : PROJECT_TYPE_META[project.type].icon
  })))

const current = computed(() => docsProjectKey(route.path) ?? undefined)
const selected = computed(() => items.value.find(item => item.value === current.value))

function select(key: string | undefined) {
  if (key && key !== current.value) navigateTo(docsProjectPath(key))
}
</script>

<template>
  <USelectMenu
    :model-value="current"
    :items="items"
    value-key="value"
    :avatar="selected?.avatar"
    :icon="selected?.icon"
    :search-input="false"
    placeholder="Choose a project"
    aria-label="Documentation project"
    color="neutral"
    variant="subtle"
    class="w-full"
    @update:model-value="select"
  >
    <template #item-trailing="{ item }">
      <span class="text-xs text-dimmed">{{ (item as { typeLabel?: string } | null)?.typeLabel }}</span>
    </template>
  </USelectMenu>
</template>

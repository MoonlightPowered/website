<script setup lang="ts">
/**
 * Card for one registry project. `mode` decides the link and buttons:
 * software -> /software/<key>; downloads -> /downloads/<key>; docs -> /docs/<key>;
 * javadocs -> one external link per javadocs entry.
 * Slots: `default` (below the tagline, e.g. version/build info) and `actions` (extra buttons).
 */
const props = withDefaults(defineProps<{
  project: Project
  mode?: 'software' | 'downloads' | 'docs' | 'javadocs'
}>(), {
  mode: 'software'
})

const { root: javadocEntryRoot } = useJavadocUrl()

const to = computed(() => {
  switch (props.mode) {
    case 'downloads': return `/downloads/${props.project.key}`
    case 'docs': return props.project.docs ? `/docs/${props.project.key}` : undefined
    case 'javadocs': return undefined
    default: return `/software/${props.project.key}`
  }
})

// javadocEntryRoot is null while javadocs are disabled, so no link is produced
const javadocLinks = computed(() => (props.project.javadocs ?? []).flatMap((entry) => {
  const to = javadocEntryRoot(props.project, entry)
  return to ? [{ label: entry.label, to }] : []
}))

const buttons = computed(() => {
  switch (props.mode) {
    case 'downloads':
      return [{ label: 'Download', icon: 'i-mdi-download', to: to.value, color: 'primary' as const }]
    case 'docs':
      return to.value
        ? [{ label: 'Documentation', icon: 'i-mdi-book', to: to.value, color: 'primary' as const }]
        : []
    case 'javadocs':
      return javadocLinks.value.map(link => ({
        label: link.label,
        icon: 'i-mdi-code-braces',
        to: link.to,
        target: '_blank',
        color: 'neutral' as const
      }))
    default:
      return [{ label: `View ${props.project.name}`, trailingIcon: 'i-mdi-arrow-right', to: to.value, color: 'neutral' as const }]
  }
})
</script>

<template>
  <UPageCard
    :ui="{
      root: 'h-full',
      container: 'flex flex-col gap-4',
      wrapper: 'flex-1',
      leading: 'mb-2',
      title: 'text-base tracking-tight',
      description: 'text-sm leading-relaxed text-dimmed',
      footer: 'mt-auto'
    }"
  >
    <template #leading>
      <div class="flex items-center gap-3">
        <img
          v-if="project.logo"
          :src="project.logo"
          :alt="`${project.name} logo`"
          class="size-10 shrink-0 rounded-lg"
        >
        <UIcon
          v-else
          :name="PROJECT_TYPE_META[project.type].icon"
          class="size-10 shrink-0 text-primary"
        />
      </div>
    </template>

    <template #title>
      <span class="flex flex-wrap items-center gap-2">
        {{ project.name }}
        <ProjectStatusBadge :status="project.status" />
        <ProjectTypeBadge :type="project.type" />
      </span>
    </template>

    <template #description>
      <p
        v-if="project.platform"
        class="mb-1 font-mono text-xs uppercase tracking-wider"
      >
        {{ project.platform }}
      </p>
      {{ project.tagline }}
      <!-- in the body, so it sits above the footer buttons (UPageCard renders its default slot after them) -->
      <div
        v-if="$slots.default"
        class="mt-3"
      >
        <slot :project="project" />
      </div>
    </template>

    <template
      v-if="buttons.length || $slots.actions"
      #footer
    >
      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="button in buttons"
          :key="button.label"
          v-bind="button"
          size="sm"
          variant="soft"
        />
        <slot
          name="actions"
          :project="project"
        />
      </div>
    </template>
  </UPageCard>
</template>

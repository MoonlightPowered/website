<script setup lang="ts">
/**
 * One titled grid per project type. The default slot renders a single card
 * (slot props: `project`, `group`); without it a plain `ProjectCard` in `mode` is used.
 */
const props = withDefaults(defineProps<{
  projects?: readonly Project[] | null
  mode?: 'software' | 'downloads' | 'docs' | 'javadocs'
}>(), {
  projects: undefined,
  mode: 'software'
})

const { data } = props.projects === undefined ? useProjects() : { data: ref(null) }
const groups = computed(() => groupProjects(props.projects ?? data.value))
</script>

<template>
  <div class="flex flex-col gap-12">
    <section
      v-for="group in groups"
      :key="group.type"
      :aria-labelledby="`projects-${group.type}`"
    >
      <h2
        :id="`projects-${group.type}`"
        class="mb-6 flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-primary"
      >
        <UIcon
          :name="group.meta.icon"
          class="size-4"
        />
        {{ group.meta.label }}
      </h2>

      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <template
          v-for="project in group.projects"
          :key="project.key"
        >
          <slot
            :project="project"
            :group="group"
          >
            <ProjectCard
              :project="project"
              :mode="mode"
            />
          </slot>
        </template>
      </div>
    </section>
  </div>
</template>

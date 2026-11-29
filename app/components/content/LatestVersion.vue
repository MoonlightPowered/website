<script setup lang="ts">
/**
 * `:latest-version{project="selenium"}` — latest version key of a project from `/api/downloads`.
 * `field="artifact"` gives the latest build's `artifactVersion` instead. Shows `fallback` when there is no value
 * (Sandrone unreachable or without data for the project); renders nothing without a value and a fallback.
 */
const props = withDefaults(defineProps<{
  project: string
  field?: 'version' | 'artifact'
  fallback?: string
}>(), {
  field: 'version',
  fallback: ''
})

const { data: summaries } = await useReleaseSummaries()

const value = computed(() => releaseVersion(summaries.value, props.project, props.field, props.fallback))
</script>

<template>
  <span v-if="value">{{ value }}</span>
</template>

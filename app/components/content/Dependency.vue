<script setup lang="ts">
/**
 * `::dependency{project="selenium" group="com.moonlightpowered.selenium" artifact="selenium-api" fallback="26.3.build.1-alpha"}`
 *
 * Gradle (Kotlin), Gradle (Groovy) and Maven snippets with the Moonlight repository and the latest build's
 * `artifactVersion` from `/api/downloads`. Uses `fallback` when there is no value
 * (Sandrone unreachable or without data for the project).
 * The snippets are rendered through `<MDC>` so they are highlighted like the rest of the docs.
 */
const props = defineProps<{
  project: string
  group: string
  artifact: string
  /** Version used when the latest build is unknown. */
  fallback: string
  /** Repository URL; defaults to the Moonlight releases repository. */
  repository?: string
}>()

const { data: summaries } = await useReleaseSummaries()

const version = computed(() => releaseVersion(summaries.value, props.project, 'artifact', props.fallback))

const markdown = computed(() => dependencyMarkdown({
  group: props.group,
  artifact: props.artifact,
  version: version.value,
  repository: props.repository
}))
</script>

<template>
  <MDC
    :value="markdown"
    tag="div"
  />
</template>

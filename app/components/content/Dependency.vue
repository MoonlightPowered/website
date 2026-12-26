<script setup lang="ts">
/**
 * `::dependency{project="selenium" group="com.moonlightpowered.selenium" artifact="selenium-api" fallback="26.3.build.1-alpha"}`
 *
 * Gradle (Kotlin), Gradle (Groovy) and Maven snippets with the Moonlight repository (unless `dependency-only`) and the build prefix of the latest
 * build's `artifactVersion` from `/api/downloads` (`26.4.1.build.+`, Maven `[26.4.1.build,)`). Uses `fallback` when there is no value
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
  /** `dependency-only`: leave the repository out of the snippets. */
  dependencyOnly?: boolean
}>()

const { data: summaries } = await useReleaseSummaries()

const version = computed(() => releaseVersion(summaries.value, props.project, 'artifact', props.fallback))

const markdown = computed(() => dependencyMarkdown({
  group: props.group,
  artifact: props.artifact,
  version: version.value,
  repository: props.repository,
  dependencyOnly: props.dependencyOnly
}))
</script>

<template>
  <MDC
    :value="markdown"
    tag="div"
  />
</template>

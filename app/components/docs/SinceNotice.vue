<script setup lang="ts">
/** "Written for <project> <since>" note under a docs page title (frontmatter `since`). */
defineProps<{
  since: string
  projectName: string
}>()
</script>

<template>
  <UTooltip text="The earliest version for which this page is fully accurate.">
    <UBadge
      color="neutral"
      variant="subtle"
      icon="i-lucide-tag"
      tabindex="0"
      class="mt-4 cursor-help"
    >
      Written for {{ projectName }} {{ since }}
    </UBadge>
  </UTooltip>
</template>

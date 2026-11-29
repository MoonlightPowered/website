<script setup lang="ts">
/** `:since{version="26.4"}` — badge for an entry added after the page's `since` version. */
const props = defineProps<{
  version: string
  /** Optional tooltip. */
  text?: string
}>()
</script>

<template>
  <UTooltip
    :text="props.text"
    :disabled="!props.text"
  >
    <UBadge
      color="primary"
      variant="subtle"
      size="sm"
      class="align-middle font-mono"
      :class="{ 'cursor-help': props.text }"
      :tabindex="props.text ? 0 : undefined"
    >
      {{ props.version }}+
    </UBadge>
  </UTooltip>
</template>

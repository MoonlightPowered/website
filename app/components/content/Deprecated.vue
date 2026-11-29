<script setup lang="ts">
/** `:deprecated{version="26.5"}` — warning badge for an entry retired in that version. */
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
      color="warning"
      variant="subtle"
      size="sm"
      icon="i-lucide-triangle-alert"
      class="align-middle"
      :class="{ 'cursor-help': props.text }"
      :tabindex="props.text ? 0 : undefined"
    >
      Deprecated in {{ props.version }}
    </UBadge>
  </UTooltip>
</template>

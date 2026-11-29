<script setup lang="ts">
import type { ButtonProps } from '@nuxt/ui'

/** Copies `value` to the clipboard; the icon turns into a check for two seconds. Icon-only unless `label` is set. */
const props = withDefaults(defineProps<{
  value: string
  label?: string
  /** Accessible name and tooltip; default `Copy`. */
  title?: string
  size?: ButtonProps['size']
  color?: ButtonProps['color']
  variant?: ButtonProps['variant']
}>(), {
  label: undefined,
  title: 'Copy',
  size: 'sm',
  color: 'neutral',
  variant: 'ghost'
})

const { copy, copied } = useClipboard({ legacy: true, copiedDuring: 2000 })
</script>

<template>
  <UTooltip :text="copied ? 'Copied' : title">
    <UButton
      :icon="copied ? 'i-lucide-copy-check' : 'i-lucide-copy'"
      :label="label"
      :size="size"
      :color="copied ? 'success' : color"
      :variant="variant"
      :aria-label="label ? undefined : title"
      class="shrink-0"
      @click="copy(props.value)"
    />
  </UTooltip>
</template>

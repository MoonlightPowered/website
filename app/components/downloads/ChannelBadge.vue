<script setup lang="ts">
import type { BadgeProps } from '@nuxt/ui'

/** Build channel: Alpha (red), Beta, Stable (blue), Recommended (green). */
const props = withDefaults(defineProps<{
  channel: BuildChannel
  size?: BadgeProps['size']
  /** Show the channel icon. */
  icon?: boolean
}>(), {
  size: 'sm',
  icon: false
})

const meta = computed(() => channelMeta(props.channel))
</script>

<template>
  <UBadge
    :label="meta.label"
    :color="meta.color"
    variant="subtle"
    :size="size"
    :icon="icon ? meta.icon : undefined"
    class="font-mono uppercase tracking-wider"
  />
</template>

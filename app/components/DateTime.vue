<script setup lang="ts">
/**
 * A `<time>` element, hydration-safe: the server renders UTC, the browser switches to the viewer's time zone
 * after mount. (From Sandrone UI, without the relative format.)
 */
const props = withDefaults(defineProps<{
  value: string | null | undefined
  format?: 'date' | 'datetime'
  /** Text when `value` is empty. */
  fallback?: string
}>(), {
  format: 'datetime',
  fallback: '–'
})

const mounted = useMounted()

const text = computed(() => {
  if (!props.value) return props.fallback
  const timeZone = mounted.value ? undefined : 'UTC'
  return props.format === 'date' ? formatDate(props.value, { timeZone }) : formatDateTime(props.value, { timeZone })
})
</script>

<template>
  <time
    v-if="value"
    :datetime="value"
  >{{ text }}</time>
  <span
    v-else
    class="text-muted"
  >{{ fallback }}</span>
</template>

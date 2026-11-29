<script setup lang="ts">
const props = defineProps<{ status: ProjectStatus }>()

const meta = computed(() => PROJECT_STATUS_META[props.status])
</script>

<template>
  <UBadge
    :label="meta.label"
    :color="meta.color"
    variant="subtle"
  />
</template>

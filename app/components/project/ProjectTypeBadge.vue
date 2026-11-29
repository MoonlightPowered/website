<script setup lang="ts">
const props = defineProps<{ type: ProjectType }>()

const meta = computed(() => PROJECT_TYPE_META[props.type])
</script>

<template>
  <UBadge
    :label="meta.singular"
    :icon="meta.icon"
    color="neutral"
    variant="subtle"
  />
</template>

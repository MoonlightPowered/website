<script setup lang="ts">
/** `::placeholder` — marks a page (or a section, with a slot) that is still being written. */
const { public: { discordUrl } } = useRuntimeConfig()
</script>

<template>
  <UAlert
    color="info"
    variant="subtle"
    icon="i-lucide-construction"
    title="This page is being written"
    class="my-5"
    :actions="[{ label: 'Ask on Discord', icon: 'i-mdi-discord', to: discordUrl, target: '_blank', color: 'info', variant: 'outline' }]"
  >
    <template #description>
      <slot mdc-unwrap="p">
        Some information is still missing. Ask on Discord if you need help with something not covered yet.
      </slot>
    </template>
  </UAlert>
</template>

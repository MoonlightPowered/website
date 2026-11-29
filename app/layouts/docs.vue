<script setup lang="ts">
const route = useRoute()
const projectNavigation = useDocsNavigation(() => docsProjectKey(route.path))
</script>

<template>
  <UContainer class="[--ui-container:90rem]">
    <UPage>
      <template #left>
        <UPageAside>
          <template #top>
            <DocsProjectSwitcher />
          </template>

          <UContentNavigation
            highlight
            :navigation="projectNavigation"
          />
        </UPageAside>
      </template>

      <slot />
    </UPage>
  </UContainer>
</template>

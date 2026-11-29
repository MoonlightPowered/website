<script setup lang="ts">
/** One downloadable file: name, size, SHA-256 with copy button and the download button (Sandrone's storage URL). */
withDefaults(defineProps<{
  download: Download
  /** Filled primary button for the build a visitor most likely wants. */
  prominent?: boolean
}>(), {
  prominent: false
})
</script>

<template>
  <div class="flex min-w-0 flex-col gap-4 rounded-xl border border-default bg-elevated/40 p-4 sm:flex-row sm:items-center sm:justify-between">
    <div class="min-w-0 flex-1">
      <p class="flex min-w-0 items-center gap-2 text-sm font-medium text-highlighted">
        <UIcon
          name="i-lucide-file-archive"
          class="size-4 shrink-0 text-primary"
        />
        <span class="min-w-0 [overflow-wrap:anywhere]">{{ download.name }}</span>
        <span class="shrink-0 font-normal text-muted">· {{ formatBytes(download.size) }}</span>
      </p>
      <div class="mt-2 flex min-w-0 items-start gap-1">
        <span class="mt-px shrink-0 font-mono text-[11px] uppercase tracking-wider text-dimmed">SHA-256</span>
        <code class="min-w-0 flex-1 break-all font-mono text-xs leading-relaxed text-muted">{{ download.checksums.sha256 }}</code>
        <CopyButton
          :value="download.checksums.sha256"
          size="xs"
          title="Copy SHA-256"
          class="-mt-1"
        />
      </div>
    </div>
    <UButton
      :to="download.url"
      external
      icon="i-mdi-download"
      label="Download"
      :size="prominent ? 'lg' : 'md'"
      :color="prominent ? 'primary' : 'neutral'"
      :variant="prominent ? 'solid' : 'soft'"
      :aria-label="`Download ${download.name}`"
      class="shrink-0 justify-center"
    />
  </div>
</template>

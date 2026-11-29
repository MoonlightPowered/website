<script setup lang="ts">
/**
 * One build: version key, build number, channel, publish date, files and commits. `compact` is the smaller
 * secondary card (the recommended build when it differs from the newest). The default slot goes below the files
 * (the launch command).
 */
const props = withDefaults(defineProps<{
  build: Build
  versionKey: string
  /** Small heading above the build number, e.g. `Latest build`. */
  title?: string
  compact?: boolean
}>(), {
  title: 'Latest build',
  compact: false
})

const channel = computed(() => channelMeta(props.build.channel))
const experimental = computed(() => props.build.channel === 'ALPHA' || props.build.channel === 'BETA')
</script>

<template>
  <article
    class="min-w-0 rounded-2xl border"
    :class="compact
      ? 'border-default bg-default p-5 sm:p-6'
      : 'border-primary/30 bg-primary/5 p-5 shadow-[0_0_40px_-20px_var(--ui-primary)] sm:p-8'"
  >
    <header>
      <h2 class="font-mono text-xs font-medium uppercase tracking-[0.12em] text-primary">
        {{ title }}
      </h2>
      <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          class="font-semibold tracking-tight text-highlighted"
          :class="compact ? 'text-xl' : 'text-2xl sm:text-3xl'"
        >{{ versionKey }}</span>
        <span
          class="font-mono text-muted"
          :class="compact ? 'text-sm' : 'text-base'"
        >Build #{{ build.number }}</span>
        <DownloadsChannelBadge
          :channel="build.channel"
          :size="compact ? 'sm' : 'md'"
          :icon="!compact"
        />
      </div>
      <p class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
        <span>Published <DateTime :value="build.createdAt" /></span>
        <span
          v-if="build.artifactVersion"
          class="font-mono text-xs"
        >{{ build.artifactVersion }}</span>
      </p>
      <p
        v-if="!compact && experimental"
        class="mt-2 text-sm text-dimmed"
      >
        {{ channel.description }} Prefer a recommended or stable build for production.
      </p>
    </header>

    <div
      class="space-y-3"
      :class="compact ? 'mt-4' : 'mt-6'"
    >
      <DownloadsFileRow
        v-for="download in build.downloads"
        :key="download.name"
        :download="download"
        :prominent="!compact"
      />
      <p
        v-if="!build.downloads.length"
        class="text-sm text-muted"
      >
        This build has no downloadable files.
      </p>
    </div>

    <div
      v-if="$slots.default"
      class="mt-6"
    >
      <slot />
    </div>

    <div
      class="border-t border-default pt-4"
      :class="compact ? 'mt-4' : 'mt-6'"
    >
      <p class="mb-3 font-mono text-xs font-medium uppercase tracking-[0.12em] text-muted">
        Changes
      </p>
      <DownloadsCommitList
        :commits="build.commits"
        :max="compact ? 3 : 5"
      />
    </div>
  </article>
</template>

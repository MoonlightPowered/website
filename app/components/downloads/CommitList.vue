<script setup lang="ts">
/** A build's changes: short SHA (linked to the forge when known) and the first line of the message. */
const props = withDefaults(defineProps<{
  commits: Commit[]
  /** Show at most this many, the rest behind a toggle; `0` shows all. */
  max?: number
}>(), {
  max: 0
})

const expanded = ref(false)
const visible = computed(() => props.max > 0 && !expanded.value ? props.commits.slice(0, props.max) : props.commits)
const hidden = computed(() => props.commits.length - visible.value.length)
</script>

<template>
  <p
    v-if="!commits.length"
    class="text-sm text-muted"
  >
    No changes recorded.
  </p>
  <ul
    v-else
    class="space-y-2"
  >
    <li
      v-for="commit in visible"
      :key="commit.sha"
      class="flex min-w-0 items-baseline gap-3 text-sm"
    >
      <ULink
        v-if="commit.url"
        :to="commit.url"
        target="_blank"
        rel="noopener"
        class="shrink-0 font-mono text-xs text-primary hover:underline"
      >
        {{ shortSha(commit.sha) }}
      </ULink>
      <code
        v-else
        class="shrink-0 font-mono text-xs text-muted"
      >{{ shortSha(commit.sha) }}</code>
      <span
        class="min-w-0 truncate text-default"
        :title="commit.message"
      >{{ commitSummary(commit.message) }}</span>
    </li>
    <li v-if="hidden > 0 || (expanded && max > 0 && commits.length > max)">
      <UButton
        size="xs"
        variant="link"
        color="neutral"
        class="px-0"
        :label="expanded ? 'Show fewer' : `${hidden} more`"
        @click="expanded = !expanded"
      />
    </li>
  </ul>
</template>

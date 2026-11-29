<script setup lang="ts">
/** Minimum Java version and, for a server jar, the launch command with a copy button. */
defineProps<{
  java: Java | null
  /** Full command line; `null` hides the command. */
  command: string | null
}>()
</script>

<template>
  <div class="space-y-3">
    <p
      v-if="java"
      class="flex items-center gap-2 text-sm text-default"
    >
      <UIcon
        name="i-simple-icons-openjdk"
        class="size-4 shrink-0 text-muted"
      />
      Requires <span class="font-semibold text-highlighted">Java {{ java.version.minimum }}</span> or newer
    </p>
    <div
      v-if="command"
      class="flex min-w-0 items-start gap-2 rounded-xl border border-default bg-default px-4 py-3"
    >
      <span
        class="select-none font-mono text-xs leading-relaxed text-primary"
        aria-hidden="true"
      >$</span>
      <!-- one inline-block per token: lines break between arguments, never at the hyphens inside a flag -->
      <code class="min-w-0 flex-1 font-mono text-xs leading-relaxed text-default"><template
        v-for="(token, index) in command.split(' ')"
        :key="index"
      ><span class="inline-block max-w-full [overflow-wrap:anywhere]">{{ token }}</span>{{ ' ' }}</template></code>
      <CopyButton
        :value="command"
        size="xs"
        title="Copy launch command"
        class="-mt-0.5"
      />
    </div>
  </div>
</template>

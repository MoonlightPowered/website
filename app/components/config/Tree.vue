<script setup lang="ts">
/** One level of a config reference (see `app/utils/config-tree.ts`); recursive. Rendered by `::config`. */
defineProps<{ nodes: ConfigNode[] }>()

const line = 'group/line flex items-baseline gap-[1ch] rounded-sm scroll-mt-24'
const summary = `${line} cursor-pointer list-none hover:bg-elevated [&::-webkit-details-marker]:hidden`
const anchor = 'text-dimmed opacity-0 group-hover/line:opacity-100 hover:text-primary focus-visible:opacity-100'
const note = 'my-1 border-s-2 border-primary ps-3 font-sans whitespace-pre-line text-muted'
</script>

<template>
  <template
    v-for="node in nodes"
    :key="node.id"
  >
    <component
      :is="node.kind !== 'section' && node.description ? 'details' : 'div'"
      :id="node.id"
      class="group/node scroll-mt-24"
    >
      <component
        :is="node.kind !== 'section' && node.description ? 'summary' : 'div'"
        :class="node.kind !== 'section' && node.description ? summary : line"
        translate="no"
      >
        <span>
          <span class="text-highlighted">{{ node.key }}</span><span class="text-dimmed">:</span>
          <span
            v-if="node.kind === 'setting'"
            class="ms-[1ch] text-primary"
          >{{ node.value }}</span>
        </span>
        <UIcon
          v-if="node.kind !== 'section' && node.description"
          name="i-lucide-chevron-right"
          class="size-3.5 shrink-0 self-center text-dimmed transition-transform group-open/node:rotate-90"
        />
        <a
          :href="`#${node.id}`"
          :class="anchor"
          :aria-label="`Link to ${node.key}`"
        >#</a>
      </component>
      <p
        v-if="node.kind !== 'section' && node.description"
        :class="note"
      >
        {{ node.description }}
      </p>
    </component>

    <div
      v-if="node.kind === 'section'"
      class="ps-[2ch]"
    >
      <ConfigTree :nodes="node.children" />
    </div>
    <div
      v-else-if="node.kind === 'list' && node.item"
      class="flex ps-[2ch]"
    >
      <span class="w-[2ch] shrink-0 text-dimmed">-</span>
      <div class="min-w-0 flex-1">
        <ConfigTree :nodes="node.item" />
      </div>
    </div>
    <div
      v-else-if="node.kind === 'list'"
      class="ps-[2ch]"
      translate="no"
    >
      <div
        v-for="value in node.values"
        :key="value"
      >
        <span class="text-dimmed">- </span><span class="text-primary">{{ value }}</span>
      </div>
    </div>
  </template>
</template>

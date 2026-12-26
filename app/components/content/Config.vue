<script setup lang="ts">
/**
 * `::config{file="selenium/selenium-global"}` — a configuration file from `content/configs`, shown as its YAML
 * tree. A setting with a description opens on click, as in PaperMC/docs.
 * `::config{files="selenium/combat/legacy,selenium/combat/detailed"}` puts several files behind tabs.
 * Every entry has an anchor (`#legacy.knockback.horizontal`); a link to one selects its file and opens it.
 */
const props = defineProps<{
  file?: string
  /** Comma-separated files, shown as tabs. */
  files?: string
}>()

const names = computed(() => props.file ? [props.file] : configFileList(props.files))

const { data: configs } = await useAsyncData(`config:${names.value.join(',')}`, async () => {
  const documents = await Promise.all(names.value.map(name =>
    queryCollection('configs').where('stem', '=', `configs/${name}`).first()))
  return names.value.map((name, index) => {
    const key = configFileKey(name)
    const nodes = configTree((documents[index]?.meta ?? {}) as Record<string, unknown>, [key])
    return { key, label: `${key}.yml`, nodes, ids: configNodeIds(nodes) }
  })
}, { default: () => [] })

const active = ref(0)
const current = computed(() => configs.value[active.value])

const route = useRoute()

async function reveal(hash: string) {
  const id = decodeURIComponent(hash.slice(1))
  const index = id ? configs.value.findIndex(config => config.ids.includes(id)) : -1
  if (index === -1) return
  active.value = index
  await nextTick()
  const element = document.getElementById(id)
  if (element instanceof HTMLDetailsElement) element.open = true
  element?.scrollIntoView({ block: 'center' })
}

onMounted(() => reveal(route.hash))
watch(() => route.hash, hash => reveal(hash))
</script>

<template>
  <div
    v-if="current"
    class="my-5"
  >
    <div
      v-if="configs.length > 1"
      role="tablist"
      class="flex items-center gap-1 overflow-x-auto rounded-t-md border border-b-0 border-muted bg-default p-2"
    >
      <button
        v-for="(config, index) in configs"
        :key="config.key"
        type="button"
        role="tab"
        :aria-selected="index === active"
        class="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm outline-primary/25 transition-colors focus-visible:outline-3"
        :class="index === active ? 'bg-elevated text-highlighted shadow-xs' : 'text-default hover:bg-elevated/50'"
        @click="active = index"
      >
        <UIcon
          name="i-lucide-file-cog"
          class="size-4 shrink-0"
        />
        <span class="truncate">{{ config.label }}</span>
      </button>
    </div>
    <div
      v-else
      class="flex items-center gap-1.5 rounded-t-md border border-b-0 border-muted bg-default px-4 py-3"
    >
      <UIcon
        name="i-lucide-file-cog"
        class="size-4 shrink-0"
      />
      <span class="text-sm/6 text-default">{{ current.label }}</span>
    </div>
    <div
      :key="current.key"
      role="tabpanel"
      class="overflow-x-auto rounded-b-md border border-muted bg-muted px-4 py-3 font-mono text-sm/6"
    >
      <ConfigTree :nodes="current.nodes" />
    </div>
  </div>
</template>

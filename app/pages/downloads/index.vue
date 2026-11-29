<script setup lang="ts">
definePageMeta({
  colorMode: 'dark'
})

const title = 'Downloads'
const description = 'The latest build of every Moonlight project. Older builds live in the build explorer.'

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

const { public: { sandroneUrl } } = useRuntimeConfig()

// never fails because Sandrone does: per-project errors come back as `{ key, error: true }`
const { data: summaries } = await useFetch<ReleaseSummary[]>('/api/downloads', { key: 'release-summaries', default: () => [] })

function summaryOf(key: string) {
  const summary = summaries.value?.find(entry => entry.key === key)
  return summary && !('error' in summary) && summary.version ? summary : undefined
}

const { enterMotion } = useMotionPresets()
</script>

<template>
  <div>
    <UPageHero
      :ui="{
        root: 'pb-8 sm:pb-12',
        container: 'relative z-10 lg:py-32',
        wrapper: 'flex flex-col items-center',
        title: 'sm:text-5xl lg:text-6xl tracking-tighter leading-[1.05]',
        description: 'mt-5 max-w-xl mx-auto text-base sm:text-lg leading-relaxed text-default'
      }"
    >
      <template #top>
        <GradientGlow class="top-0 w-2/3 h-1/2" />
      </template>

      <template #title>
        <Motion
          as="span"
          v-bind="enterMotion(0.1)"
          class="inline-block"
        >
          {{ title }}
        </Motion>
      </template>

      <template #description>
        <Motion
          as="span"
          v-bind="enterMotion(0.25)"
          class="inline-block"
        >
          {{ description }}
        </Motion>
      </template>

      <template #links>
        <Motion
          class="flex flex-wrap justify-center gap-4"
          v-bind="enterMotion(0.4)"
        >
          <UButton
            label="Build explorer"
            icon="i-mdi-compass-outline"
            trailing-icon="i-lucide-arrow-up-right"
            color="neutral"
            variant="soft"
            size="lg"
            :to="`${sandroneUrl}/downloads`"
            target="_blank"
          />
        </Motion>
      </template>
    </UPageHero>

    <UContainer class="max-w-5xl pb-24">
      <ProjectGroups mode="downloads">
        <template #default="{ project }">
          <ProjectCard
            :project="project"
            mode="downloads"
          >
            <template #default>
              <div
                v-if="summaryOf(project.key)"
                class="flex flex-wrap items-center gap-2 text-sm"
              >
                <span class="font-semibold text-highlighted">{{ summaryOf(project.key)!.version }}</span>
                <template v-if="summaryOf(project.key)!.build">
                  <span class="font-mono text-xs text-muted">Build #{{ summaryOf(project.key)!.build!.number }}</span>
                  <DownloadsChannelBadge :channel="summaryOf(project.key)!.build!.channel" />
                </template>
                <span
                  v-else
                  class="text-xs text-muted"
                >No builds yet</span>
              </div>
            </template>
          </ProjectCard>
        </template>
      </ProjectGroups>
    </UContainer>
  </div>
</template>

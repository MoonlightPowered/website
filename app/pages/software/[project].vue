<script setup lang="ts">
const route = useRoute()
const { data: project } = await useProject(() => String(route.params.project))

const title = computed(() => project.value.seo?.title || project.value.name)
const description = computed(() => project.value.seo?.description || project.value.tagline)

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

const { root: javadocRoot } = useJavadocUrl()
const { public: { githubUrl } } = useRuntimeConfig()

const repositoryUrl = computed(() => project.value.repository ? `https://github.com/${project.value.repository}` : githubUrl)

const links = computed(() => [
  { label: 'Download', color: 'primary' as const, size: 'xl' as const, icon: 'i-mdi-download', to: `/downloads/${project.value.key}` },
  ...(project.value.docs
    ? [{ label: 'Documentation', color: 'neutral' as const, size: 'xl' as const, icon: 'i-mdi-book', variant: 'soft' as const, to: `/docs/${project.value.key}` }]
    : []),
  { label: 'GitHub', color: 'neutral' as const, size: 'xl' as const, icon: 'i-mdi-github', variant: 'ghost' as const, to: repositoryUrl.value, target: '_blank' as const, class: 'shadow-sm ring ring-inset ring-default dark:shadow-none dark:ring-0' }
])

const closingLinks = computed(() => [
  ...(project.value.docs
    ? [{ label: 'Documentation', color: 'primary' as const, icon: 'i-mdi-book', to: `/docs/${project.value.key}` }]
    : []),
  // javadocRoot is null while javadocs are disabled
  ...(project.value.javadocs ?? []).flatMap((entry) => {
    const to = javadocRoot(project.value, entry)
    return to
      ? [{ label: entry.label, color: 'neutral' as const, variant: 'soft' as const, icon: 'i-mdi-code-braces', to, target: '_blank' as const }]
      : []
  }),
  { label: 'Downloads', color: 'neutral' as const, variant: 'soft' as const, icon: 'i-mdi-download', to: `/downloads/${project.value.key}` }
])

const { enterMotion, scrollMotion, staggerMotion } = useMotionPresets()
</script>

<template>
  <div>
    <UPageSection
      :ui="sectionUiWith({ root: 'pt-16 sm:pt-24 pb-8 sm:pb-8', description: 'max-w-lg mx-auto text-dimmed', title: 'max-w-lg mx-auto text-4xl sm:text-5xl tracking-tighter' })"
    >
      <template #top>
        <GradientGlow class="top-0 w-2/3 h-1/2" />
      </template>

      <template #leading>
        <Motion v-bind="enterMotion(0)">
          <img
            v-if="project.logo"
            :src="project.logo"
            :alt="`${project.name} logo`"
            class="mx-auto size-20 rounded-2xl"
          >
        </Motion>
      </template>

      <template #headline>
        <Motion
          as="span"
          v-bind="enterMotion(0.1)"
          class="inline-block"
        >
          {{ project.hero?.headline ?? PROJECT_TYPE_META[project.type].singular }}
        </Motion>
      </template>

      <template #title>
        <Motion
          as="span"
          v-bind="enterMotion(0.2)"
          class="inline-block"
        >
          {{ project.name }}
        </Motion>
      </template>

      <template #description>
        <Motion
          as="span"
          v-bind="enterMotion(0.3)"
          class="inline-block"
        >
          {{ project.description }}
        </Motion>
      </template>

      <template #links>
        <Motion
          class="flex flex-wrap justify-center gap-4"
          v-bind="enterMotion(0.45)"
        >
          <UButton
            v-for="link in links"
            :key="link.label"
            v-bind="link"
          />
        </Motion>
      </template>

      <div class="flex flex-wrap items-center justify-center gap-2">
        <ProjectStatusBadge :status="project.status" />
        <ProjectTypeBadge :type="project.type" />
        <UBadge
          v-if="project.platform"
          :label="project.platform"
          color="neutral"
          variant="outline"
        />
      </div>

      <UAlert
        v-if="project.notice"
        class="mx-auto mt-10 max-w-2xl"
        variant="subtle"
        icon="i-mdi-alert-outline"
        :color="project.notice.color ?? 'warning'"
        :title="project.notice.title"
        :description="project.notice.description"
      />
    </UPageSection>

    <UPageSection
      v-if="project.features?.length"
      :ui="sectionUiWith({ root: 'pt-0 sm:pt-0 pb-8 sm:pb-8' })"
    >
      <div class="overflow-hidden rounded-2xl border border-default bg-default">
        <div class="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-3">
          <Motion
            v-for="(feature, index) in project.features"
            :key="feature.title"
            v-bind="staggerMotion(index)"
          >
            <UPageCard
              :icon="feature.icon"
              :title="feature.title"
              :description="feature.description"
              class="h-full rounded-none duration-300"
              :ui="{
                leading: 'mb-5 flex size-9 justify-center rounded-lg bg-primary/10',
                title: 'text-sm tracking-tight',
                description: 'text-sm leading-relaxed text-dimmed'
              }"
            />
          </Motion>
        </div>
      </div>
    </UPageSection>

    <UPageCTA
      variant="naked"
      :ui="{
        root: 'py-24 sm:py-32',
        container: 'max-w-3xl text-center',
        title: 'lg:text-4xl tracking-tighter',
        description: 'mx-auto max-w-sm leading-relaxed text-dimmed'
      }"
    >
      <template #top>
        <GradientGlow class="bottom-0 w-2/3 h-1/2" />
      </template>

      <template #title>
        <Motion
          as="span"
          v-bind="scrollMotion()"
          class="inline-block"
        >
          Get started with {{ project.name }}
        </Motion>
      </template>

      <template #description>
        <Motion
          as="span"
          v-bind="scrollMotion(0.1)"
          class="inline-block"
        >
          Read the documentation, browse the API or download the latest build.
        </Motion>
      </template>

      <template #links>
        <Motion
          class="flex flex-wrap items-center justify-center gap-4"
          v-bind="scrollMotion(0.2)"
        >
          <UButton
            v-for="link in closingLinks"
            :key="link.label"
            v-bind="link"
            size="lg"
          />
        </Motion>
      </template>
    </UPageCTA>
  </div>
</template>

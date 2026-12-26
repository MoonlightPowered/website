<script setup lang="ts">
const route = useRoute()
const { data: project } = await useProject(() => String(route.params.project))
const { release, state } = await useProjectRelease(project)

const { public: { sandroneUrl, githubUrl } } = useRuntimeConfig()

const repositoryUrl = computed(() => project.value.repository
  ? `https://github.com/${project.value.repository}`
  : release.value?.project.gitRepository?.url ?? null)
const releasesUrl = computed(() => repositoryUrl.value ? `${repositoryUrl.value}/releases` : githubUrl)
const explorerUrl = computed(() => project.value.sandrone ? `${sandroneUrl}/downloads/${project.value.sandrone}` : null)

const version = computed(() => release.value?.version ?? null)
const latest = computed(() => release.value?.latest ?? null)
const recommended = computed(() => release.value?.recommended ?? null)
const isServer = computed(() => release.value?.project.type === 'SERVER')
const command = computed(() => isServer.value ? launchCommand(version.value?.java ?? null, latest.value?.downloads[0]?.name) : null)
const note = computed(() => version.value ? supportNote(version.value.support) : null)

const title = computed(() => `${project.value.name} downloads`)
const description = computed(() => {
  if (state.value === 'ok' && version.value && latest.value) {
    return `Download ${project.value.name} ${version.value.key}, build #${latest.value.number}, with SHA-256 checksums and changelog.`
  }
  return `Downloads for ${project.value.name}: ${project.value.tagline}`
})

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

type Link = { label: string, icon: string, to: string, color: 'primary' | 'neutral', variant: 'solid' | 'soft' | 'ghost', target?: '_blank', trailingIcon?: string, class?: string }

const explorerLink = computed<Link | null>(() => explorerUrl.value
  ? { label: 'Build explorer', icon: 'i-mdi-compass-outline', trailingIcon: 'i-lucide-arrow-up-right', to: explorerUrl.value, color: 'primary', variant: 'solid', target: '_blank' }
  : null)
const releasesLink = computed<Link>(() => ({ label: 'GitHub releases', icon: 'i-mdi-github', to: releasesUrl.value, color: 'neutral', variant: 'soft', target: '_blank' }))

/** Buttons under the release (state `ok`). */
const links = computed<Link[]>(() => [
  ...(explorerLink.value ? [explorerLink.value] : []),
  ...(project.value.docs ? [{ label: 'Documentation', icon: 'i-mdi-book', to: `/docs/${project.value.key}`, color: 'neutral' as const, variant: 'soft' as const }] : []),
  { label: 'GitHub', icon: 'i-mdi-github', to: repositoryUrl.value ?? githubUrl, color: 'neutral', variant: 'ghost', target: '_blank', class: 'shadow-sm ring ring-inset ring-default dark:shadow-none dark:ring-0' }
])

/** What replaces the release card in every state but `ok`. */
const fallback = computed(() => {
  const name = project.value.name
  switch (state.value) {
    case 'no-sandrone':
      return { icon: 'i-mdi-github', title: 'Builds are published on GitHub', description: `${name} is not in the Moonlight build catalogue. Download releases from its GitHub repository.`, links: [{ ...releasesLink.value, color: 'primary' as const, variant: 'solid' as const }] }
    case 'not-in-catalogue':
      return { icon: 'i-mdi-github', title: 'Builds are published on GitHub', description: `${name} is not in the build catalogue yet. Download releases from its GitHub repository.`, links: [{ ...releasesLink.value, color: 'primary' as const, variant: 'solid' as const }] }
    case 'no-builds':
      return { icon: 'i-lucide-package-open', title: 'No builds published yet', description: version.value ? `No build of ${name} has been published for ${version.value.key} yet. Check back soon.` : `${name} has not published a build yet. Check back soon.`, links: [{ ...releasesLink.value, label: 'GitHub', to: repositoryUrl.value ?? githubUrl }] }
    default:
      return null
  }
})

const { enterMotion, scrollMotion } = useMotionPresets()
</script>

<template>
  <div class="relative">
    <GradientGlow class="top-0 w-2/3 h-80" />

    <UContainer class="relative z-10 max-w-4xl pt-14 pb-24 sm:pt-20">
      <UBreadcrumb
        :items="[{ label: 'Downloads', to: '/downloads' }, { label: project.name }]"
        class="mb-8"
      />

      <!-- 1. Project header -->
      <Motion
        as="header"
        v-bind="enterMotion(0)"
        class="flex items-center gap-4 sm:gap-5"
      >
        <img
          v-if="project.logo"
          :src="project.logo"
          :alt="`${project.name} logo`"
          class="size-14 shrink-0 rounded-2xl sm:size-16"
        >
        <div class="min-w-0">
          <p class="font-mono text-xs font-medium uppercase tracking-[0.12em] text-primary">
            Downloads
          </p>
          <h1 class="mt-1 text-3xl font-semibold tracking-tighter text-highlighted sm:text-4xl">
            {{ project.name }}
          </h1>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <ProjectTypeBadge :type="project.type" />
            <ProjectStatusBadge :status="project.status" />
          </div>
        </div>
      </Motion>

      <!-- 2. Registry notice -->
      <UAlert
        v-if="project.notice"
        class="mt-8"
        variant="subtle"
        icon="i-mdi-alert-outline"
        :color="project.notice.color ?? 'warning'"
        :title="project.notice.title"
        :description="project.notice.description"
      />

      <!-- 3. Release -->
      <section
        class="mt-10"
        aria-label="Latest release"
      >
        <template v-if="state === 'ok' && version && latest">
          <UAlert
            v-if="note"
            class="mb-6"
            variant="subtle"
            :color="note.color"
            icon="i-lucide-shield-alert"
            :title="note.title"
            :description="note.description"
          />

          <div class="space-y-6">
            <DownloadsReleaseCard
              :build="latest"
              :version-key="version.key"
              :title="latest.channel === 'RECOMMENDED' ? 'Recommended build' : 'Latest build'"
            >
              <DownloadsLaunchCommand
                v-if="isServer"
                :java="version.java"
                :command="command"
              />
            </DownloadsReleaseCard>

            <Motion
              v-if="recommended"
              v-bind="scrollMotion()"
            >
              <DownloadsReleaseCard
                :build="recommended"
                :version-key="version.key"
                title="Recommended build"
                compact
              />
            </Motion>
          </div>
        </template>

        <UAlert
          v-else-if="state === 'unavailable'"
          color="warning"
          variant="subtle"
          icon="i-lucide-cloud-off"
          title="Build information is unavailable right now"
          description="The build catalogue could not be reached. Try again in a few minutes, or get the build from the build explorer or GitHub releases."
          :actions="[
            ...(explorerLink ? [{ ...explorerLink, color: 'neutral' as const, variant: 'subtle' as const }] : []),
            { ...releasesLink, variant: 'subtle' as const }
          ]"
        />

        <UPageCard
          v-else-if="fallback"
          :icon="fallback.icon"
          :title="fallback.title"
          :description="fallback.description"
          :ui="{
            leading: 'mb-4 flex size-10 items-center justify-center rounded-lg bg-primary/10',
            leadingIcon: 'size-5 text-primary',
            title: 'text-lg tracking-tight',
            description: 'text-sm leading-relaxed text-dimmed',
            footer: 'mt-4'
          }"
        >
          <template #footer>
            <div class="flex flex-wrap gap-3">
              <UButton
                v-for="link in fallback.links"
                :key="link.label"
                v-bind="link"
              />
            </div>
          </template>
        </UPageCard>
      </section>

      <!-- 4. Links -->
      <nav
        v-if="state === 'ok'"
        aria-label="More"
        class="mt-10 flex flex-wrap gap-3"
      >
        <UButton
          v-for="link in links"
          :key="link.label"
          v-bind="link"
          size="lg"
        />
      </nav>
      <p
        v-if="state === 'ok' && release"
        class="mt-6 text-sm text-dimmed"
      >
        Older builds and other versions are in the
        <ULink
          v-if="explorerUrl"
          :to="explorerUrl"
          target="_blank"
          class="text-primary underline underline-offset-2 hover:text-highlighted"
        >build explorer</ULink>.
      </p>
    </UContainer>
  </div>
</template>

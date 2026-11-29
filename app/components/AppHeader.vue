<script setup lang="ts">
import { motion } from 'motion-v'
import type { VariantType } from 'motion-v'

const { public: { discordUrl, githubUrl } } = useRuntimeConfig()
const { data: projects } = useProjects()
const route = useRoute()
const isDocs = computed(() => route.path === '/docs' || route.path.startsWith('/docs/'))
const docsProject = computed(() => isDocs.value ? docsProjectKey(route.path) : null)
const docsNavigation = useDocsNavigation(docsProject)
const groups = computed(() => groupProjects(projects.value))

const items = computed(() => [
  {
    label: 'Software',
    to: '/software',
    slot: 'software',
    // Used by the mobile menu; the desktop dropdown renders the `software-content` slot.
    children: [
      { label: 'All software', to: '/software', icon: 'i-mdi-view-grid' },
      ...groups.value.flatMap(group => [
        { label: group.meta.label, type: 'label' as const },
        ...group.projects.map(project => ({
          label: project.name,
          description: project.tagline,
          to: `/software/${project.key}`,
          icon: group.meta.icon
        }))
      ])
    ]
  },
  { label: 'Downloads', to: '/downloads' },
  { label: 'Docs', to: '/docs' },
  { label: 'Contribute', to: '/contribute' }
])

const variants: Record<string, VariantType | ((custom: unknown) => VariantType)> = {
  normal: {
    rotate: 0,
    y: 0,
    opacity: 1
  },
  close: (custom: unknown) => {
    const c = custom as number
    return {
      rotate: c === 1 ? 45 : c === 3 ? -45 : 0,
      y: c === 1 ? 6 : c === 3 ? -6 : 0,
      opacity: c === 2 ? 0 : 1,
      transition: {
        type: 'spring',
        stiffness: 260,
        damping: 20
      }
    }
  }
}
</script>

<template>
  <UHeader>
    <template #left>
      <NuxtLink
        to="/"
        class="focus-visible:outline-3 outline-primary/25 rounded-md p-1 -ms-1"
      >
        <AppLogo class="h-12 w-auto shrink-0" />
      </NuxtLink>
    </template>

    <UNavigationMenu
      :items="items"
      variant="link"
    >
      <template #software-content>
        <div class="flex w-80 flex-col gap-4 p-4">
          <div
            v-for="group in groups"
            :key="group.type"
          >
            <p class="mb-2 flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-primary">
              <UIcon
                :name="group.meta.icon"
                class="size-4"
              />
              {{ group.meta.label }}
            </p>
            <ul class="flex flex-col gap-1">
              <li
                v-for="project in group.projects"
                :key="project.key"
              >
                <NuxtLink
                  :to="`/software/${project.key}`"
                  class="block rounded-md p-2 hover:bg-elevated"
                >
                  <span class="block text-sm font-medium text-highlighted">{{ project.name }}</span>
                  <span class="block text-xs text-dimmed">{{ project.tagline }}</span>
                </NuxtLink>
              </li>
            </ul>
          </div>
          <NuxtLink
            to="/software"
            class="text-sm text-primary hover:underline"
          >
            All software
          </NuxtLink>
        </div>
      </template>
    </UNavigationMenu>

    <template #right>
      <UContentSearchButton
        :collapsed="true"
        class="lg:hidden"
      />
      <UContentSearchButton
        :collapsed="false"
        class="hidden lg:flex"
      />

      <UColorModeButton v-if="isDocs" />

      <UButton
        icon="i-mdi-discord"
        color="neutral"
        variant="ghost"
        aria-label="Discord"
        :to="discordUrl"
        target="_blank"
        class="hidden lg:flex"
      />
      <UButton
        icon="i-mdi-github"
        color="neutral"
        variant="ghost"
        aria-label="GitHub"
        :to="githubUrl"
        target="_blank"
        class="hidden lg:flex"
      />
    </template>

    <template #toggle="{ open, toggle, ui }">
      <UButton
        size="sm"
        variant="ghost"
        color="neutral"
        square
        :aria-label="open ? 'Close navigation' : 'Open navigation'"
        :aria-expanded="open"
        :class="ui.toggle({ toggleSide: 'right' })"
        @click="toggle"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="size-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <motion.line
            x1="4"
            y1="6"
            x2="20"
            y2="6"
            :variants="variants"
            :animate="open ? 'close' : 'normal'"
            :custom="1"
            tabindex="-1"
          />
          <motion.line
            x1="4"
            y1="12"
            x2="20"
            y2="12"
            :variants="variants"
            :animate="open ? 'close' : 'normal'"
            :custom="2"
            tabindex="-1"
          />
          <motion.line
            x1="4"
            y1="18"
            x2="20"
            y2="18"
            :variants="variants"
            :animate="open ? 'close' : 'normal'"
            :custom="3"
            tabindex="-1"
          />
        </svg>
      </UButton>
    </template>

    <template #body>
      <!-- On a project's docs pages: switcher and that project's sidebar (the aside is hidden below lg). -->
      <div
        v-if="docsProject"
        class="mb-6 flex flex-col gap-4 border-b border-default pb-6"
      >
        <DocsProjectSwitcher />
        <UContentNavigation
          highlight
          :navigation="docsNavigation"
        />
      </div>

      <UNavigationMenu
        :items="items"
        orientation="vertical"
      />

      <div class="mt-4 flex gap-2">
        <UButton
          icon="i-mdi-discord"
          label="Discord"
          color="neutral"
          variant="soft"
          :to="discordUrl"
          target="_blank"
        />
        <UButton
          icon="i-mdi-github"
          label="GitHub"
          color="neutral"
          variant="soft"
          :to="githubUrl"
          target="_blank"
        />
      </div>
    </template>
  </UHeader>
</template>

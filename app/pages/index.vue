<script setup lang="ts">
import type { Component } from 'vue'

definePageMeta({
  colorMode: 'dark'
})

const { data: page } = await useAsyncData('index', () => queryCollection('content').first())
if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const title = page.value?.seo?.title || page.value?.title
const description = page.value?.seo?.description || page.value?.description

useSeoMeta({
  // The home title is the site name itself; no "· Moonlight" suffix.
  titleTemplate: '%s',
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

const heroTitle = computed(() => {
  const [primary = '', ...secondaryParts] = (page.value?.title ?? '').split('\n')

  return {
    primary,
    secondary: secondaryParts.join(' ').trim()
  }
})

const { enterMotion, scrollMotion, staggerMotion } = useMotionPresets()

/*
 * The hero shader pulls in the `shaders` library (about 2.5 MB of JS). It is imported dynamically so it is
 * its own chunk (not part of this page's chunk, which every NuxtLink to "/" prefetches), and only once the
 * page has loaded and the hero entrance animation is over (last item: delay 0.65 s + 0.6 s), so the download
 * never competes with first paint or with the hero text, which is the page's largest contentful paint.
 */
const HERO_ENTRANCE_MS = 1300
const heroShaders = shallowRef<Component>()

onMounted(() => {
  const load = () => import('~/components/HeroShaders.client.vue').then((module) => {
    heroShaders.value = module.default
  })
  const afterEntrance = () => window.setTimeout(() => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(load, { timeout: 1000 })
    else load()
  }, HERO_ENTRANCE_MS)

  if (document.readyState === 'complete') afterEntrance()
  else window.addEventListener('load', afterEntrance, { once: true })
})
</script>

<template>
  <div v-if="page">
    <!-- Hero -->
    <UPageHero
      :ui="{
        root: 'pb-24 sm:pb-32',
        container: 'relative z-10 lg:py-32',
        wrapper: 'flex flex-col items-center',
        title: 'sm:text-6xl lg:text-7xl xl:text-[80px] tracking-tighter leading-[1.05]',
        description: 'mt-5 max-w-xl mx-auto text-base sm:text-lg leading-relaxed text-default',
        links: 'gap-3'
      }"
    >
      <template #top>
        <!-- Mounted once the shader chunk has loaded, so the fade-in still covers its appearance. -->
        <Motion
          v-if="heroShaders"
          v-bind="staggerMotion(0)"
        >
          <component
            :is="heroShaders"
            class="absolute top-0 inset-x-0 opacity-15 h-full"
          />
        </Motion>

        <GradientGlow class="top-0 w-2/3 h-1/2" />
      </template>

      <template #headline>
        <Motion v-bind="enterMotion(0.2)">
          <UBadge
            color="neutral"
            variant="soft"
            :label="page.hero.headline"
            class="rounded-full px-3 py-1.5 gap-1.5 bg-white/5 backdrop-blur-sm"
          >
            <template #leading>
              <UChip
                inset
                standalone
                :ui="{ base: 'animate-pulse ring-0' }"
              />
            </template>
          </UBadge>
        </Motion>
      </template>

      <template #title>
        <Motion
          as="span"
          v-bind="enterMotion(0.35)"
          class="inline-block"
        >
          {{ heroTitle.primary }}
          <br v-if="heroTitle.secondary">
          <span
            v-if="heroTitle.secondary"
            class="animate-shimmer bg-size-[200%_auto] bg-clip-text text-transparent"
            :style="{
              backgroundImage: 'linear-gradient(135deg, var(--color-primary-400), var(--color-primary-300), var(--color-primary-200), var(--color-primary-100), var(--color-primary-200), var(--color-primary-300), var(--color-primary-400))',
              animationDuration: '10s'
            }"
          >
            {{ heroTitle.secondary }}
          </span>
        </Motion>
      </template>

      <template #description>
        <Motion
          as="span"
          v-bind="enterMotion(0.5)"
          class="inline-block"
        >
          {{ page.description }}
        </Motion>
      </template>

      <template #links>
        <Motion
          class="flex flex-wrap justify-center gap-6"
          v-bind="enterMotion(0.65)"
        >
          <UButton
            v-for="link in page.hero.links"
            :key="link.label"
            v-bind="link"
          />
        </Motion>
      </template>
    </UPageHero>

    <!-- Feeling -->
    <UPageSection
      id="feeling"
      orientation="horizontal"
      :ui="sectionUiWith({ root: 'py-24 sm:py-32 scroll-mt-(--ui-header-height)' })"
    >
      <template #headline>
        <Motion
          as="span"
          v-bind="scrollMotion()"
          class="inline-block"
        >
          {{ page.feeling.headline }}
        </Motion>
      </template>

      <template #title>
        <Motion
          as="span"
          v-bind="scrollMotion(0.1)"
          class="inline-block"
        >
          {{ page.feeling.title }}
        </Motion>
      </template>

      <template #description>
        <Motion
          as="span"
          v-bind="scrollMotion(0.2)"
          class="inline-block"
        >
          {{ page.feeling.description }}
        </Motion>
      </template>

      <div class="rounded-2xl border border-default bg-default">
        <Motion
          as="span"
          v-bind="scrollMotion(0.1)"
          class="inline-block"
        >
          <NuxtImg
            src="/assets/homepage_screenshot_0.png"
            :width="1200"
            :height="675"
            densities="1x"
            format="webp"
            quality="80"
            alt="Illustration"
            class="w-full rounded-lg"
            loading="lazy"
          />
        </Motion>
      </div>
    </UPageSection>

    <!-- Infrastructure -->
    <UPageSection
      id="infrastructure"
      orientation="horizontal"
      :reverse="true"
      :ui="sectionUiWith({ root: 'scroll-mt-(--ui-header-height)' })"
    >
      <template #headline>
        <Motion
          as="span"
          v-bind="scrollMotion()"
          class="inline-block"
        >
          {{ page.infrastructure.headline }}
        </Motion>
      </template>

      <template #title>
        <Motion
          as="span"
          v-bind="scrollMotion(0.1)"
          class="inline-block"
        >
          {{ page.infrastructure.title }}
        </Motion>
      </template>

      <template #description>
        <Motion
          as="span"
          v-bind="scrollMotion(0.2)"
          class="inline-block"
        >
          {{ page.infrastructure.description }}
        </Motion>
      </template>

      <div class="rounded-2xl border border-default bg-default">
        <Motion
          as="span"
          v-bind="scrollMotion(0.1)"
          class="inline-block"
        >
          <NuxtImg
            src="/assets/moonlight_content_0.png"
            :width="1200"
            :height="675"
            densities="1x"
            format="webp"
            quality="80"
            alt="Illustration"
            class="w-full rounded-lg"
            loading="lazy"
          />
        </Motion>
      </div>
    </UPageSection>

    <!-- Software -->
    <UPageSection
      id="software"
      :ui="sectionUiWith({ root: 'scroll-mt-(--ui-header-height)' })"
    >
      <template #headline>
        <Motion
          as="span"
          v-bind="scrollMotion()"
          class="inline-block"
        >
          {{ page.software.headline }}
        </Motion>
      </template>

      <template #title>
        <Motion
          as="span"
          v-bind="scrollMotion(0.1)"
          class="inline-block"
        >
          {{ page.software.title }}
        </Motion>
      </template>

      <template #description>
        <Motion
          as="span"
          v-bind="scrollMotion(0.2)"
          class="inline-block"
        >
          {{ page.software.description }}
        </Motion>
      </template>

      <ProjectGroups mode="software" />

      <div
        v-if="page.software.links?.length"
        class="mt-10 flex flex-wrap justify-center gap-4"
      >
        <UButton
          v-for="link in page.software.links"
          :key="link.label"
          v-bind="link"
        />
      </div>
    </UPageSection>

    <!-- CTA -->
    <UPageCTA
      variant="naked"
      :ui="{
        root: 'py-24 sm:py-32',
        container: 'max-w-3xl text-center',
        title: 'lg:text-5xl tracking-tighter whitespace-pre-line',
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
          {{ page.cta.title }}
        </Motion>
      </template>

      <template #description>
        <Motion
          as="span"
          v-bind="scrollMotion(0.1)"
          class="inline-block"
        >
          {{ page.cta.description }}
        </Motion>
      </template>

      <template #links>
        <Motion
          class="flex flex-col items-center justify-center gap-6"
          v-bind="scrollMotion(0.2)"
        >
          <UButton
            v-for="link in page.cta.links"
            :key="link.label"
            v-bind="link"
            size="xl"
          />
        </Motion>
      </template>
    </UPageCTA>
  </div>
</template>

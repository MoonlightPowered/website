<script setup lang="ts">
import UProseA from '@nuxt/ui/components/prose/A.vue'

/**
 * Markdown link renderer. `jd:<project>[:<fully.qualified.Class[$Inner]>[#member]]` hrefs are
 * resolved against the runtime javadocs URL at render time and open in a new tab; every other
 * link is rendered by Nuxt UI's own prose link. While javadocs are disabled (empty `javadocsUrl`) a `jd:` link renders
 * as its plain content, with no anchor, title or warning. Javadoc link texts are identifiers without break opportunities
 * (`CombatProfile.Builder#knockback(KnockbackFormula, Consumer)`), so they may break inside a word when they would overflow a narrow screen.
 */
const props = defineProps<{
  href?: string
  target?: '_blank' | '_parent' | '_self' | '_top' | (string & object) | null
  class?: unknown
}>()

const isJavadoc = computed(() => props.href?.startsWith('jd:') ?? false)

const { data: projects } = useProjects()
const { resolve, enabled } = useJavadocUrl()

const javadocUrl = computed(() => (isJavadoc.value && props.href ? resolve(props.href, projects.value) : null))

if (import.meta.dev && enabled && isJavadoc.value && !javadocUrl.value) {
  console.warn(`[ProseA] Unknown javadoc reference: ${props.href}`)
}
</script>

<template>
  <UProseA
    v-if="javadocUrl"
    :href="javadocUrl"
    target="_blank"
    :class="['wrap-break-word', props.class]"
  >
    <slot />
  </UProseA>
  <slot v-else-if="isJavadoc && !enabled" />
  <span
    v-else-if="isJavadoc"
    title="Unknown javadoc reference"
    :class="props.class"
  ><slot /></span>
  <UProseA
    v-else
    :href="props.href"
    :target="props.target"
    :class="props.class"
  >
    <slot />
  </UProseA>
</template>

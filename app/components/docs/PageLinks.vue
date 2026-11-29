<script setup lang="ts">
import { joinURL } from 'ufo'

/** Bottom block of the docs TOC: edit link, project GitHub, javadocs, Discord. */
const props = defineProps<{
  page: { stem: string, extension: string }
  project: Project
}>()

const { public: { docsEditUrl, discordUrl } } = useRuntimeConfig()
const { root: javadocRoot } = useJavadocUrl()

const links = computed(() => {
  const javadocs = javadocRoot(props.project)
  return [
    {
      icon: 'i-lucide-pencil',
      label: 'Edit this page',
      to: joinURL(docsEditUrl, `${props.page.stem}.${props.page.extension}`),
      target: '_blank'
    },
    props.project.repository && {
      icon: 'i-mdi-github',
      label: `${props.project.name} on GitHub`,
      to: `https://github.com/${props.project.repository}`,
      target: '_blank'
    },
    javadocs && {
      icon: 'i-mdi-code-braces',
      label: 'Javadocs',
      to: javadocs,
      target: '_blank'
    },
    {
      icon: 'i-mdi-discord',
      label: 'Discord',
      to: discordUrl,
      target: '_blank'
    }
  ].filter(link => !!link)
})
</script>

<template>
  <UPageLinks
    title="Resources"
    :links="links"
  />
</template>

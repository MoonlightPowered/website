<script setup lang="ts">
/**
 * Renders its content only while javadocs are enabled (runtime `javadocsUrl` is non-empty). For docs prose that
 * sends the reader to the hosted javadocs and would read wrongly without them.
 *
 * Block:  ::javadocs-only
 *         The [Javadocs](jd:selenium) list the full API.
 *         ::
 * Inline: :javadocs-only[See the [Javadocs](jd:selenium).]
 */
const { enabled } = useJavadocUrl()
</script>

<template>
  <slot v-if="enabled" />
</template>

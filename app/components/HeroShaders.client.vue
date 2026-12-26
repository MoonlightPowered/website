<script setup lang="ts">
import { Shader, Pixelate, Plasma, SineWave } from 'shaders/vue'

// The plasma fades into the page background, so both of its colors follow the color mode.
const colorMode = useColorMode()
const colors = computed(() => colorMode.value === 'dark'
  ? { a: '#31E3F0', b: '#09090b' }
  : { a: '#0891b2', b: '#ffffff' })
</script>

<template>
  <Shader>
    <Pixelate
      :gap="{
        type: 'map',
        curve: 0.35,
        source: 'idmmbhthud5inxgebqc',
        channel: 'alphaInverted',
        inputMax: 1,
        inputMin: 0,
        outputMax: 1,
        outputMin: 0.16
      }"
      :roundness="0.2"
      :scale="68"
      :transform="{ rotation: 180 }"
    >
      <Plasma
        :balance="57"
        :color-a="colors.a"
        :color-b="colors.b"
        :contrast="1.6"
        :density="3.3"
        :intensity="1.8"
        :visible="true"
      />
    </Pixelate>
    <SineWave
      id="idmmbhthud5inxgebqc"
      :amplitude="0.1"
      :position="{
        x: 0.5,
        y: 1
      }"
      :softness="0.8"
      :thickness="0.7"
      :visible="false"
    />
  </Shader>
</template>

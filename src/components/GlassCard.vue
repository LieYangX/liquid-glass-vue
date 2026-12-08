<script setup lang="ts">
import { computed } from 'vue'
import LiquidGlass from './LiquidGlass.vue'
import type { GlassMaterial, GlassOptics } from '../upstream/glass-layer'

const props = withDefaults(defineProps<{
  tint?: number | string
  blur?: number
  material?: GlassMaterial
  optics?: GlassOptics
}>(), { blur: 3, material: 'clear' })

const tint = computed(() => props.tint ?? .85)
const darkTint = computed(() => typeof props.tint === 'number' ? props.tint : .62)
const glass = computed<GlassOptics>(() => ({
  bendMode: 'radial',
  borderColor: '#000000', borderAlpha: 0, borderWidth: .95,
  outlineColor: '#000000', outlineAlpha: 0, outlineWidth: .1,
  frostMix: 1, frostEdge: 1, saturation: 1.5, refraction: 1,
  bendDepth: .7, bendCurve: 12, dispersion: 0, magnify: 0,
  light: 0, cursorLight: false, shadow: 0,
  ...props.optics,
  dark: {
    tintColor: '#282828', tint: darkTint.value,
    borderColor: props.optics?.borderColor ?? '#ffffff',
    borderAlpha: props.optics?.borderAlpha ?? .45,
    outlineColor: props.optics?.outlineColor ?? '#000000',
    outlineAlpha: props.optics?.outlineAlpha ?? .17,
    ...props.optics?.dark,
  },
}))
const fallback = computed(() => ({
  '--lg-card-tint': typeof tint.value === 'number' ? `rgb(255 255 255 / ${tint.value})` : tint.value,
  '--lg-card-dark': `color-mix(in srgb, ${glass.value.dark?.tintColor} ${(glass.value.dark?.tint ?? darkTint.value) * 100}%, transparent)`,
}))
</script>

<template>
  <LiquidGlass tag="section" class="lg-card" :style="fallback" :blur="blur" :tint="tint" :material="material" :optics="glass">
    <span class="lg-card-shadow" aria-hidden="true" />
    <slot />
  </LiquidGlass>
</template>

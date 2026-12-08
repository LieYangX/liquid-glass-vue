<script setup lang="ts">
import { ref, watch, watchEffect } from 'vue'
import { ensureGlassStyles } from '../upstream/glass-layer'
import { mountGlassLens } from '../upstream/glass-lens'

const props = defineProps<{ value?: string | number | null; disabled?: boolean }>()
const canvas = ref<HTMLCanvasElement>()
const sync = { current: null as ((slide: boolean) => void) | null }

watchEffect(onCleanup => {
  const target = canvas.value
  if (!target) return
  ensureGlassStyles(target.ownerDocument)
  const dispose = mountGlassLens(target, Boolean(props.disabled), sync)
  if (dispose) onCleanup(dispose)
}, { flush: 'post' })
watch(() => props.value, () => sync.current?.(true), { flush: 'post' })
</script>

<template>
  <canvas ref="canvas" class="lg-engine-canvas lg-lens-canvas" aria-hidden="true" />
</template>

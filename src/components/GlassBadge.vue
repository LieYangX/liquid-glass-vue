<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { mountGlassBadge } from '../upstream/glass-badge'
import { ensureGlassStyles } from '../upstream/glass-layer'

const props = withDefaults(defineProps<{ text?: string; speed?: number; tint?: number; dotColor?: string }>(), { speed: 0.4, tint: 0.82 })
const canvas = ref<HTMLCanvasElement>()
const label = ref<HTMLElement>()
const text = ref('')

watchEffect(onCleanup => {
  const element = label.value
  if (!element) return
  const readText = () => { text.value = props.text ?? element.textContent?.trim() ?? '' }
  readText()
  const observer = new MutationObserver(readText)
  observer.observe(element, { childList: true, characterData: true, subtree: true })
  onCleanup(() => observer.disconnect())
}, { flush: 'post' })

watchEffect(onCleanup => {
  const target = canvas.value
  if (!target || !text.value) return
  ensureGlassStyles(target.ownerDocument)
  const dispose = mountGlassBadge(target, text.value, { speed: props.speed, tint: props.tint, dotColor: props.dotColor })
  if (dispose) onCleanup(dispose)
}, { flush: 'post' })
</script>

<template>
  <span class="lg-badge" data-glass-host :style="{ '--glass-marquee-duration': speed > 0 ? `${2 / speed}s` : undefined, '--lg-dot': dotColor }">
    <canvas ref="canvas" class="lg-engine-canvas" aria-hidden="true" />
    <span ref="label" class="lg-sr"><slot>{{ props.text }}</slot></span>
    <span class="lg-badge-track" data-glass-fallback aria-hidden="true">
      <span v-if="speed > 0" class="lg-badge-marquee" data-glass-marquee>
        <span v-for="count in 4" :key="count">{{ text }}<i></i></span>
      </span>
      <span class="lg-badge-still" :class="{ 'lg-badge-paused': speed <= 0 }">{{ text }}</span>
    </span>
  </span>
</template>

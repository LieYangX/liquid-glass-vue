<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import LiquidGlass from './LiquidGlass.vue'

const props = withDefaults(defineProps<{
  orientation?: 'horizontal' | 'vertical'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loop?: boolean
  material?: 'clear' | 'tinted'
  tint?: number
}>(), { orientation: 'horizontal', size: 'md', loop: true, material: 'tinted' })
const activeIndex = ref(0)
provide('lg-button-group', {
  size: computed(() => props.size),
  disabled: computed(() => props.disabled),
  activeIndex,
})

function navigate(event: KeyboardEvent) {
  const vertical = props.orientation === 'vertical'
  const forward = vertical ? event.key === 'ArrowDown' : event.key === 'ArrowRight'
  const backward = vertical ? event.key === 'ArrowUp' : event.key === 'ArrowLeft'
  if (!forward && !backward && event.key !== 'Home' && event.key !== 'End') return
  const items = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('[data-lg-group-item]:not(:disabled):not([aria-disabled="true"])')]
  const index = items.indexOf(document.activeElement as HTMLButtonElement)
  if (!items.length || index < 0) return
  const last = items.length - 1
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? last
    : props.loop ? (index + (forward ? 1 : -1) + items.length) % items.length
      : Math.min(last, Math.max(0, index + (forward ? 1 : -1)))
  event.preventDefault()
  activeIndex.value = next
  items[next]?.focus()
}
</script>
<template>
  <LiquidGlass
    class="lg-button-group"
    :class="[`lg-group-${orientation}`, `lg-size-${size}`, `lg-material-${material}`]"
    :material="material"
    :tint="tint"
    :swell="true"
    role="toolbar"
    :aria-orientation="orientation"
    :aria-disabled="disabled || undefined"
    @keydown="navigate"
  ><slot /></LiquidGlass>
</template>

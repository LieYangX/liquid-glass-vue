<script setup lang="ts">
withDefaults(defineProps<{ orientation?: 'horizontal' | 'vertical'; size?: 'sm' | 'md' | 'lg'; disabled?: boolean; loop?: boolean; material?: 'clear' | 'tinted' }>(), { orientation: 'horizontal', size: 'md', loop: true, material: 'tinted' })
function navigate(event: KeyboardEvent) {
  const vertical = (event.currentTarget as HTMLElement).dataset.orientation === 'vertical'
  const forward = vertical ? event.key === 'ArrowDown' : event.key === 'ArrowRight'
  const backward = vertical ? event.key === 'ArrowUp' : event.key === 'ArrowLeft'
  if (!forward && !backward && event.key !== 'Home' && event.key !== 'End') return
  const items = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('button:not(:disabled),a[href]')]
  const index = items.indexOf(document.activeElement as HTMLElement)
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (index + (forward ? 1 : -1) + items.length) % items.length
  event.preventDefault(); items[next]?.focus()
}
</script>
<template><div class="lg-button-group" :class="[`lg-group-${orientation}`, `lg-size-${size}`, `lg-material-${material}`]" role="toolbar" :aria-orientation="orientation" :data-orientation="orientation" :aria-disabled="disabled" @keydown="navigate"><slot /></div></template>

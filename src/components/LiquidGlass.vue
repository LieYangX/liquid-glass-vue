<script setup lang="ts">
import { computed, ref, watch, watchEffect } from 'vue'
import { ensureGlassStyles, mountGlassLayer, type GlassDroplet, type GlassMaterial, type GlassOptics } from '../upstream/glass-layer'

const props = withDefaults(defineProps<{
  tag?: 'section' | 'div' | 'span' | 'button'
  blur?: number
  tint?: string | number
  backdrop?: string | HTMLElement | null
  revision?: number
  material?: GlassMaterial
  droplet?: GlassDroplet
  live?: boolean
  slack?: number | { x?: number; y?: number; fixedWidth?: boolean }
  except?: string
  trigger?: string
  swell?: boolean
  pull?: boolean
  disabled?: boolean
  pulse?: unknown
  pulseHold?: number
  restHeight?: number
  optics?: GlassOptics
}>(), { tag: 'div', blur: 0, droplet: 'none', material: 'clear', pull: true, swell: undefined, slack: 0 })

const canvas = ref<HTMLCanvasElement>()
const poke = { current: null as (() => void) | null }
const pulse = { current: null as (() => void) | null }
const nod = { current: null as (() => void) | null }
const optics = computed<GlassOptics>(() => {
  const value: GlassOptics = typeof props.tint === 'string'
    ? { ...props.optics, tintColor: props.tint }
    : { ...props.optics }
  if (props.material === 'clear' && value.dark?.tintColor === undefined) {
    value.dark = {
      ...value.dark,
      tintColor: '#34373d',
      tint: typeof props.tint === 'number' ? props.tint : 0.1,
    }
  }
  return value
})
const fallbackTint = computed(() => typeof props.tint === 'string' ? props.tint : '#fff')
const tune = {
  get current() {
    return { tint: typeof props.tint === 'number' ? props.tint : 0.6, blur: props.blur, optics: optics.value, restHeight: props.restHeight }
  },
}

watchEffect(onCleanup => {
  const target = canvas.value
  if (!target) return
  ensureGlassStyles(target.ownerDocument)
  const slack = props.slack
  const dispose = mountGlassLayer(target, {
    material: props.material, backdrop: props.backdrop, live: props.live,
    roomX: Math.max(0, typeof slack === 'number' ? slack : slack.x ?? 0),
    roomY: Math.max(0, typeof slack === 'number' ? slack : slack.y ?? 0),
    fixedWidth: typeof slack === 'object' && Boolean(slack.fixedWidth),
    except: props.except, trigger: props.trigger, disabled: props.disabled,
    swell: props.swell ?? props.tag === 'button', pull: props.pull,
  }, { get current() { return props.droplet } }, tune, { get current() { return props.pulseHold } }, poke, pulse, nod)
  if (dispose) onCleanup(dispose)
}, { flush: 'post' })

watch(() => [props.revision, props.droplet, tune.current], () => poke.current?.(), { flush: 'post', deep: true })
watch(() => props.droplet, (next, before) => {
  if (next !== 'none' && before !== 'none') nod.current?.()
}, { flush: 'post' })
watch(() => props.pulse, () => pulse.current?.(), { flush: 'post' })
</script>

<template>
  <component :is="tag" class="lg-surface" data-glass-host :disabled="tag === 'button' ? disabled : undefined"
    :style="{ '--lg-blur': `${blur}px`, '--lg-tint': fallbackTint }">
    <canvas ref="canvas" aria-hidden="true" class="lg-engine-canvas" />
    <slot />
  </component>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useId, watch } from 'vue'
import { drawTrack } from '../upstream/controls/glass/draw'
import { PRESS, pressedLens, saturate, sliderOptics, stepSpring } from '../upstream/controls/glass/physics'
import { useGlassCanvas } from '../lib/useGlassCanvas'

const value = defineModel<number>({ default: 50 })
const props = withDefaults(defineProps<{
  label?: string
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  name?: string
  color?: string
  theme?: 'light' | 'dark'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  showValue?: boolean
  restFrost?: number
  refraction?: number
  dispersion?: number
  rimIntensity?: number
  magnification?: number
  motionStretch?: number
  motionSmoothing?: number
  pressSpeed?: number
  pressBounce?: number
}>(), {
  label: 'Volume', min: 0, max: 100, step: 1, size: 'md', showValue: true, restFrost: 1,
  refraction: 37, dispersion: 0.12, rimIntensity: 0.55, magnification: 0,
  motionStretch: 3, motionSmoothing: 30, pressSpeed: PRESS.omega, pressBounce: 1 - PRESS.zeta,
})
const id = useId()
const area = ref<HTMLElement>()
const input = ref<HTMLInputElement>()
const areaWidth = ref(0)
const track = 32
const lensSize = { w: 245, h: 120 }
const restSize = { w: 132, h: 68 }
const margin = { x: 80, top: 80, bottom: 220 }
const trackHeights = { sm: 8, md: 12, lg: 18, xl: 26 }
const pressLead = 22
const unit = computed(() => trackHeights[props.size] / track)
const areaHeight = computed(() => restSize.h * unit.value + 8)
const length = computed(() => Math.max(areaWidth.value / unit.value, 1))
const fraction = computed(() => props.max > props.min ? saturate((value.value - props.min) / (props.max - props.min)) : 0)
const canvasWidth = computed(() => areaWidth.value + margin.x * 2 * unit.value)
const canvasHeight = computed(() => (margin.top + margin.bottom) * unit.value)
const position = { x: fraction.value, v: 0 }
const pressure = { x: 0, v: 0 }
let stretch = 0
let drag: { id: number; start: number; from: number; before: number; moved: boolean } | undefined
let resize: ResizeObserver | undefined

function glassCenter() {
  const lens = pressedLens(pressure.x, restSize, lensSize, props.restFrost, {
    ...sliderOptics, refraction: props.refraction, dispersion: props.dispersion,
    rimIntensity: props.rimIntensity, magnification: props.magnification,
  })
  const press = saturate(pressure.x)
  const inset = lens.hx * (1 - 0.44 * press)
  return { lens, x: Math.min(length.value - inset, Math.max(inset, position.x * length.value - pressLead * press)) }
}

const { canvas, ready, invalidate } = useGlassCanvas(() => ({
  width: canvasWidth.value, height: canvasHeight.value, unit: unit.value, cursorLight: true,
  step(dt, reduced) {
    if (reduced) {
      position.x = fraction.value
      pressure.x = Number(Boolean(drag))
      position.v = pressure.v = stretch = 0
      return false
    }
    const moving = stepSpring(position, fraction.value, Math.max(props.motionSmoothing, 0.01), 1, dt)
    const targetStretch = Math.max(-0.04, Math.min(0.04, position.v * length.value * 3e-5 * props.motionStretch))
    stretch += (targetStretch - stretch) * Math.min(1, dt * 18)
    const damping = Math.min(1, Math.max(0.05, 1 - props.pressBounce))
    const pressing = stepSpring(pressure, Number(Boolean(drag)), Math.max(props.pressSpeed, 0.01), damping, dt)
    return moving || pressing || Math.abs(stretch) > 1e-4
  },
  draw(background, _, tokens) {
    const scale = unit.value
    drawTrack(background, {
      x: margin.x * scale, y: margin.top * scale, length: areaWidth.value, height: track * scale,
      fillEnd: (margin.x + position.x * length.value) * scale, track: tokens.track, accent: props.color ?? tokens.accent,
    })
    const { lens, x } = glassCenter()
    return {
      ...lens, x: margin.x + x, y: margin.top, stretchX: 1 + Math.abs(stretch),
      stretchY: 1 - Math.abs(stretch) * 0.45, shiftX: stretch * -60, frostCenter: '#ffffff', frostEdge: '#e9ebef',
    }
  },
}))

function setFraction(next: number) {
  if (props.max <= props.min) return
  const control = input.value
  if (!control) return
  control.valueAsNumber = props.min + saturate(next) * (props.max - props.min)
  value.value = control.valueAsNumber
}

function down(event: PointerEvent) {
  if (event.button !== 0 || props.disabled || drag || !areaWidth.value) return
  const target = event.currentTarget as HTMLElement
  target.setPointerCapture(event.pointerId)
  const offset = event.clientX - target.getBoundingClientRect().left
  const { lens, x } = glassCenter()
  const before = value.value
  const from = Math.abs(offset / unit.value - x) > lens.hx + 8 ? offset / areaWidth.value : fraction.value
  drag = { id: event.pointerId, start: event.clientX, from, before, moved: false }
  if (Math.abs(offset / unit.value - x) > lens.hx + 8) setFraction(from)
  input.value?.focus({ preventScroll: true })
  event.preventDefault()
  invalidate()
}

function move(event: PointerEvent) {
  if (!drag || drag.id !== event.pointerId || !areaWidth.value) return
  const delta = event.clientX - drag.start
  if (Math.abs(delta) > 3) drag.moved = true
  setFraction(drag.from + delta / areaWidth.value)
  invalidate()
}

function end(event: PointerEvent) {
  if (!drag || drag.id !== event.pointerId) return
  if (event.type === 'pointercancel' && !drag.moved) setFraction((drag.before - props.min) / (props.max - props.min))
  drag = undefined
  invalidate()
}

watch(() => props.disabled, disabled => {
  if (!disabled) return
  drag = undefined
  invalidate()
})
onMounted(() => {
  const target = area.value
  if (!target) return
  const measure = () => { areaWidth.value = target.offsetWidth }
  measure()
  resize = new ResizeObserver(measure)
  resize.observe(target)
})
onUnmounted(() => resize?.disconnect())
</script>

<template>
  <div class="lg-range-field" :data-theme="theme" :data-disabled="disabled ? '' : undefined">
    <div v-if="label || showValue" class="lg-range-heading">
      <label :for="id">{{ label }}</label><span v-if="showValue">{{ Math.round(value) }}</span>
    </div>
    <div class="lg-range-row">
      <slot name="start-icon" />
      <div ref="area" class="lg-range" :data-renderer="ready ? 'webgl2' : 'css'"
        :style="{ height: `${areaHeight}px`, '--lg-position': `${fraction * 100}%`, '--lg-accent': color, '--lg-track-height': `${track * unit}px`, '--lg-thumb-width': `${restSize.w * unit}px`, '--lg-thumb-height': `${restSize.h * unit}px` }"
        @pointerdown="down" @pointermove="move" @pointerup="end" @pointercancel="end" @lostpointercapture="end">
        <span class="lg-track" aria-hidden="true"><span class="lg-fill"></span><span class="lg-thumb"></span></span>
        <canvas ref="canvas" class="lg-control-canvas" aria-hidden="true"
          :style="{ left: `${-margin.x * unit}px`, top: `${areaHeight / 2 - margin.top * unit}px`, width: `${canvasWidth}px`, height: `${canvasHeight}px` }" />
        <input :id="id" ref="input" v-model.number="value" class="lg-sr" type="range" :aria-label="label || 'Value'"
          :min="min" :max="max" :step="step" :name="name" :disabled="disabled" />
      </div>
      <slot name="end-icon" />
    </div>
  </div>
</template>

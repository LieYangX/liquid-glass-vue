<script setup lang="ts">
import { computed, useId, watch } from 'vue'
import { drawTrack, scaleOptics } from '../upstream/controls/glass/draw'
import { PRESS, pressedLens, saturate, sliderOptics, stepSpring } from '../upstream/controls/glass/physics'
import { useGlassCanvas } from '../lib/useGlassCanvas'

const checked = defineModel<boolean>({ default: false })
const props = withDefaults(defineProps<{
  label?: string
  description?: string
  theme?: 'light' | 'dark'
  color?: string
  size?: 'sm' | 'md' | 'lg'
  labelSide?: 'left' | 'right'
  disabled?: boolean
  name?: string
  lensScale?: number
  refraction?: number
  knobBounce?: number
}>(), { label: 'Notifications', size: 'md', labelSide: 'right', lensScale: 1.55, refraction: 26, knobBounce: 0.3 })
const id = useId()
const track = { width: 137, height: 60 }
const knob = { w: 81, h: 51 }
const margin = { x: 60, top: 50, bottom: 130 }
const padding = (track.height - knob.h) / 2
const travel = track.width - knob.w - padding * 2
const heights = { sm: 22, md: 28, lg: 36 }
const flick = { speed: 0.11, window: 80 }
const unit = computed(() => heights[props.size] / track.height)
const width = computed(() => track.width * unit.value)
const height = computed(() => track.height * unit.value)
const canvasWidth = computed(() => (track.width + margin.x * 2) * unit.value)
const canvasHeight = computed(() => (track.height + margin.top + margin.bottom) * unit.value)
const position = { x: Number(checked.value), v: 0 }
const pressure = { x: 0, v: 0 }
let dragPosition: number | null = null
let drag: { id: number; start: number; from: number; moved: boolean; trail: { x: number; time: number }[] } | undefined
let handledPointerClick = false
let handledAt = -Infinity

const { canvas, ready, invalidate } = useGlassCanvas(() => ({
  width: canvasWidth.value, height: canvasHeight.value, unit: unit.value, cursorLight: true,
  step(dt, reduced) {
    const target = dragPosition ?? Number(checked.value)
    const pressed = Boolean(drag)
    if (reduced) {
      position.x = target
      position.v = 0
      pressure.x = Number(pressed)
      pressure.v = 0
      return false
    }
    const travelling = dragPosition === null && Math.abs(position.x - target) > 0.08
    const moving = dragPosition === null
      ? stepSpring(position, target, 15, 1 - props.knobBounce, dt)
      : stepSpring(position, target, 40, 1, dt)
    const pressing = stepSpring(pressure, Number(pressed || travelling), PRESS.omega, PRESS.zeta, dt)
    return moving || pressing
  },
  draw(background, _, tokens) {
    const scale = unit.value
    drawTrack(background, {
      x: margin.x * scale, y: (margin.top + track.height / 2) * scale, length: width.value, height: height.value,
      fillEnd: (margin.x + track.width) * scale, track: tokens.track, accent: props.color ?? tokens.accent,
      fillOpacity: saturate(position.x),
    })
    const optics = { ...scaleOptics(sliderOptics, knob.h * props.lensScale / 120), refraction: props.refraction, cornerRadius: 999 }
    const lens = pressedLens(pressure.x, knob, { w: knob.w * props.lensScale, h: knob.h * props.lensScale }, 1, optics)
    return {
      ...lens, x: margin.x + padding + knob.w / 2 + position.x * travel, y: margin.top + track.height / 2,
      stretchX: 1, stretchY: 1, shiftX: 0, frostCenter: '#ffffff', frostEdge: '#e9ebef',
    }
  },
}))

function down(event: PointerEvent) {
  if (props.disabled || event.button !== 0 || drag) return
  const button = event.currentTarget as HTMLButtonElement
  button.setPointerCapture(event.pointerId)
  drag = { id: event.pointerId, start: event.clientX, from: Number(checked.value), moved: false, trail: [{ x: event.clientX, time: event.timeStamp }] }
  handledPointerClick = false
  invalidate()
}

function move(event: PointerEvent) {
  if (!drag || drag.id !== event.pointerId) return
  const delta = event.clientX - drag.start
  drag.trail.push({ x: event.clientX, time: event.timeStamp })
  while (drag.trail.length > 2 && event.timeStamp - drag.trail[0].time > flick.window) drag.trail.shift()
  if (!drag.moved && Math.abs(delta) < 3) return
  drag.moved = true
  dragPosition = saturate(drag.from + delta / (travel * unit.value))
  invalidate()
}

function end(event: PointerEvent) {
  if (!drag || drag.id !== event.pointerId) return
  if (event.type === 'pointerup' && !props.disabled) {
    const first = drag.trail[0]
    const elapsed = event.timeStamp - first.time
    const speed = elapsed > 0 && elapsed <= flick.window * 2 ? (event.clientX - first.x) / elapsed : 0
    checked.value = drag.moved ? (Math.abs(speed) >= flick.speed ? speed > 0 : (dragPosition ?? 0) > 0.5) : !checked.value
    handledPointerClick = true
    handledAt = event.timeStamp
  }
  cancel()
}

function cancel() {
  drag = undefined
  dragPosition = null
  invalidate()
}

function click(event: MouseEvent) {
  if (handledPointerClick && event.detail > 0 && event.timeStamp - handledAt < 100) {
    handledPointerClick = false
    return
  }
  checked.value = !checked.value
}

watch(() => props.disabled, disabled => { if (disabled) cancel() })
</script>

<template>
  <span class="lg-switch-field" :data-theme="theme" :data-label-side="labelSide">
    <button :id="id" class="lg-switch" :data-renderer="ready ? 'webgl2' : 'css'" type="button" role="switch"
      :aria-label="label || undefined" :aria-describedby="description ? `${id}-description` : undefined"
      :aria-checked="checked" :disabled="disabled" :style="{ width: `${width}px`, height: `${height}px`, '--lg-accent': color }"
      @pointerdown="down" @pointermove="move" @pointerup="end" @pointercancel="end" @lostpointercapture="end" @click="click">
      <span class="lg-knob" aria-hidden="true"></span>
      <canvas ref="canvas" class="lg-control-canvas" aria-hidden="true"
        :style="{ left: `${-margin.x * unit}px`, top: `${-margin.top * unit}px`, width: `${canvasWidth}px`, height: `${canvasHeight}px` }" />
    </button>
    <input v-if="checked && name" type="hidden" :name="name" value="on" :disabled="disabled" />
    <label v-if="label || description" :for="id" class="lg-control-label">
      <span v-if="label">{{ label }}</span><small v-if="description" :id="`${id}-description`">{{ description }}</small>
    </label>
  </span>
</template>

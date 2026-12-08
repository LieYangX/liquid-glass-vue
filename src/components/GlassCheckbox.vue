<script setup lang="ts">
import { computed } from 'vue'
import { roundRect, scaleOptics } from '../upstream/controls/glass/draw'
import { PRESS, pressedLens, saturate, sliderOptics, stepSpring } from '../upstream/controls/glass/physics'
import { useGlassCanvas } from '../lib/useGlassCanvas'

const checked = defineModel<boolean>({ default: true })
const props = withDefaults(defineProps<{
  label?: string
  description?: string
  theme?: 'light' | 'dark'
  color?: string
  shape?: 'rounded' | 'circle'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  name?: string
  swell?: number
}>(), { label: 'Remember this device', shape: 'rounded', size: 'md', swell: 1.18 })
const sizes = { sm: 18, md: 22, lg: 28 }
const margin = { x: 40, top: 40, bottom: 120 }
const box = 100
const cap = 1.2
const pixels = computed(() => sizes[props.size])
const unit = computed(() => pixels.value / box)
const radius = computed(() => props.shape === 'circle' ? 50 : 30)
const width = computed(() => (box + margin.x * 2) * unit.value)
const height = computed(() => (box + margin.top + margin.bottom) * unit.value)
const fill = { x: Number(checked.value), v: 0 }
const pressure = { x: 0, v: 0 }
let pressed = false

const { canvas, ready, invalidate } = useGlassCanvas(() => ({
  width: width.value, height: height.value, unit: unit.value, cursorLight: true,
  step(dt, reduced) {
    const down = Number(pressed && !props.disabled)
    const on = Number(checked.value)
    if (reduced) {
      fill.x = on
      pressure.x = down
      fill.v = pressure.v = 0
      return false
    }
    const filling = stepSpring(fill, on, 18, 1, dt)
    const pressing = stepSpring(pressure, down, PRESS.omega, PRESS.zeta, dt)
    return filling || pressing
  },
  draw(background, _, tokens) {
    const left = margin.x * unit.value
    const top = margin.top * unit.value
    const width = pixels.value
    roundRect(background, left, top, width, width, radius.value * unit.value)
    background.fillStyle = tokens.well
    background.fill()
    const progress = saturate(fill.x)
    if (progress > 0) {
      background.save()
      background.globalAlpha = progress
      background.fillStyle = props.color ?? tokens.accent
      background.fill()
      drawMark(background, progress, left + width / 2, top + width / 2, width)
      background.restore()
    }
    const scaled = scaleOptics(sliderOptics, box * cap * props.swell / 120)
    const rest = box * cap
    const pressedSize = rest * props.swell
    const lens = pressedLens(pressure.x, { w: rest, h: rest }, { w: pressedSize, h: pressedSize }, 0, {
      ...scaled, restRefraction: scaled.refraction * 0.55, cornerRadius: radius.value * cap * props.swell,
    })
    lens.radius = radius.value * (lens.hy / (box / 2))
    return { ...lens, x: margin.x + box / 2, y: margin.top + box / 2, stretchX: 1, stretchY: 1, shiftX: 0 }
  },
}))

function drawMark(context: CanvasRenderingContext2D, progress: number, centerX: number, centerY: number, width: number) {
  if (progress <= 0.02) return
  const points = [[-0.27, 0.02], [-0.08, 0.2], [0.29, -0.2]]
    .map(([x, y]) => [centerX + x * width, centerY + y * width])
  const length = Math.hypot(points[1][0] - points[0][0], points[1][1] - points[0][1])
    + Math.hypot(points[2][0] - points[1][0], points[2][1] - points[1][1])
  context.strokeStyle = '#fff'
  context.lineWidth = width * 0.13
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.setLineDash([length, length])
  context.lineDashOffset = length * (1 - progress)
  context.beginPath()
  context.moveTo(points[0][0], points[0][1])
  context.lineTo(points[1][0], points[1][1])
  context.lineTo(points[2][0], points[2][1])
  context.stroke()
}

function press() { pressed = !props.disabled; invalidate() }
function release() { pressed = false; invalidate() }
</script>

<template>
  <label class="lg-checkbox-field" :data-theme="theme" :data-disabled="disabled ? '' : undefined">
    <span class="lg-checkbox" :data-renderer="ready ? 'webgl2' : 'css'"
      :style="{ width: `${pixels}px`, height: `${pixels}px`, borderRadius: `${radius * unit}px`, '--lg-accent': color }"
      @pointerdown="press" @pointerup="release" @pointerleave="release" @pointercancel="release">
      <input v-model="checked" type="checkbox" :name="name" :disabled="disabled" :aria-label="label || 'Checkbox'" />
      <span class="lg-checkbox-fallback" aria-hidden="true"></span>
      <canvas ref="canvas" class="lg-control-canvas" aria-hidden="true"
        :style="{ left: `${-margin.x * unit}px`, top: `${-margin.top * unit}px`, width: `${width}px`, height: `${height}px` }" />
    </span>
    <span v-if="label || description" class="lg-control-label">
      <span v-if="label">{{ label }}</span><small v-if="description">{{ description }}</small>
    </span>
  </label>
</template>

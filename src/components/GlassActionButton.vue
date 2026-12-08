<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import LiquidGlass from './LiquidGlass.vue'
import { ArrowRightIcon, CheckIcon } from './staticIcons'
import { sweepFrom, sweepPage, type SweepOptions } from '../upstream/glass-sweep'

type ActionSweep = Pick<SweepOptions, 'colors' | 'from' | 'tune'> & { change?: () => unknown }
const props = withDefaults(defineProps<{
  onAction: () => unknown
  onActionError?: (error: unknown) => void
  pendingLabel?: string
  successLabel?: string
  errorLabel?: string
  resetAfter?: number
  resetKey?: unknown
  material?: 'clear' | 'tinted'
  tint?: number
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  sweep?: boolean | ActionSweep
}>(), { resetAfter: 0, material: 'clear', size: 'md', disabled: false, sweep: false })
const emit = defineEmits<{ error: [error: unknown]; success: [] }>()
const state = ref<'idle' | 'pending' | 'success'>('idle')
const failed = ref(false)
const touched = ref(false)
const landed = ref(0)
const sizer = ref<HTMLElement>()
const labelWidth = ref<number>()
let measure: ResizeObserver | undefined
let generation = 0
const sizes = {
  sm: { height: 32, padding: 16, apart: 52, merged: 30 },
  md: { height: 40, padding: 20, apart: 65, merged: 36 },
  lg: { height: 48, padding: 24, apart: 78, merged: 42 },
}
const dimensions = computed(() => sizes[props.size])
const label = computed(() => state.value === 'pending' ? props.pendingLabel : state.value === 'success' ? props.successLabel : failed.value ? props.errorLabel : undefined)
const letters = computed(() => label.value === undefined ? [] : Array.from(label.value))
const pulseHold = computed(() => Math.max(0.54, 0.25 + Math.max(0, letters.value.length - 1) * 0.01) + 0.6)

onMounted(() => {
  const element = sizer.value
  if (!element) return
  const read = () => { labelWidth.value = element.offsetWidth }
  read()
  measure = new ResizeObserver(read)
  measure.observe(element)
})

watch(() => props.resetKey, () => {
  generation++
  state.value = 'idle'
  failed.value = false
})
watch(() => [state.value, props.resetAfter] as const, ([next, delay], _, onCleanup) => {
  if (next !== 'success' || delay <= 0) return
  const timer = setTimeout(() => { state.value = 'idle' }, delay)
  onCleanup(() => clearTimeout(timer))
})
onBeforeUnmount(() => {
  generation++
  measure?.disconnect()
})

function run(event: MouseEvent) {
  if (props.disabled || state.value !== 'idle') return
  const attempt = ++generation
  const host = event.currentTarget as HTMLButtonElement
  touched.value = true
  failed.value = false
  state.value = 'pending'
  const work = Promise.resolve().then(() => props.onAction())
  const land = () => {
    if (attempt !== generation) return
    state.value = 'success'
    landed.value++
    emit('success')
  }
  const fail = (error: unknown) => {
    if (attempt !== generation) return
    state.value = 'idle'
    failed.value = true
    props.onActionError?.(error)
    emit('error', error)
  }
  const turn = props.sweep === true ? {} : props.sweep
  if (!turn) {
    void work.then(land, fail)
    return
  }
  const origin = sweepFrom(host, turn.from)
  if (props.material === 'clear') origin.under = null
  const change = async () => {
    if (attempt !== generation) return
    land()
    const result = turn.change?.()
    await nextTick()
    return result
  }
  if (sweepPage({ ...origin, colors: turn.colors, tune: turn.tune, work, change })) void work.catch(fail)
  else void work.then(change, fail).catch(fail)
}
</script>

<template>
  <LiquidGlass tag="button" type="button" class="lg-action-button" :data-size="size" :data-material="material"
    :data-state="state" data-glass-tempo="quick" :material="material" :tint="tint" :disabled="disabled"
    :droplet="state === 'idle' ? 'apart' : 'merged'" :pulse="landed" :pulse-hold="pulseHold"
    :aria-busy="state === 'pending'" :aria-disabled="state !== 'idle' || undefined"
    :style="{ '--lg-action-height': `${dimensions.height}px`, '--lg-action-padding': `${dimensions.padding}px`, '--lg-action-end': `${dimensions.merged}px` }"
    @click="run">
    <span class="lg-action-label" aria-hidden="true" :style="{ width: labelWidth === undefined ? undefined : `${labelWidth}px` }">
      <span ref="sizer" class="lg-action-size">{{ label }}<slot v-if="label === undefined" /></span>
      <span :key="label ?? state" :data-glass-in="touched && label === undefined ? '' : undefined">
        <template v-if="label === undefined"><slot /></template>
        <span v-for="(letter, index) in letters" v-else :key="index" :data-glass-letter="touched ? '' : undefined" :style="{ '--glass-c': index }">{{ letter }}</span>
      </span>
    </span>
    <span class="lg-action-spacer" aria-hidden="true" :style="{ width: `${state === 'idle' ? dimensions.apart - dimensions.merged : 0}px` }"></span>
    <span v-if="state === 'idle'" class="lg-action-divider" data-glass-fallback aria-hidden="true"></span>
    <span class="lg-action-mark" data-glass-drop aria-hidden="true">
      <span :key="state" class="lg-action-icon" :data-glass-in="touched ? '' : undefined">
        <span v-if="state === 'pending'" class="lg-spinner" data-glass-spin></span>
        <CheckIcon v-else-if="state === 'success'" />
        <slot v-else name="icon"><ArrowRightIcon /></slot>
      </span>
    </span>
    <span class="lg-sr"><slot /></span>
    <span class="lg-sr" role="status">{{ label }}</span>
  </LiquidGlass>
</template>

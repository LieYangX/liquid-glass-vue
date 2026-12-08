<script setup lang="ts">
import { computed, defineComponent, h, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { bandOf, markPath, mountGlassSlide, REST, type GlassSlideSize, type GlassSlideState, type SlideController } from '../upstream/glass-slide'
import { ensureGlassStyles } from '../upstream/glass-layer'

const props = withDefaults(defineProps<{
  label?: string
  onConfirm: () => unknown
  onConfirmError?: (error: unknown) => void
  pendingLabel?: string
  successLabel?: string
  errorLabel?: string
  threshold?: number
  resetAfter?: number
  shimmer?: boolean
  hint?: boolean
  disabled?: boolean
  size?: GlassSlideSize
  fill?: boolean
  fillClassName?: string
  mirror?: boolean
}>(), { threshold: 0.9, resetAfter: 0, shimmer: true, hint: true, size: 'md', fill: true })
const emit = defineEmits<{ error: [error: unknown]; success: [] }>()
const root = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const instruction = ref<HTMLElement>()
const slotText = ref('')
const state = ref<GlassSlideState>('idle')
const failed = ref(false)
const controller = { current: null as SlideController | null }
let alive = true
let dispose: (() => void) | undefined
let observer: MutationObserver | undefined

const title = computed(() => props.label ?? (slotText.value || 'Slide to confirm'))
const text = computed(() => failed.value ? props.errorLabel ?? title.value : title.value)
const shimmers = computed(() => props.shimmer && !failed.value && !props.disabled)
const status = computed(() => state.value === 'pending' ? props.pendingLabel ?? 'Processing' : state.value === 'success' ? props.successLabel ?? 'Done' : '')
const lastStatus = ref('')
const fillClass = computed(() => props.fillClassName ?? 'lg-slide-accent')
const band = computed(() => bandOf(text.value.length))

const SlideMark = defineComponent({
  props: { done: Boolean },
  setup(markProps) {
    return () => h('svg', {
      viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': 2.25,
    }, [h('path', { d: markPath(Number(markProps.done)), 'data-glass-slide': markProps.done ? undefined : 'ink' })])
  },
})

async function run() {
  if (!alive || state.value !== 'idle' || props.disabled) return
  failed.value = false
  state.value = 'pending'
  try {
    await props.onConfirm()
    if (!alive) return
    state.value = 'success'
    emit('success')
  } catch (error) {
    if (!alive) return
    state.value = 'idle'
    failed.value = true
    controller.current?.unlock()
    props.onConfirmError?.(error)
    emit('error', error)
  }
}

watch(status, next => { if (next) lastStatus.value = next })
watch([state, shimmers], () => controller.current?.wake(), { flush: 'post' })
watch(() => [state.value, props.resetAfter] as const, ([next, delay], _, onCleanup) => {
  if (next !== 'success' || delay <= 0) return
  const timer = setTimeout(() => {
    state.value = 'idle'
    controller.current?.unlock()
  }, delay)
  onCleanup(() => clearTimeout(timer))
})

onMounted(() => {
  const element = instruction.value
  if (element) {
    const read = () => { slotText.value = element.textContent?.trim() ?? '' }
    read()
    observer = new MutationObserver(read)
    observer.observe(element, { childList: true, characterData: true, subtree: true })
  }
  if (!root.value || !canvas.value) return
  ensureGlassStyles(root.value.ownerDocument)
  dispose = mountGlassSlide(root.value, canvas.value, {
    get current() {
      return { run, threshold: props.threshold, hint: props.hint, disabled: props.disabled, state: state.value, fill: props.fill, mirror: props.mirror, shimmers: shimmers.value }
    },
  }, controller)
})
onBeforeUnmount(() => {
  alive = false
  observer?.disconnect()
  dispose?.()
})
</script>

<template>
  <div ref="root" class="lg-slide" :data-size="size" :data-state="state" data-glass-host
    :data-disabled="disabled ? '' : undefined" :data-mirror="mirror ? '' : undefined" :data-fill="fill ? '' : undefined"
    role="slider" :tabindex="disabled ? -1 : 0" :aria-label="title" aria-valuemin="0" aria-valuemax="100"
    aria-valuenow="0" :aria-valuetext="status || undefined" :aria-busy="state === 'pending'" :aria-disabled="disabled || state !== 'idle'">
    <span ref="instruction" hidden><slot /></span>
    <canvas ref="canvas" class="lg-engine-canvas lg-slide-canvas" aria-hidden="true" />
    <span data-glass-slide="track" aria-hidden="true">
      <span data-glass-slide="bed" :style="{ clipPath: REST }"></span>
      <span data-glass-slide="done" :class="fillClass"></span>
      <span data-glass-slide="status"><span :key="lastStatus" data-glass-in>{{ lastStatus }}</span></span>
    </span>
    <span data-glass-slide="label" :class="{ 'lg-slide-error': failed }" aria-hidden="true">
      <span v-if="shimmers" class="lg-slide-shimmer">
        <span>{{ text }}</span>
        <span data-glass-slide="band" :style="band"><span>{{ text }}</span></span>
      </span>
      <template v-else>{{ text }}</template>
    </span>
    <span data-glass-slide="fill" :class="fillClass" :style="{ clipPath: REST }" aria-hidden="true">
      <span data-glass-slide="copy">{{ text }}</span>
    </span>
    <span data-glass-slide="thumb" aria-hidden="true">
      <span data-glass-slide="disc"></span>
      <span data-glass-slide="mark"><span data-glass-slide="glyph"><slot name="icon"><SlideMark /></slot></span></span>
      <span data-glass-slide="spinner"><span class="lg-spinner" data-glass-spin></span></span>
      <span data-glass-slide="check"><SlideMark done /></span>
    </span>
    <span role="status" class="lg-sr">{{ status || (failed ? props.errorLabel : '') }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, useId, watch } from 'vue'
import type { GlassTempo } from '../upstream/engine'
import { createMorph, ensurePopupStyles, type GlassPopupFrom, type GlassPopupOpening } from '../upstream/glass-popup'

const props = withDefaults(defineProps<{
  label: string
  popupRole: 'dialog' | 'menu' | 'listbox'
  disabled?: boolean
  closeOnOutside?: boolean
  opening?: GlassPopupOpening
  from?: GlassPopupFrom
  over?: 'center' | 'edge'
  side?: 'top' | 'bottom' | 'left' | 'right'
  sideOffset?: number
  matchWidth?: boolean
  tempo?: GlassTempo
  triggerId?: string
  triggerRole?: 'menuitem'
  itemIndex?: number
  triggerClass?: string
  panelClass?: string
}>(), { opening: 'stretch', from: 'top', side: 'bottom', closeOnOutside: true })

const open = defineModel<boolean>({ default: false })
const closing = ref(false)
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const anchorCanvas = ref<HTMLCanvasElement | null>(null)
const panel = ref<HTMLElement | null>(null)
const panelCanvas = ref<HTMLCanvasElement | null>(null)
const hold = ref<HTMLElement | null>(null)
const shadow = ref<HTMLElement | null>(null)
const panelId = useId()
const popup = computed(() => createMorph(props.matchWidth, props.opening, props.from))
const letters = computed(() => Array.from(props.label))
const actualSide = ref(props.side)
const shift = ref(0)
const panelStyle = computed(() => ({
  '--lg-popup-offset': `${props.sideOffset ?? (props.over ? 0 : 12)}px`,
  '--lg-popup-shift': `${shift.value}px`,
}))

watch([popup, anchorCanvas], ([renderer, canvas], _, cleanup) => {
  if (!canvas) return
  ensurePopupStyles(canvas.ownerDocument)
  renderer.setTempo(props.tempo)
  cleanup(renderer.setTrigger(canvas))
}, { flush: 'post' })

watch([popup, panelCanvas, hold, shadow], ([renderer, canvas, holdElement, shadowElement], _, cleanup) => {
  if (!canvas || !holdElement || !shadowElement) return
  cleanup(renderer.setPanel(canvas, holdElement, shadowElement))
}, { flush: 'post' })

watch(() => props.tempo, tempo => popup.value.setTempo(tempo))
watch(open, value => { closing.value = !value && !!panel.value }, { flush: 'sync' })

watch(open, (value, _, cleanup) => {
  if (value || !closing.value) return
  const closingElement = panel.value
  if (!closingElement) {
    closing.value = false
    return
  }
  let active = true
  const finish = () => {
    if (active && !open.value) closing.value = false
  }
  const animations = [...(hold.value?.getAnimations() ?? []), ...closingElement.getAnimations()]
  const guard = window.setTimeout(finish, 4000)
  void Promise.allSettled(animations.map(animation => animation.finished)).then(finish)
  cleanup(() => {
    active = false
    window.clearTimeout(guard)
  })
}, { flush: 'post' })

function place() {
  if (!open.value || !trigger.value || !panel.value) return
  const anchor = trigger.value.getBoundingClientRect()
  const width = panel.value.offsetWidth
  const height = panel.value.offsetHeight
  const offset = props.sideOffset ?? (props.over ? 0 : 12)
  const viewport = document.documentElement
  let side = props.side
  if (!props.over) {
    if (side === 'bottom' && anchor.bottom + offset + height > viewport.clientHeight && anchor.top > viewport.clientHeight - anchor.bottom) side = 'top'
    if (side === 'top' && anchor.top - offset - height < 0 && anchor.top < viewport.clientHeight - anchor.bottom) side = 'bottom'
    if (side === 'right' && anchor.right + offset + width > viewport.clientWidth && anchor.left > viewport.clientWidth - anchor.right) side = 'left'
    if (side === 'left' && anchor.left - offset - width < 0 && anchor.left < viewport.clientWidth - anchor.right) side = 'right'
  }
  actualSide.value = side
  const vertical = side === 'top' || side === 'bottom'
  const origin = vertical ? anchor.left + (anchor.width - width) / 2 : anchor.top + (anchor.height - height) / 2
  const limit = vertical ? viewport.clientWidth - width : viewport.clientHeight - height
  shift.value = Math.max(8, Math.min(origin, limit - 8)) - origin
}

watch([panel, () => props.side, () => props.over, () => props.sideOffset], ([element], _, cleanup) => {
  if (!element) return
  place()
  const observer = new ResizeObserver(place)
  observer.observe(element)
  if (trigger.value) observer.observe(trigger.value)
  cleanup(() => observer.disconnect())
}, { flush: 'post' })

function close(restoreFocus = true) {
  if (!open.value) return
  open.value = false
  if (restoreFocus) trigger.value?.focus({ preventScroll: true })
}

function outside(event: PointerEvent) {
  if (!props.closeOnOutside || !(event.target instanceof Node) || root.value?.contains(event.target)) return
  close(false)
}

function focusItems() {
  return [...(panel.value?.querySelectorAll<HTMLElement>(':is([role=option],[role=menuitem],[role=menuitemcheckbox],[role=menuitemradio],button,a[href],input,select,textarea,[tabindex]):not(:disabled,[aria-disabled=true],[hidden])') ?? [])]
    .filter(item => item.getClientRects().length && (item.closest('.lg-popup-root') === root.value ||
      item.matches('.lg-submenu-trigger') && item.closest('.lg-popup-root')?.parentElement?.closest('.lg-popup-root') === root.value))
}

async function toggle(event: MouseEvent) {
  if (open.value) {
    close()
    return
  }
  open.value = true
  if (props.popupRole === 'dialog' || props.popupRole === 'menu' || event.detail === 0) {
    await nextTick()
    if (!open.value) return
    const items = focusItems()
    const first = items.find(item => item.getAttribute('aria-selected') === 'true') ?? items[0]
    const target = first ?? panel.value
    target?.focus({ preventScroll: true })
  }
}

async function keydown(event: KeyboardEvent) {
  if (event.defaultPrevented) return
  const submenuTrigger = props.triggerRole === 'menuitem' && event.target === trigger.value
  if (submenuTrigger && event.key === 'ArrowRight') {
    event.preventDefault()
    open.value = true
    await nextTick()
    if (open.value) focusItems()[0]?.focus()
    return
  }
  if (props.triggerRole === 'menuitem' && event.key === 'ArrowLeft' && open.value) {
    event.preventDefault()
    close()
    return
  }
  if (event.key === 'Escape' && open.value) {
    event.preventDefault()
    event.stopPropagation()
    close()
    return
  }
  if (event.key === 'Tab' && open.value && props.popupRole !== 'dialog') {
    if (panel.value?.contains(document.activeElement)) trigger.value?.focus({ preventScroll: true })
    close(false)
    return
  }
  if (props.popupRole === 'dialog' || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  if (submenuTrigger) return
  event.preventDefault()
  if (!open.value) {
    open.value = true
    await nextTick()
  }
  const items = focusItems()
  if (!items.length) return
  const current = items.indexOf(document.activeElement as HTMLElement)
  const last = items.length - 1
  let target = 0
  if (event.key === 'End') target = last
  if (event.key === 'ArrowUp') target = current <= 0 ? last : current - 1
  if (event.key === 'ArrowDown') target = current === last ? 0 : current + 1
  items[target]?.focus()
}

onMounted(() => {
  document.addEventListener('pointerdown', outside, true)
  window.addEventListener('resize', place)
  window.addEventListener('scroll', place, { capture: true, passive: true })
})
onUnmounted(() => {
  document.removeEventListener('pointerdown', outside, true)
  window.removeEventListener('resize', place)
  window.removeEventListener('scroll', place, true)
})
</script>

<template>
  <div ref="root" class="lg-popup-root" @keydown="keydown">
    <button
      :id="triggerId" ref="trigger" type="button" class="lg-popup-trigger" :class="triggerClass"
      data-glass-host :disabled="disabled" :data-disabled="disabled ? '' : undefined"
      :role="triggerRole" :tabindex="triggerRole ? -1 : undefined" :style="itemIndex === undefined ? undefined : { '--glass-i': itemIndex }"
      :aria-controls="open ? panelId : undefined"
      :aria-haspopup="popupRole" :aria-expanded="open" @click="toggle"
    >
      <canvas ref="anchorCanvas" class="lg-popup-canvas" aria-hidden="true" />
      <span v-if="opening === 'morph'" class="lg-popup-label">
        <span class="lg-popup-sr">{{ label }}</span>
        <span aria-hidden="true"><span v-for="(letter, index) in letters" :key="index" data-glass-char :style="{ '--glass-c': index }">{{ letter }}</span></span>
      </span>
      <span v-else class="lg-popup-label">{{ label }}</span>
      <slot name="indicator" />
    </button>

    <div
      v-if="open || closing" :id="panelId" ref="panel" class="lg-popup-panel" :class="panelClass"
      :style="panelStyle" :data-side="actualSide" :data-over="over" :data-match-width="matchWidth ? '' : undefined"
      data-glass-popup data-glass-skip :data-open="open ? '' : undefined"
      :data-ending-style="closing ? '' : undefined" :inert="closing"
      :role="popupRole" :aria-label="label" tabindex="-1"
    >
      <canvas ref="panelCanvas" class="lg-popup-canvas" aria-hidden="true" />
      <span ref="hold" data-glass-hold aria-hidden="true" />
      <span ref="shadow" data-glass-card-shadow aria-hidden="true" />
      <slot :close="() => close()" />
    </div>
  </div>
</template>

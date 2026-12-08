<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { followGlass } from '../upstream/glass-layer'

const props = withDefaults(defineProps<{ disabled?: boolean; type?: 'button' | 'submit' | 'reset'; reveal?: string }>(), { type: 'button' })
const group = inject<{ size: { value: 'sm' | 'md' | 'lg' }; disabled: { value?: boolean }; activeIndex: { value: number } } | null>('lg-button-group', null)
const index = ref(0)
const button = ref<HTMLButtonElement>()
const revealLabel = ref<HTMLElement | null>(null)
const revealed = ref(false)
const revealWidth = ref(0)
let closeTimer = 0
const size = computed(() => group?.size.value ?? 'md')
const ariaDisabled = computed(() => props.disabled || group?.disabled.value || undefined)
const revealPadding = computed(() => ({ sm: 12, md: 14, lg: 18 })[size.value])

function setReveal(open: boolean, delay = 0) {
  window.clearTimeout(closeTimer)
  const update = () => {
    revealed.value = open
    const root = button.value?.closest('[role="toolbar"]') ?? button.value?.closest('[data-glass-host]')
    if (root) followGlass(root)
  }
  if (delay) closeTimer = window.setTimeout(update, delay)
  else update()
}

function pointerLeave(event: PointerEvent) {
  setReveal(false, event.pointerType === 'touch' ? 1200 : 0)
}

function setActive(event: FocusEvent) {
  if (!group) return
  const items = [...(event.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLButtonElement>('[data-lg-group-item]:not(:disabled):not([aria-disabled="true"])') ?? []]
  group.activeIndex.value = items.indexOf(event.currentTarget as HTMLButtonElement)
}

function blockDisabled(event: MouseEvent) {
  if (!ariaDisabled.value) return
  event.preventDefault()
  event.stopImmediatePropagation()
}

onMounted(() => {
  void nextTick(() => {
    const items = [...(button.value?.closest('.lg-button-group')?.querySelectorAll<HTMLButtonElement>('[data-lg-group-item]:not(:disabled):not([aria-disabled="true"])') ?? [])]
    index.value = items.indexOf(button.value!)
    if (revealLabel.value) revealWidth.value = revealLabel.value.scrollWidth
  })
})

onBeforeUnmount(() => window.clearTimeout(closeTimer))
</script>

<template>
  <button
    ref="button"
    class="lg-group-item"
    :class="`lg-group-item-${size}`"
    :type="type"
    :disabled="ariaDisabled"
    :aria-label="reveal"
    :aria-disabled="ariaDisabled"
    :data-lg-group-item="''"
    :style="props.reveal ? { '--lg-reveal-width': `${revealWidth}px`, paddingInline: revealed ? `${revealPadding}px` : '0px' } : undefined"
    :tabindex="group ? (group.activeIndex.value === index ? 0 : -1) : undefined"
    @focus="setActive"
    @focusin="($event.target as HTMLElement).matches(':focus-visible') && setReveal(true)"
    @focusout="setReveal(false)"
    @pointerenter="props.reveal && setReveal(true)"
    @pointerleave="props.reveal && pointerLeave($event)"
    @click="blockDisabled"
  ><slot /><span v-if="props.reveal" class="lg-group-reveal" :class="{ 'is-open': revealed }" aria-hidden="true"><span ref="revealLabel">{{ props.reveal }}</span></span></button>
</template>

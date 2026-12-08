<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import LiquidGlass from './LiquidGlass.vue'
import GlassButton from './GlassButton.vue'
import { XIcon } from './staticIcons'
import { accordionGlass, accordionSampling, mountGlassAccordion } from '../upstream/glass-accordion'
import type { GlassTempo } from '../upstream/engine'
import type { GlassOptics } from '../upstream/glass-layer'

const props = withDefaults(defineProps<{
  items: { value: string; title: string; content: string; disabled?: boolean }[]
  multiple?: boolean
  variant?: 'pills' | 'tiles'
  collapsible?: boolean
  bounce?: boolean
  tint?: number
  blur?: number
  tempo?: GlassTempo
  optics?: GlassOptics
}>(), { variant: 'pills', collapsible: true, bounce: true, tint: accordionGlass.tint, blur: accordionGlass.blur })

const model = defineModel<string | string[] | null>({ default: null })
const root = ref<HTMLElement | null>(null)
const id = useId()
const opened = computed(() => new Set(Array.isArray(model.value) ? model.value : model.value ? [model.value] : []))
const optics = computed<GlassOptics>(() => ({
  ...accordionGlass.optics,
  ...props.optics,
  dark: {
    ...accordionGlass.dark,
    tint: props.tint,
    borderColor: props.optics?.borderColor ?? accordionGlass.dark.borderColor,
    borderAlpha: props.optics?.borderAlpha ?? accordionGlass.dark.borderAlpha,
    ...props.optics?.dark,
  },
}))

watch([root, () => props.variant], ([element, variant], _, cleanup) => {
  if (element) cleanup(mountGlassAccordion(element, variant, () => props.tempo, () => props.bounce))
}, { flush: 'post' })

function toggle(value: string, index: number) {
  const next = new Set(opened.value)
  if (next.has(value)) {
    if (!props.collapsible) return
    next.delete(value)
    if (props.variant === 'pills') void nextTick(() => document.getElementById(`${id}-trigger-${index}`)?.focus({ preventScroll: true }))
  } else {
    if (!props.multiple) next.clear()
    next.add(value)
  }
  model.value = props.multiple ? [...next] : [...next][0] ?? null
}

function keydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.variant === 'pills' && props.collapsible && opened.value.size) {
    const panel = (event.target as HTMLElement).closest<HTMLElement>('[data-glass-accordion-panel]')
    const triggerId = panel?.getAttribute('aria-labelledby')
    model.value = props.multiple ? [] : null
    if (triggerId) void nextTick(() => document.getElementById(triggerId)?.focus({ preventScroll: true }))
    event.preventDefault()
  }
  if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
  const triggers = [...(root.value?.querySelectorAll<HTMLButtonElement>('.lg-accordion-trigger:not(:disabled,[tabindex="-1"])') ?? [])]
  const current = triggers.indexOf(document.activeElement as HTMLButtonElement)
  if (current < 0) return
  const last = triggers.length - 1
  const target = event.key === 'Home' ? 0 : event.key === 'End' ? last
    : event.key === 'ArrowDown' ? (current === last ? 0 : current + 1) : (current === 0 ? last : current - 1)
  event.preventDefault()
  triggers[target]?.focus()
}
</script>

<template>
  <div
    ref="root" class="lg-accordion" :class="`lg-accordion-${variant}`" data-glass-accordion
    :data-glass-tempo="tempo" :style="{ '--lg-accordion-tint': tint }" @keydown="keydown"
  >
    <LiquidGlass
      v-for="(item, index) in items" :key="item.value" tag="section" class="lg-accordion-item"
      :data-glass-accordion-item="item.value" :data-open="opened.has(item.value) ? '' : undefined"
      :data-closed="opened.has(item.value) ? undefined : ''" :data-disabled="item.disabled ? '' : undefined"
      :tint="tint" :blur="blur" :optics="optics" :slack="accordionSampling[variant].slack"
      :except="accordionSampling[variant].except"
    >
      <div v-if="variant === 'pills'" data-glass-accordion-clip>
        <h3 data-glass-accordion-heading>
          <button
            :id="`${id}-trigger-${index}`" type="button" class="lg-accordion-trigger" :disabled="item.disabled"
            :tabindex="opened.has(item.value) ? -1 : undefined" :aria-expanded="opened.has(item.value)"
            :aria-controls="`${id}-panel-${index}`" @click="toggle(item.value, index)"
          ><span class="lg-accordion-plus" aria-hidden="true" />{{ item.title }}</button>
        </h3>
        <div
          :id="`${id}-panel-${index}`" data-glass-accordion-panel class="lg-accordion-panel"
          :data-open="opened.has(item.value) ? '' : undefined" :inert="!opened.has(item.value)"
          :aria-labelledby="`${id}-trigger-${index}`" tabindex="-1" role="region"
        >
          <div class="lg-accordion-content">
            <div>{{ item.content }}</div>
            <GlassButton v-if="collapsible" size="sm" data-glass-accordion-control aria-label="Close" @click="toggle(item.value, index)">
              <XIcon aria-hidden="true" />
            </GlassButton>
          </div>
        </div>
      </div>
      <template v-else>
        <h3 data-glass-accordion-heading>
          <button
            :id="`${id}-trigger-${index}`" type="button" class="lg-accordion-trigger" :disabled="item.disabled"
            :aria-expanded="opened.has(item.value)" :aria-controls="`${id}-panel-${index}`"
            @click="toggle(item.value, index)"
          >{{ item.title }}<span class="lg-accordion-chevron" aria-hidden="true" /></button>
        </h3>
        <div
          :id="`${id}-panel-${index}`" data-glass-accordion-panel class="lg-accordion-panel"
          :data-open="opened.has(item.value) ? '' : undefined" :inert="!opened.has(item.value)"
          :aria-labelledby="`${id}-trigger-${index}`" role="region"
        ><div class="lg-accordion-content">{{ item.content }}</div></div>
      </template>
    </LiquidGlass>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import type { GlassOptics } from '../upstream/glass-layer'
import GlassCard from './GlassCard.vue'

const open = defineModel<boolean>({ default: false })
const props = withDefaults(defineProps<{
  title: string
  description?: string
  alert?: boolean
  dim?: number
  tint?: number
  blur?: number
  optics?: GlassOptics
  closeOnBackdrop?: boolean
}>(), { dim: .3, tint: .6, blur: 10.25, closeOnBackdrop: true })

const anchor = ref<HTMLElement | null>(null)
const dialog = ref<HTMLDialogElement | null>(null)
const theme = ref<'light' | 'dark' | undefined>()
const titleId = useId()
const descriptionId = useId()
const optics = computed<GlassOptics>(() => ({
  borderColor: '#000000', borderAlpha: .08, borderWidth: .3,
  frostMix: .89, frostEdge: 1.15, bendDepth: .7, bendCurve: 12,
  ...props.optics,
  dark: {
    tintColor: '#000000', borderColor: props.optics?.borderColor ?? '#ffffff',
    borderAlpha: props.optics?.borderAlpha ?? .79,
    ...props.optics?.dark,
  },
}))

watch([open, dialog], ([visible, element]) => {
  if (!visible || !element || element.open) return
  const themed = anchor.value?.closest<HTMLElement>('[data-theme],.dark')
  theme.value = themed ? themed.matches('[data-theme=dark],.dark') ? 'dark' : 'light' : undefined
  element.showModal()
}, { flush: 'post' })

function close() {
  open.value = false
}

function backdrop() {
  if (props.closeOnBackdrop && !props.alert) close()
}

function finish(element: Element) {
  if (element instanceof HTMLDialogElement && element.open) element.close()
}

function keydown(event: KeyboardEvent) {
  if (!event.metaKey || event.key !== '.') return
  event.preventDefault()
  close()
}
</script>

<template>
  <span ref="anchor" hidden />
  <slot name="trigger" :open="() => open = true" />
  <Teleport to="body">
    <Transition name="lg-dialog" @after-leave="finish">
      <dialog
        v-if="open" ref="dialog" class="lg-dialog-shell" data-glass-skip
        :data-theme="theme" :style="{ '--lg-dim': Math.min(1, Math.max(0, dim)) }"
        :role="alert ? 'alertdialog' : 'dialog'" aria-modal="true" :aria-labelledby="titleId"
        :aria-describedby="description ? descriptionId : undefined"
        @click.self="backdrop" @cancel.prevent="close" @close="close" @keydown="keydown"
      >
        <GlassCard class="lg-dialog-pane" :data-alert="alert ? '' : undefined" :tint="tint" :blur="blur" :optics="optics">
          <button type="button" class="lg-dialog-close" aria-label="Close dialog" @click="close" />
          <h2 :id="titleId">{{ title }}</h2>
          <p v-if="description" :id="descriptionId">{{ description }}</p>
          <div v-if="$slots.default" class="lg-dialog-body"><slot :close="close" /></div>
          <footer>
            <slot name="footer" :close="close"><button type="button" class="lg-dialog-action" @click="close">{{ alert ? 'OK' : 'Close' }}</button></slot>
          </footer>
        </GlassCard>
      </dialog>
    </Transition>
  </Teleport>
</template>

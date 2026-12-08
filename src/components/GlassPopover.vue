<script setup lang="ts">
import GlassPopup from './GlassPopup.vue'
import type { GlassTempo } from '../upstream/engine'
import type { GlassPopupFrom } from '../upstream/glass-popup'

withDefaults(defineProps<{
  label: string
  side?: 'top' | 'bottom'
  over?: 'center' | 'edge'
  from?: GlassPopupFrom
  tempo?: GlassTempo
  closeOnOutside?: boolean
  disabled?: boolean
}>(), { side: 'bottom', over: 'center', from: 'bottom', closeOnOutside: true })

const open = defineModel<boolean>({ default: false })
</script>

<template>
  <GlassPopup
    v-model="open" :label="label" popup-role="dialog" opening="morph"
    :side="side" :over="over" :from="from" :tempo="tempo" :disabled="disabled"
    :close-on-outside="closeOnOutside" panel-class="lg-popover-content"
  >
    <template #default="{ close }">
      <div data-glass-list class="lg-popover-list"><slot :close="close" /></div>
    </template>
  </GlassPopup>
</template>

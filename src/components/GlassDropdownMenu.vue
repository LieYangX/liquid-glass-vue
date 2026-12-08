<script setup lang="ts">
import GlassPopup from './GlassPopup.vue'
import type { GlassTempo } from '../upstream/engine'
import type { GlassPopupFrom, GlassPopupOpening } from '../upstream/glass-popup'

defineProps<{
  label: string
  items: { label: string; disabled?: boolean; destructive?: boolean; action?: () => void }[]
  over?: 'center' | 'edge'
  side?: 'top' | 'bottom' | 'left' | 'right'
  from?: GlassPopupFrom
  tempo?: GlassTempo
  opening?: GlassPopupOpening
}>()
</script>
<template>
  <GlassPopup
    :label="label" popup-role="menu" :opening="opening ?? (over ? 'morph' : 'stretch')"
    :over="over" :side="side" :from="from" :tempo="tempo"
  >
    <template #default="{ close }">
      <div class="lg-menu" data-glass-list>
        <button
          v-for="(item, index) in items" :key="item.label" type="button" role="menuitem"
          tabindex="-1" :disabled="item.disabled" :data-disabled="item.disabled ? '' : undefined"
          :class="item.destructive ? 'destructive' : ''" :style="{ '--glass-i': index }"
          @click="close(); item.action?.()"
        >
          {{ item.label }}
        </button>
      </div>
    </template>
  </GlassPopup>
</template>

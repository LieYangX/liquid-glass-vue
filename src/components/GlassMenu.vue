<script setup lang="ts">
import GlassPopup from './GlassPopup.vue'
import { CheckIcon, ChevronRightIcon } from './staticIcons'
import type { GlassTempo } from '../upstream/engine'

interface MenuChoice {
  label: string
  disabled?: boolean
  destructive?: boolean
  action?: () => void
  children?: MenuChoice[]
  kind?: 'checkbox' | 'radio'
  checked?: boolean
  shortcut?: string
  group?: string
}

defineProps<{
  label: string
  items: MenuChoice[]
  side?: 'top' | 'bottom' | 'left' | 'right'
  tempo?: GlassTempo
  disabled?: boolean
  itemIndex?: number
}>()

const emit = defineEmits<{ select: [item: MenuChoice] }>()
</script>

<template>
  <GlassPopup
    :label="label" popup-role="menu" opening="grow" :side="side" :tempo="tempo" :disabled="disabled"
    :item-index="itemIndex" :trigger-role="itemIndex === undefined ? undefined : 'menuitem'"
    :trigger-class="itemIndex === undefined ? undefined : 'lg-submenu-trigger'"
    :class="itemIndex === undefined ? '' : 'lg-submenu'"
  >
    <template v-if="itemIndex !== undefined" #indicator><ChevronRightIcon aria-hidden="true" /></template>
    <template #default="{ close }">
      <div class="lg-menu" data-glass-list>
        <template v-for="(item, index) in items" :key="index">
          <div v-if="item.group && item.group !== items[index - 1]?.group" class="lg-menu-heading">{{ item.group }}</div>
          <GlassMenu
            v-if="item.children?.length" :label="item.label" :items="item.children" side="right"
            :item-index="index" :tempo="tempo" :disabled="item.disabled" @select="close(); emit('select', $event)"
          />
          <button
            v-else type="button" :role="item.kind === 'checkbox' ? 'menuitemcheckbox' : item.kind === 'radio' ? 'menuitemradio' : 'menuitem'"
            :aria-checked="item.kind ? Boolean(item.checked) : undefined" tabindex="-1" :disabled="item.disabled"
            :data-disabled="item.disabled ? '' : undefined" data-glass-item :style="{ '--glass-i': index }"
            :class="item.destructive ? 'destructive' : ''" @click="close(); item.action?.(); emit('select', item)"
          >
            <span>{{ item.label }}</span>
            <CheckIcon v-if="item.kind && item.checked" aria-hidden="true" />
            <kbd v-if="item.shortcut">{{ item.shortcut }}</kbd>
          </button>
        </template>
      </div>
    </template>
  </GlassPopup>
</template>

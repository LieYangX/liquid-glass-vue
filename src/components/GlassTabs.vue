<script setup lang="ts" generic="Value extends string">
import { computed, nextTick, ref } from 'vue'
import GlassLens from './GlassLens.vue'

const active = defineModel<Value>({ required: true })
type TabOption = { value: Value; label: string; title?: string; ariaLabel?: string; disabled?: boolean }
const props = defineProps<{ options: readonly (Value | TabOption)[]; label: string; disabled?: boolean }>()
const group = ref<HTMLElement>()
const options = computed<TabOption[]>(() => props.options.map(option => typeof option === 'string' ? { value: option, label: option } : option))
const enabledOptions = computed(() => options.value.filter(option => !option.disabled))
const tabStop = computed(() => enabledOptions.value.find(option => option.value === active.value) ?? enabledOptions.value[0])

async function onKeydown(event: KeyboardEvent, option: TabOption) {
  const enabled = enabledOptions.value
  const index = enabled.indexOf(option)
  const count = enabled.length
  if (index < 0) return
  let next: number
  switch (event.key) {
    case 'ArrowLeft':
    case 'ArrowUp': next = (index + count - 1) % count; break
    case 'ArrowRight':
    case 'ArrowDown': next = (index + 1) % count; break
    case 'Home': next = 0; break
    case 'End': next = count - 1; break
    default: return
  }
  event.preventDefault()
  const selected = enabled[next]
  active.value = selected.value
  await nextTick()
  const selectedIndex = options.value.findIndex(option => option.value === selected.value)
  group.value?.querySelectorAll<HTMLElement>('[role="radio"]')[selectedIndex]?.focus()
}
</script>
<template>
  <div ref="group" class="lg-tabs" role="radiogroup" :aria-label="label" data-glass-host>
    <button v-for="(option, index) in options" :key="option.value" type="button" role="radio" :aria-checked="option.value === active"
      :tabindex="option.value === tabStop?.value ? 0 : -1" :disabled="disabled || option.disabled"
      :title="option.title" :aria-label="option.ariaLabel"
      @click="active = option.value" @keydown="onKeydown($event, option)">
      <span v-if="option.value === active" class="lg-selection" data-glass-highlight aria-hidden="true"></span>
      <span class="lg-tab-content"><slot name="option" :option="option" :index="index">{{ option.label }}</slot></span>
    </button>
    <GlassLens :value="active" :disabled="disabled" />
  </div>
</template>

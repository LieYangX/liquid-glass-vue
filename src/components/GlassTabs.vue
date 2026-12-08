<script setup lang="ts">
import { nextTick, ref } from 'vue'
import GlassLens from './GlassLens.vue'

const active = defineModel<string>({ required: true })
const props = defineProps<{ options: string[]; label: string; disabled?: boolean }>()
const group = ref<HTMLElement>()

async function onKeydown(event: KeyboardEvent, index: number) {
  const count = props.options.length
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
  active.value = props.options[next]
  await nextTick()
  group.value?.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus()
}
</script>
<template>
  <div ref="group" class="lg-tabs" role="radiogroup" :aria-label="label" data-glass-host>
    <button v-for="(option, index) in options" :key="option" type="button" role="radio" :aria-checked="option === active"
      :tabindex="option === active || (index === 0 && !options.includes(active)) ? 0 : -1" :disabled="disabled"
      @click="active = option" @keydown="onKeydown($event, index)">
      <span v-if="option === active" class="lg-selection" data-glass-highlight aria-hidden="true"></span>
      <span>{{ option }}</span>
    </button>
    <GlassLens :value="active" :disabled="disabled" />
  </div>
</template>

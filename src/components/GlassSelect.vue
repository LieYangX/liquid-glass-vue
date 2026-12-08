<script setup lang="ts">
import { computed, useId } from 'vue'
import GlassPopup from './GlassPopup.vue'
import type { GlassTempo } from '../upstream/engine'

const model = defineModel<string | null>({ default: null })
const props = withDefaults(defineProps<{
  label: string
  options: { value: string; label: string; disabled?: boolean }[]
  placeholder?: string
  disabled?: boolean
  name?: string
  tempo?: GlassTempo
}>(), { placeholder: 'Choose an option' })

const triggerId = useId()
const selected = computed(() => props.options.find(option => option.value === model.value)?.label)
</script>

<template>
  <div class="lg-select">
    <label class="lg-field-label" :for="triggerId">{{ label }}</label>
    <GlassPopup
      :label="selected ?? placeholder" :trigger-id="triggerId" :disabled="disabled" :tempo="tempo"
      popup-role="listbox" trigger-class="lg-select-trigger" match-width
    >
      <template #indicator><span class="lg-select-chevron" aria-hidden="true" /></template>
      <template #default="{ close }">
        <ul class="lg-select-list" role="presentation" data-glass-list>
          <li v-for="(option, index) in options" :key="option.value" role="presentation">
            <button
              type="button" role="option" tabindex="-1" :aria-selected="model === option.value"
              :disabled="option.disabled" :data-disabled="option.disabled ? '' : undefined"
              :style="{ '--glass-i': index }" @click="model = option.value; close()"
            >{{ option.label }}</button>
          </li>
        </ul>
      </template>
    </GlassPopup>
    <input v-if="name" type="hidden" :name="name" :value="model ?? ''" :disabled="disabled" />
  </div>
</template>

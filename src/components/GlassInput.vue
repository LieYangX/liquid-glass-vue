<script setup lang="ts">
import { ref } from 'vue'
import LiquidGlass from './LiquidGlass.vue'
const value = defineModel<string>({ default: '' })
const props = withDefaults(defineProps<{ label: string; placeholder?: string; type?: string; disabled?: boolean; required?: boolean; error?: string; clearable?: boolean; name?: string }>(), { type: 'text', clearable: true })
const input = ref<HTMLInputElement>()
function clear() { value.value = ''; input.value?.focus() }
</script>
<template><label class="lg-field"><span class="lg-field-label">{{ label }}</span><span class="lg-input-wrap"><LiquidGlass tag="span" class="lg-input-glass" /><input ref="input" v-model="value" class="lg-input" :name="name" :type="type" :placeholder="placeholder" :disabled="disabled" :required="required" :aria-invalid="Boolean(error)" /><button v-if="props.clearable && value" type="button" class="lg-input-clear" aria-label="Clear" @click="clear"></button></span><span v-if="error" class="lg-input-error" role="alert">{{ error }}</span></label></template>

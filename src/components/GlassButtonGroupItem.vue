<script setup lang="ts">withDefaults(defineProps<{ disabled?: boolean; type?: 'button' | 'submit' | 'reset'; reveal?: string }>(), { type: 'button' })</script>
<template><button class="lg-group-item" :disabled="disabled" :type="type" :aria-label="reveal"><slot /></button></template>

<script setup lang="ts">defineProps<{ message?: string }>()</script>
<template><span v-if="message" class="lg-input-error" role="alert"><slot>{{ message }}</slot></span></template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { toastEvents, type GlassToastItem } from '../lib/toast'
const props = withDefaults(defineProps<{ position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'; maxVisible?: number }>(), { position: 'top-right', maxVisible: 4 })
const items = ref<GlassToastItem[]>([])
const remove = (id: number) => { items.value = items.value.filter(item => item.id !== id) }
const add = (item: GlassToastItem) => { items.value = [item, ...items.value].slice(0, props.maxVisible); if (item.duration > 0) window.setTimeout(() => remove(item.id), item.duration) }
const onToast = (event: Event) => add((event as CustomEvent<GlassToastItem>).detail)
const onDismiss = (event: Event) => remove((event as CustomEvent<number>).detail)
onMounted(() => {
  toastEvents.addEventListener('toast', onToast)
  toastEvents.addEventListener('dismiss', onDismiss)
})
onUnmounted(() => {
  toastEvents.removeEventListener('toast', onToast)
  toastEvents.removeEventListener('dismiss', onDismiss)
})
</script>
<template>
  <Teleport to="body">
    <ol class="lg-toaster" :class="`lg-toaster-${props.position}`" aria-live="polite" aria-label="Notifications">
      <TransitionGroup name="lg-toast">
        <li v-for="item in items" :key="item.id" class="lg-toast" :class="`lg-toast-${item.type}`">
          <span class="lg-toast-mark" aria-hidden="true"></span>
          <span class="lg-toast-copy"><strong>{{ item.title }}</strong><small v-if="item.description">{{ item.description }}</small></span>
          <button type="button" aria-label="Dismiss notification" @click="remove(item.id)"></button>
        </li>
      </TransitionGroup>
    </ol>
  </Teleport>
</template>

import { onMounted, onUnmounted, onUpdated, ref } from 'vue'
import type { GlassViewHandle, GlassViewSpec } from '../upstream/controls/glass/runtime'

export function useGlassCanvas(spec: () => GlassViewSpec) {
  const canvas = ref<HTMLCanvasElement>()
  const ready = ref(false)
  let handle: GlassViewHandle | undefined
  let disposed = false
  const invalidate = () => handle?.invalidate()

  onMounted(async () => {
    const target = canvas.value
    if (!target) return
    try {
      const { getGlassRuntime } = await import('../upstream/controls/glass/runtime')
      const runtime = await getGlassRuntime()
      if (disposed) return
      const view = await runtime.createView(target, spec)
      if (disposed) view.dispose()
      else {
        handle = view
        ready.value = true
      }
    } catch {
      ready.value = false
    }
  })
  onUpdated(invalidate)
  onUnmounted(() => {
    disposed = true
    handle?.dispose()
  })
  return { canvas, ready, invalidate }
}

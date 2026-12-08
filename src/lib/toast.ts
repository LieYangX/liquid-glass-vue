export type GlassToastItem = { id: number; title: string; description?: string; type: 'default' | 'success' | 'error' | 'loading'; duration: number }
export const toastEvents = new EventTarget()
let sequence = 0
function send(title: string, options: { description?: string; duration?: number; type?: GlassToastItem['type'] } = {}) {
  const item: GlassToastItem = { id: ++sequence, title, description: options.description, duration: options.duration ?? 4000, type: options.type ?? 'default' }
  toastEvents.dispatchEvent(new CustomEvent<GlassToastItem>('toast', { detail: item }))
  return item.id
}
export const toast = Object.assign((title: string, options?: { description?: string; duration?: number }) => send(title, options), {
  success: (title: string, options?: { description?: string; duration?: number }) => send(title, { ...options, type: 'success' }),
  error: (title: string, options?: { description?: string; duration?: number }) => send(title, { ...options, type: 'error' }),
  loading: (title: string, options?: { description?: string; duration?: number }) => send(title, { ...options, type: 'loading', duration: options?.duration ?? 0 }),
  promise: async <T>(promise: Promise<T>, messages: { loading: string; success: string; error: string }) => {
    const id = send(messages.loading, { type: 'loading', duration: 0 })
    try { const result = await promise; toastEvents.dispatchEvent(new CustomEvent('dismiss', { detail: id })); send(messages.success, { type: 'success' }); return result }
    catch (error) { toastEvents.dispatchEvent(new CustomEvent('dismiss', { detail: id })); send(messages.error, { type: 'error' }); throw error }
  },
})
export function createToaster() { return toastEvents }

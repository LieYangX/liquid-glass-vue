<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, useId, watch, type Component } from 'vue'
import LiquidGlass from './LiquidGlass.vue'
import { SearchIcon } from './staticIcons'
import { getGlassEngine, stepSpring, tempoOf, type GlassTempo } from '../upstream/engine'
import type { GlassMaterial, GlassOptics } from '../upstream/glass-layer'

interface SearchItem { value: string; label: string; description?: string; keywords?: string[]; disabled?: boolean }
interface SearchLayer { value: string; label: string; icon?: Component; items?: SearchItem[]; search?: (query: string, signal: AbortSignal) => Promise<SearchItem[]> }

const props = withDefaults(defineProps<{
  label: string
  placeholder?: string
  layers?: SearchLayer[]
  autofocus?: boolean
  limit?: number
  layersAfter?: number
  material?: GlassMaterial
  tint?: number
  blur?: number
  optics?: GlassOptics
  tempo?: GlassTempo
  empty?: string
}>(), { placeholder: 'Search', limit: 50, layersAfter: 2000, material: 'clear', blur: 3.5, empty: 'No results' })
const emit = defineEmits<{ action: [item: SearchItem, layer: SearchLayer]; query: [query: string]; layer: [value: string | null] }>()
const query = defineModel<string>({ default: '' })

const fieldOnly = computed(() => props.layers === undefined)
const tint = computed(() => props.tint ?? (props.material === 'clear' ? .18 : .74))
const fieldHeight = computed(() => fieldOnly.value ? 32 : 48)
const dropGap = 8
const dropPitch = fieldHeight.value + dropGap
const id = useId()
const input = ref<HTMLInputElement | null>(null)
const clip = ref<HTMLElement | null>(null)
const body = ref<HTMLElement | null>(null)
const width = ref(0)
const bodyHeight = ref(0)
const layerValue = ref<string | null>(null)
const chosen = computed(() => props.layers?.find(layer => layer.value === layerValue.value))
const searching = computed(() => !fieldOnly.value && !!(query.value || chosen.value))
const remote = shallowRef(new Map<string, SearchItem[]>())
const waiting = ref(0)
const hovered = ref(false)
const focused = ref(false)
const apart = ref(false)
const melting = ref(false)
const leaving = ref(false)
const highlight = ref('')
const quick = ref(false)
const layers = computed(() => chosen.value ? [chosen.value] : props.layers ?? [])
const droplets = computed(() => {
  const count = Math.min(4, Math.floor((width.value - 120) / dropPitch))
  return props.layers && props.layers.length > 1 && count > 1 ? props.layers.slice(0, count) : []
})
const waitable = computed(() => !searching.value && (focused.value || hovered.value) && droplets.value.length > 0)
const style = computed(() => ({
  '--lg-search-height': `${fieldHeight.value}px`,
  '--lg-search-tint': tint.value,
  '--lg-search-padding': `${apart.value ? droplets.value.length * dropPitch + 8 : 14}px`,
  '--lg-search-row-time': `${apart.value ? (quick.value ? 250 : 500) : (quick.value ? 200 : 248)}ms`,
}))
const optics = computed<GlassOptics>(() => ({
  outlineColor: '#000000', outlineAlpha: .13, outlineWidth: .85, inner: .25,
  reflection: .25, caustic: .25, rim: .75, mirror: .25, saturation: 2,
  shadow: 1.74, shadowSoftness: 4.17, shadowOffset: 1.82, shadowFlush: true,
  ...props.optics,
  dark: {
    tintColor: '#34373d', tint: .1,
    ...props.optics?.dark,
  },
}))

const fold = (text: string) => text.normalize('NFKD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').toLowerCase()
function rank(item: SearchItem, typed: string) {
  if (!typed) return 1
  const text = fold(item.label)
  if (text.startsWith(typed)) return 5
  if (text.split(/[\s\-_.\/]+/).some(word => word.startsWith(typed))) return 4
  if (text.includes(typed)) return 3
  return (item.keywords?.some(word => fold(word).includes(typed)) || fold(item.description ?? '').includes(typed)) ? 2 : 0
}

watch([query, searching, layers], ([typed, active, sources], _, cleanup) => {
  if (!active) {
    remote.value = new Map()
    waiting.value = 0
    return
  }
  const requested = sources.filter(layer => layer.search)
  const controller = new AbortController()
  cleanup(() => controller.abort())
  waiting.value = requested.length
  for (const layer of requested) {
    void Promise.resolve().then(() => layer.search?.(typed, controller.signal)).then(items => {
      if (controller.signal.aborted || !items) return
      remote.value = new Map(remote.value).set(layer.value, items)
    }, () => {}).finally(() => {
      if (!controller.signal.aborted) waiting.value--
    })
  }
})
watch(query, value => emit('query', value))

const matches = computed(() => {
  const typed = fold(query.value.trim())
  return layers.value.flatMap(layer => {
    const matched = new Map<string, { item: SearchItem; layer: SearchLayer; score: number; key: string }>()
    const local = (layer.items ?? []).map(item => ({ item, score: rank(item, typed) }))
    const sent = (remote.value.get(layer.value) ?? []).map(item => ({ item, score: Math.max(1, rank(item, typed)) }))
    for (const hit of [...local, ...sent]) {
      if (hit.score && !matched.has(hit.item.value)) matched.set(hit.item.value, { ...hit, layer, key: `${layer.value}:${hit.item.value}` })
    }
    return [...matched.values()]
  }).sort((left, right) => right.score - left.score)
})
const rows = computed(() => matches.value.slice(0, Math.max(1, props.limit)))
const chips = computed(() => chosen.value ? [] : layers.value.filter(layer => matches.value.some(hit => hit.layer === layer)))
const open = computed(() => searching.value && (rows.value.length > 0 || waiting.value === 0))
const shown = shallowRef({ rows: rows.value, chips: chips.value })
const activeIndex = computed(() => shown.value.rows.findIndex(row => row.key === highlight.value))
const top = computed(() => rows.value[0])
const completion = computed(() => {
  const text = top.value?.item.label ?? ''
  return query.value && text.length > query.value.length && fold(text.slice(0, query.value.length)) === fold(query.value)
    ? text.slice(query.value.length) : ''
})

watch([open, rows, chips], ([visible, results, filters], [wasOpen]) => {
  if (visible) {
    leaving.value = false
    shown.value = { rows: results, chips: filters }
    if (!results.some(row => row.key === highlight.value && !row.item.disabled)) {
      highlight.value = results.find(row => !row.item.disabled)?.key ?? ''
    }
  } else if (wasOpen) {
    leaving.value = true
    highlight.value = ''
  }
}, { flush: 'pre' })

watch([waitable, () => props.layersAfter], ([ready, delay], _, cleanup) => {
  apart.value = false
  if (!ready) return
  const timer = window.setTimeout(() => { apart.value = true }, Math.max(0, delay))
  cleanup(() => window.clearTimeout(timer))
})
watch(apart, (separated, _, cleanup) => {
  melting.value = !separated
  if (separated) return
  const timer = window.setTimeout(() => { melting.value = false }, 91)
  cleanup(() => window.clearTimeout(timer))
}, { flush: 'sync' })

function chooseLayer(value: string | null) {
  layerValue.value = value
  emit('layer', value)
  input.value?.focus()
}

function choose(row: typeof rows.value[number]) {
  if (row.item.disabled) return
  emit('action', row.item, row.layer)
  query.value = ''
}

function focusout(event: FocusEvent) {
  focused.value = event.currentTarget instanceof HTMLElement &&
    event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)
}

function keydown(event: KeyboardEvent) {
  if (fieldOnly.value || event.isComposing) return
  if (event.key === 'Escape' && searching.value) {
    event.preventDefault()
    if (query.value) query.value = ''
    else chooseLayer(null)
    return
  }
  if (event.key === 'Backspace' && !query.value && chosen.value) { chooseLayer(null); return }
  if (completion.value && ((event.key === 'Tab' && !event.shiftKey) ||
      (event.key === 'ArrowRight' && input.value?.selectionStart === query.value.length && input.value?.selectionEnd === query.value.length))) {
    event.preventDefault()
    query.value = top.value?.item.label ?? query.value
    return
  }
  if (!open.value) return
  if (event.key === 'Enter') {
    const row = rows.value.find(item => item.key === highlight.value)
    if (row) { event.preventDefault(); choose(row) }
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    const enabled = rows.value.filter(row => !row.item.disabled)
    const current = enabled.findIndex(row => row.key === highlight.value)
    if (!enabled.length) return
    event.preventDefault()
    const target = event.key === 'ArrowDown' ? (current + 1) % enabled.length : (current <= 0 ? enabled.length - 1 : current - 1)
    highlight.value = enabled[target].key
    document.getElementById(`${id}-option-${activeIndex.value}`)?.scrollIntoView({ block: 'nearest' })
  }
}

onMounted(() => { quick.value = tempoOf(props.tempo) === 'quick' })
watch(() => props.tempo, next => { quick.value = tempoOf(next) === 'quick' })
watch([clip, body], ([inside, results], _, cleanup) => {
  const host = inside?.parentElement
  if (!inside || !host || !results) return
  const measure = () => { width.value = host.offsetWidth; bodyHeight.value = results.offsetHeight }
  const observer = new ResizeObserver(measure)
  observer.observe(results)
  observer.observe(host)
  measure()
  cleanup(() => observer.disconnect())
}, { flush: 'post' })

const height = { x: fieldHeight.value, v: 0 }
const goal = computed(() => fieldHeight.value + (open.value && !melting.value ? bodyHeight.value : 0))
watch([clip, goal, open], ([inside, target, visible], _, cleanup) => {
  const host = inside?.parentElement
  if (!inside || !host) return
  const land = () => {
    height.x = target
    height.v = 0
    host.style.height = inside.style.height = `${target}px`
    host.dispatchEvent(new Event('glass-measure'))
    if (!visible) leaving.value = false
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (fieldOnly.value || reduced.matches || target === height.x || (visible && target > fieldHeight.value && Math.abs(height.v) <= .5 && height.x > fieldHeight.value + .5)) {
    land()
    return
  }
  quick.value = tempoOf(props.tempo) === 'quick'
  const physics = quick.value ? (visible ? [1, 545, 47] : [1, 841, 58])
    : visible ? [7, 586, 132] : [4, 307, 132]
  const [mass, stiffness, damping] = physics
  const feel = { omega: Math.sqrt(stiffness / mass), zeta: damping / (2 * Math.sqrt(stiffness * mass)) }
  const advance = (dt: number) => {
    const moving = !reduced.matches && stepSpring(height, target, feel, Math.min(dt, 1 / 30))
    if (!moving) { land(); return false }
    inside.style.height = host.style.height
    host.style.height = `${Math.max(fieldHeight.value * .85, height.x).toFixed(2)}px`
    host.dispatchEvent(new Event('glass-measure'))
    return true
  }
  const engine = getGlassEngine()
  if (engine) { cleanup(engine.drive(advance)); return }
  let frame = 0
  let previous = performance.now()
  const next = (now: number) => {
    const delta = (now - previous) / 1000
    previous = now
    if (advance(delta)) frame = requestAnimationFrame(next)
  }
  frame = requestAnimationFrame(next)
  cleanup(() => cancelAnimationFrame(frame))
}, { flush: 'post' })

defineExpose({ focus: () => input.value?.focus() })
</script>

<template>
  <div
    class="lg-search" :style="style" :data-field-only="fieldOnly ? '' : undefined"
    :data-results="open || leaving ? '' : undefined" :data-apart="apart ? '' : undefined"
    @focusin="focused = true" @focusout="focusout"
    @pointerenter="hovered = $event.pointerType === 'mouse'" @pointerleave="hovered = false"
  >
    <LiquidGlass
      class="lg-search-host" :material="material" :tint="tint" :blur="blur" :optics="optics"
      :droplet="apart ? 'apart' : 'merged'" :rest-height="fieldHeight"
    >
      <div ref="clip" class="lg-search-clip">
        <div class="lg-search-row">
          <SearchIcon aria-hidden="true" />
          <button v-if="chosen" type="button" class="lg-search-chip" :aria-label="`Clear ${chosen.label} filter`" @click="chooseLayer(null)">{{ chosen.label }}</button>
          <div class="lg-search-room">
            <input
              ref="input" v-model="query" :aria-label="label" :placeholder="placeholder" type="text" :autofocus="autofocus"
              :role="fieldOnly ? 'searchbox' : 'combobox'" :aria-autocomplete="fieldOnly ? undefined : 'both'"
              :aria-expanded="fieldOnly ? undefined : open" :aria-controls="fieldOnly ? undefined : `${id}-results`"
              :aria-activedescendant="open && activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined"
              autocomplete="off" spellcheck="false" enterkeyhint="search" @keydown="keydown"
            />
            <span v-if="completion" class="lg-search-completion" aria-hidden="true"><span>{{ query }}</span><mark>{{ completion }}</mark></span>
          </div>
          <slot name="trailing" />
        </div>
        <div v-if="!fieldOnly" ref="body" :inert="!open">
          <template v-if="open || leaving">
            <div class="lg-search-divider" />
            <div v-if="shown.chips.length > 1" class="lg-search-chips">
              <button v-for="layer in shown.chips" :key="layer.value" type="button" class="lg-search-chip" @click="chooseLayer(layer.value)">{{ layer.label }}</button>
            </div>
          </template>
          <ul :id="`${id}-results`" role="listbox" class="lg-search-results" :aria-busy="waiting > 0" :aria-label="label">
            <li v-for="(row, index) in open || leaving ? shown.rows : []" :key="row.key" role="presentation">
              <button
                :id="`${id}-option-${index}`" type="button" role="option" tabindex="-1"
                :aria-selected="row.key === highlight" :disabled="row.item.disabled" data-glass-item
                @pointermove="!row.item.disabled && (highlight = row.key)" @pointerdown.prevent @click="choose(row)"
              >
                <span>{{ row.item.label }}<small v-if="row.item.description">{{ row.item.description }}</small></span>
                <small v-if="!chosen">{{ row.layer.label }}</small>
              </button>
            </li>
            <li v-if="(open || leaving) && !shown.rows.length" class="lg-search-empty" role="presentation">{{ empty }}</li>
          </ul>
        </div>
      </div>
      <button
        v-for="(layer, index) in droplets" :key="layer.value" type="button" data-glass-drop class="lg-search-drop"
        :style="{ right: `${(droplets.length - 1 - index) * dropPitch}px` }"
        :aria-label="layer.label" :title="layer.label" :aria-pressed="chosen?.value === layer.value" :tabindex="apart ? 0 : -1" :aria-hidden="!apart"
        @click="chooseLayer(layer.value)"
      >
        <span data-glass-fallback aria-hidden="true" />
        <span class="lg-search-drop-icon" aria-hidden="true"><component :is="layer.icon ?? SearchIcon" /></span>
      </button>
    </LiquidGlass>
  </div>
</template>

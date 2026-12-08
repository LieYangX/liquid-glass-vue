<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import {
  GlassAccordion, GlassActionButton, GlassBadge, GlassButton, GlassButtonGroup, GlassButtonGroupItem,
  GlassCard, GlassCheckbox, GlassDialog, GlassDropdownMenu, GlassInput, GlassMenu, GlassPopover, GlassRange,
  GlassSearch, GlassSelect, GlassSlideToConfirm, GlassSwitch, GlassTabs, GlassToaster, toast,
} from './index'
import { ArrowLeftIcon, ArrowRightIcon, BookOpenIcon, ChevronRightIcon, CopyIcon, LayersIcon, MenuIcon, SearchIcon, ThemeIcon, XIcon } from './components/staticIcons'
import { componentDocs, docs } from './docs'

const activeSlug = ref(location.hash.replace(/^#\/?/, '') || 'introduction')
const activeDoc = computed(() => docs.find((doc) => doc.slug === activeSlug.value) ?? docs[0])
const search = ref('')
const mobileMenu = ref(false)
const codeMode = ref(false)
const dark = ref(false)
const currentTab = ref('Overview')
const switched = ref(true)
const checked = ref(true)
const swept = ref(false)
const range = ref(54)
const input = ref('hello@liquid.glass')
const selected = ref<string | null>(null)
const accordion = ref<string | null>('material')
const accordionTiles = ref<string | null>(null)
const dialogOpen = ref(false)
const filteredDocs = computed(() => componentDocs.filter((doc) => `${doc.title} ${doc.verb} ${doc.description}`.toLowerCase().includes(search.value.toLowerCase())))
const siteThemeClass = computed(() => dark.value ? 'theme-dark' : '')
const mobileMenuClass = computed(() => mobileMenu.value ? 'sidebar-open' : '')
function navActiveClass(slug: string) { return activeSlug.value === slug ? 'active' : '' }
const source = computed(() => {
  const name = activeDoc.value.slug === 'button-group' ? 'GlassButtonGroup, GlassButtonGroupItem'
    : activeDoc.value.slug === 'toast' ? 'GlassToaster, toast'
    : activeDoc.value.slug === 'sweep' ? 'GlassActionButton' : activeDoc.value.exportName ?? 'GlassButton'
  const section = activeDoc.value.slug === 'tabs' ? '<GlassTabs v-model="tab" :options="[\'Overview\', \'Details\', \'Activity\']" label="Account view" />'
    : activeDoc.value.slug === 'switch' ? '<GlassSwitch v-model="enabled" label="Notifications" />'
      : activeDoc.value.slug === 'slider' ? '<GlassRange v-model="value" label="Volume" :max="100" />'
        : activeDoc.value.slug === 'checkbox' ? '<GlassCheckbox v-model="checked" label="Remember this device" />'
          : activeDoc.value.slug === 'sweep' ? '<GlassActionButton :on-action="save" sweep>Turn the page</GlassActionButton>'
        : activeDoc.value.slug === 'card' ? '<GlassCard :blur="3">Content behind liquid glass</GlassCard>'
          : activeDoc.value.slug === 'badge' ? '<GlassBadge>New</GlassBadge>'
            : activeDoc.value.slug === 'slide-to-confirm' ? '<GlassSlideToConfirm :on-confirm="save">Slide to confirm</GlassSlideToConfirm>'
              : activeDoc.value.slug === 'input' ? '<GlassInput v-model="email" label="Email" clearable />'
                : activeDoc.value.slug === 'select' ? '<GlassSelect v-model="value" label="Plan" :options="plans" />'
                  : activeDoc.value.slug === 'accordion' ? '<GlassAccordion v-model="open" :items="items" />'
                    : activeDoc.value.slug === 'dialog' ? '<GlassDialog v-model="open" title="Changes saved" />'
                      : activeDoc.value.slug === 'toast' ? '<GlassToaster />\n<button @click="toast.success(\'Saved\')">Notify</button>'
                        : activeDoc.value.slug === 'dropdown-menu' ? '<GlassDropdownMenu label="Actions" :items="items" />'
                          : activeDoc.value.slug === 'menu' ? '<GlassMenu label="Actions" :items="items" />'
                            : activeDoc.value.slug === 'search' ? '<GlassSearch label="Search components" :layers="layers" />'
                          : activeDoc.value.slug === 'popover' ? '<GlassPopover label="More options">Popover content</GlassPopover>'
                            : activeDoc.value.slug === 'button-group' ? '<GlassButtonGroup aria-label="Page navigation"><GlassButtonGroupItem reveal="Previous"><span aria-hidden="true">&lt;</span></GlassButtonGroupItem><GlassButtonGroupItem reveal="Next"><span aria-hidden="true">&gt;</span></GlassButtonGroupItem></GlassButtonGroup>'
                              : activeDoc.value.slug === 'action-button' ? '<GlassActionButton :on-action="save">Save changes</GlassActionButton>'
                                : '<GlassButton>Press</GlassButton>'
  return ['<script setup lang="ts">', `import { ${name} } from 'liquid-glass-vue'`, "import 'liquid-glass-vue/style.css'", '<' + '/script>', '', '<template>', `  ${section}`, '<' + '/template>'].join('\n')
})
const scenes = ['Overview', 'Details', 'Activity']
const plans = [{ value: 'starter', label: 'Starter' }, { value: 'studio', label: 'Studio' }, { value: 'enterprise', label: 'Enterprise' }]
const accordionItems = [
  { value: 'material', title: 'Optical material', content: 'A shared WebGL2 engine refracts the live DOM snapshot beneath each glass surface.' },
  { value: 'motion', title: 'Spring motion', content: 'The surface responds to pointer input with spring-driven movement and pressure.' },
  { value: 'fallback', title: 'Graceful fallback', content: 'When WebGL2 is unavailable, the controls retain a readable CSS glass appearance.' },
]
const searchLayers = [
  { value: 'components', label: 'Components', icon: LayersIcon, items: componentDocs.map(doc => ({ value: doc.slug, label: doc.title, description: doc.description })) },
  { value: 'guides', label: 'Guides', icon: BookOpenIcon, items: docs.filter(doc => doc.group === 'start').map(doc => ({ value: doc.slug, label: doc.title, description: doc.description })) },
]
const menuItems = [{ label: 'Duplicate' }, { label: 'Rename' }, { label: 'Delete', destructive: true }]
const notifications = ref(true)
const growingMenuItems = computed(() => [
  { label: 'Duplicate', group: 'File', shortcut: 'Ctrl+D' },
  { label: 'Export', children: [{ label: 'PNG' }, { label: 'PDF' }] },
  { label: 'Notifications', group: 'Settings', kind: 'checkbox' as const, checked: notifications.value, action: () => { notifications.value = !notifications.value } },
])
function navigate(slug: string) {
  activeSlug.value = slug
  codeMode.value = false
  mobileMenu.value = false
  location.hash = `/${slug}`
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
function syncHash() {
  activeSlug.value = location.hash.replace(/^#\/?/, '') || 'introduction'
  codeMode.value = false
}
async function copyCode() {
  await navigator.clipboard?.writeText(source.value)
}
function notify() { toast.success('Changes saved', { description: 'Your preferences are up to date.' }) }
function previewAction() { return new Promise<void>(resolve => window.setTimeout(resolve, 800)) }
function turnPreview() { swept.value = !swept.value }
onMounted(() => window.addEventListener('hashchange', syncHash))
onUnmounted(() => window.removeEventListener('hashchange', syncHash))
</script>

<template>
  <div class="site" :class="siteThemeClass" :data-theme="dark ? 'dark' : 'light'">
    <header class="topbar">
      <a class="wordmark" href="#/introduction" @click.prevent="navigate('introduction')">Liquid<span>Glass</span></a>
      <nav class="top-links" aria-label="Main navigation">
        <button type="button" class="top-link" @click="navigate('introduction')">Docs</button>
        <a class="top-link" href="https://github.com/bilalgursen/liquid-glass" target="_blank" rel="noreferrer">GitHub <ChevronRightIcon aria-hidden="true" /></a>
        <button class="icon-button" type="button" aria-label="Toggle theme" title="Toggle theme" @click="dark = !dark"><ThemeIcon aria-hidden="true" /></button>
      </nav>
      <button class="icon-button mobile-menu-button" type="button" :aria-label="mobileMenu ? 'Close navigation' : 'Open navigation'" @click="mobileMenu = !mobileMenu"><component :is="mobileMenu ? XIcon : MenuIcon" aria-hidden="true" /></button>
    </header>

    <div class="docs-layout">
      <aside class="sidebar" :class="mobileMenuClass">
        <div class="sidebar-scroll">
          <div class="sidebar-search"><SearchIcon aria-hidden="true" /><input v-model="search" type="search" placeholder="Search components" aria-label="Search components" /></div>
          <section class="nav-group">
            <h2>Get started</h2>
            <button v-for="doc in docs.filter((entry) => entry.group === 'start')" :key="doc.slug" type="button" class="nav-item" :class="navActiveClass(doc.slug)" @click="navigate(doc.slug)">{{ doc.title }}</button>
          </section>
          <section class="nav-group">
            <h2>Components</h2>
            <button v-for="doc in filteredDocs" :key="doc.slug" type="button" class="nav-item" :class="navActiveClass(doc.slug)" @click="navigate(doc.slug)"><span>{{ doc.title }}</span><span v-if="doc.verb" class="nav-verb">{{ doc.verb }}</span></button>
            <p v-if="!filteredDocs.length" class="no-results">No matching components</p>
          </section>
          <a class="sidebar-source" href="https://github.com/bilalgursen/liquid-glass" target="_blank" rel="noreferrer">Original React project <ChevronRightIcon aria-hidden="true" /></a>
        </div>
      </aside>

      <main class="doc-main">
        <div v-if="activeSlug === 'introduction'" class="index-page">
          <div class="eyebrow">LIQUID GLASS UI <span>·</span> VUE 3</div>
          <h1>Glass components for Vue.</h1>
          <p class="page-lead">A WebGL2 liquid-glass engine with interactive Vue components. Browse the components and open each page for a live preview, API and code.</p>
          <div class="index-meta"><span>Vue 3.5</span><span>WebGL2 renderer</span><span>MIT license</span></div>
          <div class="component-grid">
            <button v-for="doc in componentDocs" :key="doc.slug" type="button" class="component-tile" @click="navigate(doc.slug)">
              <span class="tile-stage">
                <GlassButton v-if="doc.slug === 'button'">Press</GlassButton>
                <GlassBadge v-else-if="doc.slug === 'badge'">New</GlassBadge>
                <GlassTabs v-else-if="doc.slug === 'tabs'" v-model="currentTab" :options="scenes" label="Preview tabs" />
                <GlassCard v-else-if="doc.slug === 'card'" class="tile-card">Glass surface</GlassCard>
                <GlassSwitch v-else-if="doc.slug === 'switch'" v-model="switched" label="" />
                <GlassRange v-else-if="doc.slug === 'slider'" v-model="range" label="" :max="100" />
                <span v-else class="tile-name">{{ doc.exportName }}</span>
              </span>
              <span class="tile-copy"><span><strong>{{ doc.title }}</strong><small>{{ doc.verb }} · {{ doc.description }}</small></span><ChevronRightIcon aria-hidden="true" /></span>
            </button>
          </div>
        </div>

        <article v-else class="doc-page">
          <div class="breadcrumbs"><button type="button" @click="navigate('introduction')">Docs</button><span>/</span><span>{{ activeDoc.group === 'start' ? 'Get started' : 'Components' }}</span></div>
          <div class="eyebrow" v-if="activeDoc.verb">{{ activeDoc.verb.toUpperCase() }} <span>·</span> COMPONENT</div>
          <h1>{{ activeDoc.title }}</h1>
          <p class="page-lead">{{ activeDoc.description }}</p>

          <template v-if="activeDoc.group === 'components'">
            <section class="example-section">
              <div class="example-toolbar">
                <div class="segmented" role="tablist" aria-label="Example view">
                  <button type="button" role="tab" :aria-selected="!codeMode" :class="codeMode ? '' : 'selected'" @click="codeMode = false">Preview</button>
                  <button type="button" role="tab" :aria-selected="codeMode" :class="codeMode ? 'selected' : ''" @click="codeMode = true">Code</button>
                </div>
                <span class="file-name">{{ activeDoc.exportName }}.vue</span>
                <button class="icon-button copy-button" type="button" aria-label="Copy example" title="Copy example" @click="copyCode"><CopyIcon aria-hidden="true" /></button>
              </div>
              <div v-if="!codeMode" class="preview-stage">
                <div class="preview-content">
                  <GlassButton v-if="activeSlug === 'button'">Continue</GlassButton>
                  <GlassActionButton v-else-if="activeSlug === 'action-button'" :on-action="previewAction" pending-label="Deploying…" success-label="Deployed" :reset-after="2200">Deploy</GlassActionButton>
                  <GlassTabs v-else-if="activeSlug === 'tabs'" v-model="currentTab" :options="scenes" label="Account view" />
                  <GlassBadge v-else-if="activeSlug === 'badge'">New</GlassBadge>
                  <GlassSlideToConfirm v-else-if="activeSlug === 'slide-to-confirm'" :on-confirm="previewAction" pending-label="Sending…" success-label="Sent" :reset-after="2200" mirror>Slide to send</GlassSlideToConfirm>
                  <GlassCard v-else-if="activeSlug === 'card'" class="preview-card"><span class="card-kicker">LIQUID GLASS</span><strong>Card surface</strong><small>Refracts its backdrop</small></GlassCard>
                  <GlassRange v-else-if="activeSlug === 'slider'" v-model="range" label="Volume" :max="100" />
                  <GlassSwitch v-else-if="activeSlug === 'switch'" v-model="switched" label="Notifications" />
                  <GlassCheckbox v-else-if="activeSlug === 'checkbox'" v-model="checked" label="Remember this device" />
                  <GlassSelect v-else-if="activeSlug === 'select'" v-model="selected" label="Plan" :options="plans" />
                  <GlassButtonGroup v-else-if="activeSlug === 'button-group'" aria-label="Page navigation"><GlassButtonGroupItem reveal="Previous"><ArrowLeftIcon aria-hidden="true" /></GlassButtonGroupItem><GlassButtonGroupItem reveal="Next"><ArrowRightIcon aria-hidden="true" /></GlassButtonGroupItem></GlassButtonGroup>
                  <GlassDropdownMenu v-else-if="activeSlug === 'dropdown-menu'" label="Open actions" :items="menuItems" />
                  <GlassMenu v-else-if="activeSlug === 'menu'" label="Open actions" :items="growingMenuItems" />
                  <GlassPopover v-else-if="activeSlug === 'popover'" label="Open popover"><template #default="{ close }"><div class="popover-demo"><strong>Quick settings</strong><p>Adjust how this glass surface behaves.</p><button type="button" @click="close">Done</button></div></template></GlassPopover>
                  <GlassSearch v-else-if="activeSlug === 'search'" label="Search components" :layers="searchLayers" @action="(item) => navigate(item.value)" />
                  <GlassInput v-else-if="activeSlug === 'input'" v-model="input" label="Email address" placeholder="you@example.com" />
                  <div v-else-if="activeSlug === 'dialog'" class="dialog-demo"><GlassButton @click="dialogOpen = true">Open dialog</GlassButton><GlassDialog v-model="dialogOpen" title="Changes saved" description="Your settings have been updated."><template #footer="{ close }"><GlassButton @click="close">Done</GlassButton></template></GlassDialog></div>
                  <div v-else-if="activeSlug === 'accordion'" class="accordion-demo">
                    <GlassAccordion v-model="accordion" :items="accordionItems" />
                    <GlassAccordion v-model="accordionTiles" :items="accordionItems" variant="tiles" />
                  </div>
                  <div v-else-if="activeSlug === 'toast'" class="toast-demo"><GlassToaster /><GlassButton @click="notify">Show notification</GlassButton></div>
                  <GlassActionButton v-else-if="activeSlug === 'sweep'" :on-action="previewAction" :sweep="{ change: turnPreview }" pending-label="Turning…" :reset-after="700">{{ swept ? 'Turn back' : 'Turn the page' }}</GlassActionButton>
                </div>
              </div>
              <pre v-else class="code-view"><code>{{ source }}</code></pre>
            </section>

            <section v-if="activeDoc.props?.length" class="props-section">
              <h2>API Reference</h2>
              <p class="section-lead">Props for <code>{{ activeDoc.exportName }}</code>.</p>
              <div class="table-scroll"><table><thead><tr><th>Prop</th><th>Type</th><th>Default</th></tr></thead><tbody><tr v-for="prop in activeDoc.props" :key="prop.name"><td><code>{{ prop.name }}</code></td><td><code>{{ prop.type }}</code></td><td><code>{{ prop.default ?? '—' }}</code></td></tr></tbody></table></div>
            </section>
            <section class="install-section"><h2>Installation</h2><pre><code>npm install liquid-glass-vue</code></pre><p>Import the component and stylesheet from <code>liquid-glass-vue</code>.</p></section>
            <div class="page-navigation"><button type="button" @click="navigate(componentDocs[Math.max(0, componentDocs.findIndex((doc) => doc.slug === activeSlug) - 1)].slug)">Previous</button><button type="button" @click="navigate(componentDocs[Math.min(componentDocs.length - 1, componentDocs.findIndex((doc) => doc.slug === activeSlug) + 1)].slug)">Next <ChevronRightIcon aria-hidden="true" /></button></div>
          </template>
          <template v-else>
            <section class="starter-content">
              <h2>{{ activeSlug === 'installation' ? 'Requirements' : activeSlug === 'layout' ? 'A surface behind your content' : 'How it works' }}</h2>
              <p>Vue 3.5 and a browser with WebGL2 are recommended. The renderer snapshots the DOM below each glass surface and bends it through a shared WebGL2 context.</p>
              <pre><code>npm install liquid-glass-vue</code></pre>
              <p>Import the components and stylesheet from the package entry. If WebGL2 is unavailable, the components keep their CSS appearance.</p>
              <GlassCard class="starter-card"><strong>Liquid Glass for Vue</strong><span>Components stay in your DOM. The optical canvas sits behind the content.</span></GlassCard>
            </section>
          </template>
        </article>
        <footer class="site-footer"><span>Liquid Glass UI · Vue port</span><a href="https://github.com/bilalgursen/liquid-glass" target="_blank" rel="noreferrer">MIT licensed upstream project</a></footer>
      </main>
    </div>
  </div>
</template>

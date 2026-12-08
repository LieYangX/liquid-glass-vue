<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  GlassAccordion, GlassActionButton, GlassBadge, GlassButton, GlassButtonGroup, GlassButtonGroupItem,
  GlassCard, GlassCheckbox, GlassDialog, GlassDropdownMenu, GlassInput, GlassMenu, GlassPopover, GlassRange,
  GlassSearch, GlassSelect, GlassSlideToConfirm, GlassSwitch, GlassTabs, GlassToaster, toast,
} from './index'
import { ArrowLeftIcon, ArrowRightIcon, BookOpenIcon, ChevronRightIcon, CopyIcon, LayersIcon, MenuIcon, SearchIcon, ThemeIcon, XIcon } from './components/staticIcons'
import { componentDocs, docs } from './docs'

type Locale = 'en' | 'zh'
const activeSlug = ref(location.hash.replace(/^#\/?/, '') || 'introduction')
const activeDoc = computed(() => docs.find((doc) => doc.slug === activeSlug.value) ?? docs[0])
const locale = ref<Locale>((localStorage.getItem('liquid-glass-locale') as Locale) === 'zh' ? 'zh' : 'en')
const isZh = computed(() => locale.value === 'zh')
const ui = computed(() => isZh.value ? {
  docs: '文档',
  getStarted: '开始使用',
  components: '组件',
  search: '搜索组件',
  noResults: '没有匹配的组件',
  original: '上游 React 项目',
  vueHero: 'Vue 玻璃组件。',
  heroLead: '基于 WebGL2 液态玻璃引擎的 Vue 交互组件。浏览组件，打开页面查看实时预览、API 和代码。',
  webgl: 'WebGL2 渲染器',
  preview: '预览',
  code: '代码',
  copy: '复制示例',
  api: 'API 参考',
  propsFor: 'Props：',
  installation: '安装',
  importTip: '从组件库入口导入组件和样式。',
  requirements: '运行要求',
  howItWorks: '工作原理',
  surface: '内容背后的玻璃表面',
  recommended: '推荐使用 Vue 3.5 和支持 WebGL2 的浏览器。渲染器会采样玻璃表面下方的 DOM，并通过共享 WebGL2 上下文进行折射。',
  fallback: '如果浏览器不支持 WebGL2，组件仍会保留可读的 CSS 玻璃外观。',
  vuePort: 'Liquid Glass UI · Vue 移植',
  upstream: '上游项目 MIT 许可',
  toggleLanguage: '切换语言：English',
  closeNavigation: '关闭导航',
  openNavigation: '打开导航',
  toggleTheme: '切换主题',
  exampleView: '示例视图',
  component: '组件',
  homeTitle: 'Vue 玻璃组件。',
  homeMeta: ['Vue 3.5', 'WebGL2 渲染器', 'MIT 许可'],
  press: '按下',
  continue: '继续',
  deploy: '部署',
  deploying: '部署中…',
  deployed: '已部署',
  tabsLabel: '账户视图',
  tabs: ['概览', '详情', '动态'],
  badge: '新功能',
  sending: '发送中…',
  sent: '已发送',
  slideToSend: '滑动发送',
  cardKicker: 'LIQUID GLASS',
  cardTitle: '卡片表面',
  cardCopy: '折射背后的内容',
  volume: '音量',
  notifications: '通知',
  remember: '记住此设备',
  plan: '套餐',
  planOptions: ['入门版', '专业版', '企业版'],
  pageNavigation: '页面导航',
  openActions: '打开操作菜单',
  openPopover: '打开弹出层',
  quickSettings: '快速设置',
  quickSettingsCopy: '调整这个玻璃表面的行为。',
  done: '完成',
  searchComponents: '搜索组件',
  email: '电子邮箱',
  openDialog: '打开对话框',
  changesSaved: '更改已保存',
  settingsUpdated: '设置已更新。',
  showNotification: '显示通知',
  notificationTitle: '更改已保存',
  notificationCopy: '你的偏好设置已更新。',
  turning: '翻转中…',
  turnBack: '翻回来',
  turnPage: '翻转页面',
  prop: '属性',
  type: '类型',
  default: '默认值',
  installCopy: '从组件库入口导入组件和样式。',
  starterTitle: '运行要求',
  starterCopy: '推荐使用 Vue 3.5 和支持 WebGL2 的浏览器。渲染器会采样每个玻璃表面下方的 DOM，并通过共享 WebGL2 上下文进行折射。',
  starterFallback: '如果浏览器不支持 WebGL2，组件仍会保留可读的 CSS 玻璃外观。',
  previous: '上一个',
  next: '下一个',
} : {
  docs: 'Docs',
  getStarted: 'Get started',
  components: 'Components',
  search: 'Search components',
  noResults: 'No matching components',
  original: 'Original React project',
  vueHero: 'Glass components for Vue.',
  heroLead: 'A WebGL2 liquid-glass engine with interactive Vue components. Browse the components and open each page for a live preview, API and code.',
  webgl: 'WebGL2 renderer',
  preview: 'Preview',
  code: 'Code',
  copy: 'Copy example',
  api: 'API Reference',
  propsFor: 'Props for ',
  installation: 'Installation',
  importTip: 'Import the component and stylesheet from the package entry.',
  requirements: 'Requirements',
  howItWorks: 'How it works',
  surface: 'A surface behind your content',
  recommended: 'Vue 3.5 and a browser with WebGL2 are recommended. The renderer snapshots the DOM below each glass surface and bends it through a shared WebGL2 context.',
  fallback: 'If WebGL2 is unavailable, the components keep their CSS appearance.',
  vuePort: 'Liquid Glass UI · Vue port',
  upstream: 'MIT licensed upstream project',
  toggleLanguage: 'Switch language: 中文',
  closeNavigation: 'Close navigation',
  openNavigation: 'Open navigation',
  toggleTheme: 'Toggle theme',
  exampleView: 'Example view',
  component: 'COMPONENT',
  homeTitle: 'Glass components for Vue.',
  homeMeta: ['Vue 3.5', 'WebGL2 renderer', 'MIT license'],
  press: 'Press',
  continue: 'Continue',
  deploy: 'Deploy',
  deploying: 'Deploying…',
  deployed: 'Deployed',
  tabsLabel: 'Account view',
  tabs: ['Overview', 'Details', 'Activity'],
  badge: 'New',
  sending: 'Sending…',
  sent: 'Sent',
  slideToSend: 'Slide to send',
  cardKicker: 'LIQUID GLASS',
  cardTitle: 'Card surface',
  cardCopy: 'Refracts its backdrop',
  volume: 'Volume',
  notifications: 'Notifications',
  remember: 'Remember this device',
  plan: 'Plan',
  planOptions: ['Starter', 'Studio', 'Enterprise'],
  pageNavigation: 'Page navigation',
  openActions: 'Open actions',
  openPopover: 'Open popover',
  quickSettings: 'Quick settings',
  quickSettingsCopy: 'Adjust how this glass surface behaves.',
  done: 'Done',
  searchComponents: 'Search components',
  email: 'Email address',
  openDialog: 'Open dialog',
  changesSaved: 'Changes saved',
  settingsUpdated: 'Your settings have been updated.',
  showNotification: 'Show notification',
  notificationTitle: 'Changes saved',
  notificationCopy: 'Your preferences are up to date.',
  turning: 'Turning…',
  turnBack: 'Turn back',
  turnPage: 'Turn the page',
  prop: 'Prop',
  type: 'Type',
  default: 'Default',
  installCopy: 'Import the component and stylesheet from the package entry.',
  starterTitle: 'Requirements',
  starterCopy: 'Vue 3.5 and a browser with WebGL2 are recommended. The renderer snapshots the DOM below each glass surface and bends it through a shared WebGL2 context.',
  starterFallback: 'If WebGL2 is unavailable, the components keep their CSS appearance.',
  previous: 'Previous',
  next: 'Next',
})
const search = ref('')
const mobileMenu = ref(false)
const codeMode = ref(false)
const dark = ref(false)
const currentTab = ref(locale.value === 'zh' ? '概览' : 'Overview')
const switched = ref(true)
const checked = ref(true)
const swept = ref(false)
const range = ref(54)
const input = ref('hello@liquid.glass')
const selected = ref<string | null>(null)
const accordion = ref<string | null>('material')
const accordionTiles = ref<string | null>(null)
const dialogOpen = ref(false)
const filteredDocs = computed(() => componentDocs.filter((doc) => `${doc.title} ${doc.titleZh} ${doc.verb} ${doc.verbZh} ${doc.description} ${doc.descriptionZh}`.toLowerCase().includes(search.value.toLowerCase())))
const siteThemeClass = computed(() => dark.value ? 'theme-dark' : '')
const mobileMenuClass = computed(() => mobileMenu.value ? 'sidebar-open' : '')
function navActiveClass(slug: string) { return activeSlug.value === slug ? 'active' : '' }
function docTitle(doc: typeof docs[number]) { return isZh.value ? doc.titleZh : doc.title }
function docVerb(doc: typeof docs[number]) { return isZh.value ? (doc.verbZh ?? doc.verb) : doc.verb }
function docDescription(doc: typeof docs[number]) { return isZh.value ? doc.descriptionZh : doc.description }
const source = computed(() => {
  const name = activeDoc.value.slug === 'button-group' ? 'GlassButtonGroup, GlassButtonGroupItem'
    : activeDoc.value.slug === 'toast' ? 'GlassToaster, toast'
    : activeDoc.value.slug === 'sweep' ? 'GlassActionButton' : activeDoc.value.exportName ?? 'GlassButton'
  const section = activeDoc.value.slug === 'tabs' ? `<GlassTabs v-model="tab" :options="['${ui.value.tabs.join("', '")}']" label="${ui.value.tabsLabel}" />`
    : activeDoc.value.slug === 'switch' ? `<GlassSwitch v-model="enabled" label="${ui.value.notifications}" />`
      : activeDoc.value.slug === 'slider' ? `<GlassRange v-model="value" label="${ui.value.volume}" :max="100" />`
        : activeDoc.value.slug === 'checkbox' ? `<GlassCheckbox v-model="checked" label="${ui.value.remember}" />`
          : activeDoc.value.slug === 'sweep' ? `<GlassActionButton :on-action="save" sweep>${ui.value.turnPage}</GlassActionButton>`
        : activeDoc.value.slug === 'card' ? `<GlassCard :blur="3">${ui.value.cardCopy}</GlassCard>`
          : activeDoc.value.slug === 'badge' ? `<GlassBadge>${ui.value.badge}</GlassBadge>`
            : activeDoc.value.slug === 'slide-to-confirm' ? `<GlassSlideToConfirm :on-confirm="save">${ui.value.slideToSend}</GlassSlideToConfirm>`
              : activeDoc.value.slug === 'input' ? `<GlassInput v-model="email" label="${ui.value.email}" clearable />`
                : activeDoc.value.slug === 'select' ? `<GlassSelect v-model="value" label="${ui.value.plan}" :options="plans" />`
                  : activeDoc.value.slug === 'accordion' ? '<GlassAccordion v-model="open" :items="items" />'
                      : activeDoc.value.slug === 'dialog' ? `<GlassDialog v-model="open" title="${ui.value.changesSaved}" />`
                      : activeDoc.value.slug === 'toast' ? `<GlassToaster />\n<button @click="toast.success('${ui.value.changesSaved}')">${ui.value.showNotification}</button>`
                        : activeDoc.value.slug === 'dropdown-menu' ? `<GlassDropdownMenu label="${ui.value.openActions}" :items="items" />`
                          : activeDoc.value.slug === 'menu' ? '<GlassMenu label="Actions" :items="items" />'
                            : activeDoc.value.slug === 'search' ? `<GlassSearch label="${ui.value.searchComponents}" :layers="layers" />`
                          : activeDoc.value.slug === 'popover' ? '<GlassPopover label="More options">Popover content</GlassPopover>'
                          : activeDoc.value.slug === 'button-group' ? `<GlassButtonGroup aria-label="${ui.value.pageNavigation}"><GlassButtonGroupItem reveal="${ui.value.previous}"><span aria-hidden="true">&lt;</span></GlassButtonGroupItem><GlassButtonGroupItem reveal="${ui.value.next}"><span aria-hidden="true">&gt;</span></GlassButtonGroupItem></GlassButtonGroup>`
                              : activeDoc.value.slug === 'action-button' ? `<GlassActionButton :on-action="save">${ui.value.changesSaved}</GlassActionButton>`
                                : `<GlassButton>${ui.value.press}</GlassButton>`
  return ['<script setup lang="ts">', `import { ${name} } from 'liquid-glass-vue'`, "import 'liquid-glass-vue/style.css'", '<' + '/script>', '', '<template>', `  ${section}`, '<' + '/template>'].join('\n')
})
const scenes = computed(() => ui.value.tabs)
const plans = computed(() => [
  { value: 'starter', label: ui.value.planOptions[0] },
  { value: 'studio', label: ui.value.planOptions[1] },
  { value: 'enterprise', label: ui.value.planOptions[2] },
])
const accordionItems = computed(() => isZh.value ? [
  { value: 'material', title: '光学材质', content: '共享 WebGL2 引擎会折射每个玻璃表面下方的实时 DOM 快照。' },
  { value: 'motion', title: '弹簧动效', content: '表面会以弹簧驱动的位移和压力响应指针输入。' },
  { value: 'fallback', title: '优雅降级', content: '浏览器不支持 WebGL2 时，控件仍保留清晰可读的 CSS 玻璃外观。' },
] : [
  { value: 'material', title: 'Optical material', content: 'A shared WebGL2 engine refracts the live DOM snapshot beneath each glass surface.' },
  { value: 'motion', title: 'Spring motion', content: 'The surface responds to pointer input with spring-driven movement and pressure.' },
  { value: 'fallback', title: 'Graceful fallback', content: 'When WebGL2 is unavailable, the controls retain a readable CSS glass appearance.' },
])
const searchLayers = computed(() => [
  { value: 'components', label: ui.value.components, icon: LayersIcon, items: componentDocs.map(doc => ({ value: doc.slug, label: docTitle(doc), description: docDescription(doc) })) },
  { value: 'guides', label: isZh.value ? '指南' : 'Guides', icon: BookOpenIcon, items: docs.filter(doc => doc.group === 'start').map(doc => ({ value: doc.slug, label: docTitle(doc), description: docDescription(doc) })) },
])
const menuItems = computed(() => isZh.value
  ? [{ label: '复制' }, { label: '重命名' }, { label: '删除', destructive: true }]
  : [{ label: 'Duplicate' }, { label: 'Rename' }, { label: 'Delete', destructive: true }])
const notifications = ref(true)
const growingMenuItems = computed(() => [
  { label: isZh.value ? '复制' : 'Duplicate', group: isZh.value ? '文件' : 'File', shortcut: 'Ctrl+D' },
  { label: isZh.value ? '导出' : 'Export', children: [{ label: 'PNG' }, { label: 'PDF' }] },
  { label: ui.value.notifications, group: isZh.value ? '设置' : 'Settings', kind: 'checkbox' as const, checked: notifications.value, action: () => { notifications.value = !notifications.value } },
])
function navigate(slug: string) {
  activeSlug.value = slug
  codeMode.value = false
  mobileMenu.value = false
  location.hash = `/${slug}`
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
function toggleLocale() {
  locale.value = isZh.value ? 'en' : 'zh'
  localStorage.setItem('liquid-glass-locale', locale.value)
}
watch(locale, () => { currentTab.value = scenes.value[0] })
function syncHash() {
  activeSlug.value = location.hash.replace(/^#\/?/, '') || 'introduction'
  codeMode.value = false
}
async function copyCode() {
  await navigator.clipboard?.writeText(source.value)
}
function notify() { toast.success(ui.value.notificationTitle, { description: ui.value.notificationCopy }) }
function previewAction() { return new Promise<void>(resolve => window.setTimeout(resolve, 800)) }
function turnPreview() { swept.value = !swept.value }
onMounted(() => window.addEventListener('hashchange', syncHash))
onUnmounted(() => window.removeEventListener('hashchange', syncHash))
</script>

<template>
  <div class="site" :class="siteThemeClass" :data-theme="dark ? 'dark' : 'light'" :lang="locale">
    <header class="topbar">
      <a class="wordmark" href="#/introduction" @click.prevent="navigate('introduction')">Liquid<span>Glass</span></a>
      <nav class="top-links" :aria-label="ui.docs">
        <button type="button" class="top-link" @click="navigate('introduction')">{{ ui.docs }}</button>
        <a class="top-link" href="https://github.com/bilalgursen/liquid-glass" target="_blank" rel="noreferrer">GitHub <ChevronRightIcon aria-hidden="true" /></a>
        <button class="top-link language-toggle" type="button" :aria-label="ui.toggleLanguage" @click="toggleLocale">{{ isZh ? 'EN' : '中文' }}</button>
        <button class="icon-button" type="button" :aria-label="ui.toggleTheme" :title="ui.toggleTheme" @click="dark = !dark"><ThemeIcon aria-hidden="true" /></button>
      </nav>
      <button class="icon-button mobile-menu-button" type="button" :aria-label="mobileMenu ? ui.closeNavigation : ui.openNavigation" @click="mobileMenu = !mobileMenu"><component :is="mobileMenu ? XIcon : MenuIcon" aria-hidden="true" /></button>
    </header>

    <div class="docs-layout">
      <aside class="sidebar" :class="mobileMenuClass">
        <div class="sidebar-scroll">
          <div class="sidebar-search"><SearchIcon aria-hidden="true" /><input v-model="search" type="search" :placeholder="ui.search" :aria-label="ui.search" /></div>
          <section class="nav-group">
            <h2>{{ ui.getStarted }}</h2>
            <button v-for="doc in docs.filter((entry) => entry.group === 'start')" :key="doc.slug" type="button" class="nav-item" :class="navActiveClass(doc.slug)" @click="navigate(doc.slug)">{{ docTitle(doc) }}</button>
          </section>
          <section class="nav-group">
            <h2>{{ ui.components }}</h2>
            <button v-for="doc in filteredDocs" :key="doc.slug" type="button" class="nav-item" :class="navActiveClass(doc.slug)" @click="navigate(doc.slug)"><span>{{ docTitle(doc) }}</span><span v-if="doc.verb" class="nav-verb">{{ docVerb(doc) }}</span></button>
            <p v-if="!filteredDocs.length" class="no-results">{{ ui.noResults }}</p>
          </section>
          <a class="sidebar-source" href="https://github.com/bilalgursen/liquid-glass" target="_blank" rel="noreferrer">{{ ui.original }} <ChevronRightIcon aria-hidden="true" /></a>
        </div>
      </aside>

      <main class="doc-main">
        <div v-if="activeSlug === 'introduction'" class="index-page">
          <div class="eyebrow">LIQUID GLASS UI <span>·</span> VUE 3</div>
          <h1>{{ ui.homeTitle }}</h1>
          <p class="page-lead">{{ ui.heroLead }}</p>
          <div class="index-meta"><span v-for="meta in ui.homeMeta" :key="meta">{{ meta }}</span></div>
          <div class="component-grid">
            <button v-for="doc in componentDocs" :key="doc.slug" type="button" class="component-tile" @click="navigate(doc.slug)">
              <span class="tile-stage">
                <GlassButton v-if="doc.slug === 'button'">{{ ui.press }}</GlassButton>
                <GlassBadge v-else-if="doc.slug === 'badge'">{{ ui.badge }}</GlassBadge>
                <GlassTabs v-else-if="doc.slug === 'tabs'" v-model="currentTab" :options="scenes" :label="ui.exampleView" />
                <GlassCard v-else-if="doc.slug === 'card'" class="tile-card">{{ ui.cardTitle }}</GlassCard>
                <GlassSwitch v-else-if="doc.slug === 'switch'" v-model="switched" label="" />
                <GlassRange v-else-if="doc.slug === 'slider'" v-model="range" label="" :max="100" />
                <span v-else class="tile-name">{{ doc.exportName }}</span>
              </span>
              <span class="tile-copy"><span><strong>{{ docTitle(doc) }}</strong><small>{{ docVerb(doc) }} · {{ docDescription(doc) }}</small></span><ChevronRightIcon aria-hidden="true" /></span>
            </button>
          </div>
        </div>

        <article v-else class="doc-page">
          <div class="breadcrumbs"><button type="button" @click="navigate('introduction')">{{ ui.docs }}</button><span>/</span><span>{{ activeDoc.group === 'start' ? ui.getStarted : ui.components }}</span></div>
          <div class="eyebrow" v-if="activeDoc.verb">{{ docVerb(activeDoc)?.toUpperCase() }} <span>·</span> {{ ui.component }}</div>
          <h1>{{ docTitle(activeDoc) }}</h1>
          <p class="page-lead">{{ docDescription(activeDoc) }}</p>

          <template v-if="activeDoc.group === 'components'">
            <section class="example-section">
              <div class="example-toolbar">
                <div class="segmented" role="tablist" :aria-label="ui.exampleView">
                  <button type="button" role="tab" :aria-selected="!codeMode" :class="codeMode ? '' : 'selected'" @click="codeMode = false">{{ ui.preview }}</button>
                  <button type="button" role="tab" :aria-selected="codeMode" :class="codeMode ? 'selected' : ''" @click="codeMode = true">{{ ui.code }}</button>
                </div>
                <span class="file-name">{{ activeDoc.exportName }}.vue</span>
                <button class="icon-button copy-button" type="button" :aria-label="ui.copy" :title="ui.copy" @click="copyCode"><CopyIcon aria-hidden="true" /></button>
              </div>
              <div v-if="!codeMode" class="preview-stage">
                <div class="preview-content">
                  <GlassButton v-if="activeSlug === 'button'">{{ ui.continue }}</GlassButton>
                  <GlassActionButton v-else-if="activeSlug === 'action-button'" :on-action="previewAction" :pending-label="ui.deploying" :success-label="ui.deployed" :reset-after="2200">{{ ui.deploy }}</GlassActionButton>
                  <GlassTabs v-else-if="activeSlug === 'tabs'" v-model="currentTab" :options="scenes" :label="ui.tabsLabel" />
                  <GlassBadge v-else-if="activeSlug === 'badge'">{{ ui.badge }}</GlassBadge>
                  <GlassSlideToConfirm v-else-if="activeSlug === 'slide-to-confirm'" :on-confirm="previewAction" :pending-label="ui.sending" :success-label="ui.sent" :reset-after="2200" mirror>{{ ui.slideToSend }}</GlassSlideToConfirm>
                  <GlassCard v-else-if="activeSlug === 'card'" class="preview-card"><span class="card-kicker">{{ ui.cardKicker }}</span><strong>{{ ui.cardTitle }}</strong><small>{{ ui.cardCopy }}</small></GlassCard>
                  <GlassRange v-else-if="activeSlug === 'slider'" v-model="range" :label="ui.volume" :max="100" />
                  <GlassSwitch v-else-if="activeSlug === 'switch'" v-model="switched" :label="ui.notifications" />
                  <GlassCheckbox v-else-if="activeSlug === 'checkbox'" v-model="checked" :label="ui.remember" />
                  <GlassSelect v-else-if="activeSlug === 'select'" v-model="selected" :label="ui.plan" :options="plans" />
                  <GlassButtonGroup v-else-if="activeSlug === 'button-group'" :aria-label="ui.pageNavigation"><GlassButtonGroupItem :reveal="ui.previous"><ArrowLeftIcon aria-hidden="true" /></GlassButtonGroupItem><GlassButtonGroupItem :reveal="ui.next"><ArrowRightIcon aria-hidden="true" /></GlassButtonGroupItem></GlassButtonGroup>
                  <GlassDropdownMenu v-else-if="activeSlug === 'dropdown-menu'" :label="ui.openActions" :items="menuItems" />
                  <GlassMenu v-else-if="activeSlug === 'menu'" :label="ui.openActions" :items="growingMenuItems" />
                  <GlassPopover v-else-if="activeSlug === 'popover'" :label="ui.openPopover"><template #default="{ close }"><div class="popover-demo"><strong>{{ ui.quickSettings }}</strong><p>{{ ui.quickSettingsCopy }}</p><button type="button" @click="close">{{ ui.done }}</button></div></template></GlassPopover>
                  <GlassSearch v-else-if="activeSlug === 'search'" :label="ui.searchComponents" :placeholder="ui.searchComponents" :layers="searchLayers" @action="(item) => navigate(item.value)" />
                  <GlassInput v-else-if="activeSlug === 'input'" v-model="input" :label="ui.email" :placeholder="isZh ? 'name@example.com' : 'you@example.com'" />
                  <div v-else-if="activeSlug === 'dialog'" class="dialog-demo"><GlassButton @click="dialogOpen = true">{{ ui.openDialog }}</GlassButton><GlassDialog v-model="dialogOpen" :title="ui.changesSaved" :description="ui.settingsUpdated"><template #footer="{ close }"><GlassButton @click="close">{{ ui.done }}</GlassButton></template></GlassDialog></div>
                  <div v-else-if="activeSlug === 'accordion'" class="accordion-demo">
                    <GlassAccordion v-model="accordion" :items="accordionItems" />
                    <GlassAccordion v-model="accordionTiles" :items="accordionItems" variant="tiles" />
                  </div>
                  <div v-else-if="activeSlug === 'toast'" class="toast-demo"><GlassToaster /><GlassButton @click="notify">{{ ui.showNotification }}</GlassButton></div>
                  <GlassActionButton v-else-if="activeSlug === 'sweep'" :on-action="previewAction" :sweep="{ change: turnPreview }" :pending-label="ui.turning" :reset-after="700">{{ swept ? ui.turnBack : ui.turnPage }}</GlassActionButton>
                </div>
              </div>
              <pre v-else class="code-view"><code>{{ source }}</code></pre>
            </section>

            <section v-if="activeDoc.props?.length" class="props-section">
              <h2>{{ ui.api }}</h2>
              <p class="section-lead">{{ ui.propsFor }}<code>{{ activeDoc.exportName }}</code>.</p>
              <div class="table-scroll"><table><thead><tr><th>{{ ui.prop }}</th><th>{{ ui.type }}</th><th>{{ ui.default }}</th></tr></thead><tbody><tr v-for="prop in activeDoc.props" :key="prop.name"><td><code>{{ prop.name }}</code></td><td><code>{{ prop.type }}</code></td><td><code>{{ prop.default ?? '—' }}</code></td></tr></tbody></table></div>
            </section>
            <section class="install-section"><h2>{{ ui.installation }}</h2><pre><code>npm install liquid-glass-vue</code></pre><p>{{ ui.installCopy }}</p></section>
            <div class="page-navigation"><button type="button" @click="navigate(componentDocs[Math.max(0, componentDocs.findIndex((doc) => doc.slug === activeSlug) - 1)].slug)">{{ ui.previous }}</button><button type="button" @click="navigate(componentDocs[Math.min(componentDocs.length - 1, componentDocs.findIndex((doc) => doc.slug === activeSlug) + 1)].slug)">{{ ui.next }} <ChevronRightIcon aria-hidden="true" /></button></div>
          </template>
          <template v-else>
            <section class="starter-content">
              <h2>{{ activeSlug === 'installation' ? ui.requirements : activeSlug === 'layout' ? ui.surface : ui.howItWorks }}</h2>
              <p>{{ ui.starterCopy }}</p>
              <pre><code>npm install liquid-glass-vue</code></pre>
              <p>{{ ui.installCopy }} {{ ui.starterFallback }}</p>
              <GlassCard class="starter-card"><strong>{{ ui.cardTitle }}</strong><span>{{ ui.cardCopy }}</span></GlassCard>
            </section>
          </template>
        </article>
        <footer class="site-footer"><span>{{ ui.vuePort }}</span><a href="https://github.com/bilalgursen/liquid-glass" target="_blank" rel="noreferrer">{{ ui.upstream }}</a></footer>
      </main>
    </div>
  </div>
</template>

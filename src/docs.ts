export type DocEntry = {
  slug: string
  title: string
  group: 'start' | 'components'
  exportName?: string
  verb?: string
  description: string
  props?: { name: string; type: string; default?: string }[]
}

export const docs: DocEntry[] = [
  { slug: 'introduction', title: 'Introduction', group: 'start', description: 'Glass components for Vue, drawn with a shared WebGL2 engine.' },
  { slug: 'installation', title: 'Installation', group: 'start', description: 'Install the Vue package or run the library locally.' },
  { slug: 'layout', title: 'Building a screen', group: 'start', description: 'Compose surfaces, controls and interactive glass.' },
  { slug: 'ai', title: 'For AI agents', group: 'start', description: 'API and implementation notes for working with the kit.' },
  { slug: 'button', title: 'Button', group: 'components', exportName: 'GlassButton', verb: 'Press', description: 'A clear or tinted glass button that swells under the pointer.', props: [{ name: 'material', type: "'clear' | 'tinted'", default: "'clear'" }, { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl'", default: "'md'" }, { name: 'disabled', type: 'boolean', default: 'false' }, { name: 'blur', type: 'number', default: '2' }] },
  { slug: 'action-button', title: 'Action Button', group: 'components', exportName: 'GlassActionButton', verb: 'Merge', description: 'An async action button with idle, pending, success and error states.', props: [{ name: 'onAction', type: '() => unknown | Promise<unknown>' }, { name: 'pendingLabel', type: 'string' }, { name: 'successLabel', type: 'string' }, { name: 'resetAfter', type: 'number', default: '0' }] },
  { slug: 'tabs', title: 'Tabs', group: 'components', exportName: 'GlassTabs', verb: 'Travel', description: 'A segmented control whose selection travels as a glass lens.', props: [{ name: 'options', type: 'string[]' }, { name: 'v-model', type: 'string' }, { name: 'label', type: 'string' }] },
  { slug: 'badge', title: 'Badge', group: 'components', exportName: 'GlassBadge', verb: 'Flow', description: 'A tinted glass badge with text flowing through the lens.', props: [{ name: 'speed', type: 'number', default: '0.4' }, { name: 'tint', type: 'number', default: '0.82' }, { name: 'dotColor', type: 'string' }] },
  { slug: 'slide-to-confirm', title: 'Slide to Confirm', group: 'components', exportName: 'GlassSlideToConfirm', verb: 'Drag', description: 'A glass thumb is dragged to the end to run one deliberate action.', props: [{ name: 'onConfirm', type: '() => unknown | Promise<unknown>' }, { name: 'threshold', type: 'number', default: '0.9' }, { name: 'resetAfter', type: 'number', default: '0' }, { name: 'hint', type: 'boolean', default: 'true' }] },
  { slug: 'card', title: 'Card', group: 'components', exportName: 'GlassCard', verb: 'Hold', description: 'A frosted glass card that bends the scene behind its rim.', props: [{ name: 'blur', type: 'number', default: '2' }, { name: 'tint', type: 'string', default: "'#ffffff'" }, { name: 'backdrop', type: 'HTMLElement' }] },
  { slug: 'slider', title: 'Slider', group: 'components', exportName: 'GlassRange', verb: 'Slide', description: 'A glass thumb opens into a lens while held.', props: [{ name: 'v-model', type: 'number' }, { name: 'min / max / step', type: 'number', default: '0 / 100 / 1' }, { name: 'label', type: 'string' }] },
  { slug: 'switch', title: 'Switch', group: 'components', exportName: 'GlassSwitch', verb: 'Flip', description: 'A switch whose knob swells into a clear lens as it crosses the track.', props: [{ name: 'v-model', type: 'boolean' }, { name: 'label', type: 'string' }, { name: 'disabled', type: 'boolean', default: 'false' }] },
  { slug: 'checkbox', title: 'Checkbox', group: 'components', exportName: 'GlassCheckbox', verb: 'Tick', description: 'A checkbox under a cap of clear glass.', props: [{ name: 'v-model', type: 'boolean' }, { name: 'label', type: 'string' }, { name: 'disabled', type: 'boolean', default: 'false' }] },
  { slug: 'select', title: 'Select', group: 'components', exportName: 'GlassSelect', verb: 'Stretch', description: 'A select whose list stretches out from its trigger.', props: [{ name: 'v-model', type: 'string | null' }, { name: 'options', type: '{ value, label }[]' }, { name: 'placeholder', type: 'string' }] },
  { slug: 'button-group', title: 'Button Group', group: 'components', exportName: 'GlassButtonGroup', verb: 'Share', description: 'Related actions sharing one body of glass, side by side or stacked.', props: [{ name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'" }, { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'" }, { name: 'material', type: "'clear' | 'tinted'", default: "'tinted'" }] },
  { slug: 'dropdown-menu', title: 'Dropdown Menu', group: 'components', exportName: 'GlassDropdownMenu', verb: 'Open', description: 'A menu of actions that opens out from its trigger.', props: [{ name: 'label', type: 'string' }, { name: 'items', type: 'MenuItem[]' }] },
  { slug: 'popover', title: 'Popover', group: 'components', exportName: 'GlassPopover', verb: 'Unfold', description: 'A small surface its button unfolds into, right where the button is.', props: [{ name: 'label', type: 'string' }, { name: 'side', type: "'top' | 'bottom'", default: "'bottom'" }, { name: 'closeOnOutside', type: 'boolean', default: 'true' }] },
  { slug: 'menu', title: 'Menu', group: 'components', exportName: 'GlassMenu', verb: 'Grow', description: 'A contextual menu with items, groups, shortcuts and nested actions.' },
  { slug: 'search', title: 'Search', group: 'components', exportName: 'GlassSearch', verb: 'Find', description: 'Search across several layers and grow into matching results.', props: [{ name: 'layers', type: 'SearchLayer[]' }, { name: 'limit', type: 'number', default: '50' }, { name: 'action', type: '(item, layer) => void' }] },
  { slug: 'input', title: 'Input', group: 'components', exportName: 'GlassInput', verb: 'Type', description: 'A frosted text field with a clear button and validation message.', props: [{ name: 'v-model', type: 'string' }, { name: 'label', type: 'string' }, { name: 'error', type: 'string' }, { name: 'clearable', type: 'boolean', default: 'true' }] },
  { slug: 'dialog', title: 'Dialog', group: 'components', exportName: 'GlassDialog', verb: 'Rise', description: 'A pane of frosted glass that rises over the page.', props: [{ name: 'v-model', type: 'boolean' }, { name: 'title', type: 'string' }, { name: 'alert', type: 'boolean', default: 'false' }] },
  { slug: 'accordion', title: 'Accordion', group: 'components', exportName: 'GlassAccordion', verb: 'Expand', description: 'Glass pills expand into cards while neighbouring items make room.', props: [{ name: 'items', type: 'AccordionItem[]' }, { name: 'multiple', type: 'boolean', default: 'false' }, { name: 'variant', type: "'pills' | 'tiles'", default: "'pills'" }] },
  { slug: 'toast', title: 'Toast', group: 'components', exportName: 'GlassToaster', verb: 'Arrive', description: 'Notifications arrive as frosted glass and stack behind the newest.', props: [{ name: 'position', type: 'ToastPosition', default: "'top-right'" }, { name: 'maxVisible', type: 'number', default: '4' }] },
  { slug: 'sweep', title: 'Sweep', group: 'components', exportName: 'sweepPage', verb: 'Turn', description: 'Turn a whole page behind a travelling wave of colour.' },
]

export const componentDocs = docs.filter((entry) => entry.group === 'components')

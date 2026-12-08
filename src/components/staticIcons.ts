import { createStaticVNode, defineComponent, h } from 'vue'
import * as icons from './icons'

function renderIcon(icon: { name: string; template: string }) {
  const markup = icon.template.replace(' v-bind="$attrs"', '')
  return defineComponent({
    name: icon.name,
    inheritAttrs: false,
    setup(_, { attrs }) {
      return () => h('span', { ...attrs, class: ['lg-icon', attrs.class] }, [createStaticVNode(markup, 1)])
    },
  })
}

export const ArrowRightIcon = renderIcon(icons.ArrowRightIcon)
export const ArrowLeftIcon = renderIcon(icons.ArrowLeftIcon)
export const CheckIcon = renderIcon(icons.CheckIcon)
export const ChevronRightIcon = renderIcon(icons.ChevronRightIcon)
export const CopyIcon = renderIcon(icons.CopyIcon)
export const MenuIcon = renderIcon(icons.MenuIcon)
export const SearchIcon = renderIcon(icons.SearchIcon)
export const ThemeIcon = renderIcon(icons.ThemeIcon)
export const XIcon = renderIcon(icons.XIcon)
export const LayersIcon = renderIcon(icons.LayersIcon)
export const BookOpenIcon = renderIcon(icons.BookOpenIcon)

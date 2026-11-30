/**
 * Component manifest — the single list of what Numori UI ships.
 *
 * Kept as plain data (no imports) so it can be consumed by things that must
 * not pull Vue or any `.vue` file into their graph: the Nuxt module and the
 * Vite plugin both run in Node at config time and only need names and paths.
 *
 * `src/components/index.js` holds the matching real imports for bundling. The
 * two are cross-checked by `scripts/verify.mjs`, so a component added in one
 * place and forgotten in the other fails the build rather than shipping
 * half-registered.
 */

/** Default prefix for registered component names, e.g. `Ui` -> `<UiButton>`. */
export const DEFAULT_PREFIX = 'Ui'

/**
 * Base names of every shipped component, without prefix or extension.
 * Order is alphabetical, matching the files on disk.
 * @type {string[]}
 */
export const COMPONENT_NAMES = [
  'Alert',
  'AppShell',
  'Avatar',
  'Badge',
  'Banner',
  'Breadcrumb',
  'Button',
  'Card',
  'Checkbox',
  'ChipsInput',
  'CodeBlock',
  'CopyField',
  'DescriptionList',
  'Divider',
  'Drawer',
  'Dropdown',
  'DropdownItem',
  'DropdownRow',
  'DropdownSubmenu',
  'EmptyState',
  'FileInput',
  'FormField',
  'IconTile',
  'Input',
  'Kbd',
  'ListMenu',
  'ListMenuItem',
  'Modal',
  'Numpad',
  'PageHeader',
  'Pagination',
  'Popup',
  'ProgressBar',
  'Prompt',
  'Radio',
  'SectionHeading',
  'Segmented',
  'Select',
  'Sidebar',
  'SidebarGroup',
  'SidebarItem',
  'Skeleton',
  'Slider',
  'Spinner',
  'SplitPane',
  'StatCard',
  'Stepper',
  'Table',
  'Tabs',
  'ThemeToggle',
  'Toast',
  'Toggle',
  'Tooltip',
  'Tree',
  'VirtualList',
]

/**
 * The icon component is listed separately: it lives outside `components/`
 * because it is the framework seam rather than a UI primitive, and the other
 * components import it directly by path.
 */
export const ICON_COMPONENT = { name: 'Icon', file: 'icons/Icon.vue' }

/**
 * Every registerable component as `{ name, file }`, where `file` is relative
 * to `src/`. Includes the icon component.
 * @returns {Array<{ name: string, file: string }>}
 */
export function componentEntries() {
  return [
    ...COMPONENT_NAMES.map((name) => ({ name, file: `components/${name}.vue` })),
    ICON_COMPONENT,
  ]
}

/**
 * Apply a prefix to a base component name.
 *
 * The prefix must be non-empty; the entry points validate this. Registering
 * bare names breaks `Button`, whose root is `<component :is="tag">` with `tag`
 * defaulting to `'button'` — Vue capitalises when resolving dynamic components,
 * so a registered `Button` would match its own root element and recurse.
 *
 * @param {string} name Base name, e.g. 'Button'.
 * @param {string} [prefix=DEFAULT_PREFIX] Prefix to apply, e.g. 'Ui' or 'N'.
 * @returns {string} e.g. 'UiButton'
 */
export function prefixed(name, prefix = DEFAULT_PREFIX) {
  return `${prefix || ''}${name}`
}

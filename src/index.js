/**
 * Numori UI — the Numori design system as a standalone Vue 3 component library.
 *
 * This is the framework-agnostic entry point. It works in any Vue 3 app with
 * no build-tool integration at all:
 *
 *   import { createApp } from 'vue'
 *   import NumoriUI from 'numori-ui'
 *   import './app.css'            // @import "tailwindcss"; @import "numori-ui/css";
 *
 *   createApp(App).use(NumoriUI).mount('#app')
 *
 * For a nicer developer experience there are two build-tool integrations that
 * register the components for you, so templates need no imports:
 *
 *   - `numori-ui/nuxt` — a Nuxt module
 *   - `numori-ui/vite` — a Vite plugin
 *
 * Styling is Tailwind CSS v4 and is deliberately NOT bundled as compiled CSS.
 * The components are plain utility classes, so they inherit the host app's
 * Tailwind build: one pass, one stylesheet, no duplication, and every token is
 * overridable. All the host has to do is import `numori-ui/css`, which supplies
 * the design tokens and tells Tailwind to scan this package for classes.
 */

import { components } from './components/index.js'
import { DEFAULT_PREFIX, prefixed } from './manifest.js'
import { ICON_COMPONENT_KEY } from './icons/resolver.js'
import { registerIcons } from './icons/registry.js'

export * from './components/index.js'

export { DEFAULT_PREFIX, COMPONENT_NAMES, componentEntries, prefixed } from './manifest.js'
export { registerIcons, iconRegistry, resolveIconPath } from './icons/registry.js'
export { provideIconComponent, useIconComponent, ICON_COMPONENT_KEY } from './icons/resolver.js'
export { MDI_VIEW_BOX, mdiPaths, mdiIconNames } from './icons/mdi.js'
export { useBackButton } from './composables/useBackButton.js'
export { onClickOutside } from './composables/onClickOutside.js'
export { useEventListener } from './composables/useEventListener.js'

/**
 * Vue plugin that globally registers every Numori UI component.
 *
 * @type {import('vue').Plugin}
 *
 * @param {import('vue').App} app
 * @param {object} [options]
 * @param {string} [options.prefix='Ui']
 *   Prefix for registered tags. `'Ui'` gives `<UiButton>`. Must be non-empty —
 *   see the note in `install` for why.
 * @param {string[]} [options.include]
 *   Register only these base names (e.g. `['Button', 'Modal']`). Note this
 *   affects *global registration* only — it is not tree-shaking. To actually
 *   drop unused components from the bundle, skip the plugin and import the
 *   components you use directly.
 * @param {string[]} [options.exclude]
 *   Skip these base names. Useful when the host has its own `<UiButton>`.
 * @param {object} [options.icons]
 * @param {import('vue').Component|string} [options.icons.component]
 *   Render all icons with this component instead of the bundled inline SVGs.
 *   Receives a `name` prop and must forward `class` to its root element.
 * @param {Record<string,string>} [options.icons.extra]
 *   Extra icon path data to add to the bundled set, keyed by name.
 *
 * @example Default registration
 * app.use(NumoriUI)
 *
 * @example Custom prefix
 * app.use(NumoriUI, { prefix: 'N' })   // <NButton>
 *
 * @example Delegate icons to an existing icon component
 * app.use(NumoriUI, { icons: { component: MyIcon } })
 */
export const NumoriUI = {
  install(app, options = {}) {
    const { prefix = DEFAULT_PREFIX, include, exclude = [], icons = {} } = options

    // An empty prefix is rejected rather than merely discouraged. `Button`
    // renders its root as `<component :is="tag">` with `tag` defaulting to
    // `'button'`, and Vue's dynamic-component lookup capitalises before
    // matching — so a globally registered `Button` would resolve `'button'`
    // back to itself and recurse until the stack blows. The failure is a bare
    // "Maximum call stack size exceeded" with no hint of the cause, so it is
    // much kinder to refuse up front.
    if (typeof prefix !== 'string' || prefix.length === 0) {
      throw new Error(
        '[numori-ui] `prefix` must be a non-empty string. Registering components under their ' +
          'bare names would make <Button> resolve its own native `button` root element, ' +
          'recursing infinitely. Use a prefix such as "Ui" or "N".',
      )
    }

    if (icons.extra) registerIcons(icons.extra)
    // app-level provide, so it reaches every component including those
    // teleported out of the tree (modals, select panels).
    if (icons.component) app.provide(ICON_COMPONENT_KEY, icons.component)

    for (const [name, component] of Object.entries(components)) {
      if (include && !include.includes(name)) continue
      if (exclude.includes(name)) continue
      app.component(prefixed(name, prefix), component)
    }
  },
}

export default NumoriUI

/**
 * Build a Vue plugin that globally registers only the components you hand it.
 *
 * `NumoriUI` is convenient but it is not tree-shakeable: to register everything
 * it has to reference everything, so `app.use(NumoriUI)` puts all 29 components
 * in your bundle (~82 kB) whether you render them or not. The `include` option
 * does not change that — it controls registration, not bundling.
 *
 * This factory is the way to get both. You import the components you want, so
 * the bundler sees exactly that set and drops the rest, and you still get global
 * tags instead of importing them into every file.
 *
 * Keys become the registered tag names verbatim, so no prefix option is needed
 * and there is no naming magic — rename in the object literal if you want a
 * different tag.
 *
 * @param {Record<string, import('vue').Component>} components
 *   Map of tag name to component, e.g. `{ UiButton, UiModal }`.
 * @param {object} [options]
 * @param {object} [options.icons] Same shape as the `NumoriUI` plugin's option.
 * @returns {import('vue').Plugin}
 *
 * @example Global tags, but only two components bundled
 * import { createNumoriUI, UiButton, UiModal } from 'numori-ui'
 *
 * app.use(createNumoriUI({ UiButton, UiModal }))
 *
 * @example Registering under different tag names
 * app.use(createNumoriUI({ NButton: UiButton, NModal: UiModal }))
 */
export function createNumoriUI(components = {}, options = {}) {
  const { icons = {} } = options

  // `UiButton` renders its root as `<component :is="tag">`, and Vue capitalises
  // when resolving a dynamic component. Registering it under a name that
  // case-insensitively matches one of those tags would make it resolve itself
  // and recurse until the stack overflows, reported only as "Maximum call stack
  // size exceeded". Cheap to catch here, miserable to debug later.
  const DYNAMIC_TAGS = ['button', 'a', 'div', 'span', 'label', 'li']
  for (const name of Object.keys(components)) {
    if (DYNAMIC_TAGS.includes(name.toLowerCase())) {
      throw new Error(
        `[numori-ui] Cannot register a component as "${name}": it collides with the native <${name.toLowerCase()}> ` +
          'element that UiButton can render as its root, which would recurse infinitely. ' +
          `Use a prefixed name such as "Ui${name}".`,
      )
    }
  }

  return {
    install(app) {
      if (icons.extra) registerIcons(icons.extra)
      if (icons.component) app.provide(ICON_COMPONENT_KEY, icons.component)

      for (const [name, component] of Object.entries(components)) {
        app.component(name, component)
      }
    },
  }
}

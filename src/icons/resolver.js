import { inject, provide } from 'vue'

/**
 * Icon resolution for Numori UI.
 *
 * The components render icons through `<UiIcon name="mdi:check" />`. By default
 * that resolves against the small set of Material Design Icons bundled with the
 * package (see `mdi.js`), drawn as inline SVG — no icon runtime, no network
 * request, works under SSR and inside a Capacitor `file://` shell.
 *
 * Hosts that already have an icon system (Nuxt's `<Icon>` from `@nuxt/icon`,
 * `unplugin-icons`, a sprite sheet, ...) can take over rendering entirely by
 * providing their own component, so the app ships one icon pipeline instead of
 * two. Anything Numori UI asks for is then requested from the host by name.
 */

/** Injection key for a host-supplied icon component. */
export const ICON_COMPONENT_KEY = Symbol('numori-ui:icon-component')

/**
 * Provide a custom icon component for every Numori UI icon below this point in
 * the tree. Call from a parent component's setup, or use the `icons.component`
 * option on the Vue plugin / Nuxt module to apply it app-wide.
 *
 * The component receives a single `name` prop (e.g. `'mdi:check'`) plus any
 * `class` the calling component applied for sizing and colour, so it must
 * accept and forward `class` to its root element.
 *
 * @param {import('vue').Component | string} component
 *   Component (or globally registered component name) to render icons with.
 *
 * @example Delegate to @nuxt/icon inside a Nuxt app
 * // plugins/numori-ui-icons.js
 * import { provideIconComponent } from 'numori-ui'
 * // in a parent component's setup():
 * provideIconComponent(resolveComponent('Icon'))
 */
export function provideIconComponent(component) {
  provide(ICON_COMPONENT_KEY, component)
}

/**
 * Read the host-supplied icon component, if any.
 * @returns {import('vue').Component | string | null}
 */
export function useIconComponent() {
  return inject(ICON_COMPONENT_KEY, null)
}

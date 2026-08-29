import { shallowRef } from 'vue'
import { mdiPaths } from './mdi.js'

/**
 * Runtime icon registry.
 *
 * Numori UI bundles only the Material Design Icons its own components need,
 * which keeps the package small but means an app drawing `<UiIcon>` with some
 * other icon would find nothing. Two escape hatches exist:
 *
 * 1. `registerIcons()` — add path data for extra icons, so `<UiIcon>` can draw
 *    them alongside the bundled set. Good for a handful of additions.
 * 2. A host icon component (see `resolver.js`) — hands rendering over entirely.
 *    Better when the app already has a full icon pipeline.
 *
 * The registry is a `shallowRef` holding an immutable object rather than a
 * plain mutable one, so registering icons after mount invalidates the
 * `computed` in `Icon.vue` and already-rendered icons appear.
 */

/**
 * The `/*#__PURE__*\/` annotation matters for tree-shaking. This is a top-level
 * function call, which a bundler must assume has side effects and therefore
 * cannot remove — and because its argument spreads `mdiPaths`, keeping it alive
 * also keeps every bundled icon path alive. That put the whole icon set into any
 * bundle importing any component, even `UiKbd`, which draws no icons at all.
 *
 * Marking it pure lets the bundler drop the registry when nothing references it,
 * and `mdiPaths` then falls away with it.
 *
 * @type {import('vue').ShallowRef<Record<string, string>>}
 */
export const iconRegistry = /*#__PURE__*/ shallowRef({ ...mdiPaths })

/**
 * Add icons to the registry, or override bundled ones.
 *
 * Keys may be bare (`'rocket'`) or prefixed (`'mdi:rocket'`) — the prefix is
 * stripped, matching how `<UiIcon>` looks names up. Values are the `d`
 * attribute of a path drawn on a 24x24 grid.
 *
 * @param {Record<string, string>} icons Map of icon name to SVG path data.
 *
 * @example
 * import { registerIcons } from 'numori-ui'
 * registerIcons({ rocket: 'M12 2c...' })
 * // <UiIcon name="mdi:rocket" class="w-5 h-5" />
 */
export function registerIcons(icons) {
  const next = { ...iconRegistry.value }
  for (const [name, path] of Object.entries(icons)) {
    next[name.replace(/^[a-z0-9]+:/i, '')] = path
  }
  iconRegistry.value = next
}

/**
 * Look up path data for an icon name.
 * @param {string} name Icon name, with or without a set prefix.
 * @returns {string | null}
 */
export function resolveIconPath(name) {
  return iconRegistry.value[String(name).replace(/^[a-z0-9]+:/i, '')] || null
}

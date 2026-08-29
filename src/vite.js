import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { COMPONENT_NAMES, DEFAULT_PREFIX, componentEntries, prefixed } from './manifest.js'

/**
 * Numori UI — Vite plugin.
 *
 * Gives a plain Vite + Vue app the same ergonomics the Nuxt module gives a Nuxt
 * app: write `<UiButton>` in a template and the import is added for you, with
 * only the components you actually reference ending up in the bundle.
 *
 * Auto-import is delegated to `unplugin-vue-components`, the de facto standard
 * for this in the Vite ecosystem, rather than reimplemented here. It is an
 * optional peer dependency — install it only if you want auto-import:
 *
 *   npm i -D unplugin-vue-components
 *
 * Without it (or with `autoImport: false`) the plugin still handles the Tailwind
 * wiring, and you register components the ordinary way with `app.use(NumoriUI)`.
 *
 * @example vite.config.js
 * import vue from '@vitejs/plugin-vue'
 * import numoriUI from 'numori-ui/vite'
 *
 * export default {
 *   plugins: [vue(), numoriUI()],
 * }
 *
 * @example Let the plugin own the Tailwind setup too
 * plugins: [vue(), numoriUI({ tailwind: true })]
 */

/** Package specifier used for the generated imports. */
const PKG = 'numori-ui'

/**
 * Map of base component name -> import specifier resolvable by the consumer.
 * Uses the package's `./src/*` export so the raw SFCs are compiled by the
 * host's own `@vitejs/plugin-vue`, which is what keeps tree-shaking intact.
 * @returns {Record<string, string>}
 */
function componentSpecifiers() {
  return Object.fromEntries(
    componentEntries().map(({ name, file }) => [name, `${PKG}/src/${file}`]),
  )
}

/**
 * Resolver for `unplugin-vue-components`.
 *
 * Export it directly when you already run `unplugin-vue-components` yourself
 * and just want Numori UI added to your existing resolver list.
 *
 * @param {object} [options]
 * @param {string} [options.prefix='Ui'] Prefix the components are written with.
 * @returns {{ type: 'component', resolve: (name: string) => { name: string, from: string } | undefined }}
 *
 * @example vite.config.js with your own unplugin setup
 * import Components from 'unplugin-vue-components/vite'
 * import { NumoriUIResolver } from 'numori-ui/vite'
 *
 * export default {
 *   plugins: [vue(), Components({ resolvers: [NumoriUIResolver()] })],
 * }
 */
export function NumoriUIResolver(options = {}) {
  const { prefix = DEFAULT_PREFIX } = options

  // See src/index.js: an empty prefix would have this resolver claim every
  // bare tag it knows a base name for, including `Button`, whose own root
  // element is a dynamic `button` — which recurses until the stack overflows.
  if (typeof prefix !== 'string' || prefix.length === 0) {
    throw new Error(
      '[numori-ui] `prefix` must be a non-empty string. Registering components under their ' +
        'bare names would make <Button> resolve its own native `button` root element, ' +
        'recursing infinitely. Use a prefix such as "Ui" or "N".',
    )
  }

  const specifiers = componentSpecifiers()

  return {
    type: 'component',
    resolve(name) {
      if (!name.startsWith(prefix)) return
      const base = name.slice(prefix.length)
      const from = specifiers[base]
      if (!from) return
      // SFCs are default exports.
      return { name: 'default', from }
    },
  }
}

/**
 * The Vite plugin.
 *
 * Returns an array of plugins (Vite flattens these), and resolves
 * asynchronously because the optional integrations are imported on demand —
 * Vite accepts promises in its `plugins` array.
 *
 * @param {object} [options]
 * @param {string} [options.prefix='Ui']
 *   Prefix the components are written with in templates.
 * @param {boolean} [options.autoImport=true]
 *   Auto-import referenced components via `unplugin-vue-components`.
 *   Silently inert (with a hint) if that package isn't installed.
 * @param {boolean} [options.tailwind=false]
 *   Also register `@tailwindcss/vite`. Use when you'd rather not add it
 *   yourself; requires `@tailwindcss/vite` to be installed.
 * @param {boolean} [options.dts=false]
 *   Ask `unplugin-vue-components` to emit a component type declaration file.
 *   Off by default — this library is JavaScript-first and most consumers have
 *   no use for it.
 * @returns {Promise<Array<import('vite').PluginOption>>}
 */
export default async function numoriUI(options = {}) {
  const { prefix = DEFAULT_PREFIX, autoImport = true, tailwind = false, dts = false } = options

  const plugins = [baseConfigPlugin()]

  if (autoImport) {
    const components = await loadUnpluginComponents()
    if (components) {
      plugins.push(
        components({
          dts,
          // Only touch what our resolver claims; the host's own components
          // directory scanning is left entirely alone.
          dirs: [],
          resolvers: [NumoriUIResolver({ prefix })],
        }),
      )
    }
  }

  if (tailwind) {
    const tailwindVite = await loadTailwindVite()
    if (tailwindVite) plugins.push(tailwindVite())
  }

  return plugins
}

/**
 * Small always-on plugin handling the config details that make importing raw
 * SFCs out of `node_modules` behave.
 *
 * @returns {import('vite').Plugin}
 */
function baseConfigPlugin() {
  return {
    name: 'numori-ui:config',
    enforce: 'pre',
    config() {
      return {
        optimizeDeps: {
          // The dep optimiser only understands JavaScript. Numori UI's
          // components are consumed as `.vue` source so the host compiles
          // them, so the package must stay out of the prebundle.
          exclude: [PKG],
        },
        ssr: {
          // Same reason on the server: the SFCs need the host's vue plugin,
          // which means they must not be externalised.
          noExternal: [PKG],
        },
      }
    },
  }
}

/**
 * Import an optional peer dependency, resolved from the **consuming project**
 * rather than from this package.
 *
 * A bare `import('unplugin-vue-components/vite')` resolves relative to this
 * file, which is wrong for an optional peer: the package is installed in the
 * app's `node_modules`, not ours. That lookup fails outright under pnpm's
 * strict layout and when the package is linked (`file:`/`npm link`), because
 * neither arrangement puts the app's dependencies on our resolution path.
 *
 * Resolving from `process.cwd()` is correct here — a Vite plugin is
 * instantiated while loading `vite.config.js`, with the working directory at
 * the project root.
 *
 * @param {string} specifier Module to load.
 * @returns {Promise<any | null>} The module, or null if it isn't installed.
 */
async function importFromProject(specifier) {
  const require = createRequire(join(process.cwd(), 'package.json'))
  try {
    return await import(pathToFileURL(require.resolve(specifier)).href)
  } catch {
    // Fall back to our own resolution path, which covers the case where the
    // dependency is hoisted somewhere cwd cannot see it.
    try {
      return await import(specifier)
    } catch {
      return null
    }
  }
}

/**
 * @returns {Promise<Function | null>} unplugin-vue-components' Vite plugin.
 */
async function loadUnpluginComponents() {
  const mod = await importFromProject('unplugin-vue-components/vite')
  if (mod) return mod.default

  console.warn(
    '[numori-ui] Auto-import is on but `unplugin-vue-components` could not be resolved.\n' +
      '  Install it:  npm i -D unplugin-vue-components\n' +
      '  Or set `autoImport: false` and register components with `app.use(NumoriUI)`.',
  )
  return null
}

/**
 * @returns {Promise<Function | null>} @tailwindcss/vite's plugin.
 */
async function loadTailwindVite() {
  const mod = await importFromProject('@tailwindcss/vite')
  if (mod) return mod.default

  console.warn(
    '[numori-ui] `tailwind: true` is set but `@tailwindcss/vite` could not be resolved.\n' +
      '  Install it:  npm i -D @tailwindcss/vite',
  )
  return null
}

export { COMPONENT_NAMES, DEFAULT_PREFIX, prefixed }

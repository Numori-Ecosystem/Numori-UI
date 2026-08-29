import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import {
  addComponent,
  addImports,
  addPluginTemplate,
  addTemplate,
  defineNuxtModule,
  useLogger,
} from '@nuxt/kit'
import { COMPONENT_NAMES, DEFAULT_PREFIX, componentEntries, prefixed } from './manifest.js'

/**
 * Absolute path to the package's `src/` directory.
 *
 * Deliberately not derived with `createResolver(import.meta.url)`: that resolves
 * relative to *this file*, which is `dist/nuxt.mjs` once built — so component
 * paths would come out as `dist/components/Button.vue`, which does not exist.
 * The module has to point at the shipped `src/` either way, because handing
 * Nuxt the raw SFCs is what lets it compile and tree-shake them.
 *
 * `dist/` and `src/` are both direct children of the package root, so going up
 * one level works whether this module is running from source (in-repo) or from
 * the published build.
 */
const SRC_DIR = join(dirname(dirname(fileURLToPath(import.meta.url))), 'src')

/**
 * Resolve a path inside the package's `src/`.
 * @param {string} relativePath e.g. 'components/Button.vue'
 * @returns {string} Absolute path.
 */
const fromSrc = (relativePath) => join(SRC_DIR, relativePath)

/**
 * Import an optional peer dependency, resolved from the **Nuxt project** rather
 * than from this package.
 *
 * A bare `import('@tailwindcss/vite')` resolves relative to this file, which is
 * wrong for an optional peer: it lives in the app's `node_modules`, not ours.
 * That lookup fails outright under pnpm's strict layout and whenever the package
 * is linked (`file:`/`npm link`), because neither arrangement puts the app's
 * dependencies on our resolution path.
 *
 * @param {string} specifier Module to load.
 * @param {string} projectRoot Directory to resolve from (nuxt.options.rootDir).
 * @returns {Promise<any | null>} The module, or null if it isn't installed.
 */
async function importFromProject(specifier, projectRoot) {
  try {
    const require = createRequire(join(projectRoot, 'package.json'))
    return await import(pathToFileURL(require.resolve(specifier)).href)
  } catch {
    // Fall back to our own resolution path, for layouts where the dependency is
    // hoisted somewhere the project root cannot see.
    try {
      return await import(specifier)
    } catch {
      return null
    }
  }
}

/**
 * Numori UI — Nuxt module.
 *
 * Registers every component so templates can use `<UiButton>` with no import,
 * exposes the library's composables to Nuxt's auto-import system, and can
 * optionally stand up the whole Tailwind v4 pipeline.
 *
 * Components are registered from source (`.vue`), not from the bundled build,
 * so Nuxt compiles them in the app's own Vite pass. That is what makes
 * per-component tree-shaking work: Nuxt only emits the components a template
 * actually references, so an app using three of them ships three.
 *
 * @example nuxt.config.ts
 * export default defineNuxtConfig({
 *   modules: ['numori-ui/nuxt'],
 *   numoriUi: { prefix: 'Ui' },
 * })
 */
export default defineNuxtModule({
  meta: {
    name: 'numori-ui',
    configKey: 'numoriUi',
    compatibility: { nuxt: '>=3.0.0' },
  },

  defaults: {
    /**
     * Prefix for auto-registered component names.
     * `'Ui'` gives `<UiButton>`, matching Numori Notes' existing templates.
     */
    prefix: DEFAULT_PREFIX,

    /** Register only these base names. `null` registers all of them. */
    include: null,

    /** Skip these base names — use when the app has its own `<UiButton>`. */
    exclude: [],

    /** Auto-import the library's composables (`useBackButton`, ...). */
    composables: true,

    /**
     * Set up Tailwind v4 for the whole app: registers `@tailwindcss/vite` and
     * injects a stylesheet importing Tailwind plus the Numori tokens.
     *
     * Leave this off if the app already configures Tailwind; in that case add
     * `@import "numori-ui/css";` to your own stylesheet instead.
     */
    tailwind: false,

    /**
     * Icon rendering. By default icons are inline SVGs from the subset bundled
     * with the package.
     *
     * `component` takes the *name* of a globally registered component — e.g.
     * `'Icon'` to render through `@nuxt/icon` — since nuxt.config cannot carry
     * a component reference. `extra` adds raw path data to the bundled set.
     */
    icons: {
      component: null,
      extra: null,
    },
  },

  async setup(options, nuxt) {
    const logger = useLogger('numori-ui')

    // See src/index.js: bare names make `Button` resolve its own `button` root
    // element and recurse until the stack overflows, with an error message that
    // gives no clue why. Fail the build instead.
    if (typeof options.prefix !== 'string' || options.prefix.length === 0) {
      throw new Error(
        '[numori-ui] `numoriUi.prefix` must be a non-empty string. Registering components under ' +
          'their bare names would make <Button> resolve its own native `button` root element, ' +
          'recursing infinitely. Use a prefix such as "Ui" or "N".',
      )
    }

    /* ── Components ─────────────────────────────────────────────────── *
     * `mode: 'all'` keeps them usable in SSR and client-only trees alike.
     * Registering by file path lets Nuxt handle transpiling and chunking. */
    const skipped = []
    for (const { name, file } of componentEntries()) {
      const wanted =
        (!options.include || options.include.includes(name)) && !options.exclude.includes(name)
      if (!wanted) {
        skipped.push(name)
        continue
      }
      addComponent({
        name: prefixed(name, options.prefix),
        filePath: fromSrc(file),
        mode: 'all',
      })
    }

    if (skipped.length) logger.info(`Not registering: ${skipped.join(', ')}`)

    /* ── Composables ────────────────────────────────────────────────── */
    if (options.composables) {
      addImports([
        { name: 'useBackButton', from: fromSrc('composables/useBackButton.js') },
        { name: 'onClickOutside', from: fromSrc('composables/onClickOutside.js') },
        { name: 'useEventListener', from: fromSrc('composables/useEventListener.js') },
        { name: 'registerIcons', from: fromSrc('icons/registry.js') },
        { name: 'provideIconComponent', from: fromSrc('icons/resolver.js') },
      ])
    }

    /* ── Icon delegation / extra icons ──────────────────────────────── *
     * Needs a live Vue app: `provide` for the renderer and the runtime
     * registry for extra paths, so it happens in a plugin.
     *
     * The renderer is provided as a bare string. `<component :is="'Icon'">`
     * resolves a globally registered component by name, which means no proxy
     * component is needed and registration order doesn't matter — the lookup
     * happens at render time, long after every module has run. */
    if (options.icons?.component || options.icons?.extra) {
      const { component, extra } = options.icons
      addPluginTemplate({
        filename: 'numori-ui-icons.mjs',
        getContents: () =>
          [
            `import { defineNuxtPlugin } from '#app'`,
            `import { ICON_COMPONENT_KEY } from ${JSON.stringify(fromSrc('icons/resolver.js'))}`,
            extra
              ? `import { registerIcons } from ${JSON.stringify(fromSrc('icons/registry.js'))}`
              : null,
            ``,
            `export default defineNuxtPlugin({`,
            `  name: 'numori-ui:icons',`,
            `  enforce: 'pre',`,
            `  setup(nuxtApp) {`,
            extra ? `    registerIcons(${JSON.stringify(extra)})` : null,
            component
              ? `    nuxtApp.vueApp.provide(ICON_COMPONENT_KEY, ${JSON.stringify(component)})`
              : null,
            `  },`,
            `})`,
            ``,
          ]
            .filter((line) => line !== null)
            .join('\n'),
      })
    }

    /* ── Tailwind v4 ────────────────────────────────────────────────── */
    if (options.tailwind) {
      await setupTailwind(nuxt, logger)
    } else {
      // The tokens live in CSS, so unlike a v3 preset there is nothing to
      // inject on the app's behalf — `@theme` only has meaning inside a
      // stylesheet that imports Tailwind. Nudge rather than fail silently.
      nuxt.hook('build:before', () => {
        if (!appImportsNumoriCss(nuxt)) {
          logger.warn(
            'No stylesheet appears to import "numori-ui/css" — components may render unstyled.\n' +
              '  Add to your Tailwind entry stylesheet:\n' +
              '    @import "tailwindcss";\n' +
              '    @import "numori-ui/css";\n' +
              '  Or set `numoriUi: { tailwind: true }` to have this module configure Tailwind.',
          )
        }
      })
    }
  },
})

/**
 * Best-effort check that the app pulls the design tokens in somewhere.
 * A missed detection only produces a warning, so it can never break a build.
 *
 * @param {object} nuxt
 * @returns {boolean}
 */
function appImportsNumoriCss(nuxt) {
  for (const entry of nuxt.options.css || []) {
    if (typeof entry !== 'string') continue
    if (entry.includes('numori-ui')) return true
    try {
      const path = entry.startsWith('~')
        ? entry.replace(/^~~?\/?/, `${nuxt.options.srcDir}/`)
        : entry
      if (existsSync(path) && readFileSync(path, 'utf8').includes('numori-ui')) return true
    } catch {
      // Unreadable or virtual entry — fall through to the warning.
    }
  }
  return false
}

/**
 * Register `@tailwindcss/vite` and generate a base stylesheet wiring Tailwind
 * to the Numori tokens. Opt-in, because taking over an app's CSS pipeline
 * should be a deliberate choice.
 *
 * The stylesheet is generated into Nuxt's buildDir with **absolute** `@source`
 * paths. That matters: Tailwind v4 bases automatic source detection on the
 * stylesheet's own location and skips `node_modules`, so a stylesheet shipped
 * inside the package would scan the wrong tree and find none of the app's
 * templates. Naming both roots explicitly removes the guesswork.
 *
 * `@tailwindcss/vite` is an optional peer — only this path needs it.
 *
 * @param {object} nuxt
 * @param {ReturnType<typeof useLogger>} logger
 */
async function setupTailwind(nuxt, logger) {
  const tailwindMod = await importFromProject('@tailwindcss/vite', nuxt.options.rootDir)
  if (!tailwindMod) {
    logger.error(
      '`numoriUi.tailwind` is enabled but @tailwindcss/vite could not be resolved.\n' +
        '  Install it:  npm i -D @tailwindcss/vite\n' +
        '  Or set `numoriUi: { tailwind: false }` and configure Tailwind yourself.',
    )
    return
  }
  const tailwindVite = tailwindMod.default

  nuxt.options.vite.plugins = nuxt.options.vite.plugins || []
  nuxt.options.vite.plugins.push(tailwindVite())

  const template = addTemplate({
    filename: 'numori-ui-tailwind.css',
    write: true,
    getContents: () =>
      [
        '/* Generated by numori-ui/nuxt (numoriUi.tailwind = true). */',
        '@import "tailwindcss";',
        `@import ${JSON.stringify(fromSrc('theme.css'))};`,
        '',
        '/* The library, then the app. Absolute so neither depends on where',
        ' * this generated file happens to sit. */',
        `@source ${JSON.stringify(fromSrc('components'))};`,
        `@source ${JSON.stringify(fromSrc('icons'))};`,
        `@source ${JSON.stringify(nuxt.options.srcDir)};`,
        ...(nuxt.options.rootDir !== nuxt.options.srcDir
          ? [`@source ${JSON.stringify(nuxt.options.rootDir)};`]
          : []),
        '',
      ].join('\n'),
  })

  nuxt.options.css = nuxt.options.css || []
  if (!nuxt.options.css.includes(template.dst)) nuxt.options.css.unshift(template.dst)

  logger.success('Tailwind v4 configured with the Numori UI theme.')
}

export { COMPONENT_NAMES, DEFAULT_PREFIX }

/**
 * build.mjs — produces the publishable `dist/`.
 *
 * Numori UI ships in two forms on purpose, because the two consumption paths
 * want different things:
 *
 *   - `src/` (shipped as-is) is what the Nuxt module and Vite plugin point at.
 *     Handing the host raw SFCs means the host's own Vite pass compiles them,
 *     which is what keeps per-component tree-shaking working — reference three
 *     components and you ship three.
 *
 *   - `dist/index.js` is a bundled build for everyone else: `app.use(NumoriUI)`
 *     in a plain Vue app, or any toolchain that can't compile `.vue`.
 *
 * On top of the Vite library build this script:
 *   1. Emits `dist/numori-ui.css` from `src/theme.css`, rewriting the `@source`
 *      globs so they are correct relative to `dist/`.
 *   2. Emits the hand-written type declarations.
 *
 * Usage: node scripts/build.mjs
 */
import { execFileSync } from 'node:child_process'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')

const step = (msg) => console.log(`\n▸ ${msg}`)

/* ── 1. Vite library build ─────────────────────────────────────────── */
step('Bundling with Vite')
execFileSync('npx', ['vite', 'build'], { cwd: root, stdio: 'inherit' })

await mkdir(dist, { recursive: true })

/* ── 2. Stylesheet ─────────────────────────────────────────────────── *
 * `theme.css` is the only place tokens are defined. The published stylesheet
 * inlines it and appends @source globs pointing back at the shipped `src/`,
 * relative to dist/ — Tailwind resolves @source against the file containing it.
 */
step('Generating dist/numori-ui.css')
const theme = await readFile(join(root, 'src', 'theme.css'), 'utf8')

const css = `${theme}
/* ------------------------------------------------------------------ *
 * Template sources
 * ------------------------------------------------------------------ *
 * Tailwind skips node_modules during automatic content detection, so a
 * package has to declare its own templates or none of the utilities its
 * components rely on would be generated in the consuming app's build.
 * Paths are relative to this file (dist/) and point at the shipped src/.
 * Only .vue files can contain classes, so the globs stay narrow.
 */
@source "../src/components/**/*.vue";
@source "../src/icons/**/*.vue";
`

await writeFile(join(dist, 'numori-ui.css'), css, 'utf8')

/* ── 3. Type declarations ──────────────────────────────────────────── *
 * Hand-written rather than generated: the library is JavaScript with JSDoc, so
 * there is no tsc pass to emit them. These exist purely so TypeScript
 * consumers get resolution and completion instead of an error.
 */
step('Writing type declarations')

const componentDts = `import type { Component, Plugin } from 'vue'

/**
 * Numori UI component. Props are documented with JSDoc on the components
 * themselves; this declaration exists so TypeScript consumers can import and
 * render them without error.
 */
type UiComponent = Component

export declare const UiAlert: UiComponent
export declare const UiAppShell: UiComponent
export declare const UiAvatar: UiComponent
export declare const UiBadge: UiComponent
export declare const UiBanner: UiComponent
export declare const UiBreadcrumb: UiComponent
export declare const UiButton: UiComponent
export declare const UiCard: UiComponent
export declare const UiCheckbox: UiComponent
export declare const UiChipsInput: UiComponent
export declare const UiCodeBlock: UiComponent
export declare const UiCopyField: UiComponent
export declare const UiDescriptionList: UiComponent
export declare const UiDivider: UiComponent
export declare const UiDrawer: UiComponent
export declare const UiDropdown: UiComponent
export declare const UiDropdownItem: UiComponent
export declare const UiDropdownRow: UiComponent
export declare const UiDropdownSubmenu: UiComponent
export declare const UiEmptyState: UiComponent
export declare const UiFileInput: UiComponent
export declare const UiFormField: UiComponent
export declare const UiIconTile: UiComponent
export declare const UiInput: UiComponent
export declare const UiKbd: UiComponent
export declare const UiListMenu: UiComponent
export declare const UiListMenuItem: UiComponent
export declare const UiModal: UiComponent
export declare const UiNumpad: UiComponent
export declare const UiPageHeader: UiComponent
export declare const UiPagination: UiComponent
export declare const UiPopup: UiComponent
export declare const UiProgressBar: UiComponent
export declare const UiPrompt: UiComponent
export declare const UiRadio: UiComponent
export declare const UiSectionHeading: UiComponent
export declare const UiSegmented: UiComponent
export declare const UiSelect: UiComponent
export declare const UiSidebar: UiComponent
export declare const UiSidebarGroup: UiComponent
export declare const UiSidebarItem: UiComponent
export declare const UiSkeleton: UiComponent
export declare const UiSlider: UiComponent
export declare const UiSpinner: UiComponent
export declare const UiSplitPane: UiComponent
export declare const UiStatCard: UiComponent
export declare const UiStepper: UiComponent
export declare const UiTable: UiComponent
export declare const UiTabs: UiComponent
export declare const UiThemeToggle: UiComponent
export declare const UiToast: UiComponent
export declare const UiToggle: UiComponent
export declare const UiTooltip: UiComponent
export declare const UiTree: UiComponent
export declare const UiVirtualList: UiComponent
export declare const UiIcon: UiComponent

export declare const components: Record<string, UiComponent>

export interface NumoriUIOptions {
  /** Prefix for registered tags. Default \`'Ui'\`. */
  prefix?: string
  /** Register only these base names. */
  include?: string[]
  /** Skip these base names. */
  exclude?: string[]
  icons?: {
    /** Render all icons with this component instead of the bundled SVGs. */
    component?: Component | string
    /** Extra icon path data, keyed by name. */
    extra?: Record<string, string>
  }
}

export declare const NumoriUI: Plugin<[NumoriUIOptions?]>
export default NumoriUI

/**
 * Build a plugin that registers only the components passed in, so unused ones
 * are tree-shaken. Keys become the registered tag names verbatim.
 *
 * Prefer this over \`NumoriUI\` when bundle size matters: \`app.use(NumoriUI)\`
 * references every component and so bundles all of them.
 */
export declare function createNumoriUI(
  components: Record<string, Component>,
  options?: { icons?: NumoriUIOptions['icons'] },
): Plugin

export declare const DEFAULT_PREFIX: string
export declare const COMPONENT_NAMES: string[]
export declare function componentEntries(): Array<{ name: string; file: string }>
export declare function prefixed(name: string, prefix?: string): string

/** Add icons to the runtime registry, or override bundled ones. */
export declare function registerIcons(icons: Record<string, string>): void
export declare const iconRegistry: { value: Record<string, string> }
export declare function resolveIconPath(name: string): string | null

export declare const ICON_COMPONENT_KEY: symbol
export declare function provideIconComponent(component: Component | string): void
export declare function useIconComponent(): Component | string | null

export declare const MDI_VIEW_BOX: string
export declare const mdiPaths: Record<string, string>
export declare const mdiIconNames: string[]

export declare function useBackButton(): {
  register: (handler: () => boolean, priority?: number) => number
  unregister: (id: number) => void
  invoke: () => boolean
  hasHandlers: { value: boolean }
}

export declare function onClickOutside(
  target: unknown,
  handler: (event: Event) => void,
  options?: { ignore?: unknown[] },
): () => void

export declare function useEventListener(
  target: unknown,
  event: string,
  handler: (event: Event) => void,
  options?: boolean | AddEventListenerOptions,
): () => void
`

const nuxtDts = `import type { NuxtModule } from '@nuxt/schema'

export interface NumoriUINuxtOptions {
  /** Prefix for auto-registered component names. Default \`'Ui'\`. */
  prefix?: string
  /** Register only these base names. \`null\` registers all. */
  include?: string[] | null
  /** Skip these base names. */
  exclude?: string[]
  /** Auto-import the library's composables. Default \`true\`. */
  composables?: boolean
  /** Register @tailwindcss/vite and a themed base stylesheet. Default \`false\`. */
  tailwind?: boolean
  icons?: {
    /** Name of a globally registered component to render icons with. */
    component?: string | null
    /** Extra icon path data, keyed by name. */
    extra?: Record<string, string> | null
  }
}

declare const module: NuxtModule<NumoriUINuxtOptions>
export default module

declare module '@nuxt/schema' {
  interface NuxtConfig {
    numoriUi?: NumoriUINuxtOptions
  }
  interface NuxtOptions {
    numoriUi?: NumoriUINuxtOptions
  }
}

export declare const COMPONENT_NAMES: string[]
export declare const DEFAULT_PREFIX: string
`

const viteDts = `import type { PluginOption } from 'vite'

export interface NumoriUIViteOptions {
  /** Prefix the components are written with in templates. Default \`'Ui'\`. */
  prefix?: string
  /** Auto-import components via unplugin-vue-components. Default \`true\`. */
  autoImport?: boolean
  /** Also register @tailwindcss/vite. Default \`false\`. */
  tailwind?: boolean
  /** Emit a component .d.ts from unplugin-vue-components. Default \`false\`. */
  dts?: boolean
}

export interface NumoriUIComponentResolver {
  type: 'component'
  resolve(name: string): { name: string; from: string } | undefined
}

/** Resolver for an existing unplugin-vue-components setup. */
export declare function NumoriUIResolver(options?: {
  prefix?: string
}): NumoriUIComponentResolver

declare function numoriUI(options?: NumoriUIViteOptions): Promise<PluginOption[]>
export default numoriUI

export declare const COMPONENT_NAMES: string[]
export declare const DEFAULT_PREFIX: string
export declare function prefixed(name: string, prefix?: string): string
`

await writeFile(join(dist, 'index.d.ts'), componentDts, 'utf8')
await writeFile(join(dist, 'nuxt.d.ts'), nuxtDts, 'utf8')
await writeFile(join(dist, 'vite.d.ts'), viteDts, 'utf8')

step('Done')
console.log('  dist/index.js        bundled components + Vue plugin')
console.log('  dist/nuxt.mjs        Nuxt module')
console.log('  dist/vite.mjs        Vite plugin')
console.log('  dist/numori-ui.css   theme tokens + @source declarations')
console.log('  dist/*.d.ts          type declarations')

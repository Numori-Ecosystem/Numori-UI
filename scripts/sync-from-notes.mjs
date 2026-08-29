/**
 * sync-from-notes.mjs — ports `components/ui/*.vue` out of Numori Notes and
 * into this package.
 *
 * Numori Notes is a Nuxt app, so its components lean on things that do not
 * exist in a standalone library: Nuxt's auto-imports (`ref`, `computed`,
 * `onMounted`, ...), `@vueuse/nuxt`'s auto-imported helpers, the `<Icon>`
 * component from `@nuxt/icon`, and an app-level `useBackButton` composable.
 * They were also written for Tailwind v3.
 *
 * This codemod makes them free-standing and v4-clean:
 *
 *   1. Injects explicit `vue` imports for every auto-imported API used.
 *   2. Rewrites `<Icon>` to the package's own inline-SVG `<UiIcon>`.
 *   3. Points VueUse-style helpers at the local, dependency-free equivalents.
 *   4. Imports sibling components explicitly instead of relying on
 *      Nuxt's directory-based auto-registration.
 *   5. Fixes Tailwind v3-only syntax (`theme` function calls, `bg-opacity-*`,
 *      `flex-shrink-0`).
 *
 * It is idempotent and safe to re-run: it always regenerates from the Notes
 * source, so re-running after an upstream change re-ports it. Anything the
 * codemod cannot handle mechanically is reported at the end and must be
 * resolved by hand.
 *
 * Usage: node scripts/sync-from-notes.mjs [path-to-numori-notes]
 */
import { execFileSync } from 'node:child_process'
import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const notesRoot = resolve(process.argv[2] || join(root, '..', 'numori-notes'))
const sourceDir = join(notesRoot, 'components', 'ui')
const targetDir = join(root, 'src', 'components')

/* ------------------------------------------------------------------ *
 * Vue APIs that Nuxt auto-imports and a library must import itself.
 * Compiler macros (defineProps/defineEmits/defineExpose/defineOptions)
 * are deliberately absent — they need no import.
 * ------------------------------------------------------------------ */
const VUE_APIS = [
  'ref',
  'shallowRef',
  'computed',
  'reactive',
  'readonly',
  'watch',
  'watchEffect',
  'nextTick',
  'onMounted',
  'onBeforeMount',
  'onUnmounted',
  'onBeforeUnmount',
  'onUpdated',
  'onActivated',
  'onDeactivated',
  'useAttrs',
  'useSlots',
  'useId',
  'provide',
  'inject',
  'toRef',
  'toRefs',
  'toValue',
  'unref',
  'isRef',
  'markRaw',
  'getCurrentInstance',
]

/** Helpers Numori Notes gets from @vueuse/nuxt, reimplemented locally. */
const LOCAL_COMPOSABLES = {
  onClickOutside: '../composables/onClickOutside.js',
  useEventListener: '../composables/useEventListener.js',
  useBackButton: '../composables/useBackButton.js',
}

/** Sibling components referenced in templates, mapped to their local file. */
const SIBLING_COMPONENTS = {
  UiButton: './Button.vue',
  UiModal: './Modal.vue',
  UiInput: './Input.vue',
  UiDivider: './Divider.vue',
  UiDropdownItem: './DropdownItem.vue',
  UiIcon: '../icons/Icon.vue',
}

/* ------------------------------------------------------------------ *
 * Tailwind v3 -> v4 rewrites
 * ------------------------------------------------------------------ */
const TAILWIND_REWRITES = [
  {
    // v4 removed the `theme` function in favour of the CSS variables that
    // @theme generates. Used inside arbitrary values, e.g.
    // [scrollbar-color:theme(colors.gray.300)_transparent]
    name: 'theme function -> var()',
    apply: (s) =>
      s.replace(
        /theme\(colors\.([a-z]+)\.(\d+)\)/g,
        (_, colour, step) => `var(--color-${colour}-${step})`,
      ),
  },
  {
    // The bg-opacity-* family was replaced by the `bg-color/opacity` slash
    // syntax. Handles optional variant prefixes (md:, hover:, ...).
    name: 'bg-opacity-* -> slash opacity',
    apply: (s) =>
      s.replace(
        /\b((?:[a-z-]+:)*)bg-([a-z]+(?:-\d+)?)\s+\1bg-opacity-(\d+)\b/g,
        (_, variant, colour, opacity) => `${variant}bg-${colour}/${opacity}`,
      ),
  },
  {
    // Renamed utilities in v4.
    name: 'flex-shrink-0 -> shrink-0',
    apply: (s) => s.replace(/\bflex-shrink-0\b/g, 'shrink-0'),
  },
  {
    name: 'flex-grow -> grow',
    apply: (s) => s.replace(/\bflex-grow\b(?!-)/g, 'grow'),
  },
]

/**
 * Per-file transforms that cannot be expressed as a generic rule.
 * Keyed by filename; each returns the rewritten source.
 */
const MANUAL_TRANSFORMS = {
  /**
   * Modal ships two rules that have no utility-class equivalent
   * (`env(safe-area-inset-*)`, and an `!important` max-height override).
   * They are relocated into `src/theme.css` so the package has exactly one
   * stylesheet: as a `<style scoped>` block they would be compiled into the
   * component when consumed as source, but emitted as a separate CSS file when
   * consumed as a bundle, leaving consumers with an import to make in some
   * setups and not others. See the "Component CSS" section of theme.css.
   */
  'Modal.vue': (source) => source.replace(/\n<style scoped>[\s\S]*?<\/style>\n/, '\n'),

  /**
   * Numori Notes is a client-only SPA, so it can touch `document` directly in
   * setup. A library cannot: a bare `document` is a ReferenceError under SSR,
   * and this call sits at the top level of setup. `globalThis.document` is
   * merely `undefined` on the server, and useEventListener skips nullish
   * targets, so the listener binds on the client and no-ops everywhere else.
   */
  'Dropdown.vue': (source) =>
    source.replace(/useEventListener\(document,/, 'useEventListener(globalThis.document,'),

  /**
   * Same root cause, different shape: an `{ immediate: true }` watcher calling
   * `window.addEventListener` runs synchronously during setup and throws under
   * SSR. Replacing the watcher and its matching `onBeforeUnmount` with a single
   * `useEventListener` on a getter fixes that and removes the manual teardown —
   * the target is re-evaluated when `captureKeyboard` changes, so binding
   * follows the prop.
   */
  'Numpad.vue': (source) => {
    const original =
      /\/\/ Attach\/detach global keyboard listener based on captureKeyboard prop\nwatch\(\n\s*\(\) => props\.captureKeyboard,[\s\S]*?onBeforeUnmount\(\(\) => \{\n\s*window\.removeEventListener\('keydown', handleKeydown\)\n\}\)\n/
    const replacement = `// Global keyboard capture, bound only while \`captureKeyboard\` is set.
// The target is a getter so it re-evaluates when the prop changes, and is
// nullish during SSR — useEventListener skips nullish targets and tears the
// listener down with the component, so no manual cleanup is needed.
useEventListener(
  () => (props.captureKeyboard ? globalThis.window : null),
  'keydown',
  handleKeydown,
)
`
    if (!original.test(source)) {
      warnings.push(
        'Numpad.vue: the SSR-unsafe keyboard watcher was not found — upstream changed, re-check by hand',
      )
      return source
    }
    return source.replace(original, replacement)
  },
}

/**
 * Blank out comments and string literals so identifier detection never fires
 * on prose in a JSDoc `@example` or on a word inside a class string.
 * Replaces with spaces to keep offsets stable.
 */
function maskCommentsAndStrings(code) {
  const blank = (m) => m.replace(/[^\n]/g, ' ')
  return code
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/\/\/[^\n]*/g, blank)
    .replace(/'(?:[^'\\\n]|\\.)*'/g, blank)
    .replace(/"(?:[^"\\\n]|\\.)*"/g, blank)
    .replace(/`(?:[^`\\]|\\.)*`/g, blank)
}

/** Split an SFC into its template, script-setup and style regions. */
function parseSfc(source) {
  const scriptMatch = source.match(/<script setup>\n([\s\S]*?)\n<\/script>/)
  if (!scriptMatch) return null
  return {
    scriptBody: scriptMatch[1],
    scriptStart: scriptMatch.index + '<script setup>\n'.length,
    scriptEnd: scriptMatch.index + '<script setup>\n'.length + scriptMatch[1].length,
  }
}

/**
 * Find the insertion point for generated imports: after the component's
 * leading JSDoc block if there is one (house style keeps the doc comment at
 * the very top), otherwise at the start of the script body.
 */
function importInsertOffset(scriptBody) {
  const leadingDoc = scriptBody.match(/^\s*\/\*\*[\s\S]*?\*\/\n/)
  return leadingDoc ? leadingDoc[0].length : 0
}

/** Detect which of `names` are called as functions in the (masked) code. */
function detectCalls(maskedCode, names) {
  return names.filter((name) => new RegExp(`\\b${name}\\s*\\(`).test(maskedCode))
}

/** Detect which sibling components a template actually renders. */
function detectComponents(template) {
  return Object.keys(SIBLING_COMPONENTS).filter((tag) =>
    new RegExp(`<${tag}[\\s/>]`).test(template),
  )
}

const warnings = []

async function port(file) {
  const source = await readFile(join(sourceDir, file), 'utf8')
  const sfc = parseSfc(source)

  if (!sfc) {
    warnings.push(`${file}: no <script setup> block found — copied verbatim`)
    await writeFile(join(targetDir, file), source, 'utf8')
    return { file, vueImports: [], composables: [], components: [] }
  }

  let out = source

  // ── 1. Rewrite the Nuxt <Icon> component to our inline-SVG one ──
  // Done before component detection so <UiIcon> is picked up as a sibling.
  out = out.replace(/<Icon(\s|\/|>)/g, '<UiIcon$1').replace(/<\/Icon>/g, '</UiIcon>')

  // ── 2. Tailwind v3 -> v4 ──
  for (const rewrite of TAILWIND_REWRITES) out = rewrite.apply(out)

  // ── 2b. File-specific fixes ──
  if (MANUAL_TRANSFORMS[file]) out = MANUAL_TRANSFORMS[file](out)

  // ── 3. Work out what needs importing ──
  const reparsed = parseSfc(out)
  const scriptBody = reparsed.scriptBody
  const masked = maskCommentsAndStrings(scriptBody)
  const template = out.slice(0, reparsed.scriptStart)

  const vueImports = detectCalls(masked, VUE_APIS)
  const composables = detectCalls(masked, Object.keys(LOCAL_COMPOSABLES))
  const components = detectComponents(template)

  // ── 4. Build the import block ──
  const lines = []
  if (vueImports.length) {
    lines.push(`import { ${vueImports.join(', ')} } from 'vue'`)
  }
  for (const tag of components) {
    lines.push(`import ${tag} from '${SIBLING_COMPONENTS[tag]}'`)
  }
  for (const name of composables) {
    lines.push(`import { ${name} } from '${LOCAL_COMPOSABLES[name]}'`)
  }

  if (lines.length) {
    const offset = reparsed.scriptStart + importInsertOffset(scriptBody)
    const block = lines.join('\n') + '\n'
    out = out.slice(0, offset) + block + out.slice(offset)
  }

  await writeFile(join(targetDir, file), out, 'utf8')
  return { file, vueImports, composables, components }
}

/* ------------------------------------------------------------------ */

await mkdir(targetDir, { recursive: true })

let files
try {
  files = (await readdir(sourceDir)).filter((f) => f.endsWith('.vue')).sort()
} catch {
  console.error(`\nCannot read ${sourceDir}\nPass the path to numori-notes as an argument.\n`)
  process.exit(1)
}

const results = []
for (const file of files) results.push(await port(file))

/* Format the generated output with the project's Prettier config. Without
 * this, re-running the codemod would reintroduce upstream formatting and every
 * sync would show spurious diffs — and `npm run lint` would fail on files
 * nobody hand-edited. */
try {
  execFileSync('npx', ['prettier', '--write', '--log-level', 'warn', 'src/components'], {
    cwd: root,
    stdio: 'inherit',
  })
} catch {
  warnings.push('Prettier failed to run — output is unformatted (`npm install` first?)')
}

console.log(`Ported ${results.length} components from ${sourceDir}\n`)
for (const r of results) {
  const bits = []
  if (r.vueImports.length) bits.push(`vue: ${r.vueImports.join(', ')}`)
  if (r.composables.length) bits.push(`local: ${r.composables.join(', ')}`)
  if (r.components.length) bits.push(`components: ${r.components.join(', ')}`)
  console.log(`  ${r.file.padEnd(22)} ${bits.join('  |  ') || '(no imports needed)'}`)
}

if (warnings.length) {
  console.log('\nWarnings:')
  for (const w of warnings) console.log(`  - ${w}`)
}

// Surface any leftover Nuxt-isms the codemod does not know how to translate,
// so they cannot silently ship broken.
const leftovers = []
for (const file of files) {
  const ported = await readFile(join(targetDir, file), 'utf8')
  const masked = maskCommentsAndStrings(ported)
  for (const suspect of [
    'useI18n',
    'useRoute',
    'useRouter',
    'useState',
    'useRuntimeConfig',
    'useNuxtApp',
    'useColorMode',
    'useHead',
    'useToast',
    '$fetch',
    'navigateTo',
  ]) {
    if (new RegExp(`\\b${suspect}\\s*\\(`).test(masked)) leftovers.push(`${file}: ${suspect}()`)
  }
  if (/theme\(/.test(ported)) leftovers.push(`${file}: leftover theme function call`)
  if (/bg-opacity-/.test(ported)) leftovers.push(`${file}: leftover bg-opacity-*`)
  if (/<Icon[\s/>]/.test(ported)) leftovers.push(`${file}: leftover <Icon>`)
}

if (leftovers.length) {
  console.log('\nUnresolved Nuxt/Tailwind-v3 references — fix these by hand:')
  for (const l of leftovers) console.log(`  ! ${l}`)
  process.exitCode = 1
} else {
  console.log('\nNo unresolved Nuxt or Tailwind-v3 references.')
}

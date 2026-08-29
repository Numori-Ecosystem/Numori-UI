/**
 * verify.mjs — structural checks on the package.
 *
 * These guard the invariants that are easy to break silently when adding or
 * renaming a component, and the project constraint that the source stays
 * JavaScript:
 *
 *   1. The files on disk, `src/manifest.js` and `src/components/index.js` all
 *      agree — a component registered by one path but not another would work in
 *      Nuxt and be missing in Vite (or vice versa).
 *   2. No component still relies on a Nuxt auto-import, which would throw only
 *      at runtime, in the consumer's app.
 *   3. No TypeScript in the source tree. `.d.ts` files under `dist/` are the
 *      one allowed exception: they are hand-written declarations for consumers,
 *      not code the library compiles.
 *   4. The published `dist/` contains everything the exports map promises.
 *
 * Usage: node scripts/verify.mjs
 */
import { readFile, readdir, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { COMPONENT_NAMES, componentEntries } from '../src/manifest.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const failures = []
const notes = []
const fail = (msg) => failures.push(msg)

/* ── 1. Manifest / disk / barrel agreement ─────────────────────────── */
const componentDir = join(root, 'src', 'components')
const onDisk = (await readdir(componentDir))
  .filter((f) => f.endsWith('.vue'))
  .map((f) => f.replace(/\.vue$/, ''))
  .sort()

const manifestNames = [...COMPONENT_NAMES].sort()

for (const name of onDisk) {
  if (!manifestNames.includes(name)) {
    fail(`components/${name}.vue exists but is missing from COMPONENT_NAMES in src/manifest.js`)
  }
}
for (const name of manifestNames) {
  if (!onDisk.includes(name)) {
    fail(`COMPONENT_NAMES lists "${name}" but src/components/${name}.vue does not exist`)
  }
}

const barrel = await readFile(join(componentDir, 'index.js'), 'utf8')
for (const name of manifestNames) {
  if (!new RegExp(`^import ${name} from '\\./${name}\\.vue'$`, 'm').test(barrel)) {
    fail(`src/components/index.js does not import ${name}`)
  }
  if (!new RegExp(`\\b${name} as Ui${name}\\b`).test(barrel)) {
    fail(`src/components/index.js does not export ${name} as Ui${name}`)
  }
  if (!new RegExp(`^  ${name},$`, 'm').test(barrel)) {
    fail(`src/components/index.js omits ${name} from the \`components\` map`)
  }
}

/* Every manifest entry must point at a file that exists. */
for (const { name, file } of componentEntries()) {
  try {
    await stat(join(root, 'src', file))
  } catch {
    fail(`manifest entry "${name}" points at missing file src/${file}`)
  }
}

notes.push(`${manifestNames.length} components + 1 icon component in sync`)

/* ── 2. No leftover Nuxt auto-imports in components ────────────────── */
const NUXT_ONLY = [
  'useI18n',
  'useRoute',
  'useRouter',
  'useState',
  'useRuntimeConfig',
  'useNuxtApp',
  'useColorMode',
  'useHead',
  'useFetch',
  'useAsyncData',
  'navigateTo',
  'defineNuxtComponent',
]

// Vue APIs that must be explicitly imported now that there is no auto-import.
const VUE_APIS = [
  'ref',
  'shallowRef',
  'computed',
  'reactive',
  'watch',
  'watchEffect',
  'nextTick',
  'onMounted',
  'onBeforeMount',
  'onUnmounted',
  'onBeforeUnmount',
  'useAttrs',
  'useSlots',
  'provide',
  'inject',
  'getCurrentScope',
  'onScopeDispose',
]

const maskCommentsAndStrings = (code) => {
  const blank = (m) => m.replace(/[^\n]/g, ' ')
  return code
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/\/\/[^\n]*/g, blank)
    .replace(/'(?:[^'\\\n]|\\.)*'/g, blank)
    .replace(/"(?:[^"\\\n]|\\.)*"/g, blank)
    .replace(/`(?:[^`\\]|\\.)*`/g, blank)
}

const vueFiles = [
  ...onDisk.map((n) => ({ label: `components/${n}.vue`, path: join(componentDir, `${n}.vue`) })),
  { label: 'icons/Icon.vue', path: join(root, 'src', 'icons', 'Icon.vue') },
]

for (const { label, path } of vueFiles) {
  const source = await readFile(path, 'utf8')
  // Matches both `<script setup>` and a plain `<script>` — Icon.vue uses the
  // latter because it needs a render function (see the note in that file).
  const scriptMatch = source.match(/<script(?:\s+setup)?\s*>([\s\S]*?)<\/script>/)
  const script = scriptMatch ? scriptMatch[1] : ''
  if (!scriptMatch) fail(`${label} has no <script> block`)
  const masked = maskCommentsAndStrings(script)

  for (const api of NUXT_ONLY) {
    if (new RegExp(`\\b${api}\\s*\\(`).test(masked)) {
      fail(`${label} still calls the Nuxt-only ${api}()`)
    }
  }

  // Anything called must be imported, declared locally, or a compiler macro.
  for (const api of VUE_APIS) {
    if (!new RegExp(`\\b${api}\\s*\\(`).test(masked)) continue
    const importedFromVue = new RegExp(`import \\{[^}]*\\b${api}\\b[^}]*\\} from 'vue'`).test(
      script,
    )
    const importedLocally = new RegExp(`import \\{[^}]*\\b${api}\\b[^}]*\\} from '\\.\\.?/`).test(
      script,
    )
    const declaredLocally = new RegExp(
      `(?:const|let|function)\\s+${api}\\b|\\b${api}\\s*[:=]\\s*(?:\\(|function)`,
    ).test(masked)
    if (!importedFromVue && !importedLocally && !declaredLocally) {
      fail(`${label} uses ${api}() without importing it`)
    }
  }

  // Nuxt's <Icon> must be gone; the library renders through its own UiIcon.
  const template = source.split(/<script/)[0]
  if (/<Icon[\s/>]/.test(template)) fail(`${label} still renders Nuxt's <Icon>`)

  // Tailwind v3 leftovers.
  if (/theme\(/.test(source)) fail(`${label} contains a Tailwind v3 theme() call`)
  if (/bg-opacity-/.test(source)) fail(`${label} contains bg-opacity-* (removed in v4)`)
  if (/\bflex-shrink-0\b/.test(source)) fail(`${label} contains flex-shrink-0 (renamed in v4)`)

  // The package must have exactly one stylesheet. A <style> block here would
  // be compiled into the component on the source path but emitted as a second
  // CSS file on the bundled path, so consumers would need one CSS import in
  // some setups and two in others. Non-utility rules belong in theme.css.
  if (/<style[\s>]/.test(source)) {
    fail(`${label} has a <style> block — move those rules into src/theme.css`)
  }
}

notes.push(`${vueFiles.length} SFCs free of Nuxt auto-imports and Tailwind v3 syntax`)

/* ── 3. No TypeScript in source ────────────────────────────────────── */
async function walk(dir) {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await walk(full)))
    else out.push(full)
  }
  return out
}

const sourceFiles = [
  ...(await walk(join(root, 'src'))),
  ...(await walk(join(root, 'scripts'))),
  join(root, 'vite.config.js'),
]

for (const file of sourceFiles) {
  if (/\.tsx?$/.test(file) && !file.endsWith('.d.ts')) {
    fail(`TypeScript source file found: ${file.replace(root + '/', '')}`)
  }
}

for (const { label, path } of vueFiles) {
  const source = await readFile(path, 'utf8')
  if (/<script[^>]*\blang=["']ts["']/.test(source)) {
    fail(`${label} uses <script lang="ts">`)
  }
}

notes.push(`${sourceFiles.length} source files, all JavaScript`)

/* ── 4. dist/ matches the exports map ──────────────────────────────── */
const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
let distChecked = 0

for (const [subpath, target] of Object.entries(pkg.exports)) {
  const targets =
    typeof target === 'string'
      ? [target]
      : Object.values(target).filter((v) => typeof v === 'string')
  for (const t of targets) {
    if (t.includes('*')) continue // wildcard subpaths resolve against src/
    if (!t.startsWith('./dist/')) continue
    try {
      await stat(join(root, t))
      distChecked++
    } catch {
      fail(`exports["${subpath}"] -> ${t} is missing (run \`npm run build\`)`)
    }
  }
}

if (distChecked) notes.push(`${distChecked} dist artefacts present`)

/* ── 5. The shipped stylesheet must be self-consistent ─────────────── *
 * A broken @source path is the worst kind of failure here: nothing errors,
 * Tailwind simply generates none of the components' utilities and the whole
 * library renders unstyled in the consumer's app. Resolve them for real.
 */
try {
  const css = await readFile(join(root, 'dist', 'numori-ui.css'), 'utf8')

  if (!css.includes('@theme')) fail('dist/numori-ui.css has no @theme block')
  if (!/@custom-variant dark/.test(css)) {
    fail('dist/numori-ui.css does not declare the class-based dark variant')
  }
  for (const token of ['--color-primary-400', '--color-gray-925', '--shadow-modal']) {
    if (!css.includes(token)) fail(`dist/numori-ui.css is missing the ${token} token`)
  }
  // Modal's non-utility rules were moved here; losing them silently breaks
  // safe-area handling on mobile.
  if (!css.includes('modal-panel--safe-area')) {
    fail('dist/numori-ui.css is missing the .modal-panel--safe-area rules')
  }

  const sources = [...css.matchAll(/@source\s+"([^"]+)"/g)].map((m) => m[1])
  if (sources.length === 0) {
    fail('dist/numori-ui.css declares no @source — consumers would get unstyled components')
  }

  for (const glob of sources) {
    // Resolve the glob's static prefix, which is what has to exist on disk.
    // Paths are relative to the stylesheet, i.e. to dist/.
    const staticPrefix = glob.split('*')[0].replace(/\/$/, '')
    const resolved = join(root, 'dist', staticPrefix)
    try {
      await stat(resolved)
    } catch {
      fail(`dist/numori-ui.css: @source "${glob}" resolves to a missing path (${resolved})`)
    }
  }

  notes.push(`stylesheet declares ${sources.length} resolvable @source path(s)`)
} catch (error) {
  if (distChecked) fail(`could not read dist/numori-ui.css: ${error.message}`)
}

/* ── Report ────────────────────────────────────────────────────────── */
console.log('')
for (const note of notes) console.log(`  ✓ ${note}`)

if (failures.length) {
  console.log('')
  for (const f of failures) console.log(`  ✗ ${f}`)
  console.log(`\n${failures.length} problem(s) found.\n`)
  process.exit(1)
}

console.log('\nAll checks passed.\n')

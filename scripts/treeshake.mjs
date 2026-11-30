/**
 * treeshake.mjs — measures what a consumer actually ships, and enforces budgets.
 *
 * Tree-shakeability is a headline guarantee of this package, and it is fragile in
 * ways that are invisible in review. Two real regressions found while building
 * it:
 *
 *   - A single top-level `Object.keys(mdiPaths)` and one `shallowRef({...})`
 *     without `/*#__PURE__*\/` kept the entire bundled icon set reachable, so
 *     importing `UiKbd` — a component that renders one `<kbd>` — shipped 7 kB.
 *   - Emitting `dist/` as one concatenated module meant bundlers had to
 *     tree-shake *within* a file, which they do poorly. Preserving module
 *     boundaries cut the same import to 443 bytes.
 *
 * Neither showed up as an error, a warning, or a failed build. Only measurement
 * catches them, so this measures.
 *
 * Each case is bundled for real with Vite, with `vue` and `tailwind-merge`
 * external so the numbers reflect Numori UI's own code rather than its peers.
 *
 * Usage: node scripts/treeshake.mjs   (run `npm run build` first)
 */
import { execFile } from 'node:child_process'
import { mkdtemp, mkdir, writeFile, readFile, rm, stat } from 'node:fs/promises'
import { promisify } from 'node:util'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const execFileAsync = promisify(execFile)
const root = join(dirname(fileURLToPath(import.meta.url)), '..')

/**
 * A marker string unique to a component's compiled output, used to assert that a
 * component is genuinely absent rather than merely that the bundle looks small.
 */
/**
 * A marker unique to each component's compiled output, so absence can be
 * asserted directly rather than inferred from a small byte count.
 *
 * Every marker is a **string literal or a prop name**, both of which survive
 * minification — prop names because Vue reads them at runtime. Local
 * identifiers must not be used: an earlier version of this file keyed Select on
 * `normalizedOptions` and Tooltip on `arrowClass`, which the minifier renames,
 * so those components looked absent from every bundle and the checks passed
 * without testing anything.
 */
const MARKERS = {
  Button: 'menu-item', // variant name (string literal)
  Input: 'stepperLayout', // prop name
  Modal: 'modal-panel', // class literal
  Numpad: 'captureKeyboard', // prop name
  Popup: 'backdropZ', // prop name
  Prompt: 'confirmOnEnter', // prop name
  Select: 'No results', // empty-state text
  Tooltip: 'group-hover:visible', // class literal
  SplitPane: 'resize-end', // emitted event name (string literal)
  VirtualList: 'end-reached', // emitted event name (string literal)
  Tree: 'application/x-numori-tree-node', // drag MIME type (string literal)
  ChipsInput: 'aria-autocomplete', // attribute name (string literal)
  Drawer: 'rounded-t-2xl', // class literal
  icons: 'M12 4a4 4 0 0 1 4 4', // bundled mdi:account path data
}

/**
 * Cases to measure.
 *
 * `maxBytes` is a ceiling with headroom, not a target — it exists to catch an
 * order-of-magnitude regression (a component dragging in the icon set, or the
 * bundle losing its module boundaries), not to police small changes.
 */
const CASES = [
  {
    name: 'named import: UiKbd',
    code: `import { UiKbd } from 'numori-ui'\nglobalThis.x = UiKbd`,
    maxBytes: 2_000,
    absent: ['Button', 'Input', 'Modal', 'Numpad', 'Prompt', 'Select', 'icons'],
  },
  {
    name: 'named import: UiButton',
    // Button renders a loading spinner, so the icon set is expected here.
    code: `import { UiButton } from 'numori-ui'\nglobalThis.x = UiButton`,
    maxBytes: 25_000,
    present: ['Button', 'icons'],
    absent: ['Input', 'Modal', 'Numpad', 'Popup', 'Prompt', 'Select', 'Tooltip'],
  },
  {
    name: 'named import: UiButton + UiModal + UiInput',
    code: `import { UiButton, UiModal, UiInput } from 'numori-ui'\nglobalThis.x = [UiButton, UiModal, UiInput]`,
    maxBytes: 45_000,
    present: ['Button', 'Modal', 'Input'],
    absent: ['Numpad', 'Popup', 'Prompt', 'Select', 'Tooltip'],
  },
  {
    name: 'named import: UiTabs + UiPagination + UiStatCard',
    // The dashboard pieces must not drag in the form or overlay components.
    code: `import { UiTabs, UiPagination, UiStatCard } from 'numori-ui'\nglobalThis.x = [UiTabs, UiPagination, UiStatCard]`,
    maxBytes: 30_000,
    absent: ['Button', 'Input', 'Modal', 'Numpad', 'Popup', 'Prompt', 'Select', 'Tooltip'],
  },
  {
    name: 'named import: UiSplitPane + UiVirtualList',
    // The mail layout primitives: neither renders an icon, so the icon set
    // and every form or overlay component must stay out.
    code: `import { UiSplitPane, UiVirtualList } from 'numori-ui'\nglobalThis.x = [UiSplitPane, UiVirtualList]`,
    maxBytes: 10_000,
    present: ['SplitPane', 'VirtualList'],
    absent: ['Button', 'Input', 'Modal', 'Numpad', 'Popup', 'Prompt', 'Select', 'Tree', 'icons'],
  },
  {
    name: 'named import: UiTree',
    // Renders a chevron, so the icon set is expected.
    code: `import { UiTree } from 'numori-ui'\nglobalThis.x = UiTree`,
    maxBytes: 25_000,
    present: ['Tree', 'icons'],
    absent: ['Button', 'Input', 'Modal', 'Popup', 'Select', 'SplitPane', 'VirtualList'],
  },
  {
    name: 'named import: UiChipsInput + UiDrawer',
    // Chips draw a remove icon, so the icon set is expected here.
    code: `import { UiChipsInput, UiDrawer } from 'numori-ui'\nglobalThis.x = [UiChipsInput, UiDrawer]`,
    maxBytes: 30_000,
    present: ['ChipsInput', 'Drawer', 'icons'],
    absent: [
      'Button',
      'Input',
      'Modal',
      'Numpad',
      'Popup',
      'Prompt',
      'Select',
      'Tree',
      'SplitPane',
    ],
  },
  {
    name: 'source import: Kbd.vue',
    code: `import UiKbd from 'numori-ui/src/components/Kbd.vue'\nglobalThis.x = UiKbd`,
    maxBytes: 2_000,
    needsVue: true,
    absent: ['Button', 'Input', 'Modal', 'Numpad', 'Prompt', 'Select', 'icons'],
  },
  {
    name: 'createNumoriUI({ UiButton, UiModal })',
    code: `import { createNumoriUI, UiButton, UiModal } from 'numori-ui'\nglobalThis.x = createNumoriUI({ UiButton, UiModal })`,
    maxBytes: 40_000,
    present: ['Button', 'Modal'],
    absent: ['Numpad', 'Popup', 'Prompt', 'Select', 'Tooltip'],
  },
  {
    name: 'app.use(NumoriUI) — registers everything',
    // Not a failure: a plugin that registers every component must reference
    // every component. The case is here to document the cost and to keep it
    // from growing unnoticed. Raised from 120 kB in 0.5.0, which added eleven
    // dashboard components (about 13 kB together), and to 170 kB in 0.6.0,
    // which added the layout and list primitives and the modal focus trap
    // (about 6 kB), and to 185 kB in 0.7.0 (chips input, drawer, toast actions).
    code: `import NumoriUI from 'numori-ui'\nglobalThis.x = NumoriUI`,
    maxBytes: 185_000,
    present: ['Button', 'Input', 'Modal', 'Numpad', 'Popup', 'Prompt', 'Select', 'Tooltip'],
  },
]

const VITE_CONFIG = (needsVue) => `import { defineConfig } from 'vite'
${needsVue ? "import vue from '@vitejs/plugin-vue'" : ''}
export default defineConfig({
  ${needsVue ? 'plugins: [vue()],' : ''}
  build: {
    lib: { entry: 'src/main.js', formats: ['es'], fileName: 'out' },
    minify: true,
    // Peers are excluded so the numbers measure Numori UI's own footprint.
    rollupOptions: { external: ['vue', 'tailwind-merge'] },
  },
  logLevel: 'error',
})
`

/** Link the package and the toolchain into a scratch project. */
async function scaffold(dir, needsVue) {
  await mkdir(join(dir, 'src'), { recursive: true })
  await mkdir(join(dir, 'node_modules'), { recursive: true })
  await writeFile(join(dir, 'package.json'), '{"name":"tsk","private":true,"type":"module"}')
  await writeFile(join(dir, 'vite.config.js'), VITE_CONFIG(needsVue))

  const { symlink } = await import('node:fs/promises')
  await symlink(root, join(dir, 'node_modules', 'numori-ui'), 'dir')
  for (const dep of ['vue', 'vite', '@vitejs', '.bin']) {
    await symlink(join(root, 'node_modules', dep), join(dir, 'node_modules', dep), 'dir').catch(
      () => {},
    )
  }
}

const results = []
let failed = 0

for (const testCase of CASES) {
  const dir = await mkdtemp(join(tmpdir(), 'numori-treeshake-'))
  try {
    await scaffold(dir, testCase.needsVue)
    await writeFile(join(dir, 'src', 'main.js'), testCase.code)

    await execFileAsync(join(root, 'node_modules', '.bin', 'vite'), ['build'], { cwd: dir })

    const outPath = join(dir, 'dist', 'out.js')
    await stat(outPath)
    const bundle = await readFile(outPath, 'utf8')
    const size = Buffer.byteLength(bundle)

    const problems = []
    if (size > testCase.maxBytes) {
      problems.push(`${size} bytes exceeds the ${testCase.maxBytes} byte budget`)
    }
    for (const name of testCase.absent ?? []) {
      if (bundle.includes(MARKERS[name])) problems.push(`${name} was not shaken out`)
    }
    for (const name of testCase.present ?? []) {
      if (!bundle.includes(MARKERS[name])) problems.push(`${name} is unexpectedly missing`)
    }

    const kb = (size / 1024).toFixed(1).padStart(6)
    if (problems.length) {
      failed++
      results.push(`✗ ${kb} kB  ${testCase.name}\n      ${problems.join('\n      ')}`)
    } else {
      results.push(`✓ ${kb} kB  ${testCase.name}`)
    }
  } catch (error) {
    failed++
    results.push(`✗ ${'  error'}  ${testCase.name}\n      ${error.message.split('\n')[0]}`)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

console.log('\n  Bundle size per consumption path (vue + tailwind-merge external):\n')
for (const line of results) console.log(`  ${line}`)
console.log(`\n  ${results.length - failed} passed, ${failed} failed\n`)

if (failed) process.exit(1)

/**
 * extract-icons.mjs — generates `src/icons/mdi.js`.
 *
 * Numori UI renders icons inline as SVG rather than depending on an icon
 * runtime, so the package works identically under Nuxt, plain Vite, and SSR
 * with no network requests and no peer module. To keep the bundle small we
 * embed only the Material Design Icons the components actually reference.
 *
 * The icon set is discovered by scanning the components for `mdi:*` strings,
 * so it stays in sync automatically — add an icon to a component, re-run
 * `npm run icons`, and it gets bundled.
 *
 * Usage: node scripts/extract-icons.mjs
 */
import { readFile, writeFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const componentsDir = join(root, 'src', 'components')
const iconsDir = join(root, 'src', 'icons')
const outFile = join(iconsDir, 'mdi.js')

// Icons that are reachable at runtime but not written as a literal in a
// template (defaults coming from props, or names a host may pass in).
const ALWAYS_INCLUDE = [
  'loading',
  'close',
  'chevron-down',
  'chevron-up',
  'chevron-left',
  'chevron-right',
  'check',
]

const iconSetPath = join(root, 'node_modules', '@iconify-json', 'mdi', 'icons.json')

/** Collect every `mdi:name` referenced across the component sources. */
async function discoverIconNames() {
  const files = (await readdir(componentsDir)).filter((f) => f.endsWith('.vue'))
  const names = new Set(ALWAYS_INCLUDE)

  for (const file of files) {
    const source = await readFile(join(componentsDir, file), 'utf8')
    for (const match of source.matchAll(/mdi:([a-z0-9-]+)/g)) {
      names.add(match[1])
    }
  }
  return [...names].sort()
}

/**
 * Pull the `<path>` data out of an Iconify body string.
 * Every MDI icon is a single path on a 24x24 grid using `currentColor`, so we
 * only need the `d` attribute — storing that instead of the full body markup
 * keeps the generated module about 40% smaller.
 */
function extractPathData(body, name) {
  const paths = [...body.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1])
  if (paths.length === 0) {
    throw new Error(`Icon "${name}" has no <path d="...">: ${body}`)
  }
  if (/<(?!path)[a-z]/i.test(body)) {
    throw new Error(`Icon "${name}" uses non-path elements, unsupported: ${body}`)
  }
  return paths
}

const names = await discoverIconNames()

let iconSet
try {
  iconSet = JSON.parse(await readFile(iconSetPath, 'utf8'))
} catch {
  console.error(
    `\nCould not read ${iconSetPath}\nRun \`npm install\` first — @iconify-json/mdi is a devDependency.\n`,
  )
  process.exit(1)
}

const entries = []
const missing = []

for (const name of names) {
  const icon = iconSet.icons[name]
  if (!icon) {
    missing.push(name)
    continue
  }
  const paths = extractPathData(icon.body, name)
  entries.push([name, paths])
}

if (missing.length) {
  console.error(`\nUnknown MDI icons referenced by components: ${missing.join(', ')}\n`)
  process.exit(1)
}

const body = entries
  .map(([name, paths]) => {
    const value = paths.length === 1 ? JSON.stringify(paths[0]) : JSON.stringify(paths.join(' '))
    return `  '${name}': ${value},`
  })
  .join('\n')

const output = `/**
 * GENERATED FILE — do not edit by hand.
 * Regenerate with: npm run icons
 *
 * Inline path data for the Material Design Icons used by Numori UI, keyed by
 * icon name without the \`mdi:\` prefix. All paths are drawn on a 24x24 grid
 * and filled with \`currentColor\`.
 *
 * Material Design Icons — https://pictogrammers.com/library/mdi/
 * Copyright (c) Austin Andrews and contributors, licensed under Apache-2.0:
 * https://github.com/Templarian/MaterialDesign/blob/master/LICENSE
 * Icon data sourced from @iconify-json/mdi.
 */

/** Shared viewBox for every icon in this set. */
export const MDI_VIEW_BOX = '0 0 24 24'

/** @type {Record<string, string>} */
export const mdiPaths = {
${body}
}

/**
 * Icon names available in the bundled subset.
 *
 * Annotated pure so bundlers can drop it. Without the annotation this
 * top-level \`Object.keys\` call is treated as a possible side effect, which
 * keeps \`mdiPaths\` reachable and forces every icon into any bundle that
 * touches this package — even one importing only \`UiKbd\`, which draws no
 * icons.
 */
export const mdiIconNames = /*#__PURE__*/ Object.keys(mdiPaths)
`

await writeFile(outFile, output, 'utf8')
console.log(`Wrote ${entries.length} icons to src/icons/mdi.js`)

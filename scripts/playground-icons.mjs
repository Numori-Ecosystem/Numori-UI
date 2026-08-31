/**
 * playground-icons.mjs — generates the playgrounds' extra-icon maps.
 *
 * The library bundles only the Material Design Icons its own components
 * reference (see scripts/extract-icons.mjs). The playgrounds are consumers that
 * show off many more icons than that, so they register the extra ones through
 * the library's own escape hatch — `registerIcons()` / the Nuxt module's
 * `icons.extra` option.
 *
 * This scans both playground entry files for `mdi:*` names, pulls the path data
 * out of `@iconify-json/mdi`, and writes an identical `extra-icons.js` module
 * into each playground. It mirrors extract-icons.mjs but writes into the
 * playgrounds instead of the library, so the shipped bundle stays lean.
 *
 * Usage: node scripts/playground-icons.mjs
 */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const sources = [
  join(root, 'playground', 'nuxt', 'app', 'app.vue'),
  join(root, 'playground', 'vite', 'src', 'App.vue'),
]
const targets = [
  join(root, 'playground', 'nuxt', 'app', 'extra-icons.js'),
  join(root, 'playground', 'vite', 'src', 'extra-icons.js'),
]
const iconSetPath = join(root, 'node_modules', '@iconify-json', 'mdi', 'icons.json')

/** Every `mdi:name` referenced across both playground entry files. */
const names = new Set()
for (const file of sources) {
  const src = await readFile(file, 'utf8')
  for (const match of src.matchAll(/mdi:([a-z0-9-]+)/g)) names.add(match[1])
}

let iconSet
try {
  iconSet = JSON.parse(await readFile(iconSetPath, 'utf8'))
} catch {
  console.error(
    `\nCould not read ${iconSetPath}\nRun \`npm install\` at the repo root first — @iconify-json/mdi is a devDependency.\n`,
  )
  process.exit(1)
}

/** Join every `<path d="...">` in an Iconify body into one path string. */
function extractPathData(body) {
  const paths = [...body.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1])
  return paths.length ? paths.join(' ') : null
}

const entries = []
const missing = []
for (const name of [...names].sort()) {
  const icon = iconSet.icons[name]
  const d = icon ? extractPathData(icon.body) : null
  if (!d) {
    missing.push(name)
    continue
  }
  entries.push([name, d])
}

const body = entries.map(([name, d]) => `  '${name}': ${JSON.stringify(d)},`).join('\n')

const output = `/**
 * GENERATED FILE — do not edit by hand.
 * Regenerate with: npm run playground:icons
 *
 * MDI path data for every icon the playground references. The library bundles
 * only the icons its own components need; the playground draws many more, so it
 * registers these through the library's \`registerIcons()\` / \`icons.extra\`
 * escape hatch. Keeps the shipped package lean while the showcase stays rich.
 */
export const extraIcons = {
${body}
}
`

for (const target of targets) await writeFile(target, output, 'utf8')

console.log(`Wrote ${entries.length} icons to ${targets.length} playgrounds.`)
if (missing.length) {
  console.warn(`\nNot found in @iconify-json/mdi (check the names): ${missing.join(', ')}`)
}

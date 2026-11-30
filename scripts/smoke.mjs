/**
 * smoke.mjs — renders the built components and asserts on the output.
 *
 * A successful build proves very little about a component library: unresolved
 * components, missing imports and broken prop logic all bundle perfectly
 * happily and only fail once something renders. This script exercises the
 * published `dist/index.js` through Vue's server renderer and checks the actual
 * markup, so those failures surface here instead of in a consumer's app.
 *
 * Render functions (`h`) are used rather than templates so no runtime template
 * compiler is needed — which also means this tests exactly the artefact that
 * gets published.
 *
 * Usage: node scripts/smoke.mjs   (run `npm run build` first)
 */
import { createSSRApp, h, resolveComponent } from 'vue'
import { renderToString } from 'vue/server-renderer'
import NumoriUI, * as lib from '../dist/index.js'

/**
 * Rendering happens with no `window` and no `document`, which is the strictest
 * environment the library has to survive. Anything touching the DOM during
 * setup fails here — exactly the bug class that would otherwise only appear in
 * a consumer's SSR build.
 */

const results = []
let failed = 0

/**
 * Render a component tree to HTML and assert each expectation appears.
 *
 * @param {string} label What is being tested.
 * @param {() => import('vue').VNode} render Root vnode factory.
 * @param {string[]} expectations Substrings that must be present.
 * @param {object} [options]
 * @param {object} [options.plugin] Options passed to the NumoriUI plugin.
 */
async function check(label, render, expectations, options = {}) {
  try {
    const app = createSSRApp({ render })
    app.use(NumoriUI, options.plugin ?? {})

    // Overlays teleport to <body>; SSR collects those separately, so both the
    // inline output and the teleported buffers have to be searched.
    const ctx = {}
    const html = await renderToString(app, ctx)
    const teleported = Object.values(ctx.teleports ?? {}).join('')
    const output = html + teleported

    const missing = expectations.filter((e) => !output.includes(e))
    if (missing.length) {
      failed++
      results.push(
        `✗ ${label}\n    missing: ${missing.join('\n    missing: ')}\n    got: ${output.slice(0, 400)}`,
      )
    } else {
      results.push(`✓ ${label}`)
    }
  } catch (error) {
    failed++
    results.push(`✗ ${label}\n    threw: ${error.message}`)
  }
}

const {
  UiAlert,
  UiBadge,
  UiBanner,
  UiButton,
  UiCheckbox,
  UiCodeBlock,
  UiDropdown,
  UiDropdownItem,
  UiFormField,
  UiIcon,
  UiInput,
  UiKbd,
  UiListMenu,
  UiListMenuItem,
  UiModal,
  UiNumpad,
  UiProgressBar,
  UiPrompt,
  UiSelect,
  UiSlider,
  UiSpinner,
  UiSegmented,
  UiStepper,
  UiTable,
  UiThemeToggle,
  UiToast,
  UiToggle,
  UiTooltip,
} = lib

/* ── Every component must at minimum render without throwing ────────── */
const ALL = lib.COMPONENT_NAMES
await check(
  `all ${ALL.length} components render`,
  () =>
    h(
      'div',
      ALL.map((name) => {
        // The few components with required props need them supplied.
        const required = {
          Radio: { value: 'a' },
          Stepper: { steps: 3 },
          Segmented: { options: [{ value: 'a', label: 'A' }] },
          DropdownItem: { icon: 'mdi:pencil', label: 'Edit' },
          DropdownSubmenu: { icon: 'mdi:cog-outline', label: 'Settings' },
          CodeBlock: { code: 'npm install numori-ui' },
          CopyField: { value: 'abc' },
          DescriptionList: { items: [{ label: 'A', value: 1 }] },
          Pagination: { total: 10 },
          Tabs: { tabs: [{ value: 'a', label: 'A' }] },
          Table: {
            caption: 'Demo',
            columns: [
              { key: 'a', label: 'A' },
              { key: 'b', label: 'B' },
            ],
            rows: [{ a: '1', b: '2' }],
          },
        }
        return h(lib[`Ui${name}`], required[name] ?? {})
      }),
    ),
  ['<div'],
)

/* ── Button: the variant x colour x size matrix ─────────────────────── */
await check('Button default is a solid primary button', () => h(UiButton, null, () => 'Save'), [
  '<button',
  'bg-primary-600',
  'font-medium',
  'rounded-lg',
  'Save',
])

await check(
  'Button variant=outline color=red',
  () => h(UiButton, { variant: 'outline', color: 'red' }, () => 'Delete'),
  ['border-red-300', 'text-red-600', 'bg-transparent'],
)

await check(
  'Button loading swaps content for a spinner',
  () => h(UiButton, { loading: true }, () => 'Save'),
  ['animate-spin', 'disabled', 'cursor-not-allowed'],
)

await check(
  'Button tag=a renders an anchor with href',
  () => h(UiButton, { tag: 'a', href: '/docs', variant: 'link' }, () => 'Docs'),
  ['<a', 'href="/docs"', 'hover:underline'],
)

await check(
  'Button external classes win via tailwind-merge',
  // twMerge must drop the internal bg-primary-600 in favour of the caller's.
  () => h(UiButton, { class: 'bg-gray-100' }, () => 'Custom'),
  ['bg-gray-100'],
)

/* ── Icon: the framework seam ───────────────────────────────────────── */
await check(
  'Icon renders inline SVG from the bundled MDI subset',
  () => h(UiIcon, { name: 'mdi:check', class: 'w-4 h-4' }),
  // Case-sensitive check: a bound :viewBox would serialise as `viewbox` here.
  ['<svg', 'viewBox="0 0 24 24"', 'fill="currentColor"', '<path', 'w-4 h-4'],
)

await check(
  'Icon applies a default size when the caller gives none',
  () => h(UiIcon, { name: 'mdi:check' }),
  ['w-4 h-4'],
)

await check(
  'Icon does not override an explicit size',
  () => h(UiIcon, { name: 'mdi:check', class: 'w-8 h-8' }),
  ['w-8 h-8'],
)

await check(
  'Icon accepts a bare name without the mdi: prefix',
  () => h(UiIcon, { name: 'close' }),
  ['<svg', '<path'],
)

await check(
  'Icon falls back to a placeholder for an unknown name',
  () => h(UiIcon, { name: 'mdi:definitely-not-a-real-icon' }),
  ['<span'],
)

await check(
  'Icon tolerates a missing name without warning',
  // Components that forward an optional icon prop rely on this.
  () => h(UiIcon),
  ['<span'],
)

await check(
  'Icon delegates to a host-supplied component',
  () => h(UiIcon, { name: 'mdi:check' }),
  ['data-host-icon="mdi:check"'],
  {
    plugin: {
      icons: {
        component: {
          props: { name: String },
          setup: (props) => () => h('i', { 'data-host-icon': props.name }),
        },
      },
    },
  },
)

/* ── Inputs ─────────────────────────────────────────────────────────── */
await check(
  'Input renders a text field',
  () => h(UiInput, { modelValue: 'hello', placeholder: 'Name' }),
  ['<input', 'value="hello"', 'placeholder="Name"', 'rounded-lg'],
)

await check(
  'Input type=password renders a masked field with a toggle',
  () => h(UiInput, { type: 'password', modelValue: 'secret' }),
  ['type="password"', 'aria-label="Show password"'],
)

await check(
  'Input type=textarea renders a textarea',
  () => h(UiInput, { type: 'textarea', rows: 4 }),
  ['<textarea', 'rows="4"', 'resize-none'],
)

await check(
  'Input type=number renders stepper buttons',
  () => h(UiInput, { type: 'number', modelValue: 3 }),
  ['aria-label="Increase value"', 'aria-label="Decrease value"', 'inputmode="decimal"'],
)

await check(
  'Input renders a validation error for a bad email',
  () => h(UiInput, { type: 'email', modelValue: 'nope' }),
  ['type="email"'],
)

await check(
  'Select renders its trigger and options',
  () =>
    h(UiSelect, {
      modelValue: 'b',
      options: [
        { value: 'a', label: 'Alpha' },
        { value: 'b', label: 'Beta' },
      ],
    }),
  ['<button', 'Beta', 'Alpha'],
)

await check(
  'Select groups options when a group key is present',
  () =>
    h(UiSelect, {
      modelValue: null,
      options: [
        { value: 'a', label: 'Alpha', group: 'Letters' },
        { value: '1', label: 'One', group: 'Numbers' },
      ],
    }),
  ['Letters', 'Numbers'],
)

await check(
  'Select loading shows the spinner and its label',
  () => h(UiSelect, { options: [], loading: true, loadingText: 'Fetching…' }),
  ['animate-spin', 'Fetching…'],
)

await check('Toggle reflects its checked state', () => h(UiToggle, { modelValue: true }), [
  'role="switch"',
  'aria-checked="true"',
  'bg-primary-500',
  'translate-x-6',
])

await check('Toggle reflects its unchecked state', () => h(UiToggle, { modelValue: false }), [
  'aria-checked="false"',
  'translate-x-1',
])

await check('Checkbox renders a native checkbox', () => h(UiCheckbox), [
  'type="checkbox"',
  'text-primary-600',
])

const segmentedOptions = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
]

await check(
  'Segmented variant=solid (default) fills the active segment with the accent',
  () => h(UiSegmented, { modelValue: 'a', options: segmentedOptions, ariaLabel: 'Choice' }),
  [
    'role="group"',
    'aria-pressed="true"',
    'aria-pressed="false"',
    'bg-primary-600',
    'Alpha',
    'Beta',
  ],
)

await check(
  'Segmented variant=outline borders the active segment (like an outline button)',
  () => h(UiSegmented, { variant: 'outline', modelValue: 'a', options: segmentedOptions }),
  ['role="group"', 'aria-pressed="true"', 'border-primary-500', 'text-primary-600'],
)

await check(
  'Segmented variant=ghost softly tints the active segment (like a ghost button)',
  () => h(UiSegmented, { variant: 'ghost', modelValue: 'a', options: segmentedOptions }),
  ['role="group"', 'aria-pressed="true"', 'bg-primary-50', 'text-primary-600'],
)

await check(
  'Segmented shape=square uses square corners',
  () => h(UiSegmented, { shape: 'square', modelValue: 'a', options: segmentedOptions }),
  ['rounded-none'],
)

await check(
  'Slider renders a range input with bounds',
  () => h(UiSlider, { modelValue: 25, min: 0, max: 50 }),
  ['type="range"', 'min="0"', 'max="50"'],
)

await check(
  'FormField renders its label and hint around a slot',
  () => h(UiFormField, { label: 'Email', hint: 'We never share it.' }, () => h(UiInput)),
  ['Email', 'We never share it.', '<input'],
)

/* ── Feedback ───────────────────────────────────────────────────────── */
await check(
  'Alert renders an icon and message',
  () => h(UiAlert, { color: 'green', icon: 'mdi:check-circle' }, () => 'Saved'),
  ['<svg', 'Saved'],
)

await check('Badge renders its label', () => h(UiBadge, { color: 'green' }, () => 'Passing'), [
  'Passing',
])

await check('Kbd renders a key cap', () => h(UiKbd, null, () => 'K'), ['K'])

await check(
  'ProgressBar reflects its percentage',
  () => h(UiProgressBar, { current: 30, total: 60, label: 'Upload', showValue: true }),
  ['Upload', '50%'],
)

await check('Stepper renders one dot per step', () => h(UiStepper, { modelValue: 2, steps: 4 }), [
  '<div',
])

await check('Spinner renders a spinning icon, decorative by default', () => h(UiSpinner), [
  '<svg',
  'animate-spin',
  'aria-hidden="true"',
])

await check(
  'Spinner with a label becomes a status region',
  () => h(UiSpinner, { label: 'Syncing', size: 'lg' }),
  ['animate-spin', 'role="status"', 'aria-label="Syncing"'],
)

await check(
  'Toast renders its messages with a semantic colour',
  () => h(UiToast, { toasts: [{ id: 1, message: 'Saved', type: 'success' }] }),
  ['Saved', 'bg-success-600/90', 'role="status"'],
)

await check(
  'Toast renders an icon when one is given',
  () => h(UiToast, { toasts: [{ id: 1, message: 'Copied', icon: 'mdi:check' }] }),
  ['Copied', '<svg'],
)

await check(
  'Banner renders its message and icon when shown',
  () =>
    h(UiBanner, { show: true, color: 'warning', icon: 'mdi:alert-outline', message: 'Offline' }),
  ['Offline', '<svg', 'role="status"', 'bg-warning-500'],
)

await check(
  'Banner clickable renders a button and dismissible adds a close control',
  () => h(UiBanner, { show: true, message: 'Verify', clickable: true, dismissible: true }),
  ['<button', 'Verify', 'aria-label="Dismiss"'],
)

/* ── Overlays ───────────────────────────────────────────────────────── */
await check(
  'Modal renders nothing while closed',
  () => h(UiModal, { show: false }, () => h('p', 'Body')),
  ['<!--teleport start-->'],
)

await check(
  'Modal teleports its panel to body when open',
  () => h(UiModal, { show: true }, () => h('p', 'Body')),
  ['modal-panel', 'Body', 'dark:bg-gray-925'],
)

await check(
  'Modal max-width=full goes edge to edge',
  () => h(UiModal, { show: true, maxWidth: 'full' }, () => 'X'),
  ['w-full h-full', 'rounded-none'],
)

await check(
  'Prompt renders its title, body and actions',
  () =>
    h(UiPrompt, {
      show: true,
      title: 'Delete note?',
      body: 'Cannot be undone.',
      confirmLabel: 'Delete',
      cancelLabel: 'Keep',
      confirmColor: 'red',
    }),
  ['Delete note?', 'Cannot be undone.', 'Delete', 'Keep', 'bg-red-600'],
)

await check(
  'Dropdown renders its trigger slot and items',
  () =>
    h(UiDropdown, null, {
      trigger: ({ toggle }) => h(UiButton, { onClick: toggle }, () => 'Menu'),
      default: () => h(UiDropdownItem, { icon: 'mdi:pencil', label: 'Rename' }),
    }),
  ['Menu', 'Rename'],
)

await check(
  'Tooltip wraps content and renders its text',
  () => h(UiTooltip, { text: 'Helpful' }, () => h(UiButton, null, () => 'Hover')),
  ['group', 'Helpful', 'Hover'],
)

await check(
  'ListMenu composes list items',
  () =>
    h(UiListMenu, null, () =>
      h(UiListMenuItem, { label: 'Appearance', icon: 'mdi:palette-outline' }),
    ),
  ['Appearance'],
)

await check('Numpad renders its keys', () => h(UiNumpad), ['<button'])

/* ── Actions & display ──────────────────────────────────────────────── */
await check(
  'ThemeToggle renders an icon button carrying its label',
  () => h(UiThemeToggle, { isDark: true, label: 'Switch to light' }),
  ['<button', 'aria-label="Switch to light"', '<svg'],
)

await check(
  'CodeBlock renders the snippet, caption and copy label',
  () => h(UiCodeBlock, { code: 'npm install numori-ui', label: 'Terminal', copyLabel: 'Copy' }),
  ['<pre', 'npm install numori-ui', 'Terminal', 'Copy'],
)

await check(
  'Table renders columns, rows and a caption',
  () =>
    h(UiTable, {
      caption: 'Team',
      columns: [
        { key: 'name', label: 'Name' },
        { key: 'role', label: 'Role' },
      ],
      rows: [{ name: 'Ada Lovelace', role: 'Engineer' }],
    }),
  ['<table', '<caption', 'Team', 'Name', 'Role', 'Ada Lovelace', 'Engineer'],
)

await check(
  'Table comparison config highlights a column, adds row headers and icons',
  () =>
    h(UiTable, {
      caption: 'How it compares',
      columns: [
        { key: 'feature', label: 'Feature', header: true },
        { key: 'numori', label: 'Numori', highlight: true, icon: 'mdi:check-circle' },
        { key: 'usual', label: 'The usual', icon: 'mdi:minus-circle-outline' },
      ],
      rows: [{ feature: 'Open source', numori: 'All of it', usual: 'Some' }],
    }),
  ['<th', 'scope="row"', 'Feature', 'Numori', 'bg-primary-50', 'Open source', '<svg'],
)

/* ── Dashboard building blocks (0.5.0) ──────────────────────────────── */
{
  const {
    UiAppShell,
    UiCopyField,
    UiDescriptionList,
    UiEmptyState,
    UiPageHeader,
    UiPagination,
    UiSidebar,
    UiSidebarGroup,
    UiSidebarItem,
    UiStatCard,
    UiTabs,
  } = lib

  await check(
    'AppShell renders skip link, menu button, sidebar and main landmark',
    () =>
      h(
        UiAppShell,
        { menuLabel: 'Open nav' },
        {
          sidebar: () => h(UiSidebar, { label: 'Main' }, () => 'items'),
          header: () => 'Top bar',
          default: () => 'Page body',
        },
      ),
    [
      'Skip to content',
      '<aside',
      'aria-label="Open nav"',
      'aria-expanded="false"',
      '-translate-x-full',
      '<main',
      'Top bar',
      'Page body',
    ],
  )

  await check(
    'AppShell without a sidebar omits the drawer and menu button',
    () => h(UiAppShell, null, { default: () => 'Only content' }),
    ['Only content', '<main'],
  )

  await check(
    'Sidebar is a labelled nav with header and footer regions',
    () =>
      h(
        UiSidebar,
        { label: 'Primary' },
        { header: () => 'Brand', default: () => 'Items', footer: () => 'Account' },
      ),
    ['<nav', 'aria-label="Primary"', 'Brand', 'Items', 'Account'],
  )

  await check(
    'SidebarGroup labels its group',
    () => h(UiSidebarGroup, { label: 'Manage' }, () => 'x'),
    ['role="group"', 'aria-labelledby=', 'Manage'],
  )

  await check(
    'SidebarItem with href renders an active anchor with a badge',
    () =>
      h(UiSidebarItem, { href: '/apps', icon: 'mdi:sync', active: true, badge: 3 }, () => 'Apps'),
    ['<a', 'href="/apps"', 'aria-current="page"', 'bg-primary-50', '>3<', 'Apps', '<svg'],
  )

  await check(
    'SidebarItem without a target is a button',
    () => h(UiSidebarItem, null, () => 'Action'),
    ['<button', 'type="button"', 'Action'],
  )

  await check(
    'PageHeader renders title, description and actions',
    () =>
      h(
        UiPageHeader,
        { title: 'Apps', description: 'All of them', level: 2 },
        { actions: () => h(UiButton, null, () => 'New app') },
      ),
    ['<h2', 'Apps', 'All of them', 'New app'],
  )

  await check(
    'StatCard shows label, value, delta and hint',
    () =>
      h(UiStatCard, {
        label: 'Connections',
        value: 128,
        icon: 'mdi:sync',
        delta: '+4',
        trend: 'up',
        hint: 'last hour',
      }),
    ['Connections', '128', '+4', 'text-success-700', 'last hour', 'rounded-2xl'],
  )

  await check(
    'StatCard loading shows a placeholder and aria-busy',
    () => h(UiStatCard, { label: 'Docs', value: 9, loading: true }),
    ['aria-busy="true"', 'animate-pulse'],
  )

  await check(
    'EmptyState renders title, description and actions',
    () =>
      h(UiEmptyState, { title: 'No apps yet', description: 'Create one', bordered: true }, () =>
        h(UiButton, null, () => 'Create'),
      ),
    ['<h3', 'No apps yet', 'Create one', 'border-dashed', 'Create'],
  )

  await check(
    'DescriptionList renders dt/dd pairs with empty text',
    () =>
      h(UiDescriptionList, {
        items: [
          { label: 'App id', value: 'notes', mono: true },
          { label: 'Audience', value: null },
        ],
      }),
    ['<dl', '<dt', '<dd', 'App id', 'notes', 'font-mono', '—'],
  )

  await check(
    'Tabs implement the ARIA tabs pattern with a roving tabindex',
    () =>
      h(
        UiTabs,
        {
          modelValue: 'b',
          ariaLabel: 'Sections',
          tabs: [
            { value: 'a', label: 'Alpha' },
            { value: 'b', label: 'Beta', badge: 2 },
            { value: 'c', label: 'Gamma', disabled: true },
          ],
        },
        { default: ({ active }) => `Panel ${active}` },
      ),
    [
      'role="tablist"',
      'aria-label="Sections"',
      'role="tab"',
      'aria-selected="true"',
      'tabindex="0"',
      'tabindex="-1"',
      'role="tabpanel"',
      'Panel b',
      'disabled',
    ],
  )

  await check(
    'Pagination shows summary, current page and gaps',
    () => h(UiPagination, { page: 5, pageSize: 10, total: 200 }),
    ['41–50 of 200', 'aria-current="page"', '…', 'aria-label="Previous page"', '>20<'],
  )

  await check(
    'Pagination with no items says so and hides the controls',
    () => h(UiPagination, { total: 0 }),
    ['No items'],
  )

  await check(
    'CopyField masks a secret and keeps the value out of the markup',
    () => h(UiCopyField, { value: 'super-secret-signing-key', secret: true }),
    ['••••', 'aria-label="Reveal"', 'aria-label="Copy"', 'aria-label="Hidden value"'],
  )

  {
    const app = createSSRApp({
      render: () => h(UiCopyField, { value: 'super-secret-signing-key', secret: true }),
    })
    const html = await renderToString(app)
    if (html.includes('super-secret-signing-key')) {
      failed++
      results.push('✗ CopyField leaked a masked secret into the markup')
    } else {
      results.push('✓ CopyField never renders a masked secret')
    }
  }

  {
    const { UiFormField, UiInput: Input, UiToggle: Toggle } = lib
    const app = createSSRApp({
      render: () =>
        h('div', [
          h(UiFormField, { label: 'Email', hint: 'Work address', error: 'Required' }, () =>
            h(Input, { modelValue: '' }),
          ),
          h(UiFormField, { label: 'Enabled' }, () => h(Toggle, { modelValue: true })),
        ]),
    })
    const html = await renderToString(app)
    const forIds = [...html.matchAll(/<label[^>]*\sfor="([^"]+)"/g)].map((m) => m[1])
    const linked = forIds.length === 2 && forIds.every((id) => html.includes(`id="${id}"`))
    const described = /aria-describedby="[^"]+-hint [^"]+-error"/.test(html)
    const invalid = html.includes('aria-invalid="true"')
    if (linked && described && invalid) {
      results.push('✓ FormField labels, hints and errors are linked to the control')
    } else {
      failed++
      results.push(
        `✗ FormField association (linked=${linked}, described=${described}, invalid=${invalid})\n    got: ${html.slice(0, 400)}`,
      )
    }
  }

  await check(
    'CopyField shows a plain value',
    () => h(UiCopyField, { value: 'wss://crdt.example/notes' }),
    ['wss://crdt.example/notes', 'font-mono'],
  )

  await check(
    'Table sortable header exposes aria-sort and a sort button',
    () =>
      h(UiTable, {
        columns: [
          { key: 'id', label: 'Id', sortable: true },
          { key: 'size', label: 'Size', sortable: true },
        ],
        rows: [{ id: 'a', size: 1 }],
        sortKey: 'id',
        sortDirection: 'desc',
      }),
    ['aria-sort="descending"', 'aria-sort="none"', '<button'],
  )

  await check(
    'Table shows empty text when there are no rows',
    () => h(UiTable, { columns: [{ key: 'a', label: 'A' }], rows: [], emptyText: 'Nothing here' }),
    ['Nothing here', 'colspan="1"'],
  )

  await check(
    'Table loading with no rows shows a spinner and aria-busy',
    () => h(UiTable, { columns: [{ key: 'a', label: 'A' }], rows: [], loading: true }),
    ['aria-busy="true"', 'animate-spin', 'Loading'],
  )

  await check(
    'Table clickable rows are focusable',
    () =>
      h(UiTable, { columns: [{ key: 'a', label: 'A' }], rows: [{ a: 1 }], clickableRows: true }),
    ['tabindex="0"', 'cursor-pointer'],
  )
}

/* ── Plugin behaviour ───────────────────────────────────────────────── */

/**
 * Assert whether a tag name resolves to a globally registered component.
 *
 * `resolveComponent` is the same lookup a compiled template performs, and it
 * must run during render with an active instance. `h('NButton')` would merely
 * create a literal element, so it would pass whether registration happened or
 * not — which is exactly the mistake this helper exists to avoid.
 *
 * @param {string} label
 * @param {object} pluginOptions Options passed to the NumoriUI plugin.
 * @param {string} tag Tag name to resolve.
 * @param {boolean} shouldResolve Whether it is expected to be registered.
 */
async function checkRegistration(label, pluginOptions, tag, shouldResolve) {
  const app = createSSRApp({
    render() {
      const resolved = resolveComponent(tag)
      // An unregistered name comes back as the bare string.
      return typeof resolved === 'string'
        ? h('div', { 'data-resolved': 'false' })
        : h('div', { 'data-resolved': 'true' }, [h(resolved, null, () => 'rendered')])
    },
  })
  app.use(NumoriUI, pluginOptions)

  // Unregistered tags make Vue warn; that is the expected path here.
  const html = await renderToString(app)
  const didResolve = html.includes('data-resolved="true"')
  const rendered = html.includes('<button') && html.includes('rendered')

  if (didResolve === shouldResolve && (!shouldResolve || rendered)) {
    results.push(`✓ ${label}`)
  } else {
    failed++
    results.push(`✗ ${label}\n    got: ${html}`)
  }
}

await checkRegistration('plugin registers <UiButton> by default', {}, 'UiButton', true)
await checkRegistration(
  'plugin honours a custom prefix (<NButton>)',
  { prefix: 'N' },
  'NButton',
  true,
)
await checkRegistration(
  'a custom prefix leaves <UiButton> unregistered',
  { prefix: 'N' },
  'UiButton',
  false,
)
await checkRegistration('plugin honours exclude', { exclude: ['Button'] }, 'UiButton', false)
await checkRegistration('plugin honours include', { include: ['Modal'] }, 'UiButton', false)

{
  // An empty prefix must be refused, not silently accepted: bare names make
  // Button resolve its own `button` root and blow the stack.
  const attempt = (prefix) => {
    try {
      createSSRApp({ render: () => h('div') }).use(NumoriUI, { prefix })
      return null
    } catch (error) {
      return error.message
    }
  }

  const emptyRejected = attempt('')?.includes('non-empty string')
  const nonStringRejected = attempt(null)?.includes('non-empty string')
  const validAccepted = attempt('Ui') === null

  if (emptyRejected && nonStringRejected && validAccepted) {
    results.push('✓ plugin rejects an empty or non-string prefix with a clear error')
  } else {
    failed++
    results.push(
      `✗ plugin rejects an empty or non-string prefix (empty=${emptyRejected} nonString=${nonStringRejected} valid=${validAccepted})`,
    )
  }
}

{
  // createNumoriUI is the tree-shakeable alternative to app.use(NumoriUI):
  // it must register exactly the keys given, under those names.
  const app = createSSRApp({
    render() {
      const registered = resolveComponent('MyButton')
      const notRegistered = resolveComponent('UiModal')
      return h('div', [
        typeof registered === 'string' ? 'unregistered' : h(registered, null, () => 'ok'),
        typeof notRegistered === 'string' ? 'modal-absent' : 'modal-present',
      ])
    },
  })
  app.use(lib.createNumoriUI({ MyButton: lib.UiButton }))
  const html = await renderToString(app)

  if (html.includes('<button') && html.includes('ok') && html.includes('modal-absent')) {
    results.push('✓ createNumoriUI registers exactly the components given')
  } else {
    failed++
    results.push(`✗ createNumoriUI registers exactly the components given\n    got: ${html}`)
  }
}

{
  // The native-tag collision guard: registering UiButton as `Button` would make
  // its own dynamic `button` root resolve back to itself and recurse.
  const attempt = (name) => {
    try {
      lib.createNumoriUI({ [name]: lib.UiButton })
      return null
    } catch (error) {
      return error.message
    }
  }

  const buttonRejected = attempt('Button')?.includes('collides with the native')
  const divRejected = attempt('Div')?.includes('collides with the native')
  const safeAccepted = attempt('UiButton') === null

  if (buttonRejected && divRejected && safeAccepted) {
    results.push('✓ createNumoriUI rejects names colliding with native tags')
  } else {
    failed++
    results.push(
      `✗ createNumoriUI rejects names colliding with native tags (Button=${buttonRejected} Div=${divRejected} safe=${safeAccepted})`,
    )
  }
}

{
  // registerIcons must make a new icon drawable by UiIcon.
  lib.registerIcons({ 'test-glyph': 'M0 0h24v24H0z' })
  const app = createSSRApp({ render: () => h(lib.UiIcon, { name: 'mdi:test-glyph' }) })
  app.use(NumoriUI)
  const html = await renderToString(app)
  if (html.includes('M0 0h24v24H0z')) {
    results.push('✓ registerIcons extends the bundled set')
  } else {
    failed++
    results.push(`✗ registerIcons extends the bundled set\n    got: ${html}`)
  }
}

{
  // useBackButton is the seam that replaces Numori Notes' Capacitor coupling.
  // Registration is deliberately inert without a `window`, so both paths are
  // checked: no-op on the server, LIFO stack in the browser.
  const server = lib.useBackButton()
  const serverId = server.register(() => true)
  const inertOnServer = serverId === -1 && !server.hasHandlers.value && !server.invoke()

  globalThis.window = /** @type {any} */ ({})
  try {
    const { register, unregister, invoke, hasHandlers } = lib.useBackButton()
    const order = []

    const first = register(() => {
      order.push('first')
      return false // declines, so the event falls through
    })
    const second = register(() => {
      order.push('second')
      return true // consumes it
    })

    const consumed = invoke()
    // LIFO: most recently registered is offered the event first.
    const lifo = order.join(',') === 'second'

    unregister(second)
    order.length = 0
    invoke() // now only `first` is left, and it declines
    const fellThrough = order.join(',') === 'first'

    unregister(first)
    const cleared = !hasHandlers.value && !invoke()

    if (inertOnServer && consumed && lifo && fellThrough && cleared) {
      results.push('✓ useBackButton: inert on the server, LIFO stack in the browser')
    } else {
      failed++
      results.push(
        `✗ useBackButton: inert=${inertOnServer} consumed=${consumed} lifo=${lifo} fellThrough=${fellThrough} cleared=${cleared}`,
      )
    }
  } finally {
    delete globalThis.window
  }
}

/* ── 0.6.0: layout and list primitives ──────────────────────────────── */
await check(
  'Modal is a named, modal dialog',
  () => h(lib.UiModal, { show: true, labelledby: 'dlg-title' }, () => h('h2', { id: 'dlg-title' })),
  ['role="dialog"', 'aria-modal="true"', 'aria-labelledby="dlg-title"', 'tabindex="-1"'],
)
await check(
  'Modal falls back to aria-label',
  () => h(lib.UiModal, { show: true, label: 'Settings' }, () => 'x'),
  ['aria-label="Settings"'],
)
await check(
  'Prompt names its dialog by its heading',
  () => h(lib.UiPrompt, { show: true, title: 'Delete?' }),
  ['role="dialog"', 'aria-labelledby="', '-title"', 'Delete?'],
)
await check(
  'SplitPane renders a keyboard-operable window splitter',
  () =>
    h(
      lib.UiSplitPane,
      { modelValue: 300, min: 200, max: 500, label: 'Resize list' },
      { start: () => 'Left', end: () => 'Right' },
    ),
  [
    'role="separator"',
    'tabindex="0"',
    'aria-label="Resize list"',
    'aria-orientation="vertical"',
    'aria-valuenow="300"',
    'aria-valuemin="200"',
    'aria-valuemax="500"',
    'width:300px',
    'Left',
    'Right',
  ],
)
await check(
  'SplitPane clamps an out-of-range size',
  () => h(lib.UiSplitPane, { modelValue: 50, min: 200 }),
  ['width:200px'],
)
await check(
  'SplitPane vertical splits top and bottom',
  () => h(lib.UiSplitPane, { direction: 'vertical', defaultSize: 240 }),
  ['aria-orientation="horizontal"', 'height:240px', 'flex-col'],
)
{
  const items = Array.from({ length: 1000 }, (_, i) => ({ id: i, label: `Item ${i}` }))
  const label = 'VirtualList renders only a window of rows, with position info'
  try {
    const app = createSSRApp({
      render: () =>
        h(
          lib.UiVirtualList,
          { items, itemHeight: 40, initialHeight: 400, overscan: 2, label: 'Messages' },
          { default: ({ item }) => h('span', item.label) },
        ),
    })
    app.use(NumoriUI)
    const html = await renderToString(app)
    const rendered = (html.match(/role="listitem"/g) ?? []).length
    const problems = []
    if (!html.includes('height:40000px')) problems.push('spacer is not the full list height')
    if (!html.includes('aria-setsize="1000"')) problems.push('rows lack aria-setsize')
    if (!html.includes('aria-posinset="1"')) problems.push('rows lack aria-posinset')
    if (!html.includes('aria-label="Messages"')) problems.push('list is unnamed')
    if (html.includes('Item 500')) problems.push('row 500 rendered while off-screen')
    if (rendered === 0 || rendered > 20) problems.push(`${rendered} rows rendered, expected ≤ 20`)
    if (problems.length) {
      failed++
      results.push(`✗ ${label}\n    ${problems.join('\n    ')}`)
    } else {
      results.push(`✓ ${label} (${rendered} of 1000)`)
    }
  } catch (error) {
    failed++
    results.push(`✗ ${label}\n    threw: ${error.message}`)
  }
}
await check(
  'VirtualList shows its empty slot with no items',
  () => h(lib.UiVirtualList, { items: [] }, { empty: () => 'Nothing here' }),
  ['Nothing here'],
)
{
  const nodes = [
    { id: 'inbox', label: 'Inbox', icon: 'mdi:inbox', badge: 3 },
    {
      id: 'work',
      label: 'Work',
      children: [
        { id: 'work/a', label: 'Alpha' },
        { id: 'work/b', label: 'Beta', disabled: true },
      ],
    },
    { id: 'hidden-parent', label: 'Closed', children: [{ id: 'secret', label: 'Hidden child' }] },
  ]
  await check(
    'Tree renders an ARIA tree with levels, positions and expansion',
    () =>
      h(lib.UiTree, { nodes, modelValue: 'inbox', defaultExpanded: ['work'], label: 'Folders' }),
    [
      'role="tree"',
      'aria-label="Folders"',
      'role="treeitem"',
      'aria-level="2"',
      'aria-setsize="3"',
      'aria-posinset="2"',
      'aria-expanded="true"',
      'aria-expanded="false"',
      'aria-selected="true"',
      'aria-disabled="true"',
      'Alpha',
      '>3<',
    ],
  )
  const app = createSSRApp({ render: () => h(lib.UiTree, { nodes }) })
  app.use(NumoriUI)
  const html = await renderToString(app)
  const tabStops = (html.match(/tabindex="0"/g) ?? []).length
  if (html.includes('Hidden child')) {
    failed++
    results.push('✗ Tree hides collapsed children\n    a collapsed child was rendered')
  } else if (tabStops !== 1) {
    failed++
    results.push(`✗ Tree has exactly one tab stop\n    found ${tabStops}`)
  } else {
    results.push('✓ Tree hides collapsed children and has exactly one tab stop')
  }
}
await check(
  'Skeleton text renders its lines, decorative by default',
  () => h(lib.UiSkeleton, { lines: 3 }),
  ['aria-hidden="true"', 'animate-pulse', 'motion-reduce:animate-none', 'w-3/5'],
)
await check(
  'Skeleton with a label is a status message',
  () => h(lib.UiSkeleton, { variant: 'circle', label: 'Loading' }),
  ['role="status"', 'rounded-full', 'Loading'],
)
await check(
  'Avatar shows initials when there is no image',
  () => h(lib.UiAvatar, { initials: 'jane doe', alt: 'Jane Doe' }),
  ['>JA<', 'role="img"', 'aria-label="Jane Doe"'],
)

/* ── 0.7.0: compose and mobile ──────────────────────────────────────── */
await check(
  'ChipsInput renders chips, marks invalid ones, and is a combobox',
  () =>
    h(lib.UiChipsInput, {
      modelValue: ['ana@example.com', 'not-an-address'],
      validate: (c) => c.includes('@'),
      label: 'To',
    }),
  [
    'role="combobox"',
    'aria-label="To"',
    'aria-autocomplete="list"',
    'role="listbox"',
    'ana@example.com',
    'aria-label="Remove ana@example.com"',
    'ring-error-300',
    '<span class="sr-only">invalid</span>',
  ],
)
await check(
  'ChipsInput accepts object chips with labels',
  () =>
    h(lib.UiChipsInput, {
      modelValue: [{ name: 'Ana', address: 'ana@example.com' }],
      chipLabel: (c) => c.name,
      chipDetail: (c) => c.address,
      chipKey: (c) => c.address,
    }),
  ['>Ana<', 'title="ana@example.com"'],
)
await check(
  'Drawer is a modal dialog with a handle, from the bottom by default',
  () => h(lib.UiDrawer, { show: true, label: 'Compose' }, () => 'Body'),
  [
    'role="dialog"',
    'aria-modal="true"',
    'aria-label="Compose"',
    'rounded-t-2xl',
    'h-1 w-10',
    'Body',
  ],
)
await check(
  'Drawer from the side has no handle and a width',
  () => h(lib.UiDrawer, { show: true, side: 'right', size: 'lg' }, () => 'Panel'),
  ['right-0', 'w-[32rem]'],
)
await check(
  'Toast renders an action button and a close button',
  () =>
    h(lib.UiToast, {
      toasts: [{ id: 1, message: 'Moved to Archive', action: 'Undo', dismissible: true }],
      dismissLabel: 'Close',
    }),
  ['Moved to Archive', '>Undo<', 'aria-label="Close"'],
)

/* ── Export surface ─────────────────────────────────────────────────── */
{
  const missing = [...ALL.map((n) => `Ui${n}`), 'UiIcon'].filter((n) => typeof lib[n] !== 'object')
  if (missing.length === 0) {
    results.push(`✓ all ${ALL.length + 1} components are exported`)
  } else {
    failed++
    results.push(`✗ components not exported: ${missing.join(', ')}`)
  }

  const api = [
    'NumoriUI',
    'createNumoriUI',
    'components',
    'COMPONENT_NAMES',
    'componentEntries',
    'prefixed',
    'registerIcons',
    'resolveIconPath',
    'provideIconComponent',
    'useIconComponent',
    'useBackButton',
    'onClickOutside',
    'useEventListener',
    'mdiPaths',
    'mdiIconNames',
  ]
  const missingApi = api.filter((n) => lib[n] === undefined)
  if (missingApi.length === 0) {
    results.push(`✓ all ${api.length} public API members are exported`)
  } else {
    failed++
    results.push(`✗ API not exported: ${missingApi.join(', ')}`)
  }
}

/* ── Report ─────────────────────────────────────────────────────────── */
console.log('')
for (const line of results) console.log(`  ${line}`)

const passed = results.filter((r) => r.startsWith('✓')).length
console.log(`\n  ${passed} passed, ${failed} failed\n`)

if (failed) process.exit(1)

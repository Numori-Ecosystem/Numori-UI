# Numori UI

The Numori design system as a standalone Vue 3 component library. 49 components, Tailwind CSS v4, no
TypeScript, consumable as a **Nuxt module** or a **Vite plugin**.

Extracted from [Numori Notes](https://github.com/Numori-Ecosystem/Numori-Notes), where these
components grew up.

```vue
<UiButton variant="outline" color="red" :loading="deleting" @click="remove">
  <UiIcon name="mdi:trash-can-outline" class="w-4 h-4" />
  Delete
</UiButton>
```

## Contents

- [Install](#install)
  - [Nuxt](#nuxt)
  - [Vite + Vue](#vite--vue)
  - [Any Vue app](#any-vue-app)
- [Styling](#styling)
  - [Dark mode](#dark-mode)
  - [Theme tokens](#theme-tokens)
  - [Overriding tokens](#overriding-tokens)
- [Tree-shaking](#tree-shaking)
- [Icons](#icons)
- [Components](#components)
- [Composables](#composables)
- [Configuration](#configuration)
- [Design notes](#design-notes)
- [Development](#development)
- [Licence and attribution](#licence-and-attribution)

## Install

```bash
npm install numori-ui
```

Tailwind CSS v4 is required — the components are utility classes compiled by your app's Tailwind
build. Everything else is optional.

### Nuxt

```bash
npm install numori-ui
npm install -D tailwindcss @tailwindcss/vite
```

```ts
// nuxt.config.ts
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['numori-ui/nuxt'],
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
})
```

```css
/* assets/css/main.css */
@import 'tailwindcss';
@import 'numori-ui/css';
```

That's it — every component is registered, so `<UiButton>` works in any template with no import. Only
the components you reference are bundled.

Prefer not to wire Tailwind up yourself? Let the module do it and skip the stylesheet entirely:

```ts
export default defineNuxtConfig({
  modules: ['numori-ui/nuxt'],
  numoriUi: { tailwind: true },
})
```

### Vite + Vue

```bash
npm install numori-ui
npm install -D tailwindcss @tailwindcss/vite unplugin-vue-components
```

```js
// vite.config.js
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import numoriUI from 'numori-ui/vite'

export default {
  plugins: [vue(), tailwindcss(), numoriUI()],
}
```

```css
/* src/style.css */
@import 'tailwindcss';
@import 'numori-ui/css';
```

Components are auto-imported where referenced, so no `app.use()` and no import statements.
`unplugin-vue-components` does the resolving; if you already run it, use the resolver directly
instead:

```js
import Components from 'unplugin-vue-components/vite'
import { NumoriUIResolver } from 'numori-ui/vite'

export default {
  plugins: [vue(), Components({ resolvers: [NumoriUIResolver()] })],
}
```

### Any Vue app

No build-tool integration needed. Import what you use:

```js
import { UiButton, UiModal } from 'numori-ui'
```

Or register a chosen set globally, so templates need no imports and unused components are still
dropped:

```js
import { createApp } from 'vue'
import { createNumoriUI, UiButton, UiModal } from 'numori-ui'
import './style.css'

createApp(App).use(createNumoriUI({ UiButton, UiModal })).mount('#app')
```

There is also `app.use(NumoriUI)`, which registers all 39 components in one line — convenient for
prototyping, but it bundles all of them. See [Tree-shaking](#tree-shaking).

## Styling

One import covers it:

```css
@import 'tailwindcss';
@import 'numori-ui/css';
```

`numori-ui/css` provides three things:

1. The design tokens, as Tailwind v4 `@theme` variables.
2. The class-based `dark:` variant.
3. `@source` declarations pointing at the package's own components.

The third matters more than it looks. Tailwind skips `node_modules` when it scans for classes, so
without those declarations none of the utilities the components rely on would be generated and
everything would render unstyled. Declaring them in the package's own stylesheet means you never
have to think about it.

No precompiled CSS ships with this library, deliberately. Because the components are plain utility
classes compiled by your Tailwind build, you get one stylesheet instead of two, no duplicated
Tailwind output, and tokens you can actually override.

### Dark mode

Numori UI is built for a toggleable `.dark` class on `<html>`, not the `prefers-color-scheme`
default, and `numori-ui/css` declares that for you:

```css
@custom-variant dark (&:where(.dark, .dark *));
```

Anything that toggles the class works — `@nuxtjs/color-mode` with `classSuffix: ''`, VueUse's
`useDark`, or your own two lines:

```js
document.documentElement.classList.toggle('dark', isDark)
```

### Theme tokens

A warm neutral scale plus four semantic ramps, all available as utilities (`bg-primary-600`) and as
CSS variables (`var(--color-primary-600)`).

| Group     | Steps                            | Notes                                                  |
| --------- | -------------------------------- | ------------------------------------------------------ |
| `gray`    | 50–950, plus **850** and **925** | Warm neutrals. `925` is the primary dark surface.      |
| `primary` | 50–950                           | The Numori pink. `400` (`#FF6188`) is the hero accent. |
| `success` | 50–950                           | Built out from the palette's function colour.          |
| `warning` | 50–950                           | Built out from the palette's string colour.            |
| `error`   | 50–950                           | Tailwind's red ramp, kept for familiarity.             |

Also: `font-sans` (Inter), `spacing-18`/`spacing-88`, larger `rounded-xl`/`rounded-2xl`, and
`shadow-card`, `shadow-card-hover`, `shadow-modal`.

Note that `gray` **replaces** Tailwind's own, so `bg-gray-800` is the Numori neutral.

### Overriding tokens

Redeclare any variable after the import:

```css
@import 'tailwindcss';
@import 'numori-ui/css';

@theme {
  --color-primary-400: #7c5cff; /* rebrand the accent */
  --font-sans: 'Geist', system-ui, sans-serif;
}
```

Every component picks the change up, since they all reference tokens rather than literal colours.

## Tree-shaking

You ship only what you use. Every consumption path is granular except one, and that one is called
out below.

`dist/` is emitted as one module per component rather than a single bundle, and `package.json`
declares `"sideEffects"`, so your bundler drops whole files — the thing bundlers are actually good
at. Referencing three components ships three.

Measured with `npm run treeshake`, bundling each case for real with `vue` and `tailwind-merge`
external, so the numbers are Numori UI's own code:

| How you consume it                        | Bundled  |
| ----------------------------------------- | -------- |
| `import { UiKbd }`                        | 0.4 kB   |
| `import UiKbd from 'numori-ui/…/Kbd.vue'` | 0.4 kB   |
| `import { UiButton }`                     | 18.9 kB  |
| `import { UiButton, UiModal, UiInput }`   | 34.5 kB  |
| `createNumoriUI({ UiButton, UiModal })`   | 23.2 kB  |
| `app.use(NumoriUI)`                       | 101.9 kB |

**The Nuxt module and Vite plugin are already optimal.** Both point at the raw `.vue` sources and
only import what a template references, so nothing further is needed — verified by checking that
`Numpad`, `Popup` and `Prompt` are absent from the Nuxt playground's client bundle.

**`app.use(NumoriUI)` is the one path that is not tree-shakeable.** To register all 39 components it
has to reference all 39, so they all end up in your bundle. The `include` option does not change
this — it controls registration, not bundling. Use `createNumoriUI` instead when size matters:

```js
// Global tags, only these two bundled.
app.use(createNumoriUI({ UiButton, UiModal }))
```

**Two costs worth knowing about.** `UiButton` is 19 kB because roughly 9 kB of that is the bundled
icon set — its loading spinner renders through `UiIcon`, and icons are resolved dynamically by name,
so the lookup needs the whole table. Any component drawing an icon carries it. If that matters,
supply your own icon component (see [Icons](#icons)) and the bundled set drops out entirely.
Separately, `tailwind-merge` (~30 kB, excluded from the figures above) is pulled in by `UiButton`,
which uses it so your classes can override its variants.

`npm run treeshake` enforces these as budgets on every run. It exists because both problems it
caught were invisible: a missing `/*#__PURE__*/` on one `Object.keys()` call kept the entire icon set
reachable from every import, and shipping `dist/` as a single concatenated module made `UiKbd` cost
7 kB instead of 0.4 kB. Neither produced an error or a warning.

## Icons

Icons render as inline SVG from a small bundled subset of
[Material Design Icons](https://pictogrammers.com/library/mdi/) — no icon runtime, no network
requests, works under SSR and inside a Capacitor `file://` shell.

```vue
<UiIcon name="mdi:check" class="w-5 h-5" />
```

Colour is inherited (`fill="currentColor"`), so `text-*` utilities style icons like text.

Only the ~36 icons the library itself needs are bundled. For a handful more, add them:

```js
import { registerIcons } from 'numori-ui'

registerIcons({ rocket: 'M12 2c...' }) // <UiIcon name="mdi:rocket" />
```

If your app already has an icon system, hand rendering over to it entirely rather than shipping two.
The component receives a `name` prop and must forward `class`:

```js
app.use(NumoriUI, { icons: { component: MyIcon } })
```

In Nuxt, name a globally registered component — `'Icon'` delegates every icon to `@nuxt/icon`:

```ts
export default defineNuxtConfig({
  modules: ['@nuxt/icon', 'numori-ui/nuxt'],
  numoriUi: { icons: { component: 'Icon' } },
})
```

## Components

Every component is documented with JSDoc at the top of its source file, including props, events,
slots and worked examples. Prefixes below assume the default `Ui`.

**Actions** — `UiButton` (8 variants × 6 colours × 5 sizes × 3 shapes),
`UiSegmented` (single-select segmented control with an animated sliding indicator; `solid`/`outline`/`ghost`
variants matching `UiButton`; `pill`/`round`/`square` shapes), `UiThemeToggle` (stateless light/dark button)

**Forms** — `UiChipsInput` (recipients and tags as chips, with combobox suggestions), `UiInput` (text, number with steppers, password with toggle, email, phone, textarea,
built-in validation), `UiSelect` (searchable, groupable, teleported panel), `UiCheckbox`, `UiRadio`,
`UiToggle`, `UiSlider`, `UiFileInput`, `UiFormField`, `UiNumpad`, `UiStepper`

**Overlays** — `UiDrawer` (bottom sheet or side panel, a full modal dialog), `UiModal` (teleported, fullscreen-on-mobile, safe-area aware; a real `role="dialog"` that
traps focus, closes on Escape and returns focus to its opener), `UiPrompt`,
`UiDropdown`, `UiDropdownItem`, `UiDropdownRow`, `UiDropdownSubmenu`, `UiPopup`, `UiTooltip`

**Feedback** — `UiAlert`, `UiBadge`, `UiProgressBar`, `UiSpinner` (loading glyph),
`UiToast` (transient message stack, with optional action and close buttons), `UiBanner` (full-width status strip)

**Layout & display** — `UiCard` (the surface primitive, with interactive and highlighted states),
`UiSectionHeading` (eyebrow / heading / standfirst), `UiBreadcrumb`, `UiIconTile` (tinted icon tile),
`UiTable` (data table with a built-in comparison mode), `UiCodeBlock` (copyable snippet), `UiListMenu`,
`UiListMenuItem`, `UiDivider`, `UiAvatar`, `UiKbd`, `UiIcon`

**Application & dashboard** — `UiAppShell` (sidebar + sticky top bar + content, off-canvas drawer
on small screens), `UiSidebar`, `UiSidebarGroup`, `UiSidebarItem` (router-agnostic: `to`, `href` or a
button), `UiPageHeader` (title, badges, description, actions), `UiTabs` (WAI-ARIA tabs with keyboard
navigation), `UiStatCard`, `UiEmptyState`, `UiDescriptionList`, `UiPagination`, `UiCopyField`
(copyable value with masking for secrets). `UiTable` also covers dashboards: sortable columns, empty
and loading states, clickable rows.

**Layout & lists** — `UiSplitPane` (resizable two-pane split, WAI-ARIA window splitter, keyboard
operable, nestable, `v-model` size), `UiVirtualList` (fixed-row-height windowed list for tens of
thousands of rows, with `aria-setsize`/`aria-posinset` and `scrollToIndex`), `UiTree` (WAI-ARIA tree
with roving focus, type-ahead, controlled or uncontrolled expansion, and opt-in drag and drop),
`UiSkeleton` (loading placeholders that respect reduced motion). `UiAvatar` also shows initials and
falls back when an image fails to load.

External classes always win. `UiButton` merges them with
[tailwind-merge](https://github.com/dcastil/tailwind-merge), so `class="bg-gray-100"` genuinely
replaces the variant's background instead of fighting it:

```vue
<UiButton class="bg-gray-100 rounded-none">Overridden</UiButton>
```

## Composables

```js
import { useBackButton, onClickOutside, useEventListener } from 'numori-ui'
```

`onClickOutside` and `useEventListener` are dependency-free equivalents of the VueUse helpers,
covering what the components need. Both are SSR-safe and clean up with the owning scope.

`useBackButton` is how overlays close on a platform back gesture. Numori UI maintains the handler
stack but has no idea what "back" means in your app, so **you** connect it:

```js
import { App } from '@capacitor/app'
import { useBackButton } from 'numori-ui'

const { invoke } = useBackButton()

App.addListener('backButton', ({ canGoBack }) => {
  if (invoke()) return // an overlay consumed it
  if (canGoBack) history.back()
  else App.exitApp()
})
```

Handlers run most-recently-opened first, so a prompt on top of a modal wins. Until you wire
`invoke()` up, the stack sits idle and overlays behave normally.

In Nuxt these are auto-imported.

## Configuration

### Nuxt module (`numoriUi`)

| Option            | Type       | Default | Description                                                   |
| ----------------- | ---------- | ------- | ------------------------------------------------------------- |
| `prefix`          | `string`   | `'Ui'`  | Prefix for registered tags. Must be non-empty.                |
| `include`         | `string[]` | `null`  | Register only these base names.                               |
| `exclude`         | `string[]` | `[]`    | Skip these base names.                                        |
| `composables`     | `boolean`  | `true`  | Auto-import the library's composables.                        |
| `tailwind`        | `boolean`  | `false` | Register `@tailwindcss/vite` and a themed base stylesheet.    |
| `icons.component` | `string`   | `null`  | Name of a globally registered component to render icons with. |
| `icons.extra`     | `object`   | `null`  | Extra icon path data, keyed by name.                          |

### Vite plugin

| Option       | Type      | Default | Description                                  |
| ------------ | --------- | ------- | -------------------------------------------- |
| `prefix`     | `string`  | `'Ui'`  | Prefix used in templates. Must be non-empty. |
| `autoImport` | `boolean` | `true`  | Auto-import via `unplugin-vue-components`.   |
| `tailwind`   | `boolean` | `false` | Also register `@tailwindcss/vite`.           |
| `dts`        | `boolean` | `false` | Emit a component `.d.ts`.                    |

### Vue plugin

```js
app.use(NumoriUI, {
  prefix: 'N', // <NButton>
  exclude: ['Button'], // keep your own <UiButton>
  icons: { component: MyIcon, extra: { rocket: 'M...' } },
})
```

Registers all 39 components, and bundles all of them — reach for `createNumoriUI` when that matters:

```js
app.use(createNumoriUI({ UiButton, UiModal }, { icons: { component: MyIcon } }))
```

Keys become the tag names verbatim, so rename in the object literal (`{ NButton: UiButton }`) rather
than passing a prefix.

Both APIs reject names that would collide with a native element. `UiButton` renders its root as
`<component :is="tag">`, and Vue capitalises when resolving dynamic components, so registering it as
`Button` would make it resolve itself and recurse until the stack overflows — reported only as
"Maximum call stack size exceeded". You get an explanatory error instead.

## Design notes

Decisions worth knowing about, since a few differ from what you might expect.

**Source ships alongside the build.** The Nuxt module and Vite plugin point at the raw `.vue` files so
your build compiles them, which keeps per-component tree-shaking working. `dist/` is the prebuilt
equivalent for toolchains that cannot compile SFCs, and is emitted as one module per component rather
than a single bundle for the same reason. See [Tree-shaking](#tree-shaking).

**No TypeScript.** Source is JavaScript with JSDoc throughout, matching Numori Notes. The only `.ts`
files anywhere are hand-written `.d.ts` declarations in `dist/`, so TypeScript consumers get
resolution and completion instead of errors. Props are documented in JSDoc rather than typed, which
means editor hints but no compile-time prop checking.

**One stylesheet.** `Modal`'s two non-utility rules (`env(safe-area-inset-*)` and an `!important`
max-height) live in `theme.css` rather than a `<style scoped>` block. A scoped block would compile
into the component on the source path but emit a _second_ CSS file on the bundled path, leaving you
with one CSS import in some setups and two in others.

**SSR-safe.** Numori Notes is a client-only SPA and never exercised server rendering, so the
extraction fixed several components that touched `document` or `window` during setup. All 38 render
under strict SSR with no DOM globals, verified on every build.

## Development

```bash
npm install
npm run build          # bundle + stylesheet + declarations
npm test               # structural checks + SSR render assertions + size budgets
npm run lint
```

| Script              | What it does                                                                |
| ------------------- | --------------------------------------------------------------------------- |
| `npm run sync`      | Re-ports the components from Numori Notes (see below).                      |
| `npm run icons`     | Regenerates the bundled MDI subset from the icons the components reference. |
| `npm run verify`    | Checks manifest/barrel/disk agreement, no Nuxt auto-imports, no TypeScript. |
| `npm run smoke`     | Renders every component with no DOM globals and asserts on the markup.      |
| `npm run treeshake` | Bundles each consumption path for real and enforces size budgets.           |
| `npm run dev:nuxt`  | Nuxt playground (SSR on, so it catches DOM access during setup).            |
| `npm run dev:vite`  | Vite playground.                                                            |

### Syncing from Numori Notes

The components were first developed inside Numori Notes and ported here with
`scripts/sync-from-notes.mjs`. That direction has ended: Numori Notes now installs this package from
npm and no longer has a `components/ui/` directory, so **this repository is the source of truth**.
The script is kept as a record of what the port changed (explicit `vue` imports, `<Icon>` to
`<UiIcon>`, local VueUse-style helpers, Tailwind v3 fixes). Pointed at a tree without that directory,
it exits with an error before writing anything.

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for the release history. The current release is
**0.5.0**, which adds eleven application and dashboard components (`UiAppShell`, `UiSidebar`,
`UiSidebarGroup`, `UiSidebarItem`, `UiPageHeader`, `UiTabs`, `UiStatCard`, `UiEmptyState`,
`UiDescriptionList`, `UiPagination`, `UiCopyField`) and gives `UiTable` sorting plus empty and
loading states. It is backwards compatible with 0.4.0.

## Licence and attribution

Numori UI is licensed under [AGPL-3.0](./LICENSE), matching the rest of the Numori ecosystem. Note
that this is a strong copyleft licence — if you are publishing this for third-party use, consider
whether it fits your intent for a component library.

Bundled icon path data comes from [Material Design Icons](https://pictogrammers.com/library/mdi/) by
Austin Andrews and contributors, licensed under
[Apache-2.0](https://github.com/Templarian/MaterialDesign/blob/master/LICENSE), sourced via
[`@iconify-json/mdi`](https://github.com/iconify/icon-sets).

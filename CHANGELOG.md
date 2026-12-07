# Changelog

All notable changes to Numori UI are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
While the library is pre-1.0, minor versions may add components and options; patch
versions are fixes.

## [0.7.3] — 2026-12-07

### Fixed

- **Contrast, the places 0.7.2 missed** (found auditing the Numori UI manual):
  `UiSelect`'s placeholder and loading text and its grouped options'
  subtitles, `UiDescriptionList`'s empty value, `UiPagination`'s ellipsis and
  `UiSidebarGroup`'s labels now meet 4.5:1.

## [0.7.2] — 2026-12-07

Accessibility fixes found with axe-core (WCAG 2.2 AA) in Numori Mail.

### Fixed

- **`UiSelect` is a proper select-only combobox** (WAI-ARIA APG): the trigger
  is a `combobox` with `aria-expanded`, `aria-controls` and
  `aria-activedescendant`; the panel is a `listbox` of `option`s with
  `aria-selected` (grouped options say their group). It now works from the
  keyboard: Down / Up / Enter / Space open it, Down / Up / Home / End move,
  Enter / Space choose, Escape closes (without closing a modal around it),
  and typing jumps to the matching option. Before, it could only be used
  with a pointer.
- **Toggle rows are one switch.** A `UiListMenuItem` with `toggle` is now
  `role="switch"` with `aria-checked`, and a `readonly` `UiToggle` (the
  picture of the state in its suffix) renders as a hidden `<span>`, not a
  second, unnamed, focusable switch inside the row.
- **Select rows no longer nest controls.** A `UiListMenuItem` with
  `select-ref` still opens its select when clicked anywhere, but it is no
  longer focusable itself: the keyboard reaches the select.
- **`UiVirtualList`** only sets `aria-setsize` / `aria-posinset` on rows with
  a role that allows them (`item-role`); with `item-role=""` they were
  invalid on plain `<div>`s.
- **Contrast.** Secondary text that fell below 4.5:1 now meets it: list
  menu labels and hints, `UiFormField` hints (dark), `UiDescriptionList`
  hints, `UiDropdownItem` shortcuts, `UiSelect` subtitles, group headings
  and "No results", the `gray` `UiAvatar` initials and `UiBadge` text, and
  the "(optional)" marker.

## [0.7.1] — 2026-12-05

### Fixed

- **`UiAppShell` on notched and edge-to-edge phones.** With
  `viewport-fit=cover` (Capacitor on Android 15 and later is always edge to
  edge), the top bar sat under the status bar and the sidebar under the
  status and gesture bars. The top bar now pads for the top inset (and the
  side insets in landscape), the sidebar for the top, bottom and left
  insets. Elsewhere the insets are zero and nothing moves.

### Added

- `--ui-shell-header-height`, set inside the shell: the top bar's height
  with its inset, for content sized to the space below it
  (`h-[calc(100dvh-var(--ui-shell-header-height))]`).

## [0.7.0] — 2026-11-30

Compose and mobile building blocks: a chips field for recipients and tags, a
drawer for bottom sheets and side panels, and actions on toasts so an "Undo"
can sit where the confirmation does. Drop-in from 0.6.0. The library is now 55
components (56 registered tags, including `UiIcon`).

### Added

- **`UiChipsInput`** — a field that turns typed text into chips. A comma,
  semicolon, Enter or Tab finishes a chip, as does leaving the field; pasting
  a list makes one chip per entry without splitting `"Smith, Ana" <ana@…>`;
  Backspace in an empty field removes the last chip; duplicates are ignored.
  Chips failing `validate` stay, visibly marked and announced as invalid.
  Suggestions follow the WAI-ARIA combobox pattern (`aria-activedescendant`,
  Up/Down, Enter/Tab to pick, Escape to close) and come from an async
  `suggest` function whose stale results are discarded. Chips may be strings
  or objects (`parse`, `chipLabel`, `chipDetail`, `chipKey`).
- **`UiDrawer`** — a panel from the bottom (with a grab handle), left or right,
  in four sizes. It is a full modal dialog: named, focus moved in and kept
  in, closed by Escape, the backdrop or the Android back button (unless
  `persistent`), focus returned on close, and stacked correctly with
  `UiModal`. Respects safe-area insets.
- **`UiToast` actions** — an entry's `action` label adds a button that emits
  `action`; `dismissible` adds a close button that emits `dismiss`
  (`dismiss-label` names it). Bottom-anchored stacks clear the home indicator.

### Changed

- `UiToast` transitions stop under `prefers-reduced-motion`.

## [0.6.0] — 2026-11-30

Layout and list primitives for dense, keyboard-driven applications — built for
Numori Mail's three-pane layout, and general enough for anything with a sidebar,
a long list and a detail view. `UiModal` becomes an accessible dialog. Nothing is
removed and no prop changes meaning, so this is a drop-in upgrade from 0.5.0; see
**Changed** for the two behaviours that are new. The library is now 53 components
(54 registered tags, including `UiIcon`).

### Added

- **`UiSplitPane`** — two panes and a draggable splitter, following the WAI-ARIA
  window splitter pattern: a focusable `role="separator"` with
  `aria-valuenow`/`min`/`max` and `aria-controls`. Arrow keys resize (Shift for
  five steps), Home and End go to the limits, Enter collapses to `min` and back,
  double-click resets to `default-size`. Horizontal or vertical, nestable, and
  `v-model` for the size, with `resize-end` firing once per gesture for
  persisting. `end-min` stops the other pane being squeezed away.
- **`UiVirtualList`** — renders only the rows near the viewport (fixed
  `item-height`), so 10,000 rows put about thirty in the DOM. Each rendered row
  carries `aria-setsize` and `aria-posinset`; container and row roles are
  configurable for listbox use. Emits `range` for prefetching and `end-reached`
  for paging, and exposes `scrollToIndex(index, align)`.
- **`UiTree`** — the WAI-ARIA tree view: one tab stop with a roving tabindex;
  Up/Down, Left/Right (collapse, or move to the parent / expand, or move to the
  first child), Home/End, Enter/Space, `*` to expand siblings, and type-ahead.
  `v-model` selection, `v-model:expanded` or `default-expanded`, badges, icons,
  disabled nodes and an `#item` slot. Opt-in drag and drop: `draggable` rows, and
  `droppable` (or a predicate) rows that accept drops from the tree or from
  elsewhere, opening a collapsed branch on hover. Emits `drop` and `contextmenu`.
- **`UiSkeleton`** — `text` (multi-line), `rect` and `circle` placeholders. The
  pulse stops under `prefers-reduced-motion`; decorative by default, or a polite
  status message when given a `label`.
- **`UiAvatar`** gains `initials`, shown when there is no image.
- **`UiModal`** gains `label`, `labelledby` and `close-on-escape`.
- Icons `inbox` and `folder-outline` added to the bundled set, so `UiTree`'s
  documented folder example renders without a host icon component.

### Changed

- **`UiModal` is now an accessible dialog.** The panel has `role="dialog"` and
  `aria-modal="true"`. Opening it moves focus inside (unless something inside
  already has it), Tab and Shift+Tab wrap within it, **Escape closes it** (unless
  `persistent` or `:close-on-escape="false"`), and focus returns to the element
  that opened it. With stacked modals only the top one responds. Controls inside
  that handle Escape themselves — an open `UiDropdown`, `UiSelect`'s search
  field — now claim the key, so one Escape closes one thing.
- **`UiPrompt`** names its dialog by its title, gives its close button an
  accessible name, and now actually closes on Escape, as its documentation
  always said it did.
- **`UiAvatar`** without an image is exposed as `role="img"` named by `alt`, and
  falls back to initials or the icon when its image fails to load — including a
  failure that happened before hydration.

## [0.5.0] — 2026-11-30

Application and dashboard building blocks. Eleven new components cover the frame
of an application (shell, sidebar, page header, tabs) and the pieces admin
screens are made of (stat cards, empty states, description lists, pagination,
copyable secrets). `UiTable` gains sorting and empty/loading states. Nothing
existing changes behaviour, so this is a drop-in upgrade from 0.4.0. The library
is now 49 components (50 registered tags, including `UiIcon`).

### Added

- **`UiAppShell`** — sidebar, sticky top bar and content area. The sidebar is
  pinned from `lg` up and becomes an off-canvas drawer below that (backdrop,
  Escape, and `inert` while closed so hidden links are not tab stops). Includes
  a skip link, `v-model:open`, and `sidebarWidth` / `maxWidth` / `padded`.
- **`UiSidebar`**, **`UiSidebarGroup`**, **`UiSidebarItem`** — a labelled
  `<nav>` with header and footer regions, labelled groups, and router-agnostic
  items: `to` renders through `RouterLink` (or any `tag`, such as `NuxtLink`),
  `href` an anchor, neither a button. `active` sets `aria-current="page"`; items
  take an icon and a count badge, and close the shell's drawer when chosen.
- **`UiPageHeader`** — breadcrumb, title (heading `level` 1–3), inline badges,
  description and an actions area that wraps on narrow screens.
- **`UiTabs`** — the WAI-ARIA tabs pattern: `tablist` / `tab` / `tabpanel`
  roles, a roving `tabindex`, arrow keys, Home and End, skipping disabled tabs.
  `line` and `pill` variants, per-tab icons and badges, and `:panel="false"` for
  tabs that only navigate.
- **`UiStatCard`** — label, value, tinted icon, trend delta and hint, with a
  same-height loading placeholder. Built on `UiCard`.
- **`UiEmptyState`** — icon, title, description and actions, with `compact` and
  `bordered` variants.
- **`UiDescriptionList`** — label/value pairs as a real `<dl>` in `inline`,
  `stacked` or `grid` layouts, with monospace values, hints, explicit empty text
  and a `#value` slot.
- **`UiPagination`** — first, last and current ± `siblings` pages with gaps, a
  "21–40 of 134" summary, `v-model:page`, and every label configurable.
- **`UiCopyField`** — a read-only value with a copy button. With `secret` the
  value is masked until revealed, and the real text is not rendered while
  masked.
- **`UiTable`** — controlled sorting (`sortable` columns, `sort-key`,
  `sort-direction`, a `sort` event, `aria-sort`), `loading` (a spinner, or
  dimmed rows while refreshing), `emptyText` and an `#empty` slot, and
  `clickable-rows` with a `row-click` event that also fires on Enter.
- Icons `menu`, `arrow-up`, `arrow-down`, `unfold-more-horizontal`,
  `inbox-outline`, `trending-up`, `trending-down` and `trending-neutral` added
  to the bundled set.

### Fixed

- **`UiFormField` labels now reach the control.** The `<label>` was not
  associated with anything, so clicking it did nothing and screen readers
  announced inputs without their label, hint or error. The field now provides
  an id that `UiInput`, `UiSelect`, `UiToggle`, `UiCheckbox` and `UiSegmented`
  apply to their real control, along with `aria-describedby` (hint and error)
  and `aria-invalid` (when there is an error). For other controls, pass the
  control's id as the new `for` prop.

### Changed

- The `app.use(NumoriUI)` tree-shaking budget rises from 120 kB to 150 kB to
  cover the new components. Named imports are unaffected, and a new case checks
  that the dashboard components do not pull in forms or overlays.
- README: Numori UI is now the source of truth for its components. The note
  saying Numori Notes is where they are developed was out of date.

## [0.4.0] — 2026-08-31

A consolidation-and-polish release. Two components fold into more capable,
cohesive ones, related controls gain matching APIs, and a class of SSR
hydration bugs is fixed. The library is now 38 components (39 registered tags,
including `UiIcon`).

### Added

- **`UiTable`** — a general, accessible data table: `columns` / `rows`,
  per-column alignment, row-header columns, an optional per-column leading
  `icon`, a highlightable column, and a `#cell` scoped slot for custom cells.
  Configuring `header` + `highlight` + `icon` columns reproduces the old
  comparison table, so comparison is now a feature rather than a component.
- **`UiSegmented`** gains a `variant` prop matching `UiButton` — `solid`
  (default), `outline`, `ghost` — a `square` shape, a `block` full-width mode,
  and per-option `title` and `disabled`. The sliding indicator now animates in
  every variant. (Its previous `rounded` shape is now `round`, matching
  `UiButton`.)
- `mdi:chevron-left` added to the bundled icon set, completing the nav-chevron
  family (`up` / `down` / `left` / `right`).

### Changed (breaking)

- **`UiComparisonTable` removed, replaced by the new `UiTable`** (see Added).
  Comparison is now a configuration of a general data table. Migrate by moving
  rows/labels into `UiTable`'s `columns` + `rows`: mark the label column
  `header: true`, the featured column `highlight: true`, and give value columns
  an `icon`.
- **`UiButton` shapes trimmed to `round` / `pill` / `square`.** The old `circle`
  and `none` were redundant — `circle` was identical to `pill` (`rounded-full`)
  and `none` collapsed to `round`. The set now matches `UiSegmented`'s `shape`.
  For a circular icon button, use `shape="pill"` with `icon-only`.
- **`UiButtonsGroup` removed; its role is now covered by `UiSegmented`.** The two
  were the same control — single-select from a small row of segments — with
  different looks. `UiSegmented`'s `variant` prop mirrors `UiButton` — `solid`
  (default), `outline`, and `ghost` — so the two read as one family, and the
  sliding indicator animates as the selection changes in every variant. `shape`
  is `pill` (default), `round`, or `square`, and the indicator matches the
  track's radius. Plus a `block` full-width mode and per-option `title`. Migrate
  a toolbar/tabs `UiButtonsGroup` by switching the tag to `UiSegmented`;
  icon-only toolbars use options that carry an `icon` and no `label`.

### Fixed

- **SSR hydration mismatches from invalid nested `<button>`s.** `UiBanner` (when
  `clickable` + `dismissible`) and `UiListMenuItem` (an interactive row with an
  interactive suffix such as `UiToggle` or `UiSelect`) nested a `<button>` inside
  a `<button>`, which browsers restructure — so the hydrated DOM no longer
  matched the server markup and the tree re-patched on load (a visible "settling"
  wobble). `UiBanner` now uses a full-cover click target that is a sibling of the
  dismiss control, and `UiListMenuItem`'s interactive root is a keyboard-operable
  `<div role="button">`. No nested interactive elements, no mismatch.
- **`UiFileInput` did not open the picker when its trigger was a button.** A
  `<label>` skips forwarding a click to its control when the click lands on an
  interactive descendant; the wrapper now handles the click itself, so any
  trigger content works.
- **Floating panels drifted while opening.** `UiSelect`, `UiDropdown`, `UiPopup`
  and `UiDropdownSubmenu` now scale in from the edge nearest their trigger
  (transform-origin) instead of expanding from their centre.
- **`UiNumpad` key contrast.** Hover used a non-existent token in dark mode and
  the page-background colour in light mode; keys now use a proper hover/active
  progression in both themes.
- **`UiInput` number steppers.** The stacked-chevron columns were too narrow and
  their buttons did not fill the column; both are corrected.
- **Menu-row hover highlight.** `UiButton`'s `menu-item` and `list-item`
  variants — and the `UiDropdownItem` / `UiDropdown` / `UiListMenu` rows built on
  them — now round their hover/active highlight instead of drawing a square that
  poked past the rounded menu panel. `UiDropdown` also insets its rows so the
  highlight reads as a chip.
- **`UiNumpad` keys keep their size** via a minimum width, rather than shrinking
  in narrow or flex containers.

### Internal

- Extracted the shared `tailwind-merge` + attribute-forwarding pattern
  (external classes override internal ones) into a `useMergedClasses` composable,
  used by `UiButton`, `UiCard` and `UiIconTile`.
- Extracted the shared floating-menu panel chrome into a single constant reused
  by `UiDropdown`, `UiSelect`, `UiPopup` and `UiDropdownSubmenu`.
- De-duplicated the identical size scale shared by `UiCheckbox` and `UiRadio`.

## [0.3.0] — 2026-08-31

Six new components, bringing the library to 39 components (40 registered tags,
including `UiIcon`). All additions are backward compatible. These were extracted
from the wider Numori ecosystem — the notes app and the marketing site — where
the same patterns had been rebuilt more than once.

### Added

- **`UiToast`** — a teleported stack of transient, self-dismissing messages with
  enter/leave transitions. Presentational only: the host owns the list and its
  timing and mutates a reactive array. Entries are `{ id, message, type?, icon? }`;
  `type` maps to the `success` / `warning` / `error` tokens with a neutral
  default. The container ignores pointer events so it never blocks the UI, and
  each pill is a polite `role="status"`.
- **`UiBanner`** — a full-width status strip that slides in above the content
  (offline notices, verification prompts, update prompts). Driven by `show`, with
  a semantic `color`, optional `icon` and message slot, top safe-area padding by
  default, and optional `clickable` / `dismissible` affordances that emit `click`
  and `dismiss`.
- **`UiSpinner`** — the loading glyph `UiButton` uses, as a standalone primitive.
  Five `size`s, colour inherited via `text-*`. Decorative by default; pass a
  `label` and it becomes a live `role="status"` region.
- **`UiThemeToggle`** — a stateless light/dark icon button. Takes `isDark` and
  emits `toggle`, leaving persistence to the host (`@nuxtjs/color-mode`, VueUse,
  or hand-written); the sun and moon share a cell and cross-fade with a rotation.
- **`UiCodeBlock`** — a static, copyable snippet with an optional filename
  caption and a copy button that fades in on hover or focus. Uses the async
  Clipboard API and fails silently where it is unavailable; button labels are
  props, so no language is baked in.
- **`UiComparisonTable`** — a data-driven, accessible two-way comparison built on
  a real `<table>` (`<caption>`, `scope` headers) with one column accented.
  Decorative leading icons; the cell text carries the meaning.

### Changed

- README component list, groupings and counts updated for the six additions.
- Type declarations (`dist/index.d.ts`) now export the six new components.

## [0.2.0] — 2026-08-31

Five new components, bringing the library to 33 components (34 registered tags,
including `UiIcon`). All additions are backward compatible.

### Added

- **`UiCard`** — the surface primitive: a bordered, rounded, elevated container
  with optional `header` / default / `footer` slots. Renders as any element via
  `tag` (so a whole card can be a link), with `interactive` (hover lift),
  `highlighted` (accent border) and `focusRing` (for the stretched-link pattern)
  states, plus `padding`, `radius`, `shadow` and `bordered` options. External
  classes merge via `tailwind-merge`, so a caller's hover border wins over the
  default.
- **`UiSectionHeading`** — eyebrow / heading / standfirst trio. The heading tag
  (`level`) follows the document outline while the visual `size` is set
  separately; supports `align`, `id` and `title` / `subtitle` / default slots.
- **`UiBreadcrumb`** — navigation trail whose final item renders as
  `aria-current="page"` text rather than a link. Links render through `linkTag`
  (e.g. a router link component), separators are decorative, and an `item` scoped
  slot allows full control of each entry.
- **`UiSegmented`** — segmented single-select control with a pill that slides to
  the active option. A group of `aria-pressed` toggle buttons (not a switch),
  with `size` and `shape` options; bind with `v-model`.
- **`UiIconTile`** — a rounded, tinted tile holding a single icon, for product
  marks and feature glyphs. Semantic `color` palette and four `size`s; pass
  `bg-*`/`text-*` classes to use a colour outside the semantic set (merged via
  `tailwind-merge`).

### Changed

- README component list and counts updated for the five additions.
- Type declarations (`dist/index.d.ts`) now export the five new components.

## [0.1.1]

- First published release: 28 components (29 registered tags), consumable as a
  Nuxt module, a Vite plugin or a framework-agnostic Vue plugin.

[0.5.0]: https://github.com/Numori-Ecosystem/Numori-UI/releases/tag/v0.5.0
[0.4.0]: https://github.com/Numori-Ecosystem/Numori-UI/releases/tag/v0.4.0
[0.3.0]: https://github.com/Numori-Ecosystem/Numori-UI/releases/tag/v0.3.0
[0.2.0]: https://github.com/Numori-Ecosystem/Numori-UI/releases/tag/v0.2.0
[0.1.1]: https://github.com/Numori-Ecosystem/Numori-UI/releases/tag/v0.1.1

# Changelog

All notable changes to Numori UI are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
While the library is pre-1.0, minor versions may add components and options; patch
versions are fixes.

## [Unreleased]

### Changed (breaking)

- **`UiComparisonTable` replaced by `UiTable`.** Comparison is now one
  configuration of a general data table rather than its own component. Drive
  `UiTable` with `columns` and `rows`; to reproduce the comparison table, mark
  the label column `header: true`, the featured column `highlight: true`, and
  give value columns an `icon` (e.g. a tick and a dash). A `#cell` scoped slot
  handles custom cell rendering.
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

[0.3.0]: https://github.com/Numori-Ecosystem/Numori-UI/releases/tag/v0.3.0
[0.2.0]: https://github.com/Numori-Ecosystem/Numori-UI/releases/tag/v0.2.0
[0.1.1]: https://github.com/Numori-Ecosystem/Numori-UI/releases/tag/v0.1.1

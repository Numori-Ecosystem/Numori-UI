# Changelog

All notable changes to Numori UI are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
While the library is pre-1.0, minor versions may add components and options; patch
versions are fixes.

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

[0.2.0]: https://github.com/Numori-Ecosystem/Numori-UI/releases/tag/v0.2.0
[0.1.1]: https://github.com/Numori-Ecosystem/Numori-UI/releases/tag/v0.1.1

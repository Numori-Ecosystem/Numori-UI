/**
 * Size scale shared by the native checkable inputs (`UiCheckbox`, `UiRadio`).
 *
 * Both render a native `<input>` and size it with the same width/height classes;
 * the map lived duplicated in each. A checkbox and a radio stay separate
 * components because their HTML semantics differ, but their sizing does not.
 *
 * @param {string} size One of `sm` | `md` | `lg`. Anything else falls back to `md`.
 * @returns {string} The width/height utility classes for that size.
 */
export const CHECKABLE_SIZES = {
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
}

export const checkableSizeClass = (size) => CHECKABLE_SIZES[size] ?? CHECKABLE_SIZES.md

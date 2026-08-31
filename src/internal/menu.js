/**
 * Shared chrome for floating menu surfaces.
 *
 * `UiDropdown`, `UiSelect`, `UiPopup` and `UiDropdownSubmenu` are four different
 * takes on "a panel that floats over the page" — they differ in how they are
 * positioned (absolute vs fixed vs teleported) and dismissed, which is why they
 * remain separate components. What they share is the *look* of the panel: the
 * surface colour, border, radius and shadow. That string lived copied verbatim
 * in all four, so a tweak to the shared look meant editing four files and hoping
 * none drifted. It now lives here.
 *
 * Positioning, z-index, padding and `overflow` stay at each call site, since
 * those genuinely differ between the four.
 */
export const MENU_PANEL_CLASS =
  'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg'

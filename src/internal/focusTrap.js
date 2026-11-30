/**
 * Focus management for modal surfaces (`UiModal`, and anything built on it).
 *
 * A modal dialog has three keyboard obligations under the WAI-ARIA dialog
 * pattern, and all three are easy to get subtly wrong:
 *
 *   1. **Move focus in** when it opens — otherwise a keyboard user is left on
 *      the button behind the backdrop, and a screen reader never announces the
 *      dialog.
 *   2. **Keep focus in** while it is open — Tab from the last control wraps to
 *      the first, Shift+Tab from the first wraps to the last.
 *   3. **Put focus back** when it closes, on whatever opened it.
 *
 * Escape also closes the dialog, unless the caller says otherwise.
 *
 * Dialogs can stack (a confirmation over a settings modal), and only the top
 * one may react to Tab or Escape — so every trap registers on a module-level
 * stack and a single listener dispatches to whichever is on top.
 *
 * That listener is on `window`, not `document`, deliberately: `window` is the
 * last stop of a bubbling keydown, so a control inside the dialog that closes
 * itself on Escape (an open `UiDropdown`, `UiSelect`'s search field) runs first
 * and calls `preventDefault()`, and the dialog then leaves the key alone. One
 * Escape closes one thing.
 *
 * Initial focus is only moved if nothing inside the container already has it.
 * That lets a wrapper such as `UiPrompt` focus its confirm button without the
 * trap then stealing focus back to the first control.
 *
 * SSR-safe: nothing touches `document` until the trap activates, which only
 * happens in the browser.
 */
import { nextTick, onBeforeUnmount, watch } from 'vue'

// ── Focusable elements ───────────────────────────────────────────────

const FOCUSABLE = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

/**
 * Tabbable descendants of `container`, in DOM order, skipping anything hidden.
 *
 * @param {HTMLElement} container
 * @returns {HTMLElement[]}
 */
export function tabbableIn(container) {
  if (!container) return []
  return [...container.querySelectorAll(FOCUSABLE)].filter(
    (el) => !el.closest('[inert]') && el.getClientRects().length > 0,
  )
}

// ── The stack of active traps ────────────────────────────────────────

/** @type {Array<{ container: () => HTMLElement | null, onEscape: (() => void) | null }>} */
const stack = []
let listening = false

function onWindowKeydown(event) {
  const top = stack[stack.length - 1]
  if (!top) return
  const container = top.container()
  if (!container) return

  if (event.key === 'Escape') {
    // A control inside the dialog (an open select, a search field) may have
    // handled Escape already; respect that rather than closing over it.
    if (event.defaultPrevented || !top.onEscape) return
    event.preventDefault()
    top.onEscape()
    return
  }

  if (event.key !== 'Tab') return
  const items = tabbableIn(container)
  if (items.length === 0) {
    event.preventDefault()
    container.focus()
    return
  }
  const first = items[0]
  const last = items[items.length - 1]
  const active = document.activeElement
  const inside = container.contains(active)
  if (event.shiftKey && (active === first || !inside)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && (active === last || !inside)) {
    event.preventDefault()
    first.focus()
  }
}

function push(entry) {
  stack.push(entry)
  if (!listening) {
    window.addEventListener('keydown', onWindowKeydown)
    listening = true
  }
}

function remove(entry) {
  const index = stack.indexOf(entry)
  if (index !== -1) stack.splice(index, 1)
  if (stack.length === 0 && listening) {
    window.removeEventListener('keydown', onWindowKeydown)
    listening = false
  }
}

// ── Composable ───────────────────────────────────────────────────────

/**
 * Trap focus inside an element while `active()` is true.
 *
 * @param {() => HTMLElement | null | undefined} container Getter for the
 *   element focus is confined to. It must itself be focusable
 *   (`tabindex="-1"`) so there is somewhere to land when it has no controls.
 * @param {object} options
 * @param {() => boolean} options.active Whether the trap is engaged.
 * @param {(() => boolean) | boolean} [options.escape] Whether Escape closes.
 * @param {() => void} [options.onEscape] Called when Escape should close.
 */
export function useFocusTrap(container, { active, escape = true, onEscape }) {
  const entry = {
    container: () => container() ?? null,
    onEscape: null,
  }
  let returnTo = null
  let engaged = false
  // The element as it was while open. A template ref is cleared the moment its
  // owner starts leaving, but a Transition keeps the element (and the focus
  // inside it) on screen for the length of the leave animation.
  let lastEl = null

  const engage = () => {
    if (engaged || typeof document === 'undefined') return
    engaged = true
    returnTo = document.activeElement
    entry.onEscape = () => {
      const allowed = typeof escape === 'function' ? escape() : escape
      if (allowed) onEscape?.()
    }
    push(entry)
    nextTick(() => {
      const el = entry.container()
      if (el) lastEl = el
      if (!el || el.contains(document.activeElement)) return
      const [first] = tabbableIn(el)
      ;(first ?? el).focus({ preventScroll: true })
    })
  }

  const release = () => {
    if (!engaged) return
    engaged = false
    remove(entry)
    const target = returnTo
    const closing = entry.container() ?? lastEl
    returnTo = null
    lastEl = null
    // Only restore if focus is still lost inside the closing surface or on the
    // body — never yank it away from somewhere the user has since moved to.
    if (target && typeof target.focus === 'function' && document.contains(target)) {
      const current = document.activeElement
      if (!current || current === document.body || closing?.contains(current)) {
        target.focus({ preventScroll: true })
      }
    }
  }

  watch(active, (on) => (on ? engage() : release()), { immediate: true, flush: 'post' })
  onBeforeUnmount(release)
}

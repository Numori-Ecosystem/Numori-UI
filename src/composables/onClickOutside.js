import { toValue } from 'vue'
import { useEventListener } from './useEventListener.js'

/**
 * onClickOutside — runs a handler when a pointer event lands outside an element.
 *
 * A dependency-free stand-in for VueUse's helper, covering the subset Numori UI
 * needs (dismissing dropdowns and popovers).
 *
 * Two details matter for correctness inside this library:
 *
 * - The listener is registered on `document` in the **capture** phase, so a
 *   dropdown closes even when the click target stops propagation.
 * - `event.composedPath()` is used rather than `element.contains(target)` so
 *   clicks originating inside a shadow root, or on content teleported into a
 *   listed `ignore` element, are still recognised as "inside".
 *
 * @param {import('vue').Ref<HTMLElement | null | undefined>} target
 *   Element that defines "inside".
 * @param {(event: PointerEvent | MouseEvent) => void} handler
 *   Called when the event happened outside the target.
 * @param {object} [options]
 * @param {Array<import('vue').Ref<HTMLElement | null | undefined> | HTMLElement>} [options.ignore]
 *   Extra elements that also count as "inside" — use for teleported panels.
 * @returns {() => void} stop — Removes the listener.
 *
 * Safe to call during SSR: nothing is bound on the server.
 *
 * @example
 * const containerRef = ref(null)
 * onClickOutside(containerRef, () => (isOpen.value = false))
 *
 * @example Teleported panel treated as inside
 * onClickOutside(triggerRef, close, { ignore: [panelRef] })
 */
export function onClickOutside(target, handler, options = {}) {
  const { ignore = [] } = options

  // `globalThis.document` rather than a bare `document`: the latter is a
  // ReferenceError during SSR, and this composable is called from setup.
  return useEventListener(
    globalThis.document,
    'click',
    (event) => {
      const el = toValue(target)
      if (!el) return

      const path = typeof event.composedPath === 'function' ? event.composedPath() : []
      const isInside = (candidate) =>
        candidate && (path.includes(candidate) || candidate.contains?.(event.target))

      if (isInside(el)) return
      for (const other of ignore) {
        if (isInside(toValue(other))) return
      }

      handler(event)
    },
    { capture: true },
  )
}

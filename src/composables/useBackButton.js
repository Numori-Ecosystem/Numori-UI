import { computed, ref } from 'vue'

/**
 * useBackButton — a LIFO stack of "go back" handlers that overlays register
 * themselves with while they are open.
 *
 * Numori UI's overlays (modals, prompts) should close when the user triggers a
 * platform back gesture — the Android hardware button under Capacitor, a
 * browser popstate, or anything else the host decides. The library must not
 * depend on Capacitor to do that, so it only maintains the stack and exposes
 * `invoke()`. **The host application is responsible for calling `invoke()`**
 * from whatever back signal it actually has. Until it does, the stack simply
 * sits idle and overlays behave normally.
 *
 * Handlers run most-recently-registered first, so a prompt opened on top of a
 * modal consumes the event before the modal underneath sees it. A handler
 * returns `true` to consume the event, or `false` to let it fall through.
 *
 * The stack is module-level (shared across every consumer) because back
 * navigation is inherently a single global concern. Registration is a no-op
 * outside the browser, which keeps server rendering free of cross-request
 * leakage.
 *
 * @example Wiring it up in a Capacitor host
 * import { App } from '@capacitor/app'
 * import { useBackButton } from 'numori-ui'
 *
 * const { invoke } = useBackButton()
 * App.addListener('backButton', ({ canGoBack }) => {
 *   if (invoke()) return          // an overlay handled it
 *   if (canGoBack) history.back()
 *   else App.exitApp()
 * })
 *
 * @example Wiring it up in a browser host
 * const { invoke, hasHandlers } = useBackButton()
 * window.addEventListener('popstate', () => {
 *   if (hasHandlers.value) invoke()
 * })
 */

/** @type {import('vue').Ref<Array<{ id: number, handler: () => boolean, priority: number }>>} */
const handlers = ref([])
let nextId = 0

/**
 * Evaluated per call rather than once at module load. Module-load evaluation
 * would bake in whatever environment first imported the file, which is wrong
 * for SSR (the same module instance serves the server render and, in tests, a
 * simulated browser).
 */
const isBrowser = () => typeof window !== 'undefined'

export const useBackButton = () => {
  /**
   * Register a back handler.
   * @param {() => boolean} handler Return true if the event was consumed.
   * @param {number} [priority=0] Higher priority runs first among peers.
   * @returns {number} id — Pass to `unregister` on close/unmount.
   */
  const register = (handler, priority = 0) => {
    if (!isBrowser()) return -1
    const id = nextId++
    handlers.value.push({ id, handler, priority })
    return id
  }

  /**
   * Unregister a previously registered handler.
   * @param {number} id
   */
  const unregister = (id) => {
    if (id === -1) return
    const idx = handlers.value.findIndex((h) => h.id === id)
    if (idx !== -1) handlers.value.splice(idx, 1)
  }

  /**
   * Invoke the topmost handler that consumes the event.
   * Call this from the host's back-navigation signal.
   * @returns {boolean} true if a handler consumed the event.
   */
  const invoke = () => {
    if (handlers.value.length === 0) return false
    // Priority descending, then id descending so the most recently opened
    // overlay of equal priority gets first refusal.
    const sorted = [...handlers.value].sort((a, b) => b.priority - a.priority || b.id - a.id)
    for (const entry of sorted) {
      if (entry.handler()) return true
    }
    return false
  }

  /** Whether any overlay currently wants to intercept back navigation. */
  const hasHandlers = computed(() => handlers.value.length > 0)

  return { register, unregister, invoke, hasHandlers }
}

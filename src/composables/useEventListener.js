import { getCurrentScope, onScopeDispose, watch, toValue } from 'vue'

/**
 * useEventListener — attaches a DOM event listener that cleans itself up when
 * the owning component (or effect scope) is torn down.
 *
 * A dependency-free stand-in for VueUse's helper of the same name, covering
 * the subset Numori UI needs. Numori Notes gets VueUse auto-imported from
 * `@vueuse/nuxt`; a library should not force that on its consumers for two
 * small utilities, so this ships in-package instead.
 *
 * The target may be a plain value, a ref, or a getter, so listeners follow an
 * element as it is mounted, swapped or unmounted. A nullish target is a no-op,
 * which is what keeps this safe to call during setup under SSR — pass a getter
 * such as `() => globalThis.document` and it simply does nothing on the server,
 * then binds on the client.
 *
 * @param {EventTarget | import('vue').Ref<EventTarget | null | undefined> | (() => EventTarget | null | undefined) | null | undefined} target
 *   Element or event target to bind to. May be a ref or a getter.
 * @param {string} event Event name, e.g. 'keydown'.
 * @param {(event: Event) => void} handler Listener callback.
 * @param {boolean | AddEventListenerOptions} [options] Native listener options.
 * @returns {() => void} stop — Removes the listener early.
 *
 * @example
 * useEventListener(globalThis.document, 'keydown', (e) => {
 *   if (e.key === 'Escape') close()
 * })
 *
 * @example Conditional binding via a getter
 * useEventListener(
 *   () => (props.capture ? globalThis.window : null),
 *   'keydown',
 *   onKeydown,
 * )
 */
export function useEventListener(target, event, handler, options) {
  let detach = null

  const remove = () => {
    detach?.()
    detach = null
  }

  const attach = (el) => {
    remove()
    if (!el || typeof el.addEventListener !== 'function') return
    el.addEventListener(event, handler, options)
    detach = () => el.removeEventListener(event, handler, options)
  }

  // Watched rather than bound once, so a ref or getter target can change: the
  // listener moves with the element, and a getter that returns null on the
  // server starts working after hydration.
  const stopWatch = watch(() => toValue(target), attach, { immediate: true, flush: 'post' })

  const stop = () => {
    stopWatch()
    remove()
  }

  if (getCurrentScope()) onScopeDispose(stop)

  return stop
}

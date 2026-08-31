import { computed, useAttrs, toValue } from 'vue'
import { twMerge } from 'tailwind-merge'

/**
 * useMergedClasses — merge a component's internal Tailwind classes with the
 * caller's `class`, letting the caller win, and split the remaining attributes
 * off for forwarding.
 *
 * This is the shared half of the "external classes override internals" pattern
 * that UiButton, UiCard and UiIconTile all implement identically: bind
 * `mergedClasses` to the root element's `:class`, spread `restAttrs` onto it
 * with `v-bind`, and declare `defineOptions({ inheritAttrs: false })` in the
 * component so Vue does not also apply `class` a second time.
 *
 * `tailwind-merge` resolves conflicts by keeping the last occurrence, and the
 * caller's `class` is always passed last — so `bg-gray-100` from the outside
 * beats a built-in `bg-primary-600` rather than both landing on the element.
 * Passing the internal classes as one space-joined string is equivalent to
 * passing them as separate arguments; twMerge tokenises either the same way.
 *
 * `defineOptions` is a compiler macro and cannot live in a composable, so each
 * consuming SFC still declares `inheritAttrs: false` itself. Everything else —
 * `useAttrs`, the class/rest split, and the merge — lives here.
 *
 * @param {import('vue').MaybeRefOrGetter<string>} internal
 *   The component's own classes, as a ref, getter, or plain string. A getter is
 *   the safest form when the internal classes are a `computed` declared later
 *   in setup, since it defers evaluation past that declaration.
 * @returns {{ mergedClasses: import('vue').ComputedRef<string>, restAttrs: import('vue').ComputedRef<Record<string, unknown>> }}
 *   `mergedClasses` for the root `:class`; `restAttrs` (everything except
 *   `class`) for `v-bind`.
 *
 * @example
 * defineOptions({ inheritAttrs: false })
 * const internal = computed(() => `inline-flex ${sizeClass.value} ${colorClass.value}`)
 * const { mergedClasses, restAttrs } = useMergedClasses(internal)
 */
export function useMergedClasses(internal) {
  const attrs = useAttrs()

  const restAttrs = computed(() => {
    const { class: _class, ...rest } = attrs
    return rest
  })

  const mergedClasses = computed(() => twMerge(toValue(internal), attrs.class))

  return { mergedClasses, restAttrs }
}

<template>
  <component
    :is="resolvedTag"
    v-bind="{ ...linkAttrs, ...restAttrs }"
    :class="mergedClasses"
    :aria-current="active ? 'page' : undefined"
    :aria-disabled="disabled ? 'true' : undefined"
    @click="onClick"
  >
    <UiIcon
      v-if="icon"
      :name="icon"
      class="size-[18px] shrink-0"
      :class="
        active
          ? 'text-primary-600 dark:text-primary-400'
          : 'text-gray-400 group-hover:text-gray-600 dark:text-gray-500 dark:group-hover:text-gray-300'
      "
    />
    <span class="min-w-0 flex-1 truncate"><slot /></span>
    <slot name="suffix">
      <span
        v-if="hasBadge"
        class="ml-auto inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums"
        :class="
          active
            ? 'bg-primary-100 text-primary-700 dark:bg-primary-400/20 dark:text-primary-200'
            : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
        "
        >{{ badge }}</span
      >
    </slot>
  </component>
</template>

<script setup>
/**
 * UiSidebarItem — one navigation entry in a `UiSidebar`.
 *
 * Router-agnostic. Pass `to` to render through a globally registered
 * `RouterLink` (or set `tag="NuxtLink"`), `href` for a plain anchor, or neither
 * for a `<button>` that only emits `click`. The current page is marked with
 * `active`, which also sets `aria-current="page"` — the item does not inspect
 * the route itself, so any router (or none) works.
 *
 * Choosing an item inside a `UiAppShell` closes the shell's mobile drawer.
 *
 * @example With vue-router
 * <UiSidebarItem icon="mdi:sync" to="/apps" :active="route.path.startsWith('/apps')">
 *   Apps
 * </UiSidebarItem>
 *
 * @example With a count badge
 * <UiSidebarItem icon="mdi:account-group" href="/users" :badge="3">Users</UiSidebarItem>
 *
 * @emits {MouseEvent} click — The item was chosen (not emitted while disabled).
 *
 * @slot default — Label.
 * @slot suffix — Trailing content, replacing the badge.
 */
import { computed, inject } from 'vue'
import UiIcon from '../icons/Icon.vue'
import { useMergedClasses } from '../composables/useMergedClasses.js'

const props = defineProps({
  /**
   * Element or component to render. Defaults to `RouterLink` when `to` is
   * set, `a` when `href` is set, and `button` otherwise.
   * @type {string}
   * @default ''
   */
  tag: { type: String, default: '' },

  /**
   * Router location, passed to the link component.
   * @type {string | object}
   * @default undefined
   */
  to: { type: [String, Object], default: undefined },

  /**
   * Plain link target.
   * @type {string}
   * @default ''
   */
  href: { type: String, default: '' },

  /**
   * MDI icon shown before the label.
   * @type {string}
   * @default ''
   */
  icon: { type: String, default: '' },

  /**
   * Mark as the current page.
   * @type {boolean}
   * @default false
   */
  active: { type: Boolean, default: false },

  /**
   * Count or short label shown at the end of the row. Empty hides it.
   * @type {string | number}
   * @default ''
   */
  badge: { type: [String, Number], default: '' },

  /**
   * Dim the item and ignore clicks.
   * @type {boolean}
   * @default false
   */
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['click'])

defineOptions({ inheritAttrs: false })

const shell = inject('numori-ui:app-shell', null)

const resolvedTag = computed(() => {
  if (props.tag) return props.tag
  if (props.to !== undefined) return 'RouterLink'
  if (props.href) return 'a'
  return 'button'
})

const linkAttrs = computed(() => {
  if (resolvedTag.value === 'button') return { type: 'button', disabled: props.disabled }
  if (resolvedTag.value === 'a') return { href: props.disabled ? undefined : props.href }
  return { to: props.to }
})

const hasBadge = computed(() => props.badge !== '' && props.badge !== null)

function onClick(event) {
  if (props.disabled) {
    event.preventDefault()
    return
  }
  emit('click', event)
  shell?.close()
}

const internalClasses = computed(() =>
  [
    'group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400',
    props.active
      ? 'bg-primary-50 text-primary-700 dark:bg-primary-400/10 dark:text-primary-200'
      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-gray-100',
    props.disabled ? 'pointer-events-none opacity-40' : 'cursor-pointer',
  ].join(' '),
)

const { mergedClasses, restAttrs } = useMergedClasses(() => internalClasses.value)
</script>

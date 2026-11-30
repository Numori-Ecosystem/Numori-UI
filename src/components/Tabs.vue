<template>
  <div>
    <div
      role="tablist"
      :aria-label="ariaLabel || undefined"
      :class="listClass"
      @keydown="onKeydown"
    >
      <button
        v-for="(tab, index) in tabs"
        :id="tabId(index)"
        :key="tab.value"
        :ref="(el) => (tabEls[index] = el)"
        type="button"
        role="tab"
        :aria-selected="index === activeIndex ? 'true' : 'false'"
        :aria-controls="panel ? panelId : undefined"
        :tabindex="index === focusIndex ? 0 : -1"
        :disabled="tab.disabled"
        :class="tabClass(index, tab)"
        @click="select(index)"
      >
        <UiIcon v-if="tab.icon" :name="tab.icon" class="size-4 shrink-0" />
        <span>{{ tab.label }}</span>
        <span
          v-if="tab.badge !== undefined && tab.badge !== null && tab.badge !== ''"
          class="inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums"
          :class="
            index === activeIndex
              ? 'bg-primary-100 text-primary-700 dark:bg-primary-400/20 dark:text-primary-200'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
          "
          >{{ tab.badge }}</span
        >
      </button>
    </div>

    <div
      v-if="panel"
      :id="panelId"
      role="tabpanel"
      :aria-labelledby="activeIndex >= 0 ? tabId(activeIndex) : undefined"
      tabindex="0"
      class="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-500"
      :class="panelClass"
    >
      <slot :active="modelValue" />
    </div>
  </div>
</template>

<script setup>
/**
 * UiTabs — an accessible tab list, with an optional panel for the active tab.
 *
 * Implements the WAI-ARIA tabs pattern: `role="tablist"` / `"tab"` /
 * `"tabpanel"`, a single tab stop (roving `tabindex`), and arrow keys, Home and
 * End to move between tabs. Moving with the keyboard selects the tab
 * (automatic activation), skipping disabled tabs.
 *
 * Render the panel through the default slot, which receives the active value.
 * When the content lives elsewhere — a routed `<RouterView>` below the tabs,
 * say — set `:panel="false"` and use the tabs as navigation only.
 *
 * Two looks: `line` (an underline under the active tab, for page sections) and
 * `pill` (a segmented track, for compact switches inside cards).
 *
 * @example
 * <UiTabs
 *   v-model="tab"
 *   aria-label="App sections"
 *   :tabs="[
 *     { value: 'overview', label: 'Overview', icon: 'mdi:view-grid' },
 *     { value: 'keys', label: 'Keys', badge: 2 },
 *     { value: 'danger', label: 'Danger zone' },
 *   ]"
 * >
 *   <template #default="{ active }">
 *     <OverviewPanel v-if="active === 'overview'" />
 *     <KeysPanel v-else-if="active === 'keys'" />
 *   </template>
 * </UiTabs>
 *
 * @emits {string} update:modelValue — The selected tab's value.
 *
 * @slot default — Panel content. Scope: `{ active }`.
 */
import { computed, nextTick, useId } from 'vue'
import UiIcon from '../icons/Icon.vue'

const props = defineProps({
  /**
   * Value of the active tab.
   * @type {string}
   * @default ''
   */
  modelValue: { type: String, default: '' },

  /**
   * Tabs, left to right. Each is `{ value, label, icon?, badge?, disabled? }`.
   * @type {Array<{ value: string, label: string, icon?: string, badge?: string | number, disabled?: boolean }>}
   */
  tabs: { type: Array, required: true },

  /**
   * Accessible name of the tab list.
   * @type {string}
   * @default ''
   */
  ariaLabel: { type: String, default: '' },

  /**
   * Visual style.
   * @type {string}
   * @default 'line'
   * @values 'line' | 'pill'
   */
  variant: { type: String, default: 'line' },

  /**
   * Render a `tabpanel` holding the default slot. Turn off when the tabs only
   * navigate and the content is rendered elsewhere.
   * @type {boolean}
   * @default true
   */
  panel: { type: Boolean, default: true },

  /**
   * Classes for the panel.
   * @type {string}
   * @default 'pt-6'
   */
  panelClass: { type: String, default: 'pt-6' },
})

const emit = defineEmits(['update:modelValue'])

const baseId = useId()
const panelId = `${baseId}-panel`
const tabId = (index) => `${baseId}-tab-${index}`

/** Template refs, written by the function ref on each button. */
const tabEls = []

const activeIndex = computed(() => props.tabs.findIndex((t) => t.value === props.modelValue))

/** The tab that holds the single tab stop: the active one, else the first enabled. */
const focusIndex = computed(() => {
  if (activeIndex.value >= 0 && !props.tabs[activeIndex.value].disabled) return activeIndex.value
  return props.tabs.findIndex((t) => !t.disabled)
})

function select(index) {
  const tab = props.tabs[index]
  if (!tab || tab.disabled) return
  if (tab.value !== props.modelValue) emit('update:modelValue', tab.value)
}

function step(from, delta) {
  const count = props.tabs.length
  for (let i = 1; i <= count; i++) {
    const next = (from + delta * i + count * i) % count
    if (!props.tabs[next].disabled) return next
  }
  return from
}

function onKeydown(event) {
  const current = tabEls.indexOf(event.target)
  if (current < 0) return
  let next = null
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = step(current, 1)
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = step(current, -1)
  else if (event.key === 'Home') next = props.tabs.findIndex((t) => !t.disabled)
  else if (event.key === 'End') {
    for (let i = props.tabs.length - 1; i >= 0; i--) {
      if (!props.tabs[i].disabled) {
        next = i
        break
      }
    }
  }
  if (next === null || next < 0) return
  event.preventDefault()
  select(next)
  nextTick(() => tabEls[next]?.focus())
}

const listClass = computed(() =>
  props.variant === 'pill'
    ? 'inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-gray-100 p-1 dark:bg-gray-800'
    : 'flex gap-6 overflow-x-auto border-b border-gray-200 dark:border-gray-800',
)

function tabClass(index, tab) {
  const active = index === activeIndex.value
  const base =
    'inline-flex shrink-0 items-center gap-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-40'
  if (props.variant === 'pill') {
    return [
      base,
      'rounded-lg px-3 py-1.5',
      active
        ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-900 dark:text-gray-100'
        : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100',
    ]
  }
  return [
    base,
    '-mb-px border-b-2 px-1 py-3',
    active
      ? 'border-primary-500 text-primary-600 dark:border-primary-400 dark:text-primary-300'
      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-800 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:text-gray-200',
    tab.disabled ? 'hover:border-transparent' : '',
  ]
}
</script>

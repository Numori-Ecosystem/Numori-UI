<template>
  <UiCard padding="sm" :aria-busy="loading ? 'true' : undefined">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="truncate text-sm font-medium text-gray-500 dark:text-gray-400">{{ label }}</p>
        <p
          class="mt-1 text-2xl font-semibold tracking-tight text-gray-900 tabular-nums dark:text-gray-50"
        >
          <span
            v-if="loading"
            class="inline-block h-7 w-16 animate-pulse rounded-md bg-gray-200 align-middle motion-reduce:animate-none dark:bg-gray-800"
            aria-hidden="true"
          />
          <slot v-else name="value">{{ value }}</slot>
        </p>
      </div>
      <span
        v-if="icon"
        class="inline-flex size-9 shrink-0 items-center justify-center rounded-xl"
        :class="toneClass"
        aria-hidden="true"
      >
        <UiIcon :name="icon" class="size-5" />
      </span>
    </div>

    <div
      v-if="hint || delta || $slots.default"
      class="mt-3 flex flex-wrap items-center gap-2 text-xs"
    >
      <span v-if="delta" class="inline-flex items-center gap-1 font-medium" :class="deltaClass">
        <UiIcon :name="trendIcon" class="size-3.5" />
        {{ delta }}
      </span>
      <span v-if="hint" class="text-gray-500 dark:text-gray-400">{{ hint }}</span>
      <slot />
    </div>
  </UiCard>
</template>

<script setup>
/**
 * UiStatCard — a single headline number for dashboards: label, value, an
 * optional tinted icon, a trend delta and a hint line.
 *
 * Built on `UiCard`, so external classes merge onto the card surface. While
 * `loading`, the value is replaced by a pulsing placeholder of the same height
 * so a grid of cards doesn't jump when data arrives.
 *
 * The delta's colour follows `trend` (up is green, down is red) unless
 * `deltaColor` says otherwise — for metrics where going up is bad, such as
 * error counts, pass `delta-color="red"` with `trend="up"`.
 *
 * @example
 * <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
 *   <UiStatCard label="Connections" :value="128" icon="mdi:lan-connect" />
 *   <UiStatCard label="Documents" value="4,210" icon="mdi:file-document-outline" color="success" />
 *   <UiStatCard label="Access denials" :value="3" trend="up" delta="+2" delta-color="red" hint="last hour" />
 * </div>
 *
 * @slot value — Rich value content (overrides `value`).
 * @slot default — Extra content in the footer line.
 */
import { computed } from 'vue'
import UiCard from './Card.vue'
import UiIcon from '../icons/Icon.vue'

const props = defineProps({
  /**
   * What the number measures.
   * @type {string}
   * @default ''
   */
  label: { type: String, default: '' },

  /**
   * The number (or pre-formatted string).
   * @type {string | number}
   * @default ''
   */
  value: { type: [String, Number], default: '' },

  /**
   * Secondary line, such as a time window or a unit.
   * @type {string}
   * @default ''
   */
  hint: { type: String, default: '' },

  /**
   * MDI icon in a tinted tile.
   * @type {string}
   * @default ''
   */
  icon: { type: String, default: '' },

  /**
   * Icon tile tint.
   * @type {string}
   * @default 'primary'
   * @values 'primary' | 'success' | 'warning' | 'error' | 'gray'
   */
  color: { type: String, default: 'primary' },

  /**
   * Change to show next to the hint, e.g. `'+12%'`. Empty hides it.
   * @type {string}
   * @default ''
   */
  delta: { type: String, default: '' },

  /**
   * Direction of the change, which picks the arrow.
   * @type {string}
   * @default 'flat'
   * @values 'up' | 'down' | 'flat'
   */
  trend: { type: String, default: 'flat' },

  /**
   * Delta colour. `'auto'` makes up green and down red.
   * @type {string}
   * @default 'auto'
   * @values 'auto' | 'green' | 'red' | 'gray'
   */
  deltaColor: { type: String, default: 'auto' },

  /**
   * Show a placeholder instead of the value.
   * @type {boolean}
   * @default false
   */
  loading: { type: Boolean, default: false },
})

const toneClass = computed(
  () =>
    ({
      primary: 'bg-primary-50 text-primary-600 dark:bg-primary-400/10 dark:text-primary-300',
      success: 'bg-success-50 text-success-700 dark:bg-success-400/10 dark:text-success-300',
      warning: 'bg-warning-50 text-warning-700 dark:bg-warning-400/10 dark:text-warning-300',
      error: 'bg-red-50 text-red-600 dark:bg-red-400/10 dark:text-red-300',
      gray: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
    })[props.color] ??
    'bg-primary-50 text-primary-600 dark:bg-primary-400/10 dark:text-primary-300',
)

const trendIcon = computed(
  () =>
    ({ up: 'mdi:trending-up', down: 'mdi:trending-down' })[props.trend] ?? 'mdi:trending-neutral',
)

const deltaClass = computed(() => {
  const tone =
    props.deltaColor === 'auto'
      ? { up: 'green', down: 'red' }[props.trend] || 'gray'
      : props.deltaColor
  return (
    {
      green: 'text-success-700 dark:text-success-400',
      red: 'text-red-600 dark:text-red-400',
    }[tone] ?? 'text-gray-500 dark:text-gray-400'
  )
})
</script>

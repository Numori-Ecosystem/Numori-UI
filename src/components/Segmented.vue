<template>
  <div
    role="group"
    :aria-label="ariaLabel"
    class="relative p-1"
    :class="[
      containerLayoutClass,
      trackShapeClass,
      'border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
    ]"
    :style="variant === 'pill' ? gridStyle : undefined"
  >
    <!--
      Pill variant: a single indicator slides between segments rather than each
      segment owning its own background, so the movement animates. Segments are
      equal-width (grid columns), so the pill's width is one column and it
      translates by whole columns. Absent in the `solid` variant, where the
      active segment carries its own background instead.
    -->
    <span
      v-if="variant === 'pill'"
      aria-hidden="true"
      class="pointer-events-none absolute bottom-1 left-1 top-1 bg-primary-500 shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none"
      :class="segmentShapeClass"
      :style="pillStyle"
    />

    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :aria-pressed="isActive(option) ? 'true' : 'false'"
      :disabled="option.disabled"
      :title="option.title || undefined"
      class="relative z-10 inline-flex items-center justify-center gap-1.5 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
      :class="[
        buttonSizeClass,
        segmentShapeClass,
        block ? 'flex-1' : '',
        segmentStateClass(option),
      ]"
      @click="select(option)"
    >
      <UiIcon v-if="option.icon" :name="option.icon" :class="iconSizeClass" />
      <span v-if="option.label">{{ option.label }}</span>
    </button>
  </div>
</template>

<script setup>
/**
 * UiSegmented — a segmented control: pick one of a few named options from a row
 * of segments.
 *
 * This is a set of toggle buttons (`role="group"` + `aria-pressed`), not a
 * switch, because the choice is between named options rather than on/off — "the
 * second option is off" is not something a screen reader should say.
 *
 * Two appearances, both driven by the same options/v-model API:
 *
 * - `variant="pill"` (default) — equal-width segments with a single pill that
 *   slides to the active choice. The modern segmented-control look.
 * - `variant="solid"` — connected buttons where the active one carries a raised
 *   white background. Covers the toolbar / tab-strip use case: pass options with
 *   only an `icon` for an icon toolbar, or with `label`s for text tabs.
 *
 * For an on/off control use `UiToggle`; for many options or a searchable list
 * use `UiSelect`.
 *
 * @example Billing period (sliding pill)
 * <UiSegmented
 *   v-model="billing"
 *   :options="[
 *     { value: 'monthly', label: 'Monthly' },
 *     { value: 'yearly', label: 'Yearly' },
 *   ]"
 *   aria-label="Billing period"
 * />
 *
 * @example Icon toolbar (connected buttons)
 * <UiSegmented
 *   v-model="view"
 *   variant="solid"
 *   :options="[
 *     { value: 'grid', icon: 'mdi:view-grid', title: 'Grid' },
 *     { value: 'list', icon: 'mdi:view-list', title: 'List' },
 *   ]"
 *   aria-label="View"
 * />
 *
 * @example Full-width text tabs
 * <UiSegmented v-model="tab" variant="solid" block :options="tabs" />
 *
 * @emits {string|number} update:modelValue — the chosen option's `value`
 */
import { computed } from 'vue'
import UiIcon from '../icons/Icon.vue'

const props = defineProps({
  /**
   * Selected value (v-model), matched against each option's `value`.
   * @type {string | number}
   * @default undefined
   */
  modelValue: { type: [String, Number], default: undefined },

  /**
   * The options. Each is `{ value, label?, icon?, disabled?, title? }`. Provide
   * `label` for text segments, `icon` for icon-only segments, or both. `title`
   * sets the native tooltip (useful for icon-only segments).
   * @type {Array<{ value: string|number, label?: string, icon?: string, disabled?: boolean, title?: string }>}
   */
  options: { type: Array, required: true },

  /**
   * Appearance.
   * - 'pill' — equal-width segments with a sliding indicator (default).
   * - 'solid' — connected buttons; the active one carries a white background.
   * @type {string}
   * @default 'pill'
   * @values 'pill' | 'solid'
   */
  variant: { type: String, default: 'pill' },

  /**
   * Size preset controlling padding and font size.
   * @type {string}
   * @default 'md'
   * @values 'sm' | 'md'
   */
  size: { type: String, default: 'md' },

  /**
   * Corner shape of the track and segments.
   * @type {string}
   * @default 'pill'
   * @values 'pill' | 'rounded'
   */
  shape: { type: String, default: 'pill' },

  /**
   * Full-width mode — the control fills its container and segments share the
   * width equally.
   * @type {boolean}
   * @default false
   */
  block: { type: Boolean, default: false },

  /**
   * Accessible name for the group. Omit if you label it with an external
   * heading via `aria-labelledby` (which falls through to the root).
   * @type {string}
   * @default undefined
   */
  ariaLabel: { type: String, default: undefined },
})

const emit = defineEmits(['update:modelValue'])

const count = computed(() => props.options?.length || 1)

const isActive = (option) => option.value === props.modelValue

const activeIndex = computed(() => {
  const i = (props.options ?? []).findIndex((o) => o.value === props.modelValue)
  return i === -1 ? 0 : i
})

function select(option) {
  if (option.disabled) return
  emit('update:modelValue', option.value)
}

// ── Layout ────────────────────────────────────────────────
// Pill needs equal-width grid columns for the sliding maths; solid is a flex
// row so connected buttons size to content (or share width when `block`).
const containerLayoutClass = computed(() => {
  if (props.variant === 'pill') return props.block ? 'grid w-full' : 'inline-grid'
  return props.block ? 'flex w-full' : 'inline-flex'
})

const gridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${count.value}, minmax(0, 1fr))`,
}))

// ── Shape ─────────────────────────────────────────────────
const trackShapeClass = computed(() => (props.shape === 'rounded' ? 'rounded-xl' : 'rounded-full'))
// Every segment shares the same rounding so the active highlight (solid) or the
// sliding pill both read as a consistently rounded chip — including middle
// segments, which the old connected-corner scheme left square when selected.
const segmentShapeClass = computed(() =>
  props.shape === 'rounded' ? 'rounded-lg' : 'rounded-full',
)

// ── Size ──────────────────────────────────────────────────
const buttonSizeClass = computed(() =>
  props.size === 'sm' ? 'px-3 py-1 text-xs' : 'px-4 py-1.5 text-sm',
)
const iconSizeClass = computed(() => (props.size === 'sm' ? 'size-3.5' : 'size-4'))

// ── Segment colour by state × variant ─────────────────────
const idleTextClass =
  'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'

const segmentStateClass = (option) => {
  if (!isActive(option)) return idleTextClass
  // Pill supplies the active background itself; the label just goes white.
  if (props.variant === 'pill') return 'text-white'
  // Solid: the active segment carries a raised white surface.
  return 'bg-white text-primary-600 shadow-sm dark:bg-gray-700 dark:text-primary-400'
}

const pillStyle = computed(() => ({
  // Track padding is p-1 (0.25rem) each side, so the usable width is
  // `100% - 0.5rem`; one segment is that divided by the option count.
  width: `calc((100% - 0.5rem) / ${count.value})`,
  transform: `translateX(calc(${activeIndex.value} * 100%))`,
}))
</script>

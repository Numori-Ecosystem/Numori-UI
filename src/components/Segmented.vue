<template>
  <div
    role="group"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabel ? undefined : field?.labelId"
    :aria-describedby="field?.describedBy.value"
    class="relative p-1"
    :class="[
      block ? 'grid w-full' : 'inline-grid',
      radiusClass,
      'border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
    ]"
    :style="gridStyle"
  >
    <!--
      A single indicator slides between segments, so changing the selection
      animates in every variant. Segments are equal-width grid columns, so the
      indicator is one column wide and translates by whole columns. The variant
      only changes how the indicator looks (accent fill vs raised surface); the
      sliding mechanism is shared.
    -->
    <span
      aria-hidden="true"
      class="pointer-events-none absolute bottom-1 left-1 top-1 shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none"
      :class="[radiusClass, indicatorClass]"
      :style="indicatorStyle"
    />

    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :aria-pressed="isActive(option) ? 'true' : 'false'"
      :disabled="option.disabled"
      :title="option.title || undefined"
      class="relative z-10 inline-flex items-center justify-center gap-1.5 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
      :class="[buttonSizeClass, radiusClass, isActive(option) ? activeTextClass : idleTextClass]"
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
 * of segments, with an indicator that slides to the active choice.
 *
 * This is a set of toggle buttons (`role="group"` + `aria-pressed`), not a
 * switch, because the choice is between named options rather than on/off — "the
 * second option is off" is not something a screen reader should say. Segments
 * are equal width so the indicator can slide by whole columns, and the slide
 * animates in both variants.
 *
 * The `variant` values match `UiButton`'s — `solid`, `outline`, `ghost` — so a
 * segmented control sits alongside buttons as part of one visual family. The
 * indicator slides (and animates) to the active choice in every variant.
 *
 * - `variant="solid"` (default) — a filled accent indicator; the active label
 *   goes white. Like a solid button.
 * - `variant="outline"` — a bordered accent indicator; the active label takes
 *   the accent colour. Like an outline button.
 * - `variant="ghost"` — a soft tinted indicator; the active label takes the
 *   accent colour. Like a ghost button.
 *
 * `shape` controls the corners — `pill`, `round`, or `square` (matching
 * `UiButton`) — and the indicator matches the track's radius.
 *
 * For an on/off control use `UiToggle`; for many options or a searchable list
 * use `UiSelect`.
 *
 * @example Billing period (solid, the default)
 * <UiSegmented
 *   v-model="billing"
 *   :options="[
 *     { value: 'monthly', label: 'Monthly' },
 *     { value: 'yearly', label: 'Yearly' },
 *   ]"
 *   aria-label="Billing period"
 * />
 *
 * @example Icon toolbar (outline, square corners)
 * <UiSegmented
 *   v-model="view"
 *   variant="outline"
 *   shape="square"
 *   :options="[
 *     { value: 'grid', icon: 'mdi:view-grid', title: 'Grid' },
 *     { value: 'list', icon: 'mdi:view-list', title: 'List' },
 *   ]"
 *   aria-label="View"
 * />
 *
 * @example Full-width ghost tabs
 * <UiSegmented v-model="tab" variant="ghost" block :options="tabs" />
 *
 * @emits {string|number} update:modelValue — the chosen option's `value`
 */
import { computed } from 'vue'
import UiIcon from '../icons/Icon.vue'
import { useFormField } from '../internal/formField.js'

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
   * Active-segment appearance, mirroring the equivalent `UiButton` variants so
   * the two feel like one family. The sliding indicator animates in every case.
   * - 'solid' — a filled accent indicator; the active label goes white (default).
   * - 'outline' — a bordered accent indicator; the active label takes the accent.
   * - 'ghost' — a soft tinted indicator; the active label takes the accent.
   * @type {string}
   * @default 'solid'
   * @values 'solid' | 'outline' | 'ghost'
   */
  variant: { type: String, default: 'solid' },

  /**
   * Size preset controlling padding and font size.
   * @type {string}
   * @default 'md'
   * @values 'sm' | 'md'
   */
  size: { type: String, default: 'md' },

  /**
   * Corner shape of the track, indicator, and segments. Matches `UiButton`'s
   * `shape` naming.
   * @type {string}
   * @default 'pill'
   * @values 'pill' | 'round' | 'square'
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

const field = useFormField()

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

const gridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${count.value}, minmax(0, 1fr))`,
}))

// ── Shape ─────────────────────────────────────────────────
// The track, the sliding indicator, and the segments all share one radius so
// the indicator's corners match the holder's rather than reading as a tighter
// (or looser) curve inside it.
const radiusClass = computed(() => {
  const map = { pill: 'rounded-full', round: 'rounded-lg', square: 'rounded-none' }
  return map[props.shape] ?? map.pill
})

// ── Size ──────────────────────────────────────────────────
const buttonSizeClass = computed(() =>
  props.size === 'sm' ? 'px-3 py-1 text-xs' : 'px-4 py-1.5 text-sm',
)
const iconSizeClass = computed(() => (props.size === 'sm' ? 'size-3.5' : 'size-4'))

// ── Variant: indicator look + active label colour ─────────
// These mirror UiButton's solid / outline / ghost variants (primary colour) so
// a segmented control reads as part of the same family as the buttons near it.
const indicatorClass = computed(() => {
  const map = {
    solid: 'bg-primary-600 shadow-sm',
    outline: 'border border-primary-500',
    ghost: 'bg-primary-50 dark:bg-primary-900/20',
  }
  return map[props.variant] ?? map.solid
})
const activeTextClass = computed(() =>
  props.variant === 'solid' ? 'text-white' : 'text-primary-600 dark:text-primary-400',
)
const idleTextClass =
  'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'

const indicatorStyle = computed(() => ({
  // Track padding is p-1 (0.25rem) each side, so the usable width is
  // `100% - 0.5rem`; one segment is that divided by the option count.
  width: `calc((100% - 0.5rem) / ${count.value})`,
  transform: `translateX(calc(${activeIndex.value} * 100%))`,
}))
</script>

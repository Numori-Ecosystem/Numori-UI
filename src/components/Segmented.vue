<template>
  <div
    role="group"
    :aria-label="ariaLabel"
    class="relative inline-grid p-1"
    :class="[trackClass, 'border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900']"
    :style="{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }"
  >
    <!--
      A single pill slides between segments rather than each segment owning its
      own background, so the movement animates. Segments are equal-width, so the
      pill's width is one column and it translates by whole columns. `top/bottom/
      left` inset it inside the track's padding; `%` in translateX resolves
      against the pill's own (one-column) width.
    -->
    <span
      aria-hidden="true"
      class="pointer-events-none absolute bottom-1 left-1 top-1 bg-primary-500 shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none"
      :class="pillClass"
      :style="pillStyle"
    />

    <button
      v-for="(option, index) in options"
      :key="option.value"
      type="button"
      :aria-pressed="isActive(option) ? 'true' : 'false'"
      :disabled="option.disabled"
      class="relative z-10 inline-flex items-center justify-center gap-1.5 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
      :class="[
        buttonSizeClass,
        buttonShapeClass,
        isActive(option) ? activeTextClass : idleTextClass,
      ]"
      @click="select(option, index)"
    >
      <UiIcon v-if="option.icon" :name="option.icon" :class="iconSizeClass" />
      {{ option.label }}
    </button>
  </div>
</template>

<script setup>
/**
 * UiSegmented — a segmented control: pick one of a few named options from a row
 * of buttons, with a pill that slides to the active choice.
 *
 * This is a set of toggle buttons (`role="group"` + `aria-pressed`), not a
 * switch, because the choice is between named options rather than on/off — "the
 * second option is off" is not something a screen reader should say. Segments
 * are equal width so the pill can slide by whole columns.
 *
 * For an on/off control use `UiToggle`; for many options or a searchable list
 * use `UiSelect`.
 *
 * @example Billing period
 * <UiSegmented
 *   v-model="billing"
 *   :options="[
 *     { value: 'monthly', label: 'Monthly' },
 *     { value: 'yearly', label: 'Yearly' },
 *   ]"
 *   aria-label="Billing period"
 * />
 *
 * @example With icons and a labelled-by heading
 * <h2 id="view-h" class="sr-only">View</h2>
 * <UiSegmented v-model="view" :options="views" aria-labelledby="view-h" />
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
   * The options. Each is `{ value, label, icon?, disabled? }`.
   * @type {Array<{ value: string|number, label: string, icon?: string, disabled?: boolean }>}
   */
  options: { type: Array, required: true },

  /**
   * Size preset controlling padding and font size.
   * @type {string}
   * @default 'md'
   * @values 'sm' | 'md'
   */
  size: { type: String, default: 'md' },

  /**
   * Corner shape of the track and pill.
   * @type {string}
   * @default 'pill'
   * @values 'pill' | 'rounded'
   */
  shape: { type: String, default: 'pill' },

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

function select(option, index) {
  if (option.disabled) return
  emit('update:modelValue', option.value)
  // index is accepted for symmetry with the template call site; the value is
  // what identifies the option.
  void index
}

const trackClass = computed(() => (props.shape === 'rounded' ? 'rounded-xl' : 'rounded-full'))
const buttonShapeClass = computed(() => (props.shape === 'rounded' ? 'rounded-lg' : 'rounded-full'))
const pillClass = computed(() => (props.shape === 'rounded' ? 'rounded-lg' : 'rounded-full'))

const buttonSizeClass = computed(() =>
  props.size === 'sm' ? 'px-3 py-1 text-xs' : 'px-4 py-1.5 text-sm',
)
const iconSizeClass = computed(() => (props.size === 'sm' ? 'size-3.5' : 'size-4'))

const activeTextClass = 'text-white'
const idleTextClass =
  'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'

const pillStyle = computed(() => ({
  // Track padding is p-1 (0.25rem) each side, so the usable width is
  // `100% - 0.5rem`; one segment is that divided by the option count.
  width: `calc((100% - 0.5rem) / ${count.value})`,
  transform: `translateX(calc(${activeIndex.value} * 100%))`,
}))
</script>

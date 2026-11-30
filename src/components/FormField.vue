<template>
  <div>
    <label v-if="label" :id="labelId" :for="controlId" :class="labelClasses">
      {{ label }}
      <span v-if="optional" class="font-normal text-gray-400 dark:text-gray-600">(optional)</span>
    </label>
    <slot />
    <p v-if="hint" :id="hintId" class="text-xs text-gray-500 dark:text-gray-500 mt-1">{{ hint }}</p>
    <p v-if="error" :id="errorId" class="text-xs text-red-600 dark:text-red-400 mt-1">
      {{ error }}
    </p>
  </div>
</template>

<script setup>
/**
 * UiFormField — Label + input wrapper with optional hint and error text.
 *
 * Wraps any form control (UiInput, UiSelect, etc.) with a consistent label,
 * optional "(optional)" suffix, hint text below the input, and error message.
 * Reduces the repeated label + div + hint pattern across all form-heavy modals.
 *
 * @example Basic field
 * <UiFormField label="Email">
 *   <UiInput v-model="email" type="email" />
 * </UiFormField>
 *
 * @example Field with hint and optional marker
 * <UiFormField label="Password hint" optional hint="A clue to help remember">
 *   <UiInput v-model="hint" />
 * </UiFormField>
 *
 * @example Field with error
 * <UiFormField label="Password" :error="pwError">
 *   <UiInput v-model="pw" type="password" />
 * </UiFormField>
 *
 * @example Inline label style (no bottom margin)
 * <UiFormField label="Font Ligatures" inline>
 *   <UiToggle v-model="ligatures" />
 * </UiFormField>
 *
 * The label is associated with the control: UiInput, UiSelect, UiToggle,
 * UiCheckbox and UiSegmented pick up the field's id, so the label, hint and
 * error are announced by screen readers and clicking the label focuses the
 * control. For any other control, give it the id passed as `for`.
 *
 * @slot default — Form control (e.g. UiInput, UiSelect, UiToggle)
 */
import { computed, provide, useId } from 'vue'
import { FORM_FIELD_KEY } from '../internal/formField.js'
const props = defineProps({
  /**
   * Label text displayed above the input.
   * @type {string}
   * @default ''
   */
  label: { type: String, default: '' },

  /**
   * Show "(optional)" suffix after the label.
   * @type {boolean}
   * @default false
   */
  optional: { type: Boolean, default: false },

  /**
   * Hint text displayed below the input in gray.
   * @type {string}
   * @default ''
   */
  hint: { type: String, default: '' },

  /**
   * Error message displayed below the input in red.
   * @type {string}
   * @default ''
   */
  error: { type: String, default: '' },

  /**
   * Inline label style — no bottom margin, suitable for toggle rows.
   * @type {boolean}
   * @default false
   */
  inline: { type: Boolean, default: false },

  /**
   * Id of the control the label points at. Generated when omitted; set it
   * when the control is not a Numori UI form component.
   * @type {string}
   * @default ''
   */
  for: { type: String, default: '' },
})

const uid = useId()
const controlId = computed(() => props.for || `${uid}-control`)
const labelId = `${uid}-label`
const hintId = `${uid}-hint`
const errorId = `${uid}-error`

provide(FORM_FIELD_KEY, {
  controlId,
  labelId,
  describedBy: computed(
    () =>
      [props.hint ? hintId : null, props.error ? errorId : null].filter(Boolean).join(' ') ||
      undefined,
  ),
  invalid: computed(() => !!props.error),
})

const labelClasses = computed(() =>
  props.inline
    ? 'block text-sm font-medium text-gray-700 dark:text-gray-400'
    : 'block text-sm font-medium text-gray-700 dark:text-gray-400 mb-1',
)
</script>

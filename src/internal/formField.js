import { inject } from 'vue'

/**
 * Link between UiFormField and the control inside it.
 *
 * UiFormField provides the id its `<label for>` points at, plus the ids of its
 * hint and error text; each form control injects them and sets `id`,
 * `aria-describedby` and `aria-invalid` on its real control element. That is
 * what makes the label, hint and error reach assistive technology.
 */
export const FORM_FIELD_KEY = 'numori-ui:form-field'

/**
 * @returns {null | {
 *   controlId: import('vue').ComputedRef<string>,
 *   labelId: string,
 *   describedBy: import('vue').ComputedRef<string | undefined>,
 *   invalid: import('vue').ComputedRef<boolean>,
 * }}
 */
export function useFormField() {
  return inject(FORM_FIELD_KEY, null)
}

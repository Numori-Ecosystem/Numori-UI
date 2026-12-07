<template>
  <dl :class="mergedClasses" v-bind="restAttrs">
    <div v-for="(item, index) in items" :key="item.key ?? item.label ?? index" :class="rowClass">
      <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">
        {{ item.label }}
        <span
          v-if="item.hint"
          class="mt-0.5 block text-xs font-normal text-gray-500 dark:text-gray-400"
          >{{ item.hint }}</span
        >
      </dt>
      <dd
        class="min-w-0 text-sm text-gray-900 dark:text-gray-100"
        :class="[
          item.mono ? 'font-mono text-[13px] break-all' : 'break-words',
          layout === 'inline' ? 'mt-1 sm:col-span-2 sm:mt-0' : 'mt-1',
        ]"
      >
        <slot name="value" :item="item" :value="item.value">
          <span v-if="isEmpty(item.value)" class="text-gray-400 dark:text-gray-500">{{
            emptyText
          }}</span>
          <template v-else>{{ item.value }}</template>
        </slot>
      </dd>
    </div>
  </dl>
</template>

<script setup>
/**
 * UiDescriptionList — label / value pairs, such as a record's details or a
 * service's settings, rendered as a real `<dl>`.
 *
 * Three layouts:
 * - `inline` (default): label in a narrow left column, value beside it, one
 *   pair per row with dividers. Stacks on narrow screens.
 * - `stacked`: label above value, one pair per row.
 * - `grid`: label above value, pairs flowing into two columns.
 *
 * Empty values (`null`, `undefined`, `''`) render `emptyText` so a missing
 * setting reads as deliberate rather than as a rendering bug. Use the `#value`
 * slot to render badges, links or copy fields.
 *
 * @example
 * <UiDescriptionList
 *   :items="[
 *     { label: 'App id', value: 'notes', mono: true },
 *     { label: 'Storage', value: 'postgres' },
 *     { label: 'Audience', value: null, hint: 'Optional app/aud claim' },
 *   ]"
 * />
 *
 * @example Custom value rendering
 * <UiDescriptionList :items="items">
 *   <template #value="{ item, value }">
 *     <UiBadge v-if="item.key === 'status'" color="green">{{ value }}</UiBadge>
 *     <template v-else>{{ value }}</template>
 *   </template>
 * </UiDescriptionList>
 *
 * @slot value — Custom value content. Scope: `{ item, value }`.
 */
import { computed } from 'vue'
import { useMergedClasses } from '../composables/useMergedClasses.js'

const props = defineProps({
  /**
   * Pairs to show. Each is `{ label, value, key?, hint?, mono? }`; `mono`
   * renders the value in a monospace font that breaks anywhere (ids, keys).
   * @type {Array<{ label: string, value?: unknown, key?: string, hint?: string, mono?: boolean }>}
   */
  items: { type: Array, required: true },

  /**
   * Arrangement of each pair.
   * @type {string}
   * @default 'inline'
   * @values 'inline' | 'stacked' | 'grid'
   */
  layout: { type: String, default: 'inline' },

  /**
   * Dividers between rows (ignored by `grid`).
   * @type {boolean}
   * @default true
   */
  divided: { type: Boolean, default: true },

  /**
   * Shown in place of an empty value.
   * @type {string}
   * @default '—'
   */
  emptyText: { type: String, default: '—' },
})

defineOptions({ inheritAttrs: false })

const isEmpty = (value) => value === null || value === undefined || value === ''

const rowClass = computed(() => {
  if (props.layout === 'grid') return ''
  if (props.layout === 'stacked') return 'py-3 first:pt-0 last:pb-0'
  return 'py-3 first:pt-0 last:pb-0 sm:grid sm:grid-cols-3 sm:gap-4'
})

const internalClasses = computed(() => {
  if (props.layout === 'grid') return 'grid gap-x-6 gap-y-4 sm:grid-cols-2'
  return props.divided ? 'divide-y divide-gray-100 dark:divide-gray-800' : ''
})

const { mergedClasses, restAttrs } = useMergedClasses(() => internalClasses.value)
</script>

<template>
  <div class="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700">
    <table class="w-full border-collapse text-sm">
      <caption
        v-if="caption || $slots.caption"
        :class="
          hideCaption
            ? 'sr-only'
            : 'caption-top px-5 py-4 text-left text-sm font-semibold text-gray-900 dark:text-gray-100'
        "
      >
        <slot name="caption">{{ caption }}</slot>
      </caption>

      <thead>
        <tr class="border-b border-gray-200 dark:border-gray-700">
          <th
            v-for="col in columns"
            :key="col.key"
            scope="col"
            class="px-5 py-4 font-semibold"
            :class="[
              alignClass(col.align),
              col.highlight
                ? 'bg-primary-50 text-primary-800 dark:bg-primary-400/10 dark:text-primary-200'
                : 'text-gray-600 dark:text-gray-300',
              col.width,
            ]"
          >
            <span v-if="col.label" :class="col.header && !col.label ? 'sr-only' : ''">{{
              col.label
            }}</span>
          </th>
        </tr>
      </thead>

      <tbody>
        <tr
          v-for="(row, index) in rows"
          :key="row[rowKey] ?? index"
          class="border-b border-gray-100 transition-colors duration-200 last:border-0 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900/60"
        >
          <template v-for="col in columns" :key="col.key">
            <!-- Header columns render as row headers (<th scope="row">), e.g. the
                 feature column of a comparison table. -->
            <th
              v-if="col.header"
              scope="row"
              class="px-5 py-4 font-medium text-gray-900 dark:text-gray-100"
              :class="alignClass(col.align)"
            >
              <slot name="cell" :row="row" :column="col" :value="row[col.key]">
                {{ row[col.key] }}
              </slot>
            </th>
            <td
              v-else
              class="px-5 py-4"
              :class="[
                alignClass(col.align),
                col.highlight
                  ? 'bg-primary-50/50 text-gray-700 dark:bg-primary-400/5 dark:text-gray-200'
                  : 'text-gray-600 dark:text-gray-400',
              ]"
            >
              <slot name="cell" :row="row" :column="col" :value="row[col.key]">
                <span :class="col.icon ? 'flex items-start gap-2' : ''">
                  <UiIcon
                    v-if="col.icon"
                    :name="col.icon"
                    class="mt-0.5 size-4 shrink-0"
                    :class="
                      col.highlight
                        ? 'text-success-600 dark:text-success-400'
                        : 'text-gray-400 dark:text-gray-500'
                    "
                  />
                  {{ row[col.key] }}
                </span>
              </slot>
            </td>
          </template>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
/**
 * UiTable — a data table with sensible defaults, and a built-in comparison mode.
 *
 * Drive it with `columns` and `rows`: each column names a `key`, and each row
 * is an object keyed by those column keys. It renders a real, accessible
 * `<table>` (`<caption>`, `scope="col"` headers) that scrolls horizontally on
 * narrow screens rather than crushing its columns.
 *
 * **Comparison** is just a configuration, not a separate component: mark the
 * label column `header: true` (so it renders as a `<th scope="row">`), give the
 * column you want to feature `highlight: true` (accent tint), and hand each
 * value column an `icon` (e.g. a tick for the highlighted column, a dash for
 * the others). That reproduces the "us vs. the usual" table without a bespoke
 * component. For full control of a cell, use the `#cell` scoped slot.
 *
 * @example A plain data table
 * <UiTable
 *   caption="Team"
 *   :columns="[
 *     { key: 'name', label: 'Name' },
 *     { key: 'role', label: 'Role' },
 *     { key: 'commits', label: 'Commits', align: 'right' },
 *   ]"
 *   :rows="[
 *     { name: 'Ada Lovelace', role: 'Engineer', commits: 128 },
 *     { name: 'Grace Hopper', role: 'Lead', commits: 342 },
 *   ]"
 * />
 *
 * @example A comparison table (the old UiComparisonTable, now a configuration)
 * <UiTable
 *   caption="How Numori compares"
 *   :columns="[
 *     { key: 'feature', label: 'Feature', header: true },
 *     { key: 'numori', label: 'Numori', highlight: true, icon: 'mdi:check-circle' },
 *     { key: 'usual', label: 'The usual', icon: 'mdi:minus-circle-outline' },
 *   ]"
 *   :rows="[
 *     { feature: 'Open source', numori: 'Entire ecosystem', usual: 'The client, sometimes' },
 *   ]"
 * />
 *
 * @example Custom cell rendering
 * <UiTable :columns="cols" :rows="rows">
 *   <template #cell="{ column, value }">
 *     <UiBadge v-if="column.key === 'status'" :color="value === 'active' ? 'green' : 'gray'">
 *       {{ value }}
 *     </UiBadge>
 *     <template v-else>{{ value }}</template>
 *   </template>
 * </UiTable>
 *
 * @slot caption — Rich caption content (overrides the `caption` prop).
 * @slot cell — Custom cell content. Scope: `{ row, column, value }`.
 */
import UiIcon from '../icons/Icon.vue'

defineProps({
  /**
   * Column definitions, left to right. Each is
   * `{ key, label?, align?, header?, highlight?, icon?, width? }`:
   * - `key` — the row field this column reads.
   * - `label` — the column heading.
   * - `align` — `'left'` (default) | `'center'` | `'right'`.
   * - `header` — render this column's cells as row headers (`<th scope="row">`).
   * - `highlight` — accent-tint the column (the featured column in a comparison).
   * - `icon` — MDI icon shown before each value in the column.
   * - `width` — optional width utility class, e.g. `'w-2/5'`.
   * @type {Array<{ key: string, label?: string, align?: string, header?: boolean, highlight?: boolean, icon?: string, width?: string }>}
   */
  columns: { type: Array, required: true },

  /**
   * Row objects, each keyed by the column `key`s.
   * @type {Array<Record<string, unknown>>}
   */
  rows: { type: Array, required: true },

  /**
   * Table caption. Rendered as a real `<caption>` for accessibility; visible by
   * default, or visually hidden with `hideCaption`.
   * @type {string}
   * @default ''
   */
  caption: { type: String, default: '' },

  /**
   * Keep the caption for assistive technology but hide it visually.
   * @type {boolean}
   * @default false
   */
  hideCaption: { type: Boolean, default: false },

  /**
   * Row field used as the `v-for` key; falls back to the row index.
   * @type {string}
   * @default 'key'
   */
  rowKey: { type: String, default: 'key' },
})

const alignClass = (align) =>
  align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'
</script>

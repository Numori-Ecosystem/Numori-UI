<template>
  <div
    class="relative overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700"
    :aria-busy="loading ? 'true' : undefined"
  >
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
            :aria-sort="col.sortable ? ariaSort(col) : undefined"
          >
            <button
              v-if="col.sortable"
              type="button"
              class="group inline-flex items-center gap-1 rounded hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-gray-100"
              :class="col.align === 'right' ? 'flex-row-reverse' : ''"
              @click="toggleSort(col)"
            >
              <span>{{ col.label }}</span>
              <UiIcon
                :name="sortIcon(col)"
                class="size-3.5 shrink-0"
                :class="
                  sortKey === col.key
                    ? 'text-gray-700 dark:text-gray-200'
                    : 'text-gray-300 group-hover:text-gray-500 dark:text-gray-600 dark:group-hover:text-gray-400'
                "
              />
            </button>
            <span v-else-if="col.label" :class="col.header && !col.label ? 'sr-only' : ''">{{
              col.label
            }}</span>
          </th>
        </tr>
      </thead>

      <tbody>
        <tr v-if="rows.length === 0 && !loading">
          <td
            :colspan="columns.length"
            class="px-5 py-10 text-center text-gray-500 dark:text-gray-400"
          >
            <slot name="empty">{{ emptyText }}</slot>
          </td>
        </tr>
        <tr
          v-for="(row, index) in rows"
          :key="row[rowKey] ?? index"
          class="border-b border-gray-100 transition-colors duration-200 last:border-0 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900/60"
          :class="
            clickableRows
              ? 'cursor-pointer focus-visible:bg-gray-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-500 dark:focus-visible:bg-gray-900/60'
              : ''
          "
          :tabindex="clickableRows ? 0 : undefined"
          @click="clickableRows && emit('row-click', row)"
          @keydown.enter="clickableRows && emit('row-click', row)"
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
        <tr v-if="loading && rows.length === 0">
          <td :colspan="columns.length" class="px-5 py-10 text-center">
            <UiIcon name="mdi:loading" class="inline size-5 animate-spin text-gray-400" />
            <span class="sr-only">{{ loadingText }}</span>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Refreshing existing rows: dim them rather than replacing them. -->
    <div
      v-if="loading && rows.length > 0"
      class="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-gray-950/50"
    >
      <UiIcon name="mdi:loading" class="size-5 animate-spin text-gray-500" />
      <span class="sr-only">{{ loadingText }}</span>
    </div>
  </div>
</template>

<script setup>
/**
 * UiTable — a data table with sensible defaults, sortable columns, empty and
 * loading states, and a built-in comparison mode.
 *
 * Drive it with `columns` and `rows`: each column names a `key`, and each row
 * is an object keyed by those column keys. It renders a real, accessible
 * `<table>` (`<caption>`, `scope="col"` headers) that scrolls horizontally on
 * narrow screens rather than crushing its columns.
 *
 * **Sorting** is controlled: mark columns `sortable`, pass the current
 * `sort-key` / `sort-direction`, and handle the `sort` event — the table does
 * not reorder rows itself, so server-side and client-side sorting work the
 * same way. Sorted headers carry `aria-sort`.
 *
 * **Empty and loading.** With no rows, `emptyText` (or the `#empty` slot) is
 * shown. `loading` shows a spinner in place of the rows, or dims the existing
 * rows while they refresh.
 *
 * **Comparison** is just a configuration, not a separate component: mark the
 * label column `header: true` (so it renders as a `<th scope="row">`), give the
 * column you want to feature `highlight: true` (accent tint), and hand each
 * value column an `icon` (e.g. a tick for the highlighted column, a dash for
 * the others). For full control of a cell, use the `#cell` scoped slot.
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
 * @example Sortable, clickable rows
 * <UiTable
 *   :columns="[{ key: 'id', label: 'Id', sortable: true }, { key: 'size', label: 'Size', align: 'right', sortable: true }]"
 *   :rows="docs"
 *   :sort-key="sort.key"
 *   :sort-direction="sort.direction"
 *   :loading="pending"
 *   empty-text="No documents stored yet"
 *   clickable-rows
 *   @sort="sort = $event"
 *   @row-click="open($event)"
 * />
 *
 * @example A comparison table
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
 * @emits {{ key: string, direction: 'asc' | 'desc' }} sort — A sortable header was clicked.
 * @emits {object} row-click — A row was clicked or activated with Enter (`clickableRows`).
 *
 * @slot caption — Rich caption content (overrides the `caption` prop).
 * @slot cell — Custom cell content. Scope: `{ row, column, value }`.
 * @slot empty — Content shown when there are no rows.
 */
import UiIcon from '../icons/Icon.vue'

const props = defineProps({
  /**
   * Column definitions, left to right. Each is
   * `{ key, label?, align?, header?, highlight?, icon?, width?, sortable? }`:
   * - `key` — the row field this column reads.
   * - `label` — the column heading.
   * - `align` — `'left'` (default) | `'center'` | `'right'`.
   * - `header` — render this column's cells as row headers (`<th scope="row">`).
   * - `highlight` — accent-tint the column (the featured column in a comparison).
   * - `icon` — MDI icon shown before each value in the column.
   * - `width` — optional width utility class, e.g. `'w-2/5'`.
   * - `sortable` — make the heading a sort button.
   * @type {Array<{ key: string, label?: string, align?: string, header?: boolean, highlight?: boolean, icon?: string, width?: string, sortable?: boolean }>}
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

  /**
   * Key of the currently sorted column.
   * @type {string}
   * @default ''
   */
  sortKey: { type: String, default: '' },

  /**
   * Direction of the current sort.
   * @type {string}
   * @default 'asc'
   * @values 'asc' | 'desc'
   */
  sortDirection: { type: String, default: 'asc' },

  /**
   * Show a loading state.
   * @type {boolean}
   * @default false
   */
  loading: { type: Boolean, default: false },

  /**
   * Text for screen readers while loading.
   * @type {string}
   * @default 'Loading'
   */
  loadingText: { type: String, default: 'Loading' },

  /**
   * Shown when `rows` is empty.
   * @type {string}
   * @default 'Nothing to show'
   */
  emptyText: { type: String, default: 'Nothing to show' },

  /**
   * Make rows focusable and emit `row-click` on click or Enter.
   * @type {boolean}
   * @default false
   */
  clickableRows: { type: Boolean, default: false },
})

const emit = defineEmits(['sort', 'row-click'])

const alignClass = (align) =>
  align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'

const ariaSort = (col) =>
  props.sortKey === col.key ? (props.sortDirection === 'desc' ? 'descending' : 'ascending') : 'none'

const sortIcon = (col) =>
  props.sortKey !== col.key
    ? 'mdi:unfold-more-horizontal'
    : props.sortDirection === 'desc'
      ? 'mdi:arrow-down'
      : 'mdi:arrow-up'

function toggleSort(col) {
  const direction = props.sortKey === col.key && props.sortDirection === 'asc' ? 'desc' : 'asc'
  emit('sort', { key: col.key, direction })
}
</script>

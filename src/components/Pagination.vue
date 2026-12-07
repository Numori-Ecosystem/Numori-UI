<template>
  <nav :aria-label="ariaLabel" class="flex flex-col items-center justify-between gap-3 sm:flex-row">
    <p v-if="showSummary" class="text-sm text-gray-500 tabular-nums dark:text-gray-400">
      {{ summaryText }}
    </p>
    <span v-else />

    <ul v-if="pageCount > 1" class="flex items-center gap-1">
      <li>
        <button
          type="button"
          :class="navClass"
          :disabled="current <= 1"
          :aria-label="previousLabel"
          @click="go(current - 1)"
        >
          <UiIcon name="mdi:chevron-left" class="size-4" />
        </button>
      </li>
      <li
        v-for="item in items"
        :key="item.key"
        :class="item.page === current ? '' : 'hidden sm:block'"
      >
        <span
          v-if="item.type === 'gap'"
          class="inline-flex size-9 items-center justify-center text-sm text-gray-500 dark:text-gray-400"
          aria-hidden="true"
          >…</span
        >
        <button
          v-else
          type="button"
          :class="pageClass(item.page)"
          :aria-current="item.page === current ? 'page' : undefined"
          :aria-label="formatPageLabel(item.page)"
          @click="go(item.page)"
        >
          {{ item.page }}
        </button>
      </li>
      <li>
        <button
          type="button"
          :class="navClass"
          :disabled="current >= pageCount"
          :aria-label="nextLabel"
          @click="go(current + 1)"
        >
          <UiIcon name="mdi:chevron-right" class="size-4" />
        </button>
      </li>
    </ul>
  </nav>
</template>

<script setup>
/**
 * UiPagination — page controls for a long list, with a "21–40 of 134" summary.
 *
 * Shows the first and last page, the current page and `siblings` pages either
 * side of it, collapsing the rest into gaps, so the control stays the same
 * width however many pages there are. On narrow screens only the current page
 * and the arrows remain.
 *
 * Bind `v-model:page`; the component never fetches anything. All visible text
 * is configurable for localisation.
 *
 * @example
 * <UiPagination v-model:page="page" :page-size="20" :total="134" />
 *
 * @example Localised
 * <UiPagination
 *   v-model:page="page"
 *   :total="total"
 *   previous-label="Anterior"
 *   next-label="Siguiente"
 *   :format-summary="(from, to, total) => `${from}–${to} de ${total}`"
 * />
 *
 * @emits {number} update:page — The requested page (1-based).
 */
import { computed } from 'vue'
import UiIcon from '../icons/Icon.vue'

const props = defineProps({
  /**
   * Current page, 1-based.
   * @type {number}
   * @default 1
   */
  page: { type: Number, default: 1 },

  /**
   * Items per page.
   * @type {number}
   * @default 20
   */
  pageSize: { type: Number, default: 20 },

  /**
   * Total number of items.
   * @type {number}
   */
  total: { type: Number, required: true },

  /**
   * Pages shown either side of the current one.
   * @type {number}
   * @default 1
   */
  siblings: { type: Number, default: 1 },

  /**
   * Show the "from–to of total" summary.
   * @type {boolean}
   * @default true
   */
  showSummary: { type: Boolean, default: true },

  /**
   * Builds the summary text from the 1-based range shown and the total.
   * @type {(from: number, to: number, total: number) => string}
   */
  formatSummary: {
    type: Function,
    default: (from, to, total) => (total === 0 ? 'No items' : `${from}–${to} of ${total}`),
  },

  /**
   * Builds each page button's accessible label.
   * @type {(page: number) => string}
   */
  formatPageLabel: { type: Function, default: (page) => `Page ${page}` },

  /**
   * Accessible label of the previous button.
   * @type {string}
   * @default 'Previous page'
   */
  previousLabel: { type: String, default: 'Previous page' },

  /**
   * Accessible label of the next button.
   * @type {string}
   * @default 'Next page'
   */
  nextLabel: { type: String, default: 'Next page' },

  /**
   * Accessible name of the navigation landmark.
   * @type {string}
   * @default 'Pagination'
   */
  ariaLabel: { type: String, default: 'Pagination' },
})

const emit = defineEmits(['update:page'])

const pageCount = computed(() =>
  Math.max(1, Math.ceil(Math.max(0, props.total) / Math.max(1, props.pageSize))),
)
const current = computed(() => Math.min(Math.max(1, props.page), pageCount.value))

const summaryText = computed(() => {
  const total = Math.max(0, props.total)
  const from = total === 0 ? 0 : (current.value - 1) * props.pageSize + 1
  const to = Math.min(total, current.value * props.pageSize)
  return props.formatSummary(from, to, total)
})

/** First, last, current ± siblings, with gaps where pages are skipped. */
const items = computed(() => {
  const last = pageCount.value
  const start = Math.max(2, current.value - props.siblings)
  const end = Math.min(last - 1, current.value + props.siblings)
  const out = [{ type: 'page', page: 1, key: 'p1' }]
  if (start > 2) out.push({ type: 'gap', key: 'gap-start' })
  for (let p = start; p <= end; p++) out.push({ type: 'page', page: p, key: `p${p}` })
  if (end < last - 1) out.push({ type: 'gap', key: 'gap-end' })
  if (last > 1) out.push({ type: 'page', page: last, key: `p${last}` })
  return out
})

function go(page) {
  const next = Math.min(Math.max(1, page), pageCount.value)
  if (next !== current.value) emit('update:page', next)
}

const buttonBase =
  'inline-flex size-9 items-center justify-center rounded-lg text-sm font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500'

const navClass = `${buttonBase} text-gray-600 hover:bg-gray-100 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100`

const pageClass = (page) =>
  page === current.value
    ? `${buttonBase} bg-primary-600 text-white dark:bg-primary-500 dark:text-gray-950`
    : `${buttonBase} text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800`
</script>

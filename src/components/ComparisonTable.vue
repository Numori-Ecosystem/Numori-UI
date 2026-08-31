<template>
  <div class="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700">
    <table class="w-full min-w-2xl border-collapse text-left text-sm">
      <caption class="sr-only">
        {{
          caption
        }}
      </caption>

      <thead>
        <tr class="border-b border-gray-200 dark:border-gray-700">
          <th scope="col" class="px-5 py-4 font-semibold text-gray-500 dark:text-gray-400">
            <span class="sr-only">{{ featureLabel }}</span>
          </th>
          <th
            scope="col"
            class="w-2/5 bg-primary-50 px-5 py-4 font-semibold text-primary-800 dark:bg-primary-400/10 dark:text-primary-200"
          >
            {{ primaryLabel }}
          </th>
          <th scope="col" class="w-2/5 px-5 py-4 font-semibold text-gray-600 dark:text-gray-300">
            {{ secondaryLabel }}
          </th>
        </tr>
      </thead>

      <tbody>
        <tr
          v-for="(row, index) in rows"
          :key="row.key ?? index"
          class="border-b border-gray-100 transition-colors duration-200 last:border-0 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900/60"
        >
          <th scope="row" class="px-5 py-4 font-medium text-gray-900 dark:text-gray-100">
            {{ row.feature }}
          </th>

          <td
            class="bg-primary-50/50 px-5 py-4 text-gray-700 dark:bg-primary-400/5 dark:text-gray-200"
          >
            <span class="flex items-start gap-2">
              <UiIcon
                :name="primaryIcon"
                class="mt-0.5 size-4 shrink-0 text-success-600 dark:text-success-400"
              />
              {{ row.primary }}
            </span>
          </td>

          <td class="px-5 py-4 text-gray-600 dark:text-gray-400">
            <span class="flex items-start gap-2">
              <UiIcon
                :name="secondaryIcon"
                class="mt-0.5 size-4 shrink-0 text-gray-400 dark:text-gray-500"
              />
              {{ row.secondary }}
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
/**
 * UiComparisonTable — a two-way, feature-by-feature comparison.
 *
 * A real `<table>`, not a grid of divs, because it is tabular data: the
 * `<caption>`, `scope="col"` headers and `scope="row"` feature cells are what let
 * a screen reader announce a whole row together ("Open source · yes · no")
 * instead of reading three disconnected columns. The first (feature) column
 * header is visually blank but named for assistive technology.
 *
 * The layout favours one column — the "primary" one is tinted with the accent —
 * for the common "us versus the usual way" table. The leading icons are
 * decorative; the cell text carries the meaning, so nothing depends on colour or
 * glyph alone. It scrolls horizontally on narrow screens rather than crushing
 * the columns.
 *
 * @example
 * <UiComparisonTable
 *   caption="How Numori compares"
 *   primary-label="Numori"
 *   secondary-label="The usual suite"
 *   feature-label="Feature"
 *   :rows="[
 *     { key: 'oss', feature: 'Open source', primary: 'Entire ecosystem', secondary: 'The client, sometimes' },
 *     { key: 'sync', feature: 'Sync', primary: 'End-to-end encrypted', secondary: 'Readable on the server' },
 *   ]"
 * />
 */
import UiIcon from '../icons/Icon.vue'

defineProps({
  /**
   * Table summary for assistive technology. Rendered visually hidden.
   * @type {string}
   */
  caption: { type: String, required: true },

  /**
   * Rows to render. Each is `{ key?, feature, primary, secondary }`; `key`
   * should be stable if present, and falls back to the row index.
   * @type {Array<{ key?: string|number, feature: string, primary: string, secondary: string }>}
   */
  rows: { type: Array, required: true },

  /**
   * Heading for the accented (primary) column.
   * @type {string}
   */
  primaryLabel: { type: String, required: true },

  /**
   * Heading for the comparison (secondary) column.
   * @type {string}
   */
  secondaryLabel: { type: String, required: true },

  /**
   * Accessible name for the otherwise-blank first column.
   * @type {string}
   * @default 'Feature'
   */
  featureLabel: { type: String, default: 'Feature' },

  /**
   * MDI icon marking each primary-column cell.
   * @type {string}
   * @default 'mdi:check-circle'
   */
  primaryIcon: { type: String, default: 'mdi:check-circle' },

  /**
   * MDI icon marking each secondary-column cell.
   * @type {string}
   * @default 'mdi:minus-circle-outline'
   */
  secondaryIcon: { type: String, default: 'mdi:minus-circle-outline' },
})
</script>

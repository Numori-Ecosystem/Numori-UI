<template>
  <div :class="mergedClasses" v-bind="restAttrs">
    <div
      class="mx-auto flex size-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500"
      aria-hidden="true"
    >
      <slot name="icon"><UiIcon :name="icon" class="size-6" /></slot>
    </div>
    <component :is="headingTag" class="mt-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
      {{ title }}
    </component>
    <p
      v-if="description || $slots.description"
      class="mx-auto mt-1 max-w-sm text-sm text-gray-500 dark:text-gray-400"
    >
      <slot name="description">{{ description }}</slot>
    </p>
    <div v-if="$slots.default" class="mt-5 flex flex-wrap justify-center gap-2">
      <slot />
    </div>
  </div>
</template>

<script setup>
/**
 * UiEmptyState — what a list, table or page shows when there is nothing in it
 * yet: an icon, a short title, one line of explanation and the action that
 * fixes it.
 *
 * Say why it is empty and what to do next, rather than only that it is empty.
 *
 * @example
 * <UiEmptyState
 *   icon="mdi:sync"
 *   title="No apps yet"
 *   description="Register an app to give its clients a place to sync."
 * >
 *   <UiButton><UiIcon name="mdi:plus" class="size-4" />New app</UiButton>
 * </UiEmptyState>
 *
 * @slot default — Actions.
 * @slot icon — Custom icon content.
 * @slot description — Rich description (overrides `description`).
 */
import { computed } from 'vue'
import UiIcon from '../icons/Icon.vue'
import { useMergedClasses } from '../composables/useMergedClasses.js'

const props = defineProps({
  /**
   * Short statement of the state, e.g. "No apps yet".
   * @type {string}
   * @default ''
   */
  title: { type: String, default: '' },

  /**
   * One line explaining why, or what to do.
   * @type {string}
   * @default ''
   */
  description: { type: String, default: '' },

  /**
   * MDI icon.
   * @type {string}
   * @default 'mdi:inbox-outline'
   */
  icon: { type: String, default: 'mdi:inbox-outline' },

  /**
   * Tighter vertical padding, for use inside cards and tables.
   * @type {boolean}
   * @default false
   */
  compact: { type: Boolean, default: false },

  /**
   * Dashed outline around the state, for standalone use on a page.
   * @type {boolean}
   * @default false
   */
  bordered: { type: Boolean, default: false },

  /**
   * Element used for the title.
   * @type {string}
   * @default 'h3'
   * @values 'h2' | 'h3' | 'h4' | 'p'
   */
  headingTag: { type: String, default: 'h3' },
})

defineOptions({ inheritAttrs: false })

const internalClasses = computed(() =>
  [
    'text-center',
    props.compact ? 'px-4 py-6' : 'px-6 py-12',
    props.bordered ? 'rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700' : '',
  ]
    .filter(Boolean)
    .join(' '),
)

const { mergedClasses, restAttrs } = useMergedClasses(() => internalClasses.value)
</script>

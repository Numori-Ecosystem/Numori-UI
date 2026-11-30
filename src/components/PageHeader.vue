<template>
  <div :class="mergedClasses" v-bind="restAttrs">
    <div v-if="$slots.breadcrumb" class="mb-3">
      <slot name="breadcrumb" />
    </div>

    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
          <component
            :is="headingTag"
            class="min-w-0 truncate text-2xl font-semibold tracking-tight text-gray-900 dark:text-gray-50"
          >
            <slot name="title">{{ title }}</slot>
          </component>
          <slot name="meta" />
        </div>
        <p
          v-if="description || $slots.description"
          class="mt-1 max-w-3xl text-sm text-gray-600 dark:text-gray-400"
        >
          <slot name="description">{{ description }}</slot>
        </p>
      </div>

      <div v-if="$slots.actions" class="flex shrink-0 flex-wrap items-center gap-2">
        <slot name="actions" />
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * UiPageHeader — the title block at the top of an application page: optional
 * breadcrumb, heading, badges, a line of description and the page's actions.
 *
 * Actions sit to the right on wide screens and wrap below the title on narrow
 * ones. The heading is an `<h1>` by default; lower it with `level` when the
 * header sits inside a section that already has one.
 *
 * @example
 * <UiPageHeader title="Apps" description="Every application that syncs through this service.">
 *   <template #actions>
 *     <UiButton><UiIcon name="mdi:plus" class="size-4" />New app</UiButton>
 *   </template>
 * </UiPageHeader>
 *
 * @example With breadcrumb and a status badge
 * <UiPageHeader title="notes">
 *   <template #breadcrumb><UiBreadcrumb :items="crumbs" /></template>
 *   <template #meta><UiBadge color="green">Active</UiBadge></template>
 * </UiPageHeader>
 *
 * @slot title — Rich title content (overrides `title`).
 * @slot meta — Inline content after the title, such as badges.
 * @slot description — Rich description (overrides `description`).
 * @slot breadcrumb — Content above the title, usually a `UiBreadcrumb`.
 * @slot actions — Buttons for the page's primary actions.
 */
import { computed } from 'vue'
import { useMergedClasses } from '../composables/useMergedClasses.js'

const props = defineProps({
  /**
   * Page title.
   * @type {string}
   * @default ''
   */
  title: { type: String, default: '' },

  /**
   * One line explaining the page.
   * @type {string}
   * @default ''
   */
  description: { type: String, default: '' },

  /**
   * Heading level of the title.
   * @type {number}
   * @default 1
   * @values 1 | 2 | 3
   */
  level: { type: Number, default: 1 },

  /**
   * Draw a rule below the header.
   * @type {boolean}
   * @default false
   */
  bordered: { type: Boolean, default: false },
})

defineOptions({ inheritAttrs: false })

const headingTag = computed(() => `h${[1, 2, 3].includes(props.level) ? props.level : 1}`)

const { mergedClasses, restAttrs } = useMergedClasses(() =>
  props.bordered ? 'mb-6 border-b border-gray-200 pb-5 dark:border-gray-800' : 'mb-6',
)
</script>

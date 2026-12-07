<template>
  <div role="group" :aria-labelledby="label ? headingId : undefined" class="pt-5 first:pt-0">
    <p
      v-if="label"
      :id="headingId"
      class="px-3 pb-1.5 text-xs font-semibold tracking-wide text-gray-500 uppercase dark:text-gray-400"
    >
      {{ label }}
    </p>
    <div class="space-y-0.5">
      <slot />
    </div>
  </div>
</template>

<script setup>
/**
 * UiSidebarGroup — a labelled section of a `UiSidebar`.
 *
 * Groups related `UiSidebarItem`s under a small uppercase heading, which is
 * also the group's accessible name.
 *
 * @example
 * <UiSidebarGroup label="Manage">
 *   <UiSidebarItem icon="mdi:sync" href="/apps">Apps</UiSidebarItem>
 *   <UiSidebarItem icon="mdi:account-group" href="/users">Users</UiSidebarItem>
 * </UiSidebarGroup>
 *
 * @slot default — The group's items.
 */
import { useId } from 'vue'

defineProps({
  /**
   * Heading shown above the items.
   * @type {string}
   * @default ''
   */
  label: { type: String, default: '' },
})

const headingId = useId()
</script>

<template>
  <nav :aria-label="label" :class="mergedClasses" v-bind="restAttrs">
    <div
      v-if="$slots.header"
      class="flex h-14 shrink-0 items-center gap-2 border-b border-gray-200 px-4 dark:border-gray-800"
    >
      <slot name="header" />
    </div>

    <div class="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
      <slot />
    </div>

    <div v-if="$slots.footer" class="shrink-0 border-t border-gray-200 p-3 dark:border-gray-800">
      <slot name="footer" />
    </div>
  </nav>
</template>

<script setup>
/**
 * UiSidebar — vertical navigation for an application, with a brand header,
 * a scrolling list of items and a pinned footer.
 *
 * Fills the height of its container, so it is usually placed in
 * `UiAppShell`'s `#sidebar` slot, which handles the pinned / off-canvas
 * behaviour. Fill it with `UiSidebarItem`s, grouped under headings with
 * `UiSidebarGroup` when the list grows.
 *
 * Renders a `<nav>` landmark; give each one on a page a distinct `label`.
 *
 * @example
 * <UiSidebar label="Main">
 *   <template #header><strong>Numori CRDT</strong></template>
 *   <UiSidebarItem icon="mdi:view-grid" href="/" active>Dashboard</UiSidebarItem>
 *   <UiSidebarGroup label="Manage">
 *     <UiSidebarItem icon="mdi:sync" href="/apps">Apps</UiSidebarItem>
 *     <UiSidebarItem icon="mdi:account-group" href="/users">Users</UiSidebarItem>
 *   </UiSidebarGroup>
 *   <template #footer>Signed in as ada</template>
 * </UiSidebar>
 *
 * @slot default — Navigation items and groups.
 * @slot header — Brand area at the top, the same height as the shell's top bar.
 * @slot footer — Pinned content at the bottom (account, version, etc.).
 */
import { useMergedClasses } from '../composables/useMergedClasses.js'

defineProps({
  /**
   * Accessible name of the navigation landmark.
   * @type {string}
   * @default 'Main'
   */
  label: { type: String, default: 'Main' },
})

defineOptions({ inheritAttrs: false })

const { mergedClasses, restAttrs } = useMergedClasses('flex h-full min-h-0 w-full flex-col')
</script>

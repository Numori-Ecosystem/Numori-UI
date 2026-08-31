<template>
  <nav :aria-label="ariaLabel">
    <ol class="flex flex-wrap items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
      <li v-for="(item, index) in items" :key="item.label" class="flex items-center gap-1.5">
        <UiIcon
          v-if="index > 0"
          :name="separatorIcon"
          class="size-4 text-gray-400 dark:text-gray-600"
        />

        <slot name="item" :item="item" :index="index" :is-last="index === items.length - 1">
          <component
            :is="linkTag"
            v-if="(item.to || item.href) && index < items.length - 1"
            :to="item.to"
            :href="item.href"
            class="rounded transition-colors hover:text-gray-900 dark:hover:text-gray-100"
          >
            {{ item.label }}
          </component>

          <span v-else aria-current="page" class="font-medium text-gray-900 dark:text-gray-200">
            {{ item.label }}
          </span>
        </slot>
      </li>
    </ol>
  </nav>
</template>

<script setup>
/**
 * UiBreadcrumb — the trail from the site root down to the current page.
 *
 * The final item always renders as text with `aria-current="page"`, never a
 * link: pointing a link at the page you are already on is noise for keyboard and
 * screen-reader users. Separators are decorative icons.
 *
 * Links are rendered with `linkTag`, so a router link component can be used
 * instead of a plain anchor — pass `link-tag="NuxtLink"` (or `RouterLink`) and
 * give each item a `to`. For anything more involved, the `item` scoped slot
 * hands back `{ item, index, isLast }` for full control of each entry.
 *
 * @example Anchor links
 * <UiBreadcrumb
 *   :items="[
 *     { label: 'Home', href: '/' },
 *     { label: 'Docs', href: '/docs' },
 *     { label: 'Buttons' },
 *   ]"
 * />
 *
 * @example Router links
 * <UiBreadcrumb link-tag="NuxtLink" :items="[{ label: 'Products', to: '/products' }, { label: product.name }]" />
 *
 * @slot item — Override a single entry. Scope: `{ item, index, isLast }`.
 */
import UiIcon from '../icons/Icon.vue'

defineProps({
  /**
   * Trail entries, ordered from the root down. Each is
   * `{ label, to?, href? }`; the final entry always renders as plain text.
   * @type {Array<{ label: string, to?: any, href?: string }>}
   */
  items: { type: Array, required: true },

  /**
   * Accessible name for the surrounding `<nav>`.
   * @type {string}
   * @default 'Breadcrumb'
   */
  ariaLabel: { type: String, default: 'Breadcrumb' },

  /**
   * Element or globally registered component used for linked entries.
   * @type {string}
   * @default 'a'
   */
  linkTag: { type: String, default: 'a' },

  /**
   * MDI icon drawn between entries.
   * @type {string}
   * @default 'mdi:chevron-right'
   */
  separatorIcon: { type: String, default: 'mdi:chevron-right' },
})
</script>

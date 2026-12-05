<template>
  <div
    class="min-h-dvh bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100"
    style="--ui-shell-header-height: calc(3.5rem + env(safe-area-inset-top, 0px))"
  >
    <!-- Skip link: the first tab stop jumps past the sidebar to the content. -->
    <a
      :href="`#${mainId}`"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-card dark:focus:bg-gray-900"
      >{{ skipLabel }}</a
    >

    <!-- Backdrop behind the off-canvas sidebar on small screens -->
    <Transition
      enter-active-class="transition-opacity duration-200 motion-reduce:transition-none"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-200 motion-reduce:transition-none"
      leave-to-class="opacity-0"
    >
      <div
        v-if="hasSidebar && isOpen"
        class="fixed inset-0 z-40 bg-gray-950/50 backdrop-blur-sm lg:hidden"
        aria-hidden="true"
        @click="close"
      />
    </Transition>

    <aside
      v-if="hasSidebar"
      :id="sidebarId"
      class="fixed inset-y-0 left-0 z-50 flex flex-col border-r border-gray-200 bg-white transition-transform duration-200 ease-out motion-reduce:transition-none lg:translate-x-0 dark:border-gray-800 dark:bg-gray-900"
      :class="[widthClass, isOpen ? 'translate-x-0' : '-translate-x-full']"
      :inert="!isDesktop && !isOpen ? true : undefined"
      style="
        padding-top: env(safe-area-inset-top, 0px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
        padding-left: env(safe-area-inset-left, 0px);
      "
    >
      <slot name="sidebar" :close="close" />
    </aside>

    <div class="flex min-h-dvh flex-col" :class="hasSidebar ? offsetClass : ''">
      <header
        v-if="$slots.header || hasSidebar"
        class="sticky top-0 z-30 flex h-(--ui-shell-header-height) shrink-0 items-center gap-3 border-b border-gray-200 bg-white/80 pt-[env(safe-area-inset-top,0px)] pr-[max(1rem,env(safe-area-inset-right,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))] backdrop-blur sm:pr-[max(1.5rem,env(safe-area-inset-right,0px))] sm:pl-[max(1.5rem,env(safe-area-inset-left,0px))] dark:border-gray-800 dark:bg-gray-900/80"
      >
        <button
          v-if="hasSidebar"
          type="button"
          class="-ml-1 inline-flex size-9 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 lg:hidden dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
          :aria-label="menuLabel"
          :aria-expanded="isOpen ? 'true' : 'false'"
          :aria-controls="sidebarId"
          @click="toggle"
        >
          <UiIcon name="mdi:menu" class="size-5" />
        </button>
        <div class="flex min-w-0 flex-1 items-center gap-3">
          <slot name="header" :toggle="toggle" :open="isOpen" />
        </div>
      </header>

      <main :id="mainId" tabindex="-1" class="flex-1 focus:outline-none">
        <div :class="contentClass">
          <slot />
        </div>
      </main>

      <footer
        v-if="$slots.footer"
        class="border-t border-gray-200 px-4 py-4 text-sm text-gray-500 sm:px-6 dark:border-gray-800 dark:text-gray-400"
      >
        <slot name="footer" />
      </footer>
    </div>
  </div>
</template>

<script setup>
/**
 * UiAppShell — the page frame for an application: a sidebar, a sticky top bar
 * and a scrolling content area.
 *
 * On large screens (`lg` and up) the sidebar is pinned to the left and the
 * content is offset beside it. Below that it becomes an off-canvas drawer,
 * opened by a menu button the shell adds to the top bar, closed by the
 * backdrop, by Escape, or by any `UiSidebarItem` being chosen. While the drawer
 * is closed on a small screen the sidebar is `inert`, so keyboard users don't
 * tab into links they can't see.
 *
 * The shell owns layout only. Put a `UiSidebar` in `#sidebar`, page chrome in
 * `#header`, and the routed page in the default slot. A skip link to the main
 * content is the first tab stop.
 *
 * The drawer state is uncontrolled by default; bind `v-model:open` to drive it
 * yourself (e.g. to close it on route change).
 *
 * On notched and edge-to-edge phones (a viewport with `viewport-fit=cover`)
 * the top bar and the sidebar keep clear of the status bar, the display
 * cut-out and the home indicator. The top bar's height, insets included, is
 * the CSS variable `--ui-shell-header-height` inside the shell, for pages
 * that size themselves to the space below it:
 * `h-[calc(100dvh-var(--ui-shell-header-height))]`. Elsewhere the insets are
 * zero and nothing changes.
 *
 * @example
 * <UiAppShell>
 *   <template #sidebar>
 *     <UiSidebar label="Main">
 *       <template #header><strong>Numori CRDT</strong></template>
 *       <UiSidebarItem icon="mdi:view-grid" href="/" active>Dashboard</UiSidebarItem>
 *       <UiSidebarItem icon="mdi:sync" href="/apps">Apps</UiSidebarItem>
 *     </UiSidebar>
 *   </template>
 *   <template #header>
 *     <span class="flex-1" />
 *     <UiThemeToggle :is-dark="dark" @toggle="dark = !dark" />
 *   </template>
 *   <UiPageHeader title="Dashboard" />
 * </UiAppShell>
 *
 * @emits {boolean} update:open — The drawer opened or closed (small screens).
 *
 * @slot sidebar — Sidebar content, usually a `UiSidebar`. Scope: `{ close }`.
 * @slot header — Top bar content beside the menu button. Scope: `{ toggle, open }`.
 * @slot default — Page content.
 * @slot footer — Optional footer below the content.
 */
import { computed, onBeforeUnmount, onMounted, provide, ref, useId, useSlots } from 'vue'
import UiIcon from '../icons/Icon.vue'

const props = defineProps({
  /**
   * Drawer state on small screens, for `v-model:open`. Leave unset to let the
   * shell manage it.
   * @type {boolean}
   * @default undefined
   */
  open: { type: Boolean, default: undefined },

  /**
   * Sidebar width.
   * @type {string}
   * @default 'md'
   * @values 'sm' | 'md' | 'lg'
   */
  sidebarWidth: { type: String, default: 'md' },

  /**
   * Maximum width of the content column. `'none'` lets it fill the space.
   * @type {string}
   * @default '7xl'
   * @values 'none' | '4xl' | '5xl' | '6xl' | '7xl'
   */
  maxWidth: { type: String, default: '7xl' },

  /**
   * Pad the content area. Turn off for full-bleed pages that lay out their own
   * spacing.
   * @type {boolean}
   * @default true
   */
  padded: { type: Boolean, default: true },

  /**
   * Accessible label for the menu button that opens the drawer.
   * @type {string}
   * @default 'Open navigation'
   */
  menuLabel: { type: String, default: 'Open navigation' },

  /**
   * Text of the skip link (visible only when focused).
   * @type {string}
   * @default 'Skip to content'
   */
  skipLabel: { type: String, default: 'Skip to content' },
})

const emit = defineEmits(['update:open'])
const slots = useSlots()

const baseId = useId()
const sidebarId = `${baseId}-sidebar`
const mainId = `${baseId}-main`

const hasSidebar = computed(() => !!slots.sidebar)

const internalOpen = ref(false)
const isOpen = computed(() => props.open ?? internalOpen.value)

function setOpen(value) {
  internalOpen.value = value
  emit('update:open', value)
}
const toggle = () => setOpen(!isOpen.value)
const close = () => {
  if (isOpen.value) setOpen(false)
}

// UiSidebarItem closes the drawer when chosen, so navigation on a phone does
// not leave the drawer covering the page it just opened.
provide('numori-ui:app-shell', { close })

// Assume a desktop layout until mounted, so the server render never marks the
// sidebar inert on a screen where it is visible.
const isDesktop = ref(true)
let media = null
const onMedia = () => {
  isDesktop.value = media.matches
  if (media.matches) close()
}
const onKeydown = (event) => {
  if (event.key === 'Escape' && isOpen.value) close()
}

onMounted(() => {
  media = window.matchMedia('(min-width: 64rem)')
  onMedia()
  media.addEventListener('change', onMedia)
  window.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  media?.removeEventListener('change', onMedia)
  window.removeEventListener('keydown', onKeydown)
})

const widthClass = computed(
  () => ({ sm: 'w-60', md: 'w-64', lg: 'w-72' })[props.sidebarWidth] ?? 'w-64',
)
const offsetClass = computed(
  () => ({ sm: 'lg:pl-60', md: 'lg:pl-64', lg: 'lg:pl-72' })[props.sidebarWidth] ?? 'lg:pl-64',
)

const contentClass = computed(() => {
  const width =
    {
      none: '',
      '4xl': 'mx-auto max-w-4xl',
      '5xl': 'mx-auto max-w-5xl',
      '6xl': 'mx-auto max-w-6xl',
      '7xl': 'mx-auto max-w-7xl',
    }[props.maxWidth] ?? 'mx-auto max-w-7xl'
  return [width, props.padded ? 'px-4 py-6 sm:px-6 lg:px-8 lg:py-8' : ''].filter(Boolean).join(' ')
})
</script>

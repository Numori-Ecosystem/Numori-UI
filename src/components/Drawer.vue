<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200 motion-reduce:transition-none"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-150 motion-reduce:transition-none"
      leave-to-class="opacity-0"
    >
      <div
        v-if="show"
        class="fixed inset-0 bg-gray-950/50 backdrop-blur-sm"
        :class="z"
        aria-hidden="true"
        @click="!persistent && $emit('close')"
      />
    </Transition>
    <Transition
      enter-active-class="transition-transform duration-250 ease-out motion-reduce:transition-none"
      :enter-from-class="offscreenClass"
      leave-active-class="transition-transform duration-200 ease-in motion-reduce:transition-none"
      :leave-to-class="offscreenClass"
    >
      <div
        v-if="show"
        ref="panelRef"
        role="dialog"
        aria-modal="true"
        :aria-label="labelledby ? undefined : label || undefined"
        :aria-labelledby="labelledby || undefined"
        tabindex="-1"
        class="fixed flex flex-col bg-white text-gray-900 shadow-modal focus:outline-none dark:bg-gray-925 dark:text-gray-100"
        :class="[z, placementClass, panelClass]"
        :style="safeAreaStyle"
      >
        <div
          v-if="side === 'bottom' && handle"
          class="flex shrink-0 justify-center pt-2 pb-1"
          aria-hidden="true"
        >
          <span class="h-1 w-10 rounded-full bg-gray-300 dark:bg-gray-600" />
        </div>
        <slot :close="() => $emit('close')" />
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
/**
 * UiDrawer — a panel that slides in from an edge of the screen: a bottom
 * sheet on phones, a side panel on larger screens.
 *
 * It is a modal dialog in every respect but its position: `role="dialog"`
 * with `aria-modal`, named by `label` or `labelledby`; focus moves inside when
 * it opens, Tab stays inside, Escape and the backdrop close it (unless
 * `persistent`), and focus returns to whatever opened it. On Android the
 * system back button closes it too. Stacked with modals, only the top one
 * responds.
 *
 * The panel respects the device's safe areas: a bottom sheet keeps clear of
 * the home indicator, a side panel of notches and rounded corners.
 *
 * Content and scrolling are the caller's: put a header in the slot and give
 * the body `overflow-y-auto` and `min-h-0`.
 *
 * @example A compose sheet on mobile
 * <UiDrawer :show="composing" side="bottom" size="full" labelledby="compose-title" @close="composing = false">
 *   <h2 id="compose-title" class="p-4 font-semibold">New message</h2>
 *   <div class="min-h-0 flex-1 overflow-y-auto p-4">…</div>
 * </UiDrawer>
 *
 * @example A side panel
 * <UiDrawer :show="open" side="right" size="md" label="Filters" @close="open = false">
 *   <div class="p-6">…</div>
 * </UiDrawer>
 *
 * @emits {void} close — The drawer should close (backdrop, Escape, back button).
 *
 * @slot default — Drawer content. Scope: `{ close }`.
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useBackButton } from '../composables/useBackButton.js'
import { useFocusTrap } from '../internal/focusTrap.js'

const props = defineProps({
  /**
   * Whether the drawer is open.
   * @type {boolean}
   * @default false
   */
  show: { type: Boolean, default: false },
  /**
   * The edge it slides in from.
   * @type {string}
   * @default 'bottom'
   * @values 'bottom' | 'left' | 'right'
   */
  side: { type: String, default: 'bottom' },
  /**
   * How far it reaches: the height of a bottom sheet, the width of a side panel.
   * @type {string}
   * @default 'md'
   * @values 'sm' | 'md' | 'lg' | 'full'
   */
  size: { type: String, default: 'md' },
  /**
   * Ignore the backdrop, Escape and the back button.
   * @type {boolean}
   * @default false
   */
  persistent: { type: Boolean, default: false },
  /**
   * Show a grab handle at the top of a bottom sheet.
   * @type {boolean}
   * @default true
   */
  handle: { type: Boolean, default: true },
  /**
   * Accessible name. Prefer `labelledby` when there is a visible heading.
   * @type {string}
   * @default ''
   */
  label: { type: String, default: '' },
  /**
   * Id of the element that names the drawer.
   * @type {string}
   * @default ''
   */
  labelledby: { type: String, default: '' },
  /**
   * Extra classes for the panel.
   * @type {string}
   * @default ''
   */
  panelClass: { type: String, default: '' },
  /**
   * Z-index class for the backdrop and panel.
   * @type {string}
   * @default 'z-50'
   */
  z: { type: String, default: 'z-50' },
})

const emit = defineEmits(['close'])

const panelRef = ref(null)
useFocusTrap(() => panelRef.value, {
  active: () => props.show,
  escape: () => !props.persistent,
  onEscape: () => emit('close'),
})

// ── Back button (Capacitor) ──
const { register, unregister } = useBackButton()
let backId = null
watch(
  () => props.show,
  (open) => {
    if (open && backId === null) {
      backId = register(() => {
        if (props.persistent) return false
        emit('close')
        return true
      })
    } else if (!open && backId !== null) {
      unregister(backId)
      backId = null
    }
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  if (backId !== null) unregister(backId)
})

const SIZES = {
  bottom: {
    sm: 'max-h-[40dvh]',
    md: 'max-h-[65dvh]',
    lg: 'max-h-[85dvh]',
    full: 'h-[calc(100dvh-env(safe-area-inset-top)-0.5rem)]',
  },
  side: { sm: 'w-72', md: 'w-96', lg: 'w-[32rem]', full: 'w-full' },
}

const placementClass = computed(() => {
  if (props.side === 'left')
    return `inset-y-0 left-0 max-w-full ${SIZES.side[props.size] ?? SIZES.side.md}`
  if (props.side === 'right')
    return `inset-y-0 right-0 max-w-full ${SIZES.side[props.size] ?? SIZES.side.md}`
  return `inset-x-0 bottom-0 rounded-t-2xl ${SIZES.bottom[props.size] ?? SIZES.bottom.md}`
})

const offscreenClass = computed(
  () =>
    ({ left: '-translate-x-full', right: 'translate-x-full' })[props.side] ?? 'translate-y-full',
)

const safeAreaStyle = computed(() => {
  if (props.side === 'bottom') return { paddingBottom: 'env(safe-area-inset-bottom)' }
  if (props.side === 'left')
    return {
      paddingLeft: 'env(safe-area-inset-left)',
      paddingTop: 'env(safe-area-inset-top)',
      paddingBottom: 'env(safe-area-inset-bottom)',
    }
  return {
    paddingRight: 'env(safe-area-inset-right)',
    paddingTop: 'env(safe-area-inset-top)',
    paddingBottom: 'env(safe-area-inset-bottom)',
  }
})
</script>

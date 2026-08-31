<template>
  <Transition
    enter-active-class="transition-all duration-300 ease-out"
    enter-from-class="max-h-0 opacity-0"
    enter-to-class="max-h-24 opacity-100"
    leave-active-class="transition-all duration-200 ease-in"
    leave-from-class="max-h-24 opacity-100"
    leave-to-class="max-h-0 opacity-0"
  >
    <div
      v-if="show"
      class="relative w-full shrink-0 overflow-hidden text-xs font-medium"
      :class="colorClass"
      :style="safeArea ? { paddingTop: 'env(safe-area-inset-top, 0px)' } : undefined"
      role="status"
    >
      <!-- Whole-banner click target as a full-cover button that is a *sibling*
           of the dismiss button, never its ancestor. Nesting a <button> inside
           a <button> is invalid HTML: the browser restructures it, so the
           hydrated DOM would no longer match the server markup. -->
      <button
        v-if="clickable"
        type="button"
        class="absolute inset-0 z-0 cursor-pointer"
        :aria-label="message || undefined"
        @click="emit('click')"
      />
      <div
        class="relative z-10 flex items-center justify-center gap-2 px-4 py-1.5"
        :class="clickable ? 'pointer-events-none' : ''"
      >
        <UiIcon v-if="icon" :name="icon" class="w-3.5 h-3.5 shrink-0" />
        <span
          ><slot>{{ message }}</slot></span
        >

        <button
          v-if="dismissible"
          type="button"
          class="pointer-events-auto absolute right-3 inline-flex items-center opacity-80 hover:opacity-100"
          :aria-label="dismissLabel"
          @click.stop="emit('dismiss')"
        >
          <UiIcon name="mdi:close" class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup>
/**
 * UiBanner — a full-width status strip that slides in above the content.
 *
 * The shape shared by "you're offline", "your email isn't verified" and "a new
 * version is available": a thin, edge-to-edge bar that expands into view, states
 * one thing with an optional icon, and collapses away when the condition clears.
 * Mount it permanently and drive `show` from the condition; the height/opacity
 * transition does the appearing and disappearing.
 *
 * It sits at the top of the layout, so it honours the top safe-area inset by
 * default — on a notched phone the padding keeps the text out from under the
 * status bar. Turn `safeArea` off for a banner that is not at the very top.
 *
 * Two optional affordances: `clickable` turns the whole bar into a button (for
 * "tap here to verify"), and `dismissible` adds a close control. They emit
 * `click` and `dismiss` respectively — the parent decides what those mean.
 *
 * Colour is a small semantic set rather than free-form, so banners stay
 * consistent across apps; pass `bg-*`/`text-*` classes to step outside it.
 *
 * @example Offline notice
 * <UiBanner :show="offline" color="warning" icon="mdi:wifi-off"
 *   message="You're offline — changes will sync when you reconnect" />
 *
 * @example Tappable call to action
 * <UiBanner :show="!verified" color="info" icon="mdi:email-alert-outline"
 *   clickable message="Your email is not verified — tap here to verify"
 *   @click="openVerify" />
 */
import { computed } from 'vue'
import UiIcon from '../icons/Icon.vue'

const props = defineProps({
  /**
   * Whether the banner is shown. Drive this from the condition it reports;
   * toggling it runs the slide-in / collapse-out transition.
   * @type {boolean}
   * @default false
   */
  show: { type: Boolean, default: false },

  /**
   * Colour of the bar.
   * @type {string}
   * @default 'info'
   * @values 'info' | 'success' | 'warning' | 'error' | 'neutral'
   */
  color: { type: String, default: 'info' },

  /**
   * Optional MDI icon shown before the message.
   * @type {string}
   * @default ''
   */
  icon: { type: String, default: '' },

  /**
   * Message text. Ignored when the default slot is used.
   * @type {string}
   * @default ''
   */
  message: { type: String, default: '' },

  /**
   * Makes the whole bar a button that emits `click`.
   * @type {boolean}
   * @default false
   */
  clickable: { type: Boolean, default: false },

  /**
   * Adds a close control that emits `dismiss`.
   * @type {boolean}
   * @default false
   */
  dismissible: { type: Boolean, default: false },

  /**
   * Accessible label for the dismiss control.
   * @type {string}
   * @default 'Dismiss'
   */
  dismissLabel: { type: String, default: 'Dismiss' },

  /**
   * Pads for the top safe-area inset, for a banner pinned to the top of the
   * screen. Turn off when the banner sits lower in the layout.
   * @type {boolean}
   * @default true
   */
  safeArea: { type: Boolean, default: true },
})

const emit = defineEmits(['click', 'dismiss'])

/**
 * Banner colours come from the design tokens so a rebrand carries through.
 * `info` uses the primary ramp; `neutral` is the surface grey.
 */
const COLORS = {
  info: 'bg-primary-600 dark:bg-primary-700 text-white',
  success: 'bg-success-600 dark:bg-success-700 text-white',
  warning: 'bg-warning-500 dark:bg-warning-600 text-white',
  error: 'bg-error-600 dark:bg-error-700 text-white',
  neutral: 'bg-gray-800 dark:bg-gray-700 text-white',
}

const colorClass = computed(() => COLORS[props.color] || COLORS.info)
</script>

<template>
  <UiIcon
    :name="icon"
    class="animate-spin"
    :class="sizeClass"
    :aria-hidden="label ? undefined : 'true'"
    :aria-label="label || undefined"
    :role="label ? 'status' : undefined"
  />
</template>

<script setup>
/**
 * UiSpinner — a spinning icon for loading and in-progress states.
 *
 * The same glyph `UiButton` shows while loading, pulled out as a standalone
 * primitive so anything can signal work in progress without reaching for a
 * button or hand-rolling `animate-spin`. Colour is inherited (`text-*`), exactly
 * like `UiIcon`, so a spinner tints to match whatever surrounds it.
 *
 * By default it is decorative and hidden from assistive technology, which is
 * right when a nearby label already says what is happening ("Saving…" next to
 * it). Give it a `label` and it becomes a live `role="status"` region that
 * announces on its own — use that when the spinner is the only thing on screen.
 *
 * @example Inline, decorative
 * <UiSpinner />
 *
 * @example Larger, tinted, and self-announcing
 * <UiSpinner size="lg" label="Syncing" class="text-primary-600 dark:text-primary-400" />
 */
import { computed } from 'vue'
import UiIcon from '../icons/Icon.vue'

const props = defineProps({
  /**
   * Diameter of the spinner.
   * @type {string}
   * @default 'md'
   * @values 'xs' | 'sm' | 'md' | 'lg' | 'xl'
   */
  size: { type: String, default: 'md' },

  /**
   * Accessible label. When set, the spinner is announced as a live status
   * region; when omitted, it is hidden from assistive technology as decorative.
   * @type {string}
   * @default ''
   */
  label: { type: String, default: '' },

  /**
   * MDI icon to spin. The default is the same one `UiButton` uses; pass another
   * (e.g. `'mdi:sync'`) for a different look.
   * @type {string}
   * @default 'mdi:loading'
   */
  icon: { type: String, default: 'mdi:loading' },
})

const SIZES = {
  xs: 'w-3 h-3',
  sm: 'w-3.5 h-3.5',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
  xl: 'w-8 h-8',
}

const sizeClass = computed(() => SIZES[props.size] || SIZES.md)
</script>

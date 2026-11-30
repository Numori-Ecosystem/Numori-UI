<template>
  <div v-if="variant === 'text'" :class="['flex flex-col', gapClass]" v-bind="a11yAttrs">
    <span v-if="label" class="sr-only">{{ label }}</span>
    <div
      v-for="line in lines"
      :key="line"
      :class="[baseClass, 'h-3 rounded-md', line === lines && lines > 1 ? 'w-3/5' : 'w-full']"
      aria-hidden="true"
    />
  </div>
  <div v-else :class="[baseClass, shapeClass]" v-bind="a11yAttrs">
    <span v-if="label" class="sr-only">{{ label }}</span>
  </div>
</template>

<script setup>
/**
 * UiSkeleton — a placeholder shaped like the content that is about to load.
 *
 * Three shapes: `text` (one or more lines, the last one shorter), `rect` and
 * `circle`. Size the shape with ordinary classes — `class="h-24 w-full"`, or
 * `class="size-9"` for an avatar-sized circle.
 *
 * The shimmer is a gentle pulse and stops for anyone who prefers reduced
 * motion. Skeletons are decorative (`aria-hidden`) by default; give one a
 * `label` and it becomes a polite status message instead, so a screen reader
 * hears "Loading messages" once rather than nothing at all. Label one
 * skeleton per region, not every line.
 *
 * @example A message row while it loads
 * <div class="flex items-center gap-3">
 *   <UiSkeleton variant="circle" class="size-9" />
 *   <UiSkeleton :lines="2" class="flex-1" />
 * </div>
 *
 * @example Announced to screen readers
 * <UiSkeleton variant="rect" class="h-40" label="Loading message" />
 */
import { computed } from 'vue'

const props = defineProps({
  /**
   * Shape of the placeholder.
   * @type {string}
   * @default 'text'
   * @values 'text' | 'rect' | 'circle'
   */
  variant: { type: String, default: 'text' },
  /**
   * Number of lines for `variant="text"`.
   * @type {number}
   * @default 1
   */
  lines: { type: Number, default: 1 },
  /**
   * Spacing between text lines.
   * @type {string}
   * @default 'md'
   * @values 'sm' | 'md' | 'lg'
   */
  gap: { type: String, default: 'md' },
  /**
   * Pulse while waiting. Always off under `prefers-reduced-motion`.
   * @type {boolean}
   * @default true
   */
  animated: { type: Boolean, default: true },
  /**
   * Announce the placeholder as a loading status with this text. Empty keeps
   * it hidden from assistive technology.
   * @type {string}
   * @default ''
   */
  label: { type: String, default: '' },
})

const baseClass = computed(() =>
  [
    'block bg-gray-200 dark:bg-gray-800',
    props.animated ? 'animate-pulse motion-reduce:animate-none' : '',
  ].join(' '),
)

const shapeClass = computed(() => (props.variant === 'circle' ? 'rounded-full' : 'rounded-lg'))

const gapClass = computed(() => ({ sm: 'gap-1.5', md: 'gap-2', lg: 'gap-3' })[props.gap] ?? 'gap-2')

const a11yAttrs = computed(() =>
  props.label ? { role: 'status', 'aria-live': 'polite' } : { 'aria-hidden': 'true' },
)
</script>

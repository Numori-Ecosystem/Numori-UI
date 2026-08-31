<template>
  <span class="inline-flex items-center justify-center" :class="mergedClasses" v-bind="restAttrs">
    <UiIcon :name="icon" :class="iconSizeClass" aria-hidden="true" />
  </span>
</template>

<script setup>
/**
 * UiIconTile — a small rounded, tinted tile holding a single icon: the motif
 * that stands in for a product logo or marks a feature next to a heading.
 *
 * Decorative by default — the icon is `aria-hidden`, on the assumption that a
 * label sits next to it in text. The tint uses the design system's semantic
 * colours; for a colour outside that set (a Tailwind palette, say) pass the
 * `bg-*`/`text-*` classes directly and they override the built-in tint via
 * `tailwind-merge`.
 *
 * @example Primary feature tile
 * <UiIconTile icon="mdi:shield-lock-outline" />
 *
 * @example Large product mark in a custom colour
 * <UiIconTile icon="mdi:note-text-outline" size="lg" class="bg-sky-100 text-sky-700" />
 *
 * @example Success tile
 * <UiIconTile icon="mdi:check" color="success" size="sm" />
 */
import { computed, useAttrs } from 'vue'
import { twMerge } from 'tailwind-merge'
import UiIcon from '../icons/Icon.vue'

const props = defineProps({
  /**
   * MDI icon name.
   * @type {string}
   */
  icon: { type: String, required: true },

  /**
   * Tint colour from the semantic palette.
   * @type {string}
   * @default 'primary'
   * @values 'primary' | 'gray' | 'success' | 'warning' | 'error' | 'blue'
   */
  color: { type: String, default: 'primary' },

  /**
   * Tile size (the radius scales with it).
   * @type {string}
   * @default 'md'
   * @values 'sm' | 'md' | 'lg' | 'xl'
   */
  size: { type: String, default: 'md' },
})

const sizeClass = computed(
  () =>
    ({
      sm: 'size-9 rounded-lg',
      md: 'size-11 rounded-xl',
      lg: 'size-14 rounded-2xl',
      xl: 'size-16 rounded-2xl',
    })[props.size] ?? 'size-11 rounded-xl',
)

const iconSizeClass = computed(
  () =>
    ({
      sm: 'size-5',
      md: 'size-6',
      lg: 'size-8',
      xl: 'size-9',
    })[props.size] ?? 'size-6',
)

const colorClass = computed(
  () =>
    ({
      primary: 'bg-primary-100 text-primary-700 dark:bg-primary-400/15 dark:text-primary-300',
      gray: 'bg-gray-100 text-gray-700 dark:bg-gray-700/60 dark:text-gray-200',
      success: 'bg-success-100 text-success-700 dark:bg-success-400/15 dark:text-success-300',
      warning: 'bg-warning-100 text-warning-700 dark:bg-warning-400/15 dark:text-warning-300',
      error: 'bg-error-100 text-error-700 dark:bg-error-400/15 dark:text-error-300',
      blue: 'bg-blue-100 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300',
    })[props.color] ??
    'bg-primary-100 text-primary-700 dark:bg-primary-400/15 dark:text-primary-300',
)

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
const restAttrs = computed(() => {
  const { class: _class, ...rest } = attrs
  return rest
})

// External classes merge last so a caller's `bg-*`/`text-*` (e.g. a Tailwind
// palette outside the semantic set) overrides the built-in tint rather than
// colliding with it.
const mergedClasses = computed(() => twMerge(sizeClass.value, colorClass.value, attrs.class))
</script>

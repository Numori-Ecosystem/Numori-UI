<template>
  <!-- Circular avatar container with an image, initials or a fallback icon -->
  <div
    class="rounded-full flex items-center justify-center overflow-hidden shrink-0"
    :class="[sizeClass, bgClass, ringClass]"
    :role="showImage ? undefined : 'img'"
    :aria-label="showImage ? undefined : alt"
  >
    <img
      v-if="showImage"
      ref="imgRef"
      :src="src"
      :alt="alt"
      class="w-full h-full object-cover"
      @error="failed = true"
    />
    <span
      v-else-if="shownInitials"
      class="font-semibold leading-none tracking-tight select-none"
      :class="textSizeClass"
      aria-hidden="true"
      >{{ shownInitials }}</span
    >
    <UiIcon v-else :name="fallbackIcon" :class="iconSizeClass" aria-hidden="true" />
  </div>
</template>

<script setup>
/**
 * UiAvatar — Circular avatar component displaying an image, initials or a fallback icon.
 *
 * When a `src` URL is provided, renders a cover-fit image; if the image fails
 * to load, it falls back rather than showing a broken-image glyph. Without an
 * image it shows `initials` (at most two characters, upper-cased), and without
 * those a configurable fallback icon, on a colored background. Supports five
 * sizes, two color themes for the fallback state, and an optional ring border.
 *
 * Without an image the avatar is exposed as `role="img"` named by `alt`, so
 * pass the person's name there rather than the default.
 *
 * @example Image avatar
 * <UiAvatar src="/img/user.jpg" alt="Jane Doe" size="lg" />
 *
 * @example Initials
 * <UiAvatar initials="JD" alt="Jane Doe" />
 *
 * @example Fallback icon avatar with ring
 * <UiAvatar size="md" color="primary" ring />
 *
 * @example Small gray avatar with custom icon
 * <UiAvatar size="sm" color="gray" fallback-icon="mdi:account-group" />
 */
import { computed, onMounted, ref, watch } from 'vue'
import UiIcon from '../icons/Icon.vue'

const props = defineProps({
  /**
   * Image source URL. When empty (or it fails to load), initials or the
   * fallback icon are shown.
   * @type {string}
   * @default ''
   */
  src: { type: String, default: '' },
  /**
   * Alt text for the avatar image (accessibility), and the accessible name
   * when initials or the icon are shown.
   * @type {string}
   * @default 'Avatar'
   */
  alt: { type: String, default: 'Avatar' },
  /**
   * Initials shown when there is no image. Trimmed to two characters and
   * upper-cased.
   * @type {string}
   * @default ''
   */
  initials: { type: String, default: '' },
  /**
   * Avatar size controlling width, height, and icon dimensions.
   * @type {string}
   * @default 'md'
   * @values 'xs' (24px) | 'sm' (32px) | 'md' (36px) | 'lg' (48px) | 'xl' (64px)
   */
  size: { type: String, default: 'md' },
  /**
   * MDI icon name used when there is neither an image nor initials.
   * @type {string}
   * @default 'mdi:account'
   */
  fallbackIcon: { type: String, default: 'mdi:account' },
  /**
   * Background color theme for the fallback icon state.
   * @type {string}
   * @default 'primary'
   * @values 'primary' | 'gray'
   */
  color: { type: String, default: 'primary' },
  /**
   * Show a ring border around the avatar for emphasis.
   * @type {boolean}
   * @default false
   */
  ring: { type: Boolean, default: false },
})

// A failed load falls back to initials or the icon; a new src retries.
const failed = ref(false)
const imgRef = ref(null)
watch(
  () => props.src,
  () => (failed.value = false),
)
// Server-rendered images can fail before hydration attaches `@error`, so the
// event is never seen. Check once on mount for an image that already failed.
onMounted(() => {
  const img = imgRef.value
  if (img && img.complete && img.naturalWidth === 0) failed.value = true
})
const showImage = computed(() => !!props.src && !failed.value)

const shownInitials = computed(() => [...props.initials.trim()].slice(0, 2).join('').toUpperCase())

const sizeClass = computed(() => {
  const map = { xs: 'w-6 h-6', sm: 'w-8 h-8', md: 'w-9 h-9', lg: 'w-12 h-12', xl: 'w-16 h-16' }
  return map[props.size] || map.md
})

const iconSizeClass = computed(() => {
  const map = { xs: 'w-3 h-3', sm: 'w-4 h-4', md: 'w-5 h-5', lg: 'w-6 h-6', xl: 'w-8 h-8' }
  return map[props.size] || map.md
})

const textSizeClass = computed(() => {
  const map = { xs: 'text-[10px]', sm: 'text-xs', md: 'text-sm', lg: 'text-base', xl: 'text-xl' }
  return map[props.size] || map.md
})

// Only apply background color when not showing an image
const bgClass = computed(() => {
  if (showImage.value) return ''
  const map = {
    primary: 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400',
    gray: 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400',
  }
  return map[props.color] || map.primary
})

const ringClass = computed(() =>
  props.ring ? 'ring-2 ring-primary-200 dark:ring-primary-800 shadow-sm' : '',
)
</script>

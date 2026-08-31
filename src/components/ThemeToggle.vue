<template>
  <UiButton
    variant="ghost"
    color="gray"
    icon-only
    :title="label"
    :aria-label="label"
    class="group"
    @click="emit('toggle')"
  >
    <!--
      The two glyphs occupy the same grid cell and cross-fade with a quarter
      turn, so flipping the theme reads as one control turning over rather than
      an icon being swapped out.
    -->
    <span class="grid size-5 place-items-center">
      <UiIcon
        name="mdi:weather-sunny"
        class="col-start-1 row-start-1 size-5 transition-all duration-300"
        :class="isDark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'"
      />
      <UiIcon
        name="mdi:weather-night"
        class="col-start-1 row-start-1 size-5 transition-all duration-300"
        :class="isDark ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'"
      />
    </span>
  </UiButton>
</template>

<script setup>
/**
 * UiThemeToggle — an icon button that flips between light and dark.
 *
 * Deliberately presentational and stateless. Numori UI's dark mode is a `.dark`
 * class on `<html>`, but *how* that class gets toggled and persisted is the
 * host's decision — `@nuxtjs/color-mode`, VueUse's `useDark`, or two hand-written
 * lines. So this component owns none of that: it takes the current state as
 * `isDark` and emits `toggle`, and the parent does the flip.
 *
 * Because it is icon-only it carries both `title` (for pointer users) and
 * `aria-label` (an icon has no accessible name otherwise), both from `label`.
 * The sun and moon share one grid cell and cross-fade with a rotation.
 *
 * Under SSR the rendered theme is not known until the client reads the stored
 * preference, so wrap it in whatever your framework uses to defer to the client
 * (Nuxt's `<ClientOnly>`, for instance) if you render on the server, to avoid a
 * hydration mismatch on the icon.
 *
 * @example With @nuxtjs/color-mode
 * <script setup>
 * const colorMode = useColorMode()
 * const isDark = computed(() => colorMode.value === 'dark')
 * const toggle = () => { colorMode.preference = isDark.value ? 'light' : 'dark' }
 * <\/script>
 *
 * <UiThemeToggle :is-dark="isDark" :label="isDark ? 'Switch to light' : 'Switch to dark'"
 *   @toggle="toggle" />
 */
import UiButton from './Button.vue'
import UiIcon from '../icons/Icon.vue'

defineProps({
  /**
   * Whether the dark theme is currently active. Drives which glyph is shown.
   * @type {boolean}
   * @default false
   */
  isDark: { type: Boolean, default: false },

  /**
   * Accessible name and hover tooltip. Should describe the action the control
   * performs, e.g. "Switch to dark mode".
   * @type {string}
   * @default 'Toggle theme'
   */
  label: { type: String, default: 'Toggle theme' },
})

const emit = defineEmits(['toggle'])
</script>

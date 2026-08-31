<template>
  <Teleport to="body">
    <div
      class="fixed left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2 pointer-events-none"
      :class="positionClass"
    >
      <TransitionGroup
        enter-active-class="transition-all duration-250 ease-out"
        enter-from-class="opacity-0 -translate-y-3 scale-95"
        enter-to-class="opacity-100 translate-y-0 scale-100"
        leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 translate-y-0 scale-100"
        leave-to-class="opacity-0 -translate-y-1 scale-95"
      >
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg text-sm font-medium backdrop-blur-xs"
          :class="toastClass(toast.type)"
          role="status"
        >
          <UiIcon v-if="toast.icon" :name="toast.icon" class="w-4 h-4 shrink-0" />
          <span>{{ toast.message }}</span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup>
/**
 * UiToast — a stack of transient, self-dismissing messages.
 *
 * The presentational half of a toast system: it renders and animates a list of
 * messages, teleported to `<body>` so it floats above everything and clear of
 * any parent's `overflow` or stacking context. Owning the list — adding a toast,
 * timing it out, removing it — is the app's job, because *when* something is
 * worth announcing is application logic, not layout. Hand it a reactive array
 * and mutate that array; the enter/leave transitions handle the rest.
 *
 * Each entry is `{ id, message, type?, icon? }`. `id` must be stable and unique
 * (it keys the transition); `type` picks the colour and defaults to a neutral
 * dark pill; `icon` is optional and drawn through `UiIcon`.
 *
 * The container does not capture pointer events, so it never blocks the UI
 * underneath; only the pills themselves do. Each pill is a `role="status"`, so a
 * screen reader announces it politely without stealing focus.
 *
 * @example
 * <script setup>
 * import { ref } from 'vue'
 * const toasts = ref([])
 * let seq = 0
 * function notify(message, type = 'info') {
 *   const id = ++seq
 *   toasts.value.push({ id, message, type })
 *   setTimeout(() => { toasts.value = toasts.value.filter((t) => t.id !== id) }, 3000)
 * }
 * <\/script>
 *
 * <UiToast :toasts="toasts" />
 * <UiButton @click="notify('Saved', 'success')">Save</UiButton>
 */
import { computed } from 'vue'
import UiIcon from '../icons/Icon.vue'

const props = defineProps({
  /**
   * The messages to show. Each is `{ id, message, type?, icon? }`, where `id`
   * is stable and unique, `type` is one of the values below (default neutral),
   * and `icon` is an optional MDI name.
   * @type {Array<{ id: string|number, message: string, type?: string, icon?: string }>}
   * @default []
   */
  toasts: { type: Array, default: () => [] },

  /**
   * Where the stack anchors on screen.
   * @type {string}
   * @default 'top'
   * @values 'top' | 'bottom'
   */
  position: { type: String, default: 'top' },
})

const positionClass = computed(() => (props.position === 'bottom' ? 'bottom-6' : 'top-6'))

/**
 * Toast colours are drawn from the design tokens (`success`/`warning`/`error`)
 * rather than literal Tailwind palette names, so a rebrand of those ramps
 * carries through here too. Anything unrecognised falls back to a neutral pill.
 * @param {string} type
 */
const toastClass = (type) => {
  switch (type) {
    case 'success':
      return 'bg-success-600/90 text-white dark:bg-success-500/90'
    case 'warning':
      return 'bg-warning-500/90 text-white dark:bg-warning-500/90'
    case 'error':
      return 'bg-error-600/90 text-white dark:bg-error-500/90'
    default:
      return 'bg-gray-800/90 text-white dark:bg-gray-200/90 dark:text-gray-900'
  }
}
</script>

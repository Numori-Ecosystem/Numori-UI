<template>
  <Teleport to="body">
    <div
      class="fixed left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2 pointer-events-none"
      :class="positionClass"
    >
      <TransitionGroup
        enter-active-class="transition-all duration-250 ease-out motion-reduce:transition-none"
        enter-from-class="opacity-0 -translate-y-3 scale-95"
        enter-to-class="opacity-100 translate-y-0 scale-100"
        leave-active-class="transition-all duration-200 ease-in motion-reduce:transition-none"
        leave-from-class="opacity-100 translate-y-0 scale-100"
        leave-to-class="opacity-0 -translate-y-1 scale-95"
      >
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="pointer-events-auto flex items-center gap-2 rounded-xl py-2.5 text-sm font-medium shadow-lg backdrop-blur-xs"
          :class="[
            toastClass(toast.type),
            toast.action || toast.dismissible ? 'pl-4 pr-2' : 'px-4',
          ]"
          role="status"
        >
          <UiIcon v-if="toast.icon" :name="toast.icon" class="w-4 h-4 shrink-0" />
          <span>{{ toast.message }}</span>
          <button
            v-if="toast.action"
            type="button"
            class="-my-1 ml-1 rounded-lg px-2.5 py-1 text-sm font-semibold underline-offset-2 transition-colors hover:bg-white/15 hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current dark:hover:bg-gray-900/10"
            @click="$emit('action', toast)"
          >
            {{ toast.action }}
          </button>
          <button
            v-if="toast.dismissible"
            type="button"
            class="-my-1 inline-flex size-7 items-center justify-center rounded-lg opacity-80 transition hover:bg-white/15 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current dark:hover:bg-gray-900/10"
            :aria-label="dismissLabel"
            @click="$emit('dismiss', toast)"
          >
            <UiIcon name="mdi:close" class="w-4 h-4" />
          </button>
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
 * Each entry is `{ id, message, type?, icon?, action?, dismissible? }`. `id`
 * must be stable and unique (it keys the transition); `type` picks the colour
 * and defaults to a neutral dark pill; `icon` is optional and drawn through
 * `UiIcon`. `action` is the label of one button — "Undo", typically — and
 * clicking it emits `action` with the toast; `dismissible` adds a close
 * button that emits `dismiss`. Keep toasts with an action on screen long
 * enough to reach (five seconds or more), and offer the same command from the
 * keyboard elsewhere: a toast is never the only way to do something.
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
 *
 * @example With an undo action
 * <UiToast
 *   :toasts="[{ id: 1, message: 'Moved to Archive', icon: 'mdi:archive-outline', action: 'Undo' }]"
 *   @action="(toast) => undo(toast.id)"
 * />
 *
 * @emits {object} action — The toast's action button was pressed (the toast).
 * @emits {object} dismiss — The toast's close button was pressed (the toast).
 */
import { computed } from 'vue'
import UiIcon from '../icons/Icon.vue'

const props = defineProps({
  /**
   * The messages to show. Each is `{ id, message, type?, icon?, action?,
   * dismissible? }`, where `id` is stable and unique, `type` is one of the
   * values below (default neutral), `icon` is an optional MDI name, `action`
   * labels a button, and `dismissible` adds a close button.
   * @type {Array<{ id: string|number, message: string, type?: string, icon?: string, action?: string, dismissible?: boolean }>}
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
  /**
   * Accessible name of the close button on dismissible toasts.
   * @type {string}
   * @default 'Dismiss'
   */
  dismissLabel: { type: String, default: 'Dismiss' },
})

defineEmits(['action', 'dismiss'])

const positionClass = computed(() =>
  props.position === 'bottom' ? 'bottom-[max(1.5rem,env(safe-area-inset-bottom))]' : 'top-6',
)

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

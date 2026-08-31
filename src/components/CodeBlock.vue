<template>
  <div class="group relative">
    <div
      v-if="label"
      class="flex items-center justify-between rounded-t-xl border border-b-0 border-gray-200 bg-gray-50 px-4 py-2 text-xs font-medium text-gray-500 dark:border-gray-700 dark:bg-gray-800/60 dark:text-gray-400"
    >
      <span>{{ label }}</span>
    </div>

    <button
      type="button"
      class="absolute right-2 z-10 inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white/80 px-2.5 py-1.5 text-xs font-medium text-gray-600 opacity-0 backdrop-blur transition-all hover:bg-white hover:text-gray-900 focus-visible:opacity-100 group-hover:opacity-100 dark:border-gray-700 dark:bg-gray-800/80 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-gray-100"
      :class="label ? 'top-11' : 'top-2'"
      :aria-label="copied ? copiedLabel : copyLabel"
      @click="copy"
    >
      <UiIcon
        :name="copied ? 'mdi:check' : 'mdi:content-copy'"
        class="size-3.5"
        :class="copied ? 'text-success-600 dark:text-success-400' : ''"
      />
      {{ copied ? copiedLabel : copyLabel }}
    </button>

    <pre
      class="overflow-x-auto border border-gray-200 bg-gray-950 p-4 text-[13px] leading-relaxed text-gray-100 dark:border-gray-700"
      :class="label ? 'rounded-b-xl' : 'rounded-xl'"
    ><code>{{ code }}</code></pre>
  </div>
</template>

<script setup>
/**
 * UiCodeBlock — a static, copyable code snippet.
 *
 * For code that documents itself rather than runs: install commands, config,
 * import statements. A copy button fades in on hover or keyboard focus, so it
 * stays out of the way while reading and confirms with a tick for a moment after
 * a successful copy. An optional `label` renders a filename/language caption
 * across the top.
 *
 * The copy uses the async Clipboard API and fails silently if it is
 * unavailable (an insecure context, or permission denied) — a docs snippet
 * should never throw because the clipboard was blocked. The button's labels are
 * props rather than fixed strings so the component carries no baked-in language.
 *
 * @example
 * <UiCodeBlock label="Terminal" code="npm install numori-ui" />
 *
 * @example Localised button labels
 * <UiCodeBlock :code="snippet" :copy-label="$t('ui.copy')" :copied-label="$t('ui.copied')" />
 */
import { ref } from 'vue'
import UiIcon from '../icons/Icon.vue'

const props = defineProps({
  /**
   * The snippet text.
   * @type {string}
   */
  code: { type: String, required: true },

  /**
   * Optional filename/language caption shown above the block.
   * @type {string}
   * @default ''
   */
  label: { type: String, default: '' },

  /**
   * Label for the copy button in its resting state.
   * @type {string}
   * @default 'Copy'
   */
  copyLabel: { type: String, default: 'Copy' },

  /**
   * Label shown briefly after a successful copy.
   * @type {string}
   * @default 'Copied'
   */
  copiedLabel: { type: String, default: 'Copied' },
})

const copied = ref(false)

async function copy() {
  try {
    await navigator.clipboard.writeText(props.code)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1600)
  } catch {
    // Clipboard unavailable (insecure context or denied permission); ignore
    // rather than throw for a snippet whose whole job is to sit there and read.
  }
}
</script>

<template>
  <div :class="mergedClasses" v-bind="restAttrs">
    <span
      class="min-w-0 flex-1 px-3 text-gray-800 select-all dark:text-gray-200"
      :class="[
        size === 'sm' ? 'py-1.5 text-xs' : 'py-2 text-sm',
        mono ? 'font-mono' : '',
        wrap ? 'break-all whitespace-pre-wrap' : 'truncate',
        masked ? 'tracking-widest text-gray-500 select-none dark:text-gray-400' : '',
      ]"
      :aria-label="masked ? hiddenLabel : undefined"
      >{{ masked ? mask : value }}</span
    >

    <button
      v-if="secret"
      type="button"
      :class="buttonClass"
      :aria-label="masked ? revealLabel : hideLabel"
      :aria-pressed="masked ? 'false' : 'true'"
      @click="toggleReveal"
    >
      <UiIcon :name="masked ? 'mdi:eye-outline' : 'mdi:eye-off-outline'" class="size-4" />
    </button>

    <button
      type="button"
      :class="buttonClass"
      :aria-label="copied ? copiedLabel : copyLabel"
      @click="copy"
    >
      <UiIcon
        :name="copied ? 'mdi:check' : 'mdi:content-copy'"
        class="size-4"
        :class="copied ? 'text-success-600 dark:text-success-400' : ''"
      />
      <span v-if="showCopyText" class="hidden sm:inline">{{
        copied ? copiedLabel : copyLabel
      }}</span>
    </button>
  </div>
</template>

<script setup>
/**
 * UiCopyField — a read-only value with a copy button, and optional masking for
 * secrets.
 *
 * For connect URLs, ids, API keys and generated secrets. With `secret`, the
 * value is masked until revealed and the real text is not in the DOM while it
 * is masked, so a screen share or a screenshot does not leak it. Copying works
 * either way.
 *
 * Copy uses the async Clipboard API and fails silently when unavailable (an
 * insecure context or denied permission). Every label is a prop, so nothing
 * is baked into one language.
 *
 * @example
 * <UiFormField label="Connect URL">
 *   <UiCopyField value="wss://crdt.numori.app/notes" />
 * </UiFormField>
 *
 * @example A secret shown once
 * <UiCopyField :value="signingKey" secret @copy="markCopied" />
 *
 * @emits {string} copy — The value was copied.
 * @emits {boolean} update:revealed — The secret was revealed or hidden.
 */
import { computed, ref, watch } from 'vue'
import UiIcon from '../icons/Icon.vue'
import { useMergedClasses } from '../composables/useMergedClasses.js'

const props = defineProps({
  /**
   * The text to show and copy.
   * @type {string}
   */
  value: { type: String, required: true },

  /**
   * Mask the value until revealed.
   * @type {boolean}
   * @default false
   */
  secret: { type: Boolean, default: false },

  /**
   * Revealed state of a secret, for `v-model:revealed`.
   * @type {boolean}
   * @default false
   */
  revealed: { type: Boolean, default: false },

  /**
   * Monospace text.
   * @type {boolean}
   * @default true
   */
  mono: { type: Boolean, default: true },

  /**
   * Wrap long values onto several lines instead of truncating.
   * @type {boolean}
   * @default false
   */
  wrap: { type: Boolean, default: false },

  /**
   * Control size.
   * @type {string}
   * @default 'md'
   * @values 'sm' | 'md'
   */
  size: { type: String, default: 'md' },

  /**
   * Show the copy label beside the icon (from `sm` up).
   * @type {boolean}
   * @default false
   */
  showCopyText: { type: Boolean, default: false },

  /** @type {string} @default 'Copy' */
  copyLabel: { type: String, default: 'Copy' },
  /** @type {string} @default 'Copied' */
  copiedLabel: { type: String, default: 'Copied' },
  /** @type {string} @default 'Reveal' */
  revealLabel: { type: String, default: 'Reveal' },
  /** @type {string} @default 'Hide' */
  hideLabel: { type: String, default: 'Hide' },
  /** Accessible text read in place of a masked value. @type {string} @default 'Hidden value' */
  hiddenLabel: { type: String, default: 'Hidden value' },
})

const emit = defineEmits(['copy', 'update:revealed'])

defineOptions({ inheritAttrs: false })

const isRevealed = ref(props.revealed)
watch(
  () => props.revealed,
  (value) => {
    isRevealed.value = value
  },
)

const masked = computed(() => props.secret && !isRevealed.value)
const mask = computed(() => '•'.repeat(Math.min(Math.max(props.value.length, 8), 24)))

function toggleReveal() {
  isRevealed.value = !isRevealed.value
  emit('update:revealed', isRevealed.value)
}

const copied = ref(false)
let timer = null

async function copy() {
  try {
    await navigator.clipboard.writeText(props.value)
    copied.value = true
    emit('copy', props.value)
    clearTimeout(timer)
    timer = setTimeout(() => {
      copied.value = false
    }, 1600)
  } catch {
    // Clipboard unavailable; the value is still selectable by hand.
  }
}

const buttonClass =
  'inline-flex shrink-0 items-center gap-1.5 border-l border-gray-200 px-3 text-xs font-medium text-gray-600 transition-colors hover:bg-white hover:text-gray-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-500 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-gray-100'

const { mergedClasses, restAttrs } = useMergedClasses(
  'flex w-full min-w-0 items-stretch overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/60',
)
</script>

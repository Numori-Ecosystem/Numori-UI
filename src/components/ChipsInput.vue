<template>
  <div ref="rootRef" class="relative">
    <div
      class="flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-lg border bg-white px-2 py-1.5 transition-colors dark:bg-gray-800"
      :class="[
        focused
          ? 'border-primary-500 ring-2 ring-primary-500/30'
          : 'border-gray-300 dark:border-gray-600',
        disabled ? 'pointer-events-none opacity-60' : 'cursor-text',
      ]"
      @click="inputRef?.focus()"
    >
      <span
        v-for="(chip, index) in modelValue"
        :key="keyOf(chip, index)"
        class="inline-flex max-w-full items-center gap-1 rounded-md py-0.5 pr-1 pl-2 text-sm"
        :class="
          isValid(chip)
            ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100'
            : 'bg-error-50 text-error-700 ring-1 ring-error-300 dark:bg-error-500/15 dark:text-error-200 dark:ring-error-500/40'
        "
        :title="titleOf(chip)"
      >
        <span class="truncate">{{ labelOf(chip) }}</span>
        <span v-if="!isValid(chip)" class="sr-only">{{ invalidLabel }}</span>
        <button
          v-if="!disabled"
          type="button"
          tabindex="-1"
          class="inline-flex size-5 shrink-0 items-center justify-center rounded text-current opacity-60 hover:bg-gray-200 hover:opacity-100 dark:hover:bg-gray-600"
          :aria-label="removeLabel.replace('{chip}', labelOf(chip))"
          @click.stop="remove(index)"
        >
          <UiIcon name="mdi:close" class="size-3.5" />
        </button>
      </span>
      <input
        :id="inputId"
        ref="inputRef"
        v-model="text"
        type="text"
        role="combobox"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        :inputmode="inputmode"
        :placeholder="modelValue.length ? '' : placeholder"
        :disabled="disabled"
        :aria-label="label || undefined"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-controls="listId"
        :aria-activedescendant="open && active >= 0 ? `${listId}-${active}` : undefined"
        aria-autocomplete="list"
        class="min-w-24 flex-1 bg-transparent px-1 py-0.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-gray-100"
        @focus="focused = true"
        @blur="onBlur"
        @keydown="onKeydown"
        @paste="onPaste"
      />
    </div>

    <ul
      v-show="open"
      :id="listId"
      role="listbox"
      :aria-label="label || undefined"
      class="absolute inset-x-0 top-full z-50 mt-1 max-h-64 overflow-y-auto py-1"
      :class="MENU_PANEL_CLASS"
    >
      <li
        v-for="(item, index) in suggestions"
        :id="`${listId}-${index}`"
        :key="keyOf(item, index)"
        role="option"
        :aria-selected="index === active ? 'true' : 'false'"
        class="flex cursor-pointer flex-col px-3 py-1.5 text-sm"
        :class="
          index === active
            ? 'bg-primary-50 text-primary-800 dark:bg-primary-400/15 dark:text-primary-100'
            : 'text-gray-700 dark:text-gray-200'
        "
        @mousedown.prevent="choose(item)"
        @mouseenter="active = index"
      >
        <slot name="suggestion" :item="item" :active="index === active">
          <span class="truncate font-medium">{{ labelOf(item) }}</span>
          <span v-if="detailOf(item)" class="truncate text-xs text-gray-500 dark:text-gray-400">{{
            detailOf(item)
          }}</span>
        </slot>
      </li>
    </ul>
  </div>
</template>

<script setup>
/**
 * UiChipsInput — a text field that turns what you type into chips: email
 * recipients, tags, labels.
 *
 * Typing a separator (comma, semicolon or Enter by default), Tab, or leaving
 * the field turns the text into a chip; pasting a list ("Ana <ana@x.com>,
 * ben@y.com") makes one chip per entry. Backspace in an empty field removes
 * the last chip. Chips that fail `validate` stay, marked as invalid, so a typo
 * is visible rather than silently dropped.
 *
 * Suggestions follow the WAI-ARIA combobox pattern: give `suggest` a
 * function that receives the current text and returns (or resolves to) a
 * list; Up and Down move through it, Enter or Tab picks, Escape closes it.
 * Results from an older query are ignored if a newer one has started.
 *
 * Chips can be strings or objects. For objects, supply `chipLabel` (and
 * optionally `chipDetail` and `chipKey`) and `parse`, which turns typed text
 * into a chip (or null to reject it).
 *
 * @example Recipients
 * <UiChipsInput
 *   v-model="to"
 *   label="To"
 *   :parse="parseAddress"
 *   :validate="(c) => /@/.test(c.address)"
 *   :suggest="findContacts"
 *   :chip-label="(c) => c.name || c.address"
 *   :chip-detail="(c) => c.address"
 *   :chip-key="(c) => c.address"
 * />
 *
 * @example Plain tags
 * <UiChipsInput v-model="tags" label="Tags" placeholder="Add a tag" />
 *
 * @emits {Array} update:modelValue — The chips changed.
 * @emits {object} add — A chip was added.
 * @emits {object} remove — A chip was removed.
 *
 * @slot suggestion — One suggestion row. Scope: `{ item, active }`.
 */
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue'
import UiIcon from '../icons/Icon.vue'
import { MENU_PANEL_CLASS } from '../internal/menu.js'

const props = defineProps({
  /**
   * The chips.
   * @type {Array<string | object>}
   * @default []
   */
  modelValue: { type: Array, default: () => [] },
  /**
   * Turn typed text into a chip, or null to reject it.
   * @type {(text: string) => string | object | null}
   * @default trimmed text
   */
  parse: { type: Function, default: (text) => text.trim() || null },
  /**
   * Whether a chip is valid. Invalid chips are kept and marked.
   * @type {(chip: string | object) => boolean}
   * @default () => true
   */
  validate: { type: Function, default: () => true },
  /**
   * Suggestions for the current text (may return a promise).
   * @type {(text: string) => Array | Promise<Array>}
   * @default null
   */
  suggest: { type: Function, default: null },
  /**
   * Label for a chip or suggestion.
   * @type {(chip: string | object) => string}
   */
  chipLabel: { type: Function, default: (chip) => String(chip) },
  /**
   * Secondary text for a suggestion (and a chip's tooltip).
   * @type {(chip: string | object) => string}
   */
  chipDetail: { type: Function, default: () => '' },
  /**
   * Identity of a chip, for de-duplication and keys.
   * @type {(chip: string | object) => string}
   */
  chipKey: { type: Function, default: (chip) => String(chip).toLowerCase() },
  /**
   * Characters that finish a chip as you type.
   * @type {string[]}
   * @default [',', ';']
   */
  separators: { type: Array, default: () => [',', ';'] },
  /**
   * Accessible name of the field.
   * @type {string}
   * @default ''
   */
  label: { type: String, default: '' },
  /**
   * Shown while there are no chips.
   * @type {string}
   * @default ''
   */
  placeholder: { type: String, default: '' },
  /**
   * Virtual keyboard hint.
   * @type {string}
   * @default 'text'
   */
  inputmode: { type: String, default: 'text' },
  /**
   * Accessible name of each chip's remove button; `{chip}` is replaced.
   * @type {string}
   * @default 'Remove {chip}'
   */
  removeLabel: { type: String, default: 'Remove {chip}' },
  /**
   * Read after an invalid chip.
   * @type {string}
   * @default 'invalid'
   */
  invalidLabel: { type: String, default: 'invalid' },
  /**
   * The id of the text field, so a `<label for>` (or UiFormField) can name it.
   * @type {string}
   * @default ''
   */
  id: { type: String, default: '' },
  /**
   * Disable the field.
   * @type {boolean}
   * @default false
   */
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'add', 'remove'])

const baseId = useId()
const inputId = computed(() => props.id || `${baseId}-input`)
const listId = `${baseId}-list`
const rootRef = ref(null)
const inputRef = ref(null)
const text = ref('')
const focused = ref(false)
const suggestions = ref([])
const active = ref(-1)
const open = computed(() => focused.value && suggestions.value.length > 0)

const labelOf = (chip) => props.chipLabel(chip)
const detailOf = (chip) => props.chipDetail(chip)
const keyOf = (chip, index) => props.chipKey(chip) ?? index
const isValid = (chip) => props.validate(chip)
const titleOf = (chip) => detailOf(chip) || labelOf(chip)

// ── Adding and removing ──
function add(entries) {
  const existing = new Set(props.modelValue.map((c) => props.chipKey(c)))
  const added = []
  for (const entry of entries) {
    const chip = typeof entry === 'string' ? props.parse(entry) : entry
    if (chip === null || chip === undefined || chip === '') continue
    const key = props.chipKey(chip)
    if (existing.has(key)) continue
    existing.add(key)
    added.push(chip)
  }
  if (!added.length) return
  emit('update:modelValue', [...props.modelValue, ...added])
  for (const chip of added) emit('add', chip)
}

function remove(index) {
  const chip = props.modelValue[index]
  const next = props.modelValue.slice()
  next.splice(index, 1)
  emit('update:modelValue', next)
  emit('remove', chip)
}

/**
 * Split a pasted or typed list on separators, but not inside quotes or angle
 * brackets, so `"Smith, Ana" <ana@x.com>` stays one entry.
 */
function splitList(value) {
  const parts = []
  let current = ''
  let quoted = false
  let angled = false
  for (const char of value) {
    if (char === '"') quoted = !quoted
    else if (char === '<') angled = true
    else if (char === '>') angled = false
    if (!quoted && !angled && (props.separators.includes(char) || char === '\n')) {
      parts.push(current)
      current = ''
    } else {
      current += char
    }
  }
  parts.push(current)
  return parts.map((p) => p.trim()).filter(Boolean)
}

function commitText() {
  if (!text.value.trim()) return false
  add(splitList(text.value))
  text.value = ''
  suggestions.value = []
  return true
}

function choose(item) {
  add([item])
  text.value = ''
  suggestions.value = []
  active.value = -1
  inputRef.value?.focus()
}

// ── Suggestions ──
let generation = 0
let debounce = null
watch(text, (value) => {
  // A separator typed at the end finishes the chip.
  if (value && props.separators.includes(value.at(-1))) {
    const before = value.slice(0, -1)
    if (splitList(before).length) {
      text.value = before
      commitText()
      return
    }
  }
  clearTimeout(debounce)
  if (!props.suggest || !value.trim()) {
    suggestions.value = []
    active.value = -1
    return
  }
  const mine = ++generation
  debounce = setTimeout(async () => {
    const result = await props.suggest(value.trim())
    if (mine !== generation) return
    const taken = new Set(props.modelValue.map((c) => props.chipKey(c)))
    suggestions.value = (result ?? []).filter((item) => !taken.has(props.chipKey(item)))
    active.value = suggestions.value.length ? 0 : -1
  }, 120)
})
onBeforeUnmount(() => clearTimeout(debounce))

// ── Keyboard ──
function onKeydown(event) {
  if (event.key === 'ArrowDown' && suggestions.value.length) {
    event.preventDefault()
    active.value = (active.value + 1) % suggestions.value.length
  } else if (event.key === 'ArrowUp' && suggestions.value.length) {
    event.preventDefault()
    active.value = (active.value - 1 + suggestions.value.length) % suggestions.value.length
  } else if (event.key === 'Enter' || (event.key === 'Tab' && text.value.trim())) {
    if (open.value && active.value >= 0) {
      event.preventDefault()
      choose(suggestions.value[active.value])
    } else if (commitText()) {
      event.preventDefault()
    }
  } else if (event.key === 'Escape' && open.value) {
    // Claim the key so an enclosing dialog stays open.
    event.preventDefault()
    suggestions.value = []
  } else if (event.key === 'Backspace' && !text.value && props.modelValue.length) {
    remove(props.modelValue.length - 1)
  }
}

function onPaste(event) {
  const pasted = event.clipboardData?.getData('text') ?? ''
  const parts = splitList(pasted)
  if (parts.length > 1) {
    event.preventDefault()
    add(parts)
  }
}

function onBlur(event) {
  // A click inside the suggestion list is not leaving the field.
  if (rootRef.value?.contains(event.relatedTarget)) return
  focused.value = false
  commitText()
  suggestions.value = []
}

defineExpose({ focus: () => inputRef.value?.focus() })
</script>

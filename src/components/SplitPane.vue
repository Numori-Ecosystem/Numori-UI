<template>
  <div
    ref="rootRef"
    class="flex h-full w-full min-h-0 min-w-0"
    :class="[isHorizontal ? 'flex-row' : 'flex-col', dragging ? 'select-none' : '']"
  >
    <div
      :id="startId"
      class="relative min-h-0 min-w-0 shrink-0 overflow-hidden"
      :style="startStyle"
    >
      <slot name="start" :size="currentSize" />
    </div>

    <!-- The splitter: the WAI-ARIA "window splitter" pattern. A 1px rule with
         a wider invisible hit area, focusable and operable from the keyboard. -->
    <div
      role="separator"
      tabindex="0"
      :aria-label="label"
      :aria-controls="startId"
      :aria-orientation="isHorizontal ? 'vertical' : 'horizontal'"
      :aria-valuenow="Math.round(currentSize)"
      :aria-valuemin="min"
      :aria-valuemax="effectiveMax"
      :data-dragging="dragging ? 'true' : undefined"
      class="group relative z-10 shrink-0 touch-none focus-visible:outline-none"
      :class="isHorizontal ? 'w-px cursor-col-resize' : 'h-px cursor-row-resize'"
      @pointerdown="onPointerDown"
      @keydown="onKeydown"
      @dblclick="reset"
    >
      <span
        aria-hidden="true"
        class="absolute bg-gray-200 transition-colors group-hover:bg-primary-400 group-focus-visible:bg-primary-500 group-data-[dragging=true]:bg-primary-500 dark:bg-gray-800 dark:group-hover:bg-primary-500"
        :class="
          isHorizontal
            ? 'inset-y-0 left-0 w-px group-focus-visible:-left-px group-focus-visible:w-[3px]'
            : 'inset-x-0 top-0 h-px group-focus-visible:-top-px group-focus-visible:h-[3px]'
        "
      />
      <span
        aria-hidden="true"
        class="absolute"
        :class="isHorizontal ? 'inset-y-0 -left-1.5 w-3' : 'inset-x-0 -top-1.5 h-3'"
      />
    </div>

    <div class="relative min-h-0 min-w-0 flex-1 overflow-hidden">
      <slot name="end" />
    </div>
  </div>
</template>

<script setup>
/**
 * UiSplitPane — two panes divided by a draggable, keyboard-operable splitter.
 *
 * The `start` pane has an explicit size in pixels; the `end` pane takes the
 * rest. Drag the splitter with a mouse, finger or pen, or focus it and use the
 * arrow keys (Shift for bigger steps), Home and End for the limits, and Enter
 * to toggle between the current size and `min`. Double-click resets to
 * `defaultSize`.
 *
 * Follows the WAI-ARIA window splitter pattern: the splitter is a focusable
 * `role="separator"` whose `aria-valuenow` is the start pane's size and whose
 * `aria-controls` points at it, so assistive technology can report and change
 * the split.
 *
 * Bind `v-model` to persist the size (for example to local storage); leave it
 * unbound and the component keeps its own state. `update:modelValue` fires on
 * every change while dragging, and `resize-end` once when a drag or key press
 * finishes — persist on the latter to avoid a write per pixel.
 *
 * The component fills its parent (`h-full w-full`), so give the parent a
 * size. Panes can nest: put a second `UiSplitPane` in `#end` for three columns.
 *
 * @example Message list beside a reader
 * <UiSplitPane v-model="listWidth" :min="280" :max="640" label="Resize message list">
 *   <template #start><MessageList /></template>
 *   <template #end><MessageReader /></template>
 * </UiSplitPane>
 *
 * @example Stacked
 * <UiSplitPane direction="vertical" :default-size="240" label="Resize preview">
 *   <template #start>Top</template>
 *   <template #end>Bottom</template>
 * </UiSplitPane>
 *
 * @emits {number} update:modelValue — The start pane's new size, in pixels.
 * @emits {number} resize-end — A drag or keyboard adjustment finished, with the final size.
 *
 * @slot start — The sized pane. Scope: `{ size }`.
 * @slot end — The flexible pane.
 */
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'

const props = defineProps({
  /**
   * Size of the start pane in pixels, for `v-model`. Leave unset to let the
   * component manage it from `defaultSize`.
   * @type {number}
   * @default undefined
   */
  modelValue: { type: Number, default: undefined },
  /**
   * Initial size in pixels when uncontrolled, and the size double-click resets to.
   * @type {number}
   * @default 320
   */
  defaultSize: { type: Number, default: 320 },
  /**
   * Smallest start pane size in pixels.
   * @type {number}
   * @default 160
   */
  min: { type: Number, default: 160 },
  /**
   * Largest start pane size in pixels. The pane is also never allowed to push
   * the end pane below `endMin`.
   * @type {number}
   * @default 800
   */
  max: { type: Number, default: 800 },
  /**
   * Smallest size the end pane may be squeezed to, in pixels.
   * @type {number}
   * @default 240
   */
  endMin: { type: Number, default: 240 },
  /**
   * Layout direction. `horizontal` puts the panes side by side.
   * @type {string}
   * @default 'horizontal'
   * @values 'horizontal' | 'vertical'
   */
  direction: { type: String, default: 'horizontal' },
  /**
   * Arrow-key step in pixels. Shift multiplies it by five.
   * @type {number}
   * @default 16
   */
  step: { type: Number, default: 16 },
  /**
   * Accessible name for the splitter.
   * @type {string}
   * @default 'Resize panes'
   */
  label: { type: String, default: 'Resize panes' },
})

const emit = defineEmits(['update:modelValue', 'resize-end'])

const startId = `${useId()}-start`
const rootRef = ref(null)
const isHorizontal = computed(() => props.direction !== 'vertical')

// ── Size state (controlled or uncontrolled) ──
const internalSize = ref(props.defaultSize)
const currentSize = computed(() => props.modelValue ?? internalSize.value)

// The container's extent along the split axis, so `max` can respect `endMin`.
const extent = ref(0)
const effectiveMax = computed(() => {
  if (!extent.value) return props.max
  return Math.max(props.min, Math.min(props.max, extent.value - props.endMin))
})

const clamp = (value) => Math.round(Math.min(effectiveMax.value, Math.max(props.min, value)))

const startStyle = computed(() => {
  const size = `${clamp(currentSize.value)}px`
  return isHorizontal.value ? { width: size } : { height: size }
})

function setSize(value) {
  const next = clamp(value)
  if (next === currentSize.value) return
  internalSize.value = next
  emit('update:modelValue', next)
}

const finish = () => emit('resize-end', clamp(currentSize.value))

// ── Pointer dragging ──
const dragging = ref(false)
let dragOrigin = 0
let sizeOrigin = 0

function onPointerDown(event) {
  if (event.button !== 0) return
  event.preventDefault()
  event.currentTarget.setPointerCapture?.(event.pointerId)
  event.currentTarget.focus({ preventScroll: true })
  dragging.value = true
  dragOrigin = isHorizontal.value ? event.clientX : event.clientY
  sizeOrigin = clamp(currentSize.value)
  event.currentTarget.addEventListener('pointermove', onPointerMove)
  event.currentTarget.addEventListener('pointerup', onPointerUp, { once: true })
  event.currentTarget.addEventListener('pointercancel', onPointerUp, { once: true })
}

function onPointerMove(event) {
  if (!dragging.value) return
  const position = isHorizontal.value ? event.clientX : event.clientY
  setSize(sizeOrigin + position - dragOrigin)
}

function onPointerUp(event) {
  event.currentTarget.removeEventListener('pointermove', onPointerMove)
  event.currentTarget.removeEventListener('pointerup', onPointerUp)
  event.currentTarget.removeEventListener('pointercancel', onPointerUp)
  if (!dragging.value) return
  dragging.value = false
  finish()
}

// ── Keyboard ──
let sizeBeforeCollapse = null

function onKeydown(event) {
  const decrease = isHorizontal.value ? 'ArrowLeft' : 'ArrowUp'
  const increase = isHorizontal.value ? 'ArrowRight' : 'ArrowDown'
  const amount = event.shiftKey ? props.step * 5 : props.step
  const now = clamp(currentSize.value)
  let next = null
  if (event.key === decrease) next = now - amount
  else if (event.key === increase) next = now + amount
  else if (event.key === 'Home') next = props.min
  else if (event.key === 'End') next = effectiveMax.value
  else if (event.key === 'Enter') {
    if (now > props.min) {
      sizeBeforeCollapse = now
      next = props.min
    } else {
      next = sizeBeforeCollapse ?? props.defaultSize
    }
  }
  if (next === null) return
  event.preventDefault()
  setSize(next)
  finish()
}

function reset() {
  setSize(props.defaultSize)
  finish()
}

// ── Track the container size ──
let observer = null
onMounted(() => {
  const measure = () => {
    const rect = rootRef.value?.getBoundingClientRect()
    if (rect) extent.value = isHorizontal.value ? rect.width : rect.height
  }
  measure()
  if (typeof ResizeObserver !== 'undefined' && rootRef.value) {
    observer = new ResizeObserver(measure)
    observer.observe(rootRef.value)
  }
})
onBeforeUnmount(() => observer?.disconnect())
</script>

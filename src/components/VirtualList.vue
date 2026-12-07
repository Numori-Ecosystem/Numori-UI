<template>
  <div
    ref="scrollerRef"
    class="relative min-h-0 overflow-y-auto overscroll-contain focus-visible:outline-none"
    :role="role || undefined"
    :aria-label="label || undefined"
    :aria-multiselectable="role === 'listbox' && multiselectable ? 'true' : undefined"
    :tabindex="focusable ? 0 : undefined"
    @scroll.passive="onScroll"
  >
    <slot v-if="items.length === 0" name="empty" />
    <!-- One spacer as tall as the whole list keeps the scrollbar honest; only
         the rows near the viewport are rendered inside it. -->
    <div v-else class="relative w-full" :style="{ height: `${totalHeight}px` }">
      <div
        v-for="row in visibleRows"
        :key="row.key"
        :role="itemRole || undefined"
        :aria-setsize="itemRole ? items.length : undefined"
        :aria-posinset="itemRole ? row.index + 1 : undefined"
        class="absolute inset-x-0"
        :style="{ top: `${row.index * itemHeight}px`, height: `${itemHeight}px` }"
      >
        <slot :item="row.item" :index="row.index" />
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * UiVirtualList — a scrolling list that renders only the rows near the
 * viewport, so ten thousand items cost about as much as thirty.
 *
 * Rows have a fixed height (`itemHeight`). That is a deliberate restriction:
 * it makes the position of every row a multiplication rather than a
 * measurement, so scrolling never jumps and `scrollToIndex` is exact. Lists
 * with variable-height content (an inbox with optional snippets, say) should
 * pick one height per density setting.
 *
 * Accessibility: because most rows are not in the DOM, each rendered row
 * carries `aria-setsize` and `aria-posinset`, so a screen reader still
 * announces "item 412 of 9,000". The container and row roles default to
 * `list` / `listitem`; for a selectable list set `role="listbox"` and
 * `item-role="option"`, and put `aria-selected` on your row content's root via
 * the slot (or pass `item-role=""` and supply roles yourself).
 *
 * Keyboard navigation between rows is the caller's job — what Up and Down mean
 * differs between a picker and an inbox — but `scrollToIndex()` is exposed so
 * the active row can be kept in view.
 *
 * @example
 * <UiVirtualList :items="messages" :item-height="72" label="Messages" @end-reached="loadMore">
 *   <template #default="{ item }"><MessageRow :message="item" /></template>
 *   <template #empty><UiEmptyState title="Nothing here" /></template>
 * </UiVirtualList>
 *
 * @emits {{ start: number, end: number }} range — The rendered index range changed
 *   (end exclusive). Useful for prefetching what is about to be seen.
 * @emits {void} end-reached — Scrolled within `endThreshold` rows of the bottom.
 * @emits {Event} scroll — The list scrolled.
 *
 * @slot default — One row. Scope: `{ item, index }`.
 * @slot empty — Shown when `items` is empty.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  /**
   * The rows to render.
   * @type {Array<any>}
   * @default []
   */
  items: { type: Array, default: () => [] },
  /**
   * Height of every row in pixels.
   * @type {number}
   * @default 48
   */
  itemHeight: { type: Number, default: 48 },
  /**
   * Property used as each row's key, or a function `(item, index) => key`.
   * Falls back to the index when the property is missing.
   * @type {string | Function}
   * @default 'id'
   */
  itemKey: { type: [String, Function], default: 'id' },
  /**
   * Extra rows rendered above and below the viewport, so fast scrolling does
   * not show blank space.
   * @type {number}
   * @default 8
   */
  overscan: { type: Number, default: 8 },
  /**
   * Viewport height assumed before the list has been measured (and on the
   * server), in pixels.
   * @type {number}
   * @default 800
   */
  initialHeight: { type: Number, default: 800 },
  /**
   * How many rows from the bottom `end-reached` fires.
   * @type {number}
   * @default 5
   */
  endThreshold: { type: Number, default: 5 },
  /**
   * ARIA role of the scroll container. Empty for none.
   * @type {string}
   * @default 'list'
   */
  role: { type: String, default: 'list' },
  /**
   * ARIA role of each row wrapper. Empty for none.
   * @type {string}
   * @default 'listitem'
   */
  itemRole: { type: String, default: 'listitem' },
  /**
   * Accessible name for the list.
   * @type {string}
   * @default ''
   */
  label: { type: String, default: '' },
  /**
   * With `role="listbox"`, announce that several rows can be selected.
   * @type {boolean}
   * @default false
   */
  multiselectable: { type: Boolean, default: false },
  /**
   * Make the scroll container itself a tab stop, so keyboard users can scroll
   * it. Turn off when your rows manage focus themselves.
   * @type {boolean}
   * @default true
   */
  focusable: { type: Boolean, default: true },
})

const emit = defineEmits(['range', 'end-reached', 'scroll'])

const scrollerRef = ref(null)
const scrollTop = ref(0)
const viewport = ref(props.initialHeight)

const totalHeight = computed(() => props.items.length * props.itemHeight)

const range = computed(() => {
  const first = Math.floor(scrollTop.value / props.itemHeight)
  const visible = Math.ceil(viewport.value / props.itemHeight) + 1
  const start = Math.max(0, first - props.overscan)
  const end = Math.min(props.items.length, first + visible + props.overscan)
  return { start, end }
})

const keyOf = (item, index) => {
  if (typeof props.itemKey === 'function') return props.itemKey(item, index)
  const key = item && typeof item === 'object' ? item[props.itemKey] : undefined
  return key ?? index
}

const visibleRows = computed(() => {
  const rows = []
  for (let index = range.value.start; index < range.value.end; index++) {
    const item = props.items[index]
    rows.push({ item, index, key: keyOf(item, index) })
  }
  return rows
})

watch(range, (next, previous) => {
  if (previous && next.start === previous.start && next.end === previous.end) return
  emit('range', { ...next })
})

// ── End detection ──
// Fires once per arrival at the bottom; scrolling away and back re-arms it.
let endArmed = true
const checkEnd = () => {
  const remaining =
    props.items.length - Math.ceil((scrollTop.value + viewport.value) / props.itemHeight)
  if (remaining <= props.endThreshold) {
    if (endArmed && props.items.length > 0) {
      endArmed = false
      emit('end-reached')
    }
  } else {
    endArmed = true
  }
}

// New items arriving (a page loaded) re-arms the trigger.
watch(
  () => props.items.length,
  () => {
    endArmed = true
    checkEnd()
  },
)

function onScroll(event) {
  scrollTop.value = event.target.scrollTop
  checkEnd()
  emit('scroll', event)
}

/**
 * Scroll so the row at `index` is visible.
 *
 * @param {number} index
 * @param {'auto' | 'start' | 'center' | 'end'} [align='auto'] `auto` scrolls
 *   only as far as needed, and not at all if the row is already in view.
 */
function scrollToIndex(index, align = 'auto') {
  const el = scrollerRef.value
  if (!el || index < 0 || index >= props.items.length) return
  const top = index * props.itemHeight
  const bottom = top + props.itemHeight
  const view = el.clientHeight
  let target = null
  if (align === 'start') target = top
  else if (align === 'end') target = bottom - view
  else if (align === 'center') target = top - (view - props.itemHeight) / 2
  else if (top < el.scrollTop) target = top
  else if (bottom > el.scrollTop + view) target = bottom - view
  if (target === null) return
  el.scrollTop = Math.max(0, target)
  scrollTop.value = el.scrollTop
}

defineExpose({ scrollToIndex, scrollerRef })

// ── Measure the viewport ──
let observer = null
onMounted(() => {
  const el = scrollerRef.value
  if (!el) return
  const measure = () => {
    viewport.value = el.clientHeight || props.initialHeight
    checkEnd()
  }
  measure()
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(measure)
    observer.observe(el)
  }
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div
    role="tree"
    :aria-label="label || undefined"
    class="flex flex-col gap-px"
    @keydown="onKeydown"
  >
    <div
      v-for="row in rows"
      :key="row.node.id"
      :ref="(el) => setRowRef(row.node.id, el)"
      role="treeitem"
      :aria-level="row.level"
      :aria-setsize="row.setSize"
      :aria-posinset="row.posInSet"
      :aria-expanded="row.hasChildren ? (row.expanded ? 'true' : 'false') : undefined"
      :aria-selected="row.node.id === modelValue ? 'true' : 'false'"
      :aria-disabled="row.node.disabled ? 'true' : undefined"
      :tabindex="row.node.id === focusId ? 0 : -1"
      :draggable="draggable && !row.node.disabled ? 'true' : undefined"
      class="group flex w-full items-center gap-2 rounded-lg py-1.5 pr-3 text-left text-sm font-medium transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400"
      :class="rowClass(row)"
      :style="{ paddingLeft: `${8 + (row.level - 1) * indent}px` }"
      @click="onRowClick(row)"
      @focus="focusId = row.node.id"
      @contextmenu="emit('contextmenu', { node: row.node, event: $event })"
      @dragstart="onDragStart(row, $event)"
      @dragend="onDragEnd"
      @dragover="onDragOver(row, $event)"
      @dragleave="onDragLeave(row, $event)"
      @drop="onDrop(row, $event)"
    >
      <!-- Disclosure. Not a separate tab stop: the row itself carries
           aria-expanded and answers Left / Right. -->
      <span
        class="-my-1 inline-flex size-5 shrink-0 items-center justify-center rounded text-gray-400 dark:text-gray-500"
        :class="
          row.hasChildren
            ? 'hover:bg-gray-200 hover:text-gray-700 dark:hover:bg-gray-700 dark:hover:text-gray-200'
            : ''
        "
        aria-hidden="true"
        @click.stop="row.hasChildren && toggle(row.node.id)"
      >
        <UiIcon
          v-if="row.hasChildren"
          name="mdi:chevron-right"
          class="size-4 transition-transform motion-reduce:transition-none"
          :class="row.expanded ? 'rotate-90' : ''"
        />
      </span>
      <slot
        name="item"
        :node="row.node"
        :level="row.level"
        :expanded="row.expanded"
        :selected="row.node.id === modelValue"
      >
        <UiIcon
          v-if="row.node.icon"
          :name="row.node.icon"
          class="size-[18px] shrink-0"
          :class="
            row.node.id === modelValue
              ? 'text-primary-600 dark:text-primary-400'
              : 'text-gray-400 group-hover:text-gray-600 dark:text-gray-500 dark:group-hover:text-gray-300'
          "
        />
        <span class="min-w-0 flex-1 truncate">{{ row.node.label }}</span>
        <span
          v-if="row.node.badge !== undefined && row.node.badge !== null && row.node.badge !== ''"
          class="ml-auto inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums"
          :class="
            row.node.id === modelValue
              ? 'bg-primary-100 text-primary-700 dark:bg-primary-400/20 dark:text-primary-200'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
          "
          >{{ row.node.badge }}</span
        >
      </slot>
    </div>
  </div>
</template>

<script setup>
/**
 * UiTree — a nested, collapsible, keyboard-navigable tree (folders, outlines,
 * file browsers), following the WAI-ARIA tree view pattern.
 *
 * Nodes are plain objects:
 * `{ id, label, icon?, badge?, disabled?, children?: Node[] }`.
 * Only expanded branches are rendered, as a flat run of rows; each row carries
 * `aria-level`, `aria-setsize` and `aria-posinset`, so assistive technology
 * hears the structure without nested groups in the DOM.
 *
 * Keyboard (one tab stop for the whole tree, with a roving tabindex):
 * Up / Down move between visible rows; Right expands, or moves to the first
 * child; Left collapses, or moves to the parent; Home / End jump to the ends;
 * Enter or Space selects; `*` expands every sibling; typing a few letters
 * jumps to the next row whose label starts with them.
 *
 * Selection is `v-model` (a single node id). Expansion is `v-model:expanded`
 * (an array of ids), or uncontrolled from `default-expanded`.
 *
 * Drag and drop is opt-in. `draggable` lets rows be picked up; `droppable`
 * (true, or a predicate `(node, event) => boolean`) lets rows accept a drop —
 * from this tree or from anywhere else, such as messages dragged out of a list.
 * Hovering a collapsed branch during a drag opens it. The tree does not move
 * anything itself: it emits `drop` and leaves the data to you.
 *
 * @example Mail folders
 * <UiTree
 *   v-model="folderId"
 *   v-model:expanded="openFolders"
 *   :nodes="[
 *     { id: 'inbox', label: 'Inbox', icon: 'mdi:inbox', badge: 3 },
 *     { id: 'work', label: 'Work', icon: 'mdi:folder-outline', children: [
 *       { id: 'work/2026', label: '2026', icon: 'mdi:folder-outline' },
 *     ] },
 *   ]"
 *   label="Folders"
 *   droppable
 *   @drop="({ node, event }) => moveMessages(event.dataTransfer, node.id)"
 * />
 *
 * @emits {string | number} update:modelValue — A node was selected (its id).
 * @emits {Array<string | number>} update:expanded — The set of expanded ids changed.
 * @emits {object} select — A node was selected (the node object).
 * @emits {{ node: object, event: DragEvent, sourceId: string | number | null }} drop —
 *   Something was dropped on a row. `sourceId` is set when it was a row of this tree.
 * @emits {{ node: object, event: MouseEvent }} contextmenu — A row was right-clicked.
 *
 * @slot item — Replaces a row's icon, label and badge (the disclosure arrow
 *   stays). Scope: `{ node, level, expanded, selected }`.
 */
import { computed, onBeforeUnmount, ref } from 'vue'
import UiIcon from '../icons/Icon.vue'

const props = defineProps({
  /**
   * The root nodes.
   * @type {Array<{ id: string | number, label: string, icon?: string, badge?: string | number, disabled?: boolean, children?: Array<object> }>}
   * @default []
   */
  nodes: { type: Array, default: () => [] },
  /**
   * Id of the selected node, for `v-model`.
   * @type {string | number | null}
   * @default null
   */
  modelValue: { type: [String, Number], default: null },
  /**
   * Ids of expanded nodes, for `v-model:expanded`. Leave unset to let the
   * tree manage expansion itself.
   * @type {Array<string | number>}
   * @default undefined
   */
  expanded: { type: Array, default: undefined },
  /**
   * Ids expanded initially when `expanded` is not bound.
   * @type {Array<string | number>}
   * @default []
   */
  defaultExpanded: { type: Array, default: () => [] },
  /**
   * Accessible name for the tree.
   * @type {string}
   * @default ''
   */
  label: { type: String, default: '' },
  /**
   * Indentation per level, in pixels.
   * @type {number}
   * @default 16
   */
  indent: { type: Number, default: 16 },
  /**
   * Let rows be dragged.
   * @type {boolean}
   * @default false
   */
  draggable: { type: Boolean, default: false },
  /**
   * Let rows accept drops: `true` for every enabled row, or a predicate
   * `(node, event) => boolean`.
   * @type {boolean | Function}
   * @default false
   */
  droppable: { type: [Boolean, Function], default: false },
})

const emit = defineEmits(['update:modelValue', 'update:expanded', 'select', 'drop', 'contextmenu'])

/** MIME type a dragged row carries, so drops can tell tree rows from other data. */
const DRAG_TYPE = 'application/x-numori-tree-node'

// ── Expansion (controlled or uncontrolled) ──
const internalExpanded = ref(new Set(props.defaultExpanded))
const expandedSet = computed(() =>
  props.expanded ? new Set(props.expanded) : internalExpanded.value,
)

function setExpanded(next) {
  internalExpanded.value = next
  emit('update:expanded', [...next])
}

function toggle(id, force) {
  const next = new Set(expandedSet.value)
  const open = force ?? !next.has(id)
  if (open === next.has(id)) return
  if (open) next.add(id)
  else next.delete(id)
  setExpanded(next)
}

// ── Flatten the visible part of the tree ──
const rows = computed(() => {
  const out = []
  const walk = (nodes, level, parentId) => {
    nodes.forEach((node, i) => {
      const hasChildren = Array.isArray(node.children) && node.children.length > 0
      const expanded = hasChildren && expandedSet.value.has(node.id)
      out.push({
        node,
        level,
        parentId,
        hasChildren,
        expanded,
        setSize: nodes.length,
        posInSet: i + 1,
      })
      if (expanded) walk(node.children, level + 1, node.id)
    })
  }
  walk(props.nodes, 1, null)
  return out
})

// ── Focus (roving tabindex) ──
const userFocusId = ref(null)
const focusId = computed({
  get() {
    const ids = rows.value.map((r) => r.node.id)
    if (userFocusId.value !== null && ids.includes(userFocusId.value)) return userFocusId.value
    if (props.modelValue !== null && ids.includes(props.modelValue)) return props.modelValue
    return rows.value.find((r) => !r.node.disabled)?.node.id ?? null
  },
  set(id) {
    userFocusId.value = id
  },
})

const rowEls = new Map()
const setRowRef = (id, el) => {
  if (el) rowEls.set(id, el)
  else rowEls.delete(id)
}

function focusRow(id) {
  if (id === null || id === undefined) return
  focusId.value = id
  rowEls.get(id)?.focus()
}

function select(row) {
  if (row.node.disabled) return
  emit('update:modelValue', row.node.id)
  emit('select', row.node)
}

function onRowClick(row) {
  focusId.value = row.node.id
  select(row)
}

// ── Keyboard ──
let typeahead = ''
let typeaheadTimer = null

function onKeydown(event) {
  const list = rows.value
  const index = list.findIndex((r) => r.node.id === focusId.value)
  if (index === -1) return
  const row = list[index]

  const enabledFrom = (start, step) => {
    for (let i = start; i >= 0 && i < list.length; i += step) {
      if (!list[i].node.disabled) return list[i].node.id
    }
    return null
  }

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      focusRow(enabledFrom(index + 1, 1))
      return
    case 'ArrowUp':
      event.preventDefault()
      focusRow(enabledFrom(index - 1, -1))
      return
    case 'Home':
      event.preventDefault()
      focusRow(enabledFrom(0, 1))
      return
    case 'End':
      event.preventDefault()
      focusRow(enabledFrom(list.length - 1, -1))
      return
    case 'ArrowRight':
      event.preventDefault()
      if (row.hasChildren && !row.expanded) toggle(row.node.id, true)
      else if (row.expanded) focusRow(list[index + 1]?.node.id)
      return
    case 'ArrowLeft':
      event.preventDefault()
      if (row.expanded) toggle(row.node.id, false)
      else focusRow(row.parentId)
      return
    case 'Enter':
    case ' ':
      event.preventDefault()
      select(row)
      return
    case '*': {
      event.preventDefault()
      const next = new Set(expandedSet.value)
      for (const sibling of list) {
        if (sibling.parentId === row.parentId && sibling.hasChildren) next.add(sibling.node.id)
      }
      setExpanded(next)
      return
    }
  }

  // Type-ahead: printable characters, no modifiers.
  if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
    typeahead += event.key.toLowerCase()
    clearTimeout(typeaheadTimer)
    typeaheadTimer = setTimeout(() => (typeahead = ''), 500)
    const ordered = [...list.slice(index + 1), ...list.slice(0, index + 1)]
    // A single repeated letter cycles through matches; a longer prefix
    // searches from the current row.
    const search = typeahead.length > 1 ? [row, ...ordered] : ordered
    const match = search.find(
      (r) => !r.node.disabled && String(r.node.label).toLowerCase().startsWith(typeahead),
    )
    if (match) focusRow(match.node.id)
  }
}

// ── Drag and drop ──
const draggingId = ref(null)
const dropTargetId = ref(null)
let expandTimer = null

function onDragStart(row, event) {
  if (!props.draggable || row.node.disabled) return
  draggingId.value = row.node.id
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData(DRAG_TYPE, String(row.node.id))
  event.dataTransfer.setData('text/plain', String(row.node.label))
}

function onDragEnd() {
  draggingId.value = null
  dropTargetId.value = null
  clearTimeout(expandTimer)
}

function accepts(row, event) {
  if (!props.droppable || row.node.disabled) return false
  if (draggingId.value !== null && draggingId.value === row.node.id) return false
  return typeof props.droppable === 'function' ? !!props.droppable(row.node, event) : true
}

function onDragOver(row, event) {
  if (!accepts(row, event)) return
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
  if (dropTargetId.value !== row.node.id) {
    dropTargetId.value = row.node.id
    clearTimeout(expandTimer)
    if (row.hasChildren && !row.expanded) {
      expandTimer = setTimeout(() => toggle(row.node.id, true), 700)
    }
  }
}

function onDragLeave(row, event) {
  if (event.currentTarget.contains(event.relatedTarget)) return
  if (dropTargetId.value === row.node.id) {
    dropTargetId.value = null
    clearTimeout(expandTimer)
  }
}

function onDrop(row, event) {
  if (!accepts(row, event)) return
  event.preventDefault()
  const raw = event.dataTransfer?.getData(DRAG_TYPE)
  const source = raw ? (draggingId.value ?? raw) : null
  dropTargetId.value = null
  clearTimeout(expandTimer)
  emit('drop', { node: row.node, event, sourceId: source })
}

onBeforeUnmount(() => {
  clearTimeout(expandTimer)
  clearTimeout(typeaheadTimer)
})

// ── Appearance ──
function rowClass(row) {
  const selected = row.node.id === props.modelValue
  return [
    selected
      ? 'bg-primary-50 text-primary-700 dark:bg-primary-400/10 dark:text-primary-200'
      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-gray-100',
    row.node.disabled ? 'pointer-events-none opacity-40' : 'cursor-pointer',
    dropTargetId.value === row.node.id
      ? 'ring-2 ring-inset ring-primary-400 dark:ring-primary-500'
      : '',
    draggingId.value === row.node.id ? 'opacity-50' : '',
  ].join(' ')
}
</script>

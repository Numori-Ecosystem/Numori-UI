<template>
  <!-- Dynamic root element — renders as div, article, section, or a link via :is -->
  <component :is="tag" :class="mergedClasses" v-bind="restAttrs">
    <!-- Optional header region, separated from the body by a hairline rule -->
    <div v-if="$slots.header" class="mb-4 border-b border-gray-100 pb-4 dark:border-gray-800">
      <slot name="header" />
    </div>

    <slot />

    <!-- Optional footer region, pushed to the bottom in a flex-column card -->
    <div v-if="$slots.footer" class="mt-auto border-t border-gray-100 pt-4 dark:border-gray-800">
      <slot name="footer" />
    </div>
  </component>
</template>

<script setup>
/**
 * UiCard — the surface primitive: a bordered, rounded container with the
 * design system's card elevation, dark-mode surface, and optional interactive
 * and highlighted states.
 *
 * It is the shell only. Card lays out header / default / footer slots but takes
 * no view over their contents, so product cards, blog cards, pricing tiers and
 * link tiles can all share one surface while keeping their own internals.
 *
 * Renders as any element via `tag`, so a whole card can be a single link
 * (`tag="a"`) or an article. External Tailwind classes are merged with
 * `tailwind-merge`, so a caller's `hover:border-primary-300` wins over the
 * neutral hover border added by `interactive` rather than doubling up.
 *
 * @example Basic card
 * <UiCard>
 *   <h3 class="font-semibold">Title</h3>
 *   <p class="text-sm text-gray-600 dark:text-gray-400">Body copy.</p>
 * </UiCard>
 *
 * @example Interactive card that is one big link (stretched-link pattern)
 * <UiCard tag="article" interactive focus-ring>
 *   <h3><a href="/x" class="after:absolute after:inset-0">Title</a></h3>
 * </UiCard>
 *
 * @example Highlighted pricing tier with a footer action
 * <UiCard highlighted padding="lg" class="flex h-full flex-col">
 *   …
 *   <template #footer><UiButton block>Choose</UiButton></template>
 * </UiCard>
 *
 * @slot default — Card body.
 * @slot header — Optional header, drawn above the body with a divider.
 * @slot footer — Optional footer, drawn below the body with a divider.
 */
import { computed } from 'vue'
import { useMergedClasses } from '../composables/useMergedClasses.js'

const props = defineProps({
  /**
   * HTML element (or globally registered component name) to render as.
   * @type {string}
   * @default 'div'
   * @values 'div' | 'article' | 'section' | 'a' | 'li' | any valid tag
   */
  tag: { type: String, default: 'div' },

  /**
   * Inner padding.
   * @type {string}
   * @default 'md'
   * @values 'none' | 'xs' | 'sm' | 'md' | 'lg'
   */
  padding: { type: String, default: 'md' },

  /**
   * Corner radius.
   * @type {string}
   * @default '2xl'
   * @values 'lg' | 'xl' | '2xl'
   */
  radius: { type: String, default: '2xl' },

  /**
   * Base drop shadow. `interactive` raises this to `card-hover` on hover.
   * @type {string}
   * @default 'card'
   * @values 'none' | 'card' | 'card-hover'
   */
  shadow: { type: String, default: 'card' },

  /**
   * Draw the surface border. On by default; turn off for cards that sit on a
   * tinted panel and provide their own separation.
   * @type {boolean}
   * @default true
   */
  bordered: { type: Boolean, default: true },

  /**
   * Hover affordance: a small lift and a stronger shadow, with the transition
   * disabled under `prefers-reduced-motion`. Border-color is included in the
   * transition but left untinted, so add a `hover:border-*` (or `group-hover:
   * border-*`) class to colour the border on hover.
   * @type {boolean}
   * @default false
   */
  interactive: { type: Boolean, default: false },

  /**
   * Recommended / featured state: accent border and a raised shadow, for the
   * one card in a group that should draw the eye.
   * @type {boolean}
   * @default false
   */
  highlighted: { type: Boolean, default: false },

  /**
   * Lift the focus ring to the card when a single descendant link is stretched
   * over the whole surface (the `after:absolute after:inset-0` pattern). The
   * card becomes the positioning context and shows the ring on focus-within.
   * @type {boolean}
   * @default false
   */
  focusRing: { type: Boolean, default: false },
})

defineOptions({ inheritAttrs: false })

const paddingClass = computed(
  () => ({ none: '', xs: 'p-3', sm: 'p-4', md: 'p-5', lg: 'p-6' })[props.padding] ?? 'p-5',
)

const radiusClass = computed(
  () =>
    ({ lg: 'rounded-lg', xl: 'rounded-xl', '2xl': 'rounded-2xl' })[props.radius] ?? 'rounded-2xl',
)

const shadowClass = computed(
  () =>
    ({ none: '', card: 'shadow-card', 'card-hover': 'shadow-card-hover' })[props.shadow] ??
    'shadow-card',
)

// External classes merge last so a caller's `hover:border-primary-300` wins
// over the neutral hover border rather than doubling up.
const internalClasses = computed(() =>
  [
    'bg-white dark:bg-gray-900',
    props.focusRing ? 'relative' : '',
    radiusClass.value,
    props.bordered ? 'border border-gray-200 dark:border-gray-700' : '',
    shadowClass.value,
    props.interactive
      ? 'transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0'
      : '',
    props.highlighted
      ? 'border-primary-400 shadow-card-hover ring-1 ring-primary-400/20 dark:border-primary-400/60 dark:ring-primary-400/25'
      : '',
    props.focusRing
      ? 'focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary-500 dark:focus-within:outline-primary-400'
      : '',
    paddingClass.value,
  ]
    .filter(Boolean)
    .join(' '),
)

const { mergedClasses, restAttrs } = useMergedClasses(internalClasses)
</script>

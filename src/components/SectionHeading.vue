<template>
  <div :class="align === 'center' ? 'text-center' : ''">
    <p
      v-if="eyebrow"
      class="mb-3 text-sm font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-400"
    >
      {{ eyebrow }}
    </p>

    <component :is="level" :id="id" :class="titleClasses">
      <slot name="title">{{ title }}</slot>
    </component>

    <p v-if="subtitle || $slots.subtitle" :class="subtitleClasses">
      <slot name="subtitle">{{ subtitle }}</slot>
    </p>

    <slot />
  </div>
</template>

<script setup>
/**
 * UiSectionHeading — the eyebrow / heading / standfirst trio used at the top of
 * a page or the start of a section.
 *
 * `level` and the visual `size` are independent on purpose: the heading tag
 * follows the document outline (an `h3` nested inside an `h2` section) while the
 * size follows the layout, so neither is sacrificed for the other. The block is
 * layout-neutral — no outer margins or width cap — so the caller controls
 * spacing and measure.
 *
 * @example Section heading
 * <UiSectionHeading
 *   eyebrow="Pricing"
 *   title="One price, everything included"
 *   subtitle="No tiers, no add-ons."
 * />
 *
 * @example Centred page hero with a nested level
 * <UiSectionHeading centred size="lg" level="h1" title="Own your notes" />
 *
 * @slot title — Overrides the `title` prop for rich heading content.
 * @slot subtitle — Overrides the `subtitle` prop.
 * @slot default — Extra content below the standfirst, e.g. a call to action.
 */
import { computed } from 'vue'

const props = defineProps({
  /**
   * Small uppercase label above the heading.
   * @type {string}
   * @default ''
   */
  eyebrow: { type: String, default: '' },

  /**
   * Heading text. Omit if using the `title` slot.
   * @type {string}
   * @default ''
   */
  title: { type: String, default: '' },

  /**
   * Supporting paragraph below the heading.
   * @type {string}
   * @default ''
   */
  subtitle: { type: String, default: '' },

  /**
   * Heading tag, chosen to match the document outline — not the visual size.
   * @type {string}
   * @default 'h2'
   * @values 'h1' | 'h2' | 'h3' | 'h4'
   */
  level: { type: String, default: 'h2' },

  /**
   * Visual size of the heading, independent of `level`.
   * @type {string}
   * @default 'md'
   * @values 'sm' | 'md' | 'lg'
   */
  size: { type: String, default: 'md' },

  /**
   * Horizontal alignment.
   * @type {string}
   * @default 'left'
   * @values 'left' | 'center'
   */
  align: { type: String, default: 'left' },

  /**
   * Optional id on the heading, so it can be targeted by `aria-labelledby`.
   * @type {string}
   * @default undefined
   */
  id: { type: String, default: undefined },
})

const titleClasses = computed(() => {
  const sizeMap = {
    sm: 'text-xl font-bold sm:text-2xl',
    md: 'text-2xl font-bold sm:text-3xl',
    lg: 'text-3xl font-bold sm:text-4xl',
  }
  return sizeMap[props.size] || sizeMap.md
})

const subtitleClasses = computed(() => {
  const sizeMap = {
    sm: 'mt-3 text-base text-gray-600 dark:text-gray-400',
    md: 'mt-4 text-base text-gray-600 sm:text-lg dark:text-gray-400',
    lg: 'mt-4 text-lg text-gray-600 dark:text-gray-400',
  }
  const base = sizeMap[props.size] || sizeMap.md
  return props.align === 'center' ? `${base} mx-auto` : base
})
</script>

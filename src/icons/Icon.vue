<script>
/**
 * UiIcon — renders an icon by name, either from the bundled Material Design
 * Icons subset or through a host-supplied icon component.
 *
 * This is the seam that lets Numori UI stay framework-agnostic. Numori Notes
 * used `<Icon>` from `@nuxt/icon`, which only exists inside Nuxt; this
 * component gives the same ergonomics with no framework coupling:
 *
 * - **Default** — draws inline SVG from the MDI paths bundled in `mdi.js`.
 *   Zero dependencies, zero network requests, SSR-safe.
 * - **Overridden** — if the host provided a component (via the plugin's
 *   `icons.component` option or `provideIconComponent`), every icon is
 *   delegated to it, so an app that already ships an icon system does not end
 *   up with two.
 *
 * Only the icons the library itself needs are bundled. To draw others without
 * replacing the whole renderer, add them with `registerIcons()`.
 *
 * Sizing and colour come from classes, exactly as they did before: the class you
 * pass lands on the rendered element, and the SVG fills with `currentColor`, so
 * `text-*` utilities colour icons the same way they colour text.
 *
 * ---
 *
 * Why a render function instead of a `<template>`:
 *
 * `viewBox` is case-sensitive, and Vue's SSR runtime lowercases the keys of a
 * merged prop bag — `ssrRenderAttrs({ viewBox })` emits `viewbox="…"`. Because
 * this `<svg>` also needs a dynamic `class`, a template always goes through that
 * path, and no amount of writing `viewBox` in the template survives it. Browsers
 * paper over it (the HTML parser's foreign-content attribute adjustment maps
 * `viewbox` back to `viewBox`), but the emitted markup is still invalid SVG and
 * breaks anything that parses it as XML or post-processes the HTML.
 *
 * Building the vnode directly keeps the prop object intact, so the attribute is
 * serialised with its real casing on both the server and the client. This is the
 * only component in the library that emits raw SVG, so it is the only one that
 * has to care.
 *
 * @example
 * <UiIcon name="mdi:check" class="w-4 h-4" />
 *
 * @example Inherits the parent's text colour
 * <span class="text-primary-600"><UiIcon name="mdi:alert-circle" class="w-5 h-5" /></span>
 */
import { computed, defineComponent, h, resolveComponent } from 'vue'
import { MDI_VIEW_BOX } from './mdi.js'
import { resolveIconPath } from './registry.js'
import { useIconComponent } from './resolver.js'

export default defineComponent({
  name: 'UiIcon',

  // Attributes are placed deliberately: `class` is merged into the sizing
  // logic below, and everything else is forwarded to whichever element wins.
  inheritAttrs: false,

  props: {
    /**
     * Icon name. The bundled set uses the `mdi:` prefix, e.g. `'mdi:check'`.
     * A bare name (`'check'`) is also accepted and treated as MDI.
     *
     * Optional rather than required on purpose. Several components pass an
     * optional icon prop straight through (`<UiIcon :name="icon" />`), so
     * requiring it would emit a Vue warning every time a caller legitimately
     * omitted the icon. An empty or missing name renders the placeholder
     * branch, which reserves the same box without drawing anything.
     */
    name: { type: String, default: '' },
  },

  setup(props, { attrs }) {
    // Read at setup time: injection is not available inside a render function.
    const hostComponent = useIconComponent()

    /**
     * Icons are sized by the caller, so the incoming `class` is kept verbatim.
     * A default square is added only when the caller supplied no dimensions,
     * which stops an un-sized icon collapsing to zero height.
     */
    const sizeClass = computed(() => {
      const external = attrs.class || ''
      const hasSize = /(^|\s)(w-|h-|size-)/.test(String(external))
      return [hasSize ? '' : 'w-4 h-4', 'inline-block shrink-0', external].filter(Boolean)
    })

    /**
     * Resolved through the registry rather than the generated map directly, so
     * icons added at runtime with `registerIcons()` are found too.
     */
    const path = computed(() => (props.name ? resolveIconPath(props.name) : null))

    /** Forwarded attributes minus `class`, which sizeClass already absorbed. */
    const restAttrs = computed(() => {
      const { class: _class, ...rest } = attrs
      return rest
    })

    return () => {
      // 1. Host-supplied renderer wins, so the app keeps one icon pipeline.
      //    A string is allowed and resolves as a globally registered component,
      //    which is how the Nuxt module forwards e.g. @nuxt/icon's <Icon>.
      if (hostComponent) {
        // A string names a globally registered component (e.g. @nuxt/icon's
        // <Icon>). In a render function that must be resolved explicitly:
        // h('Icon', …) would emit a literal <Icon> element, not the component.
        const comp =
          typeof hostComponent === 'string' ? resolveComponent(hostComponent) : hostComponent
        return h(comp, {
          ...restAttrs.value,
          name: props.name,
          class: sizeClass.value,
        })
      }

      // 2. Bundled inline SVG. `currentColor` makes colour inherit from text.
      if (path.value) {
        return h(
          'svg',
          {
            ...restAttrs.value,
            class: sizeClass.value,
            viewBox: MDI_VIEW_BOX,
            xmlns: 'http://www.w3.org/2000/svg',
            fill: 'currentColor',
            'aria-hidden': 'true',
            focusable: 'false',
          },
          [h('path', { d: path.value })],
        )
      }

      // 3. Unknown name: hold the same box so layout does not shift, and stay
      //    invisible rather than rendering a broken glyph.
      return h('span', {
        ...restAttrs.value,
        class: sizeClass.value,
        'aria-hidden': 'true',
      })
    }
  },
})
</script>

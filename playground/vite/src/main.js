import { createApp } from 'vue'
// Import from the package's `src/` (not the built entry): the Vite plugin
// auto-imports the components from `numori-ui/src/*`, so their icon registry is
// the source module. Importing `registerIcons` from `numori-ui` (the bundled
// dist entry) would write to a *different* registry instance, and the
// registrations would never reach the components.
import { registerIcons } from 'numori-ui/src/icons/registry.js'
import App from './App.vue'
import { extraIcons } from './extra-icons.js'
import './style.css'

// The library bundles only the icons its own components use. The showcase draws
// many more, so it registers them through the library's own escape hatch. See
// scripts/playground-icons.mjs (npm run playground:icons) for how the map is built.
registerIcons(extraIcons)

/**
 * No `app.use(NumoriUI)` here on purpose.
 *
 * The Vite plugin auto-imports each component where it is referenced, so this
 * playground also demonstrates that the components are pulled in individually
 * rather than registered wholesale. Apps that would rather register globally
 * can drop the plugin and do:
 *
 *   import NumoriUI from 'numori-ui'
 *   createApp(App).use(NumoriUI).mount('#app')
 */
createApp(App).mount('#app')

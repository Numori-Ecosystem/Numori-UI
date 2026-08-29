import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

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

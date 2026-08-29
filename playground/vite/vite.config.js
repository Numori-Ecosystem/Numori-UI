import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwind from '@tailwindcss/vite'
import numoriUI from 'numori-ui/vite'

/**
 * Vite playground config — the reference setup for consuming Numori UI in a
 * plain Vue 3 app.
 *
 * `numoriUI()` brings in auto-import, so templates can use `<UiButton>` with no
 * import statement. Tailwind is registered separately here to show the common
 * case where the app already owns its CSS pipeline; passing
 * `numoriUI({ tailwind: true })` instead would let the plugin do it.
 */
export default defineConfig({
  plugins: [vue(), tailwind(), numoriUI()],
})

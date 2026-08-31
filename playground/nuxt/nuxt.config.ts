import tailwindcss from '@tailwindcss/vite'
import { extraIcons } from './app/extra-icons.js'

// Nuxt playground for Numori UI.
//
// SSR is left ON deliberately. Numori Notes is a client-only SPA, so nothing in
// it ever exercised server rendering; this playground is what catches a
// component touching `document` or `window` during setup.
//
// Tailwind is configured here rather than through `numoriUi: { tailwind: true }`
// to demonstrate the common case: the app owns its CSS pipeline and pulls in the
// Numori tokens with a single import (see app/assets/css/main.css).
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  // The showcase opens in dark mode; the ThemeToggle flips the `.dark` class on
  // the client. Setting it here keeps SSR and the first client paint in sync.
  app: {
    head: {
      htmlAttrs: { class: 'dark' },
    },
  },

  modules: ['numori-ui/nuxt'],

  numoriUi: {
    prefix: 'Ui',
    // The library bundles only the icons its own components use; the showcase
    // draws many more, so it registers the extras via the module's escape hatch.
    // Regenerate the map with `npm run playground:icons`.
    icons: {
      extra: extraIcons,
    },
  },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },
})

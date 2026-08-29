<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-925 text-gray-900 dark:text-gray-300 font-sans">
    <div class="max-w-3xl mx-auto p-8 space-y-10">
      <header>
        <h1 class="text-2xl font-semibold">Numori UI</h1>
        <p class="text-sm text-gray-500 dark:text-gray-400">
          Nuxt module · auto-imported · SSR · Tailwind 4
        </p>
      </header>

      <!-- Buttons -->
      <section class="space-y-3">
        <h2 class="text-xs font-semibold uppercase tracking-wider text-gray-400">Buttons</h2>
        <div class="flex flex-wrap gap-2">
          <UiButton>Solid</UiButton>
          <UiButton variant="outline">Outline</UiButton>
          <UiButton variant="ghost">Ghost</UiButton>
          <UiButton color="red">Danger</UiButton>
          <UiButton color="green">Success</UiButton>
          <UiButton :loading="true">Loading</UiButton>
          <UiButton variant="ghost" color="gray" icon-only aria-label="More">
            <UiIcon name="mdi:dots-vertical" class="w-5 h-5" />
          </UiButton>
        </div>
      </section>

      <!-- Form controls -->
      <section class="space-y-4">
        <h2 class="text-xs font-semibold uppercase tracking-wider text-gray-400">Form controls</h2>

        <UiFormField label="Email" hint="Validated on blur.">
          <UiInput v-model="email" type="email" placeholder="you@example.com" clearable />
        </UiFormField>

        <UiFormField label="Theme">
          <UiSelect v-model="theme" :options="themeOptions" searchable />
        </UiFormField>

        <div class="flex flex-wrap items-center gap-6">
          <label class="flex items-center gap-2 text-sm">
            <UiCheckbox v-model="accepted" /> Accept terms
          </label>
          <label class="flex items-center gap-2 text-sm">
            <UiToggle v-model="notifications" /> Notifications
          </label>
        </div>

        <div class="flex items-center gap-4">
          <UiSlider v-model="volume" :min="0" :max="100" />
          <span class="text-sm tabular-nums w-10">{{ volume }}</span>
        </div>
      </section>

      <!-- Feedback -->
      <section class="space-y-3">
        <h2 class="text-xs font-semibold uppercase tracking-wider text-gray-400">Feedback</h2>
        <UiAlert color="red" icon="mdi:alert-circle">Something needs your attention.</UiAlert>
        <UiAlert color="green" icon="mdi:check-circle" bordered>Saved successfully.</UiAlert>
        <UiProgressBar :current="volume" :total="100" label="Upload" show-value />
        <div class="flex flex-wrap items-center gap-2">
          <UiBadge>Default</UiBadge>
          <UiBadge color="green" icon="mdi:check">Passing</UiBadge>
          <UiKbd>⌘</UiKbd>
          <UiKbd>K</UiKbd>
        </div>
      </section>

      <!-- Overlays: these are what would break under SSR if a component
           touched the DOM during setup. -->
      <section class="space-y-3">
        <h2 class="text-xs font-semibold uppercase tracking-wider text-gray-400">Overlays</h2>
        <div class="flex flex-wrap items-center gap-3">
          <UiDropdown>
            <template #trigger="{ toggle }">
              <UiButton variant="outline" color="gray" @click="toggle">
                Menu
                <UiIcon name="mdi:chevron-down" class="w-4 h-4" />
              </UiButton>
            </template>
            <UiDropdownItem icon="mdi:pencil" label="Rename" />
            <UiDivider />
            <UiDropdownItem icon="mdi:trash-can-outline" label="Delete" color="red" />
          </UiDropdown>

          <UiTooltip text="CSS-only tooltip.">
            <UiButton variant="ghost" color="gray">Hover me</UiButton>
          </UiTooltip>

          <UiButton @click="showModal = true">Open modal</UiButton>
        </div>

        <div class="flex items-center gap-3">
          <UiAvatar />
          <UiAvatar color="green" ring />
          <UiStepper v-model="step" :steps="4" />
        </div>
      </section>

      <UiModal :show="showModal" max-width="md" @close="showModal = false">
        <div class="p-6 space-y-4">
          <h3 class="text-lg font-semibold">A teleported modal</h3>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            Registers a back-button handler while open. Drive it from your host with
            <code class="text-primary-500">useBackButton().invoke()</code>.
          </p>
          <div class="flex justify-end gap-2">
            <UiButton variant="ghost" color="gray" @click="showModal = false">Close</UiButton>
            <UiButton @click="showModal = false">Got it</UiButton>
          </div>
        </div>
      </UiModal>
    </div>
  </div>
</template>

<script setup>
/**
 * Nuxt playground.
 *
 * No component imports and no `ref` import: the module registers every `Ui*`
 * component with Nuxt, and Nuxt auto-imports the Vue APIs. That is the whole
 * point — this file proves the module wires itself in, and because SSR is on it
 * also proves none of the components touch the DOM during setup.
 */
const email = ref('')
const theme = ref('system')
const volume = ref(40)
const step = ref(2)
const accepted = ref(false)
const notifications = ref(true)
const showModal = ref(false)

const themeOptions = [
  { value: 'system', label: 'System', icon: 'mdi:theme-light-dark' },
  { value: 'light', label: 'Light', icon: 'mdi:weather-sunny' },
  { value: 'dark', label: 'Dark', icon: 'mdi:weather-night' },
]
</script>

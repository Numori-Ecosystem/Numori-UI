<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-925 text-gray-900 dark:text-gray-300 font-sans">
    <div class="max-w-3xl mx-auto p-8 space-y-10">
      <header class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold">Numori UI</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            Vite plugin · auto-imported · Tailwind 4
          </p>
        </div>
        <UiButton variant="outline" color="gray" @click="toggleDark">
          <UiIcon :name="isDark ? 'mdi:weather-sunny' : 'mdi:weather-night'" class="w-4 h-4" />
          {{ isDark ? 'Light' : 'Dark' }}
        </UiButton>
      </header>

      <!-- Buttons: exercises the variant x colour x size matrix -->
      <section class="space-y-3">
        <h2 class="text-xs font-semibold uppercase tracking-wider text-gray-400">Buttons</h2>
        <div class="flex flex-wrap gap-2">
          <UiButton>Solid</UiButton>
          <UiButton variant="outline">Outline</UiButton>
          <UiButton variant="ghost">Ghost</UiButton>
          <UiButton variant="dashed">Dashed</UiButton>
          <UiButton variant="text">Text</UiButton>
          <UiButton color="red">Danger</UiButton>
          <UiButton color="green">Success</UiButton>
          <UiButton :loading="loading" @click="fakeSave">
            {{ loading ? 'Saving' : 'Click to load' }}
          </UiButton>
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

        <UiFormField label="Password">
          <UiInput v-model="password" type="password" placeholder="••••••••" />
        </UiFormField>

        <UiFormField label="Quantity">
          <UiInput v-model="quantity" type="number" :min="0" :max="10" />
        </UiFormField>

        <UiFormField label="Theme">
          <UiSelect v-model="theme" :options="themeOptions" searchable />
        </UiFormField>

        <UiFormField label="Notes">
          <UiInput v-model="notes" type="textarea" :rows="3" resize="vertical" />
        </UiFormField>

        <div class="flex flex-wrap items-center gap-6">
          <label class="flex items-center gap-2 text-sm">
            <UiCheckbox v-model="accepted" /> Accept terms
          </label>
          <label class="flex items-center gap-2 text-sm">
            <UiToggle v-model="notifications" /> Notifications
          </label>
          <label class="flex items-center gap-2 text-sm">
            <UiRadio v-model="plan" value="free" /> Free
          </label>
          <label class="flex items-center gap-2 text-sm">
            <UiRadio v-model="plan" value="pro" /> Pro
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
          <UiBadge color="red">Failing</UiBadge>
          <UiKbd>⌘</UiKbd>
          <UiKbd>K</UiKbd>
        </div>
      </section>

      <!-- Overlays: dropdown, tooltip, modal, prompt -->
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
            <UiDropdownItem icon="mdi:content-copy" label="Duplicate" />
            <UiDivider />
            <UiDropdownItem icon="mdi:trash-can-outline" label="Delete" color="red" />
          </UiDropdown>

          <UiTooltip text="Tooltips are CSS-only — no JS listeners.">
            <UiButton variant="ghost" color="gray">Hover me</UiButton>
          </UiTooltip>

          <UiButton @click="showModal = true">Open modal</UiButton>
          <UiButton variant="outline" color="red" @click="showPrompt = true"
            >Confirm action</UiButton
          >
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
            Rendered into &lt;body&gt;, fullscreen on mobile, and it registers a back-button handler
            while open.
          </p>
          <div class="flex justify-end gap-2">
            <UiButton variant="ghost" color="gray" @click="showModal = false">Close</UiButton>
            <UiButton @click="showModal = false">Got it</UiButton>
          </div>
        </div>
      </UiModal>

      <UiPrompt
        :show="showPrompt"
        title="Delete this note?"
        message="This cannot be undone."
        confirm-text="Delete"
        confirm-color="red"
        @close="showPrompt = false"
        @confirm="showPrompt = false"
      />
    </div>
  </div>
</template>

<script setup>
/**
 * Vite playground.
 *
 * Every `Ui*` tag below is auto-imported by `numori-ui/vite` — note the total
 * absence of component imports in this block. That is the point of the
 * playground: it proves the plugin resolves the components out of the package,
 * and that Tailwind generates their utilities from the `@source` declarations
 * in `numori-ui/css`.
 */
import { ref } from 'vue'

const email = ref('')
const password = ref('')
const notes = ref('')
const quantity = ref(1)
const theme = ref('system')
const volume = ref(40)
const step = ref(2)
const plan = ref('free')
const accepted = ref(false)
const notifications = ref(true)
const loading = ref(false)
const showModal = ref(false)
const showPrompt = ref(false)
const isDark = ref(true)

const themeOptions = [
  { value: 'system', label: 'System', icon: 'mdi:theme-light-dark' },
  { value: 'light', label: 'Light', icon: 'mdi:weather-sunny' },
  { value: 'dark', label: 'Dark', icon: 'mdi:weather-night' },
]

const toggleDark = () => {
  isDark.value = !isDark.value
  document.documentElement.classList.toggle('dark', isDark.value)
}

const fakeSave = () => {
  loading.value = true
  setTimeout(() => (loading.value = false), 1200)
}
</script>

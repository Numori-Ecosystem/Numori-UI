<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-925 text-gray-900 dark:text-gray-300 font-sans">
    <div class="mx-auto max-w-5xl space-y-12 p-6 sm:p-10">
      <!-- Static banners at the very top show every colour + affordance at once. -->
      <div class="space-y-1.5 overflow-hidden rounded-xl">
        <UiBanner
          v-for="c in bannerColors"
          :key="c"
          :show="true"
          :color="c"
          :icon="bannerIcons[c]"
          :message="`Banner colour: ${c}`"
          :safe-area="false"
        />
        <UiBanner
          :show="bannerOpen"
          color="info"
          icon="mdi:cursor-default-click-outline"
          message="Clickable + dismissible banner — toggle me from Feedback."
          clickable
          dismissible
          :safe-area="false"
          @click="notify('Banner clicked')"
          @dismiss="bannerOpen = false"
        />
      </div>

      <header class="flex items-start justify-between gap-4">
        <UiSectionHeading
          eyebrow="Numori UI"
          title="Component showcase"
          subtitle="Vite plugin · auto-imported · Tailwind 4 · every variation"
        />
        <UiThemeToggle
          :is-dark="isDark"
          :label="isDark ? 'Switch to light' : 'Switch to dark'"
          @toggle="toggleTheme"
        />
      </header>

      <!-- ══ Actions ═══════════════════════════════════════════════ -->
      <section class="space-y-4">
        <div class="border-b border-gray-200 pb-2 dark:border-gray-800">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Actions</h2>
        </div>

        <div :class="panel">
          <p :class="panelLabel">UiButton</p>

          <div class="space-y-2">
            <p :class="subLabel">Variants × colours</p>
            <div v-for="v in buttonVariants" :key="v" class="flex flex-wrap items-center gap-2">
              <span class="w-14 shrink-0 text-xs text-gray-400">{{ v }}</span>
              <UiButton v-for="c in buttonColors" :key="c" :variant="v" :color="c">{{
                c
              }}</UiButton>
            </div>
          </div>

          <div class="space-y-2">
            <p :class="subLabel">Sizes</p>
            <div class="flex flex-wrap items-center gap-2">
              <UiButton v-for="s in buttonSizes" :key="s" :size="s">{{ s }}</UiButton>
            </div>
          </div>

          <div class="space-y-2">
            <p :class="subLabel">Shapes</p>
            <div class="flex flex-wrap items-center gap-2">
              <UiButton v-for="sh in buttonShapes" :key="sh" variant="outline" :shape="sh">
                {{ sh }}
              </UiButton>
            </div>
          </div>

          <div class="space-y-2">
            <p :class="subLabel">States</p>
            <div class="flex flex-wrap items-center gap-2">
              <UiButton disabled>Disabled</UiButton>
              <UiButton :loading="true">Loading</UiButton>
              <UiButton :loading="loading" @click="fakeSave">{{
                loading ? 'Saving' : 'Click to load'
              }}</UiButton>
              <UiButton icon-only aria-label="Icon only"
                ><UiIcon name="mdi:plus" class="h-5 w-5"
              /></UiButton>
              <UiButton tag="a" href="#" variant="link">Anchor (tag=a)</UiButton>
            </div>
            <UiButton block>Block (full width)</UiButton>
          </div>

          <div class="space-y-2">
            <p :class="subLabel">Menu &amp; list-item variants</p>
            <div class="max-w-xs rounded-lg border border-gray-200 p-1 dark:border-gray-800">
              <UiButton variant="menu-item">
                <UiIcon name="mdi:pencil" class="h-4 w-4" />
                <span class="flex-1 text-left">Menu item</span>
              </UiButton>
              <UiButton variant="menu-item" color="red">
                <UiIcon name="mdi:trash-can-outline" class="h-4 w-4" />
                <span class="flex-1 text-left">Danger item</span>
              </UiButton>
            </div>
            <div
              class="max-w-xs space-y-0.5 rounded-lg border border-gray-200 p-1 dark:border-gray-800"
            >
              <UiButton variant="list-item"
                ><span class="flex-1 text-left">List item</span></UiButton
              >
              <UiButton variant="list-item" color="red">
                <span class="flex-1 text-left">Danger list item</span>
              </UiButton>
            </div>
          </div>
        </div>

        <div :class="panel">
          <p :class="panelLabel">UiSegmented</p>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="space-y-2">
              <p :class="subLabel">variant=solid · shape=pill (default)</p>
              <UiSegmented v-model="seg.a" :options="segOptions" aria-label="a" />
            </div>
            <div class="space-y-2">
              <p :class="subLabel">variant=outline · shape=pill</p>
              <UiSegmented v-model="seg.b" variant="outline" :options="segOptions" aria-label="b" />
            </div>
            <div class="space-y-2">
              <p :class="subLabel">variant=ghost · shape=pill</p>
              <UiSegmented v-model="seg.c" variant="ghost" :options="segOptions" aria-label="c" />
            </div>
            <div class="space-y-2">
              <p :class="subLabel">variant=solid · shape=round</p>
              <UiSegmented v-model="seg.d" shape="round" :options="segOptions" aria-label="d" />
            </div>
            <div class="space-y-2">
              <p :class="subLabel">variant=outline · shape=round</p>
              <UiSegmented
                v-model="seg.h"
                variant="outline"
                shape="round"
                :options="segOptions"
                aria-label="h"
              />
            </div>
            <div class="space-y-2">
              <p :class="subLabel">variant=ghost · shape=square</p>
              <UiSegmented
                v-model="seg.i"
                variant="ghost"
                shape="square"
                :options="segOptions"
                aria-label="i"
              />
            </div>
            <div class="space-y-2">
              <p :class="subLabel">size=sm · variant=outline</p>
              <UiSegmented
                v-model="seg.e"
                variant="outline"
                size="sm"
                :options="segOptions"
                aria-label="e"
              />
            </div>
            <div class="space-y-2">
              <p :class="subLabel">variant=ghost · icons + a disabled option</p>
              <UiSegmented v-model="seg.f" variant="ghost" :options="viewOptions" aria-label="f" />
            </div>
          </div>
          <div class="space-y-2">
            <p :class="subLabel">block (full width) · variant=outline</p>
            <UiSegmented
              v-model="seg.g"
              variant="outline"
              block
              :options="segOptions"
              aria-label="g"
            />
          </div>
        </div>

        <div :class="panel">
          <p :class="panelLabel">UiThemeToggle</p>
          <div class="flex items-center gap-3">
            <UiThemeToggle :is-dark="true" label="Dark state" @toggle="() => {}" />
            <UiThemeToggle :is-dark="false" label="Light state" @toggle="() => {}" />
            <UiThemeToggle
              :is-dark="isDark"
              :label="isDark ? 'Light' : 'Dark'"
              @toggle="toggleTheme"
            />
            <span class="text-sm text-gray-500 dark:text-gray-400"
              >Stateless — host owns theme.</span
            >
          </div>
        </div>
      </section>

      <!-- ══ Forms ═════════════════════════════════════════════════ -->
      <section class="space-y-4">
        <div class="border-b border-gray-200 pb-2 dark:border-gray-800">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Forms</h2>
        </div>

        <div :class="panel">
          <p :class="panelLabel">UiInput · UiFormField</p>

          <div class="space-y-2">
            <p :class="subLabel">Types</p>
            <div class="grid gap-4 sm:grid-cols-2">
              <UiFormField label="Text"
                ><UiInput v-model="form.text" placeholder="Text"
              /></UiFormField>
              <UiFormField label="Number (steppers)">
                <UiInput v-model="form.num" type="number" :min="0" :max="10" />
              </UiFormField>
              <UiFormField label="Password"
                ><UiInput v-model="form.pass" type="password"
              /></UiFormField>
              <UiFormField label="Email">
                <UiInput v-model="form.email" type="email" placeholder="you@example.com" />
              </UiFormField>
              <UiFormField label="Phone"><UiInput v-model="form.phone" type="phone" /></UiFormField>
              <UiFormField label="Textarea">
                <UiInput v-model="form.notes" type="textarea" :rows="3" resize="vertical" />
              </UiFormField>
            </div>
          </div>

          <div class="space-y-2">
            <p :class="subLabel">States &amp; adornments</p>
            <div class="grid gap-4 sm:grid-cols-2">
              <UiInput v-model="form.left" icon-left="mdi:magnify" placeholder="icon-left" />
              <UiInput v-model="form.right" icon-right="mdi:calendar" placeholder="icon-right" />
              <UiInput v-model="form.clear" clearable placeholder="clearable" />
              <UiInput v-model="form.text2" placeholder="disabled" disabled />
              <UiInput v-model="form.ro" readonly />
              <UiFormField label="With error" :error="'This field has an error.'">
                <UiInput v-model="form.err" />
              </UiFormField>
            </div>
          </div>

          <div class="space-y-2">
            <p :class="subLabel">Number stepper layouts</p>
            <div class="grid gap-4 sm:grid-cols-2">
              <UiInput
                v-for="sl in stepperLayouts"
                :key="sl"
                v-model="form.num"
                type="number"
                :stepper-layout="sl"
                :placeholder="sl"
              />
            </div>
          </div>

          <div class="space-y-2">
            <p :class="subLabel">FormField (label, optional, hint, error)</p>
            <UiFormField
              label="Username"
              optional
              hint="Letters and numbers only."
              :error="form.user.length > 12 ? 'Too long (max 12).' : ''"
            >
              <UiInput v-model="form.user" placeholder="ada" />
            </UiFormField>
          </div>
        </div>

        <div :class="panel">
          <p :class="panelLabel">UiSelect</p>
          <div class="grid gap-4 sm:grid-cols-3">
            <div class="space-y-2">
              <p :class="subLabel">size=xs</p>
              <UiSelect v-model="sel.a" size="xs" :options="fruitOptions" block />
            </div>
            <div class="space-y-2">
              <p :class="subLabel">size=sm</p>
              <UiSelect v-model="sel.b" size="sm" :options="fruitOptions" block />
            </div>
            <div class="space-y-2">
              <p :class="subLabel">size=md · searchable</p>
              <UiSelect v-model="sel.c" :options="fruitOptions" searchable block />
            </div>
          </div>
          <div class="grid gap-4 sm:grid-cols-3">
            <div class="space-y-2">
              <p :class="subLabel">grouped + icons + subtitle</p>
              <UiSelect v-model="sel.d" :options="assigneeOptions" searchable block />
            </div>
            <div class="space-y-2">
              <p :class="subLabel">loading</p>
              <UiSelect
                v-model="sel.e"
                :options="[]"
                :loading="true"
                loading-text="Fetching…"
                block
              />
            </div>
            <div class="space-y-2">
              <p :class="subLabel">disabled + placeholder</p>
              <UiSelect
                v-model="sel.f"
                :options="fruitOptions"
                disabled
                placeholder="Disabled"
                block
              />
            </div>
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div :class="panel">
            <p :class="panelLabel">UiCheckbox</p>
            <div class="flex flex-wrap items-center gap-4">
              <label v-for="s in checkableSizes" :key="s" class="flex items-center gap-2 text-sm">
                <UiCheckbox :model-value="true" :size="s" /> {{ s }} on
              </label>
              <label class="flex items-center gap-2 text-sm"
                ><UiCheckbox :model-value="false" /> off</label
              >
              <label class="flex items-center gap-2 text-sm text-gray-400">
                <UiCheckbox :model-value="true" disabled /> disabled
              </label>
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiRadio</p>
            <div class="space-y-4">
              <div class="space-y-2">
                <p :class="subLabel">A group — one selection at a time</p>
                <div class="flex flex-wrap items-center gap-4">
                  <label
                    v-for="opt in planOptions"
                    :key="opt.value"
                    class="flex items-center gap-2 text-sm"
                  >
                    <UiRadio v-model="radioPlan" :value="opt.value" name="plan-demo" />
                    {{ opt.label }}
                  </label>
                  <span class="text-xs text-gray-400 dark:text-gray-500">→ {{ radioPlan }}</span>
                </div>
              </div>
              <div class="space-y-2">
                <p :class="subLabel">Sizes (a group)</p>
                <div class="flex flex-wrap items-center gap-4">
                  <label
                    v-for="s in checkableSizes"
                    :key="s"
                    class="flex items-center gap-2 text-sm"
                  >
                    <UiRadio v-model="radioSize" :value="s" :size="s" name="size-demo" /> {{ s }}
                  </label>
                </div>
              </div>
              <div class="space-y-2">
                <p :class="subLabel">A group with a disabled option</p>
                <div class="flex flex-wrap items-center gap-4">
                  <label class="flex items-center gap-2 text-sm">
                    <UiRadio v-model="radioTier" value="free" name="tier-demo" /> Free
                  </label>
                  <label class="flex items-center gap-2 text-sm">
                    <UiRadio v-model="radioTier" value="pro" name="tier-demo" /> Pro
                  </label>
                  <label class="flex items-center gap-2 text-sm text-gray-400">
                    <UiRadio v-model="radioTier" value="enterprise" name="tier-demo" disabled />
                    Enterprise
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiToggle</p>
            <div class="space-y-2">
              <div v-for="c in toggleColors" :key="c" class="flex items-center gap-4">
                <span class="w-16 text-xs text-gray-400">{{ c }}</span>
                <UiToggle
                  v-for="s in toggleSizes"
                  :key="s"
                  v-model="toggleState[c + s]"
                  :size="s"
                  :color="c"
                />
                <UiToggle :model-value="true" :color="c" disabled />
              </div>
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiSlider</p>
            <div class="space-y-3">
              <UiSlider v-model="volume" :min="0" :max="100" />
              <UiSlider v-model="volume" :min="0" :max="100" :step="10" />
              <UiSlider :model-value="50" :min="0" :max="100" disabled />
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiFileInput</p>
            <div class="flex flex-wrap items-center gap-3">
              <UiFileInput accept="image/*" @select="onFile">
                <UiButton variant="outline" color="gray" size="sm">
                  <UiIcon name="mdi:upload" class="h-4 w-4" /> Single
                </UiButton>
              </UiFileInput>
              <UiFileInput multiple @select="onFiles">
                <UiButton variant="outline" color="gray" size="sm">Multiple</UiButton>
              </UiFileInput>
              <UiFileInput disabled>
                <UiButton variant="outline" color="gray" size="sm" disabled>Disabled</UiButton>
              </UiFileInput>
              <span class="text-sm text-gray-500 dark:text-gray-400">{{ fileName || '—' }}</span>
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiNumpad</p>
            <div class="flex flex-col items-center gap-3">
              <div class="flex gap-2">
                <span
                  v-for="i in 6"
                  :key="i"
                  class="h-3 w-3 rounded-full transition-colors"
                  :class="i <= pin.length ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-700'"
                />
              </div>
              <UiNumpad :can-delete="pin.length > 0" @digit="onDigit" @delete="onBackspace" />
            </div>
          </div>
        </div>
      </section>

      <!-- ══ Data display ══════════════════════════════════════════ -->
      <section class="space-y-4">
        <div class="border-b border-gray-200 pb-2 dark:border-gray-800">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Data display</h2>
        </div>

        <div :class="panel">
          <p :class="panelLabel">UiCard</p>
          <div class="grid gap-4 sm:grid-cols-3">
            <UiCard v-for="p in cardPaddings" :key="p">padding={{ p }}</UiCard>
            <UiCard v-for="r in cardRadii" :key="r" :radius="r">radius={{ r }}</UiCard>
            <UiCard :bordered="false" shadow="card-hover">no border</UiCard>
            <UiCard interactive>interactive</UiCard>
            <UiCard highlighted>highlighted</UiCard>
            <UiCard>
              <template #header><span class="font-semibold">Header</span></template>
              Body between a header and footer.
              <template #footer><UiButton size="sm" block>Footer action</UiButton></template>
            </UiCard>
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div :class="panel">
            <p :class="panelLabel">UiIcon</p>
            <div class="flex items-center gap-3 text-gray-600 dark:text-gray-300">
              <UiIcon name="mdi:home-outline" class="h-4 w-4" />
              <UiIcon name="mdi:cog-outline" class="h-5 w-5" />
              <UiIcon name="mdi:heart" class="h-6 w-6 text-primary-500" />
              <UiIcon name="mdi:star" class="h-7 w-7 text-warning-400" />
              <UiIcon name="mdi:check-circle" class="h-8 w-8 text-success-500" />
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiIconTile — colours × sizes</p>
            <div v-for="c in iconTileColors" :key="c" class="flex items-center gap-3">
              <span class="w-16 text-xs text-gray-400">{{ c }}</span>
              <UiIconTile
                v-for="s in iconTileSizes"
                :key="s"
                icon="mdi:star-four-points-outline"
                :color="c"
                :size="s"
              />
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiAvatar</p>
            <div class="flex flex-wrap items-center gap-3">
              <UiAvatar v-for="s in avatarSizes" :key="s" :size="s" />
              <UiDivider direction="vertical" />
              <UiAvatar color="gray" />
              <UiAvatar ring />
              <UiAvatar fallback-icon="mdi:account-group" />
              <UiAvatar src="https://i.pravatar.cc/96?img=12" alt="A user" />
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiBadge — colours × sizes</p>
            <div v-for="c in badgeColors" :key="c" class="flex items-center gap-2">
              <span class="w-16 text-xs text-gray-400">{{ c }}</span>
              <UiBadge v-for="s in badgeSizes" :key="s" :color="c" :size="s">{{ s }}</UiBadge>
              <UiBadge :color="c" icon="mdi:check">icon</UiBadge>
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiKbd</p>
            <div class="flex flex-wrap items-center gap-1.5">
              <UiKbd>⌘</UiKbd><UiKbd>⇧</UiKbd><UiKbd>K</UiKbd>
              <span class="text-sm text-gray-400">or</span>
              <UiKbd>Ctrl</UiKbd><UiKbd>Enter</UiKbd>
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiDivider</p>
            <div class="space-y-1 text-sm text-gray-500 dark:text-gray-400">
              <template v-for="c in dividerColors" :key="c">
                <span>{{ c }}</span>
                <UiDivider :color="c" />
              </template>
              <div class="flex items-center gap-2 pt-1">
                Vertical:
                <UiDivider v-for="c in dividerColors" :key="c" direction="vertical" :color="c" />
              </div>
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiSpinner — sizes</p>
            <div class="flex items-center gap-4 text-primary-600 dark:text-primary-400">
              <UiSpinner v-for="s in spinnerSizes" :key="s" :size="s" />
              <UiSpinner size="md" label="With label" class="text-gray-500" />
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiProgressBar — colours × heights</p>
            <div class="space-y-3">
              <template v-for="c in progressColors" :key="c">
                <UiProgressBar :current="65" :total="100" :color="c" :label="c" show-value />
              </template>
              <UiProgressBar
                v-for="h in progressHeights"
                :key="h"
                :current="40"
                :total="100"
                :height="h"
              />
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiStepper</p>
            <div class="space-y-3">
              <div class="flex flex-wrap items-center gap-3">
                <UiButton
                  size="sm"
                  variant="outline"
                  color="gray"
                  :disabled="step <= 1"
                  @click="step = Math.max(1, step - 1)"
                >
                  <UiIcon name="mdi:chevron-left" class="h-4 w-4" /> Prev
                </UiButton>
                <UiStepper v-model="step" :steps="5" />
                <UiButton
                  size="sm"
                  variant="outline"
                  color="gray"
                  :disabled="step >= 5"
                  @click="step = Math.min(5, step + 1)"
                >
                  Next <UiIcon name="mdi:chevron-right" class="h-4 w-4" />
                </UiButton>
                <span class="text-sm tabular-nums text-gray-500 dark:text-gray-400">
                  Step {{ step }} / 5
                </span>
              </div>
              <p class="text-xs text-gray-400 dark:text-gray-500">The dots are clickable too.</p>
            </div>
          </div>

          <div :class="[panel, 'sm:col-span-2']">
            <p :class="panelLabel">UiCodeBlock</p>
            <div class="space-y-3">
              <UiCodeBlock label="Terminal" code="npm install numori-ui" />
              <UiCodeBlock code="import { UiButton } from 'numori-ui'" />
            </div>
          </div>

          <div :class="[panel, 'sm:col-span-2']">
            <p :class="panelLabel">UiTable</p>
            <div class="space-y-4">
              <div class="space-y-2">
                <p :class="subLabel">Data table</p>
                <UiTable caption="Team" :columns="teamColumns" :rows="teamRows" />
              </div>
              <div class="space-y-2">
                <p :class="subLabel">Comparison — header column + highlight + per-column icons</p>
                <UiTable
                  caption="How Numori compares"
                  :columns="compareColumns"
                  :rows="compareRows"
                />
              </div>
            </div>
          </div>

          <div :class="[panel, 'sm:col-span-2']">
            <p :class="panelLabel">UiSectionHeading — sizes &amp; alignment</p>
            <div class="space-y-6">
              <UiSectionHeading
                v-for="s in sectionSizes"
                :key="s"
                :size="s"
                eyebrow="Eyebrow"
                :title="`Size ${s}`"
                subtitle="An independent visual size, separate from the heading level."
              />
              <UiSectionHeading
                align="center"
                eyebrow="Centered"
                title="Centered heading"
                subtitle="align=center"
              />
            </div>
          </div>
        </div>
      </section>

      <!-- ══ Navigation & menus ════════════════════════════════════ -->
      <section class="space-y-4">
        <div class="border-b border-gray-200 pb-2 dark:border-gray-800">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Navigation & menus</h2>
        </div>

        <div :class="panel">
          <p :class="panelLabel">UiBreadcrumb</p>
          <div class="space-y-3">
            <UiBreadcrumb :items="breadcrumbItems" />
            <UiBreadcrumb :items="breadcrumbItems" separator-icon="mdi:slash-forward" />
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div :class="panel">
            <p :class="panelLabel">UiDropdown — alignment & direction</p>
            <div class="flex flex-wrap gap-2">
              <UiDropdown
                v-for="d in dropdownConfigs"
                :key="d.label"
                :align="d.align"
                :drop="d.drop"
              >
                <template #trigger="{ toggle }">
                  <UiButton variant="outline" color="gray" size="sm" @click="toggle">
                    {{ d.label }} <UiIcon name="mdi:chevron-down" class="h-4 w-4" />
                  </UiButton>
                </template>
                <UiDropdownItem icon="mdi:pencil" label="Rename" @click="notify('Rename')" />
                <UiDropdownItem
                  icon="mdi:content-copy"
                  label="Duplicate"
                  shortcut="⌘D"
                  @click="notify('Duplicate')"
                />
                <UiDropdownItem icon="mdi:lock" label="Disabled" disabled />
                <UiDropdownSubmenu
                  icon="mdi:export"
                  label="Export"
                  :align-left="d.align === 'right'"
                >
                  <UiDropdownItem icon="mdi:file-pdf-box" label="PDF" @click="notify('PDF')" />
                  <UiDropdownItem
                    icon="mdi:language-markdown"
                    label="Markdown"
                    @click="notify('MD')"
                  />
                </UiDropdownSubmenu>
                <UiDivider />
                <UiDropdownRow>
                  <UiButton
                    variant="menu-item"
                    class="flex-1 justify-center rounded-none"
                    @click="notify('Lock')"
                  >
                    <UiIcon name="mdi:lock-outline" class="h-4 w-4" /> Lock
                  </UiButton>
                  <UiDivider direction="vertical" />
                  <UiButton
                    variant="menu-item"
                    color="red"
                    class="flex-1 justify-center rounded-none"
                    @click="notify('Sign out')"
                  >
                    <UiIcon name="mdi:logout" class="h-4 w-4" /> Out
                  </UiButton>
                </UiDropdownRow>
                <UiDivider />
                <UiDropdownItem
                  icon="mdi:trash-can-outline"
                  label="Delete"
                  color="red"
                  @click="notify('Delete')"
                />
              </UiDropdown>
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiListMenu — presets</p>
            <div class="space-y-4">
              <UiListMenu label="Default preset">
                <UiListMenuItem icon="mdi:account-outline" clickable @click="notify('Profile')">
                  Clickable row
                </UiListMenuItem>
                <UiListMenuItem
                  icon="mdi:bell-outline"
                  :toggle="wordWrap"
                  @update:toggle="wordWrap = $event"
                >
                  Toggle row
                  <template #suffix
                    ><UiToggle :model-value="wordWrap" size="sm" readonly
                  /></template>
                </UiListMenuItem>
                <UiListMenuItem icon="mdi:information-outline" hint="A little more context.">
                  Static row with hint
                </UiListMenuItem>
                <UiListMenuItem icon="mdi:lock" clickable disabled>Disabled row</UiListMenuItem>
              </UiListMenu>

              <UiListMenu label="Settings preset" preset="settings">
                <UiListMenuItem icon="mdi:translate">
                  Language
                  <template #suffix><UiBadge color="gray">EN</UiBadge></template>
                </UiListMenuItem>
                <UiListMenuItem icon="mdi:palette-outline" size="sm" clickable
                  >Compact (sm)</UiListMenuItem
                >
              </UiListMenu>

              <UiListMenu label="Danger zone" danger>
                <UiListMenuItem
                  icon="mdi:trash-can-outline"
                  danger
                  clickable
                  @click="showPrompt = true"
                >
                  Delete account
                </UiListMenuItem>
              </UiListMenu>
            </div>
          </div>
        </div>
      </section>

      <!-- ══ Layout & lists ════════════════════════════════════════ -->
      <section class="space-y-4">
        <div class="border-b border-gray-200 pb-2 dark:border-gray-800">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Layout & lists</h2>
        </div>
        <div :class="panel">
          <p :class="panelLabel">
            UiSplitPane — drag, or focus the splitter and use ← → (Shift ×5), Home, End, Enter;
            double-click resets
          </p>
          <div class="h-64 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800">
            <UiSplitPane
              v-model="splitSize"
              :min="160"
              :max="520"
              :end-min="200"
              label="Resize demo panes"
            >
              <template #start="{ size }">
                <div class="h-full bg-gray-50 p-3 text-sm dark:bg-gray-900">
                  Start pane · {{ size }}px
                </div>
              </template>
              <template #end>
                <UiSplitPane
                  direction="vertical"
                  :default-size="120"
                  :min="60"
                  :max="200"
                  :end-min="60"
                  label="Resize nested panes"
                >
                  <template #start>
                    <div class="h-full p-3 text-sm">Nested top</div>
                  </template>
                  <template #end>
                    <div class="h-full p-3 text-sm">Nested bottom</div>
                  </template>
                </UiSplitPane>
              </template>
            </UiSplitPane>
          </div>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div :class="panel">
            <p :class="panelLabel">
              UiVirtualList — 10,000 rows, {{ virtualRange.start }}–{{ virtualRange.end }} rendered
            </p>
            <UiVirtualList
              ref="virtualRef"
              :items="virtualItems"
              :item-height="44"
              label="Ten thousand rows"
              class="h-64 rounded-lg border border-gray-200 dark:border-gray-800"
              @range="virtualRange = $event"
            >
              <template #default="{ item }">
                <div
                  class="flex h-full items-center gap-3 border-b border-gray-100 px-3 text-sm dark:border-gray-800"
                >
                  <UiAvatar size="xs" :initials="item.initials" :alt="item.label" color="gray" />
                  <span class="truncate">{{ item.label }}</span>
                </div>
              </template>
            </UiVirtualList>
            <div class="flex gap-2">
              <UiButton
                size="sm"
                variant="outline"
                color="gray"
                @click="virtualRef?.scrollToIndex(0, 'start')"
                >Top</UiButton
              >
              <UiButton
                size="sm"
                variant="outline"
                color="gray"
                @click="virtualRef?.scrollToIndex(4999, 'center')"
                >Row 5,000</UiButton
              >
              <UiButton
                size="sm"
                variant="outline"
                color="gray"
                @click="virtualRef?.scrollToIndex(9999, 'end')"
                >Bottom</UiButton
              >
            </div>
          </div>
          <div :class="panel">
            <p :class="panelLabel">
              UiTree — arrows, Home/End, type-ahead, *; drag rows onto folders
            </p>
            <UiTree
              v-model="treeSelected"
              v-model:expanded="treeExpanded"
              :nodes="treeNodes"
              label="Demo folders"
              draggable
              :droppable="(node) => !node.id.startsWith('inbox')"
              @drop="
                treeLog = `Dropped ${$event.sourceId ?? 'external data'} on ${$event.node.label}`
              "
            />
            <p class="text-xs text-gray-500 dark:text-gray-400">
              Selected: {{ treeSelected }} · {{ treeLog || 'Nothing dropped yet' }}
            </p>
          </div>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div :class="panel">
            <p :class="panelLabel">UiSkeleton — text, rect, circle</p>
            <div v-for="n in 2" :key="n" class="flex items-center gap-3">
              <UiSkeleton variant="circle" class="size-9" />
              <UiSkeleton :lines="2" class="flex-1" />
            </div>
            <UiSkeleton variant="rect" class="h-20" label="Loading preview" />
          </div>
          <div :class="panel">
            <p :class="panelLabel">UiAvatar — initials, broken image fallback</p>
            <div class="flex flex-wrap items-center gap-3">
              <UiAvatar v-for="s in avatarSizes" :key="s" :size="s" initials="JD" alt="Jane Doe" />
              <UiAvatar initials="ab" alt="Ana Belén" color="gray" />
              <UiAvatar src="/does-not-exist.png" initials="NB" alt="Broken image" />
            </div>
          </div>
        </div>
      </section>

      <!-- ══ Compose & mobile ═══════════════════════════════════════ -->
      <section class="space-y-4">
        <div class="border-b border-gray-200 pb-2 dark:border-gray-800">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Compose & mobile</h2>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div :class="panel">
            <p :class="panelLabel">
              UiChipsInput — type, use commas, paste a list, ↑↓ Enter for suggestions, Backspace
            </p>
            <UiChipsInput
              v-model="chipRecipients"
              label="Recipients"
              placeholder="Add people"
              :parse="parseRecipient"
              :validate="(c) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.address)"
              :suggest="suggestRecipients"
              :chip-label="(c) => c.name || c.address"
              :chip-detail="(c) => c.address"
              :chip-key="(c) => c.address.toLowerCase()"
            />
            <p class="text-xs text-gray-500 dark:text-gray-400">
              {{ chipRecipients.map((c) => c.address).join(', ') || 'No one yet' }}
            </p>
            <UiChipsInput v-model="chipTags" label="Tags" placeholder="Add a tag" />
          </div>
          <div :class="panel">
            <p :class="panelLabel">
              UiDrawer — bottom sheet and side panel; Escape, backdrop, focus returns
            </p>
            <div class="flex flex-wrap gap-2">
              <UiButton size="sm" @click="drawerSide = 'bottom'">Bottom sheet</UiButton>
              <UiButton size="sm" variant="outline" color="gray" @click="drawerSide = 'right'"
                >Right panel</UiButton
              >
              <UiButton size="sm" variant="outline" color="gray" @click="drawerSide = 'left'"
                >Left panel</UiButton
              >
            </div>
            <p :class="panelLabel">UiToast — with an action</p>
            <UiButton size="sm" variant="outline" color="gray" @click="notifyUndo"
              >Archive something</UiButton
            >
            <p class="text-xs text-gray-500 dark:text-gray-400">
              {{ undoLog || 'Nothing undone yet' }}
            </p>
          </div>
        </div>
        <UiDrawer
          :show="!!drawerSide"
          :side="drawerSide || 'bottom'"
          size="md"
          labelledby="drawer-demo-title"
          @close="drawerSide = null"
        >
          <div
            class="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800"
          >
            <h3 id="drawer-demo-title" class="font-semibold">Drawer · {{ drawerSide }}</h3>
            <UiButton
              variant="ghost"
              color="gray"
              icon-only
              aria-label="Close"
              @click="drawerSide = null"
            >
              <UiIcon name="mdi:close" class="size-5" />
            </UiButton>
          </div>
          <div class="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
            <UiInput placeholder="First field" />
            <UiInput placeholder="Second field" />
            <p v-for="n in 12" :key="n" class="text-sm text-gray-500">Scrollable line {{ n }}</p>
          </div>
        </UiDrawer>
        <UiToast
          :toasts="undoToasts"
          position="bottom"
          @action="undoToast"
          @dismiss="dismissToast"
        />
      </section>

      <!-- ══ Overlays ══════════════════════════════════════════════ -->
      <section class="space-y-4">
        <div class="border-b border-gray-200 pb-2 dark:border-gray-800">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Overlays</h2>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div :class="panel">
            <p :class="panelLabel">UiModal — max-widths & options</p>
            <div class="flex flex-wrap gap-2">
              <UiButton
                v-for="mw in modalWidths"
                :key="mw"
                size="sm"
                variant="outline"
                color="gray"
                @click="openModal(mw)"
              >
                {{ mw }}
              </UiButton>
              <UiButton size="sm" @click="openModal('md', { persistent: true })"
                >persistent</UiButton
              >
              <UiButton size="sm" @click="openModal('md', { fullscreenMobile: false })">
                no fs-mobile
              </UiButton>
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiPrompt — confirm colours & options</p>
            <div class="flex flex-wrap gap-2">
              <UiButton size="sm" @click="openPrompt('primary')">primary</UiButton>
              <UiButton size="sm" color="red" @click="openPrompt('red')">danger</UiButton>
              <UiButton size="sm" color="amber" @click="openPrompt('amber')">warning</UiButton>
              <UiButton size="sm" variant="outline" color="gray" @click="promptActions = true">
                custom actions
              </UiButton>
              <UiButton
                size="sm"
                variant="outline"
                color="gray"
                @click="openPrompt('primary', true)"
              >
                loading on confirm
              </UiButton>
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiPopup</p>
            <div class="flex flex-wrap gap-6">
              <div class="relative inline-block">
                <UiButton variant="outline" color="gray" size="sm" @click="popupOpen = !popupOpen">
                  Default
                </UiButton>
                <UiPopup :show="popupOpen" :x="0" :y="40" @close="popupOpen = false">
                  <UiDropdownItem icon="mdi:pencil" label="Edit" @click="popupOpen = false" />
                  <UiDropdownItem
                    icon="mdi:trash-can-outline"
                    label="Delete"
                    color="red"
                    @click="popupOpen = false"
                  />
                </UiPopup>
              </div>
              <div class="relative inline-block">
                <UiButton
                  variant="outline"
                  color="gray"
                  size="sm"
                  @click="popup2Open = !popup2Open"
                >
                  width=w-64
                </UiButton>
                <UiPopup :show="popup2Open" :x="0" :y="40" width="w-64" @close="popup2Open = false">
                  <div class="p-3 text-sm text-gray-600 dark:text-gray-300">
                    Custom content in a wider popup.
                  </div>
                </UiPopup>
              </div>
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiTooltip — positions</p>
            <div class="flex flex-wrap items-center gap-3 py-4">
              <UiTooltip
                v-for="pos in tooltipPositions"
                :key="pos"
                :text="`Tooltip ${pos}`"
                :position="pos"
              >
                <UiButton variant="outline" color="gray" size="sm">{{ pos }}</UiButton>
              </UiTooltip>
              <UiTooltip text="No arrow" :arrow="false">
                <UiButton size="sm">no arrow</UiButton>
              </UiTooltip>
              <UiTooltip position="right" width="w-64">
                <UiButton size="sm">rich</UiButton>
                <template #content>
                  <strong>Rich content</strong>
                  <p class="text-gray-300">Any markup works in the tooltip slot.</p>
                </template>
              </UiTooltip>
            </div>
          </div>
        </div>
      </section>

      <!-- ══ Feedback ══════════════════════════════════════════════ -->
      <section class="space-y-4">
        <div class="border-b border-gray-200 pb-2 dark:border-gray-800">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Feedback</h2>
        </div>

        <div :class="panel">
          <p :class="panelLabel">UiAlert — colours × sizes</p>
          <div class="space-y-2">
            <UiAlert v-for="c in alertColors" :key="c" :color="c" :icon="alertIcons[c]" bordered>
              {{ c }} alert with a border.
            </UiAlert>
            <div class="grid gap-2 sm:grid-cols-3 pt-1">
              <UiAlert
                v-for="s in alertSizes"
                :key="s"
                color="blue"
                :size="s"
                icon="mdi:information-outline"
              >
                size={{ s }}
              </UiAlert>
            </div>
            <UiAlert color="amber" icon="mdi:alert-outline">
              <p class="font-semibold">Structured body</p>
              <p>Alerts accept rich content, not just a string.</p>
            </UiAlert>
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div :class="panel">
            <p :class="panelLabel">UiToast — types</p>
            <div class="flex flex-wrap gap-2">
              <UiButton size="sm" color="green" @click="notify('Saved', 'success')"
                >success</UiButton
              >
              <UiButton size="sm" color="red" @click="notify('Failed', 'error')">error</UiButton>
              <UiButton size="sm" color="amber" @click="notify('Careful', 'warning')"
                >warning</UiButton
              >
              <UiButton size="sm" color="gray" @click="notify('Heads up', 'info')">info</UiButton>
              <UiButton
                size="sm"
                variant="outline"
                color="gray"
                @click="notify('Copied', 'info', 'mdi:content-copy')"
              >
                with icon
              </UiButton>
            </div>
          </div>

          <div :class="panel">
            <p :class="panelLabel">UiBanner</p>
            <p class="text-sm text-gray-500 dark:text-gray-400">
              Every colour is shown at the top of the page.
            </p>
            <UiButton variant="ghost" color="gray" size="sm" @click="bannerOpen = !bannerOpen">
              Toggle the clickable banner
            </UiButton>
          </div>
        </div>
      </section>

      <section class="space-y-4">
        <UiSectionHeading
          eyebrow="0.5.0"
          title="Dashboard"
          description="Application shell and admin building blocks."
        />

        <div :class="panel">
          <p :class="panelLabel">
            UiAppShell · UiSidebar · UiSidebarGroup · UiSidebarItem · UiPageHeader
          </p>
          <div
            class="h-[28rem] overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 [transform:translateZ(0)]"
          >
            <UiAppShell max-width="none">
              <template #sidebar>
                <UiSidebar label="Demo">
                  <template #header><strong class="text-sm">Numori CRDT</strong></template>
                  <UiSidebarItem
                    icon="mdi:view-grid"
                    :active="dash.nav === 'home'"
                    @click="dash.nav = 'home'"
                    >Dashboard</UiSidebarItem
                  >
                  <UiSidebarGroup label="Manage">
                    <UiSidebarItem
                      icon="mdi:sync"
                      :badge="3"
                      :active="dash.nav === 'apps'"
                      @click="dash.nav = 'apps'"
                      >Apps</UiSidebarItem
                    >
                    <UiSidebarItem
                      icon="mdi:account-group"
                      :active="dash.nav === 'users'"
                      @click="dash.nav = 'users'"
                      >Users</UiSidebarItem
                    >
                    <UiSidebarItem icon="mdi:lock" disabled>Locked</UiSidebarItem>
                  </UiSidebarGroup>
                  <template #footer
                    ><p class="px-3 text-xs text-gray-500">Signed in as ada</p></template
                  >
                </UiSidebar>
              </template>
              <template #header
                ><span class="text-sm text-gray-500">Top bar · {{ dash.nav }}</span></template
              >
              <UiPageHeader
                title="Apps"
                description="Every application that syncs through this service."
              >
                <template #meta><UiBadge color="green">3 active</UiBadge></template>
                <template #actions
                  ><UiButton size="sm"
                    ><UiIcon name="mdi:plus" class="size-4" />New app</UiButton
                  ></template
                >
              </UiPageHeader>
              <UiTabs
                v-model="dash.tab"
                aria-label="Demo tabs"
                :tabs="[
                  { value: 'overview', label: 'Overview', icon: 'mdi:view-grid' },
                  { value: 'keys', label: 'Keys', badge: 2 },
                  { value: 'off', label: 'Disabled', disabled: true },
                  { value: 'danger', label: 'Danger zone' },
                ]"
              >
                <template #default="{ active }">
                  <p class="text-sm text-gray-500">Active tab: {{ active }}</p>
                </template>
              </UiTabs>
            </UiAppShell>
          </div>
        </div>

        <div :class="panel">
          <p :class="panelLabel">UiStatCard</p>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <UiStatCard
              label="Connections"
              :value="128"
              icon="mdi:sync"
              delta="+12"
              trend="up"
              hint="vs. 1h ago"
            />
            <UiStatCard
              label="Documents"
              value="4,210"
              icon="mdi:note-text-outline"
              color="success"
            />
            <UiStatCard
              label="Denials"
              :value="3"
              icon="mdi:shield-lock-outline"
              color="error"
              delta="+2"
              trend="up"
              delta-color="red"
            />
            <UiStatCard label="Loading" :value="0" loading />
          </div>
        </div>

        <div :class="panel">
          <p :class="panelLabel">UiTabs variant="pill"</p>
          <UiTabs
            v-model="dash.pill"
            variant="pill"
            :panel="false"
            :tabs="[
              { value: 'day', label: 'Day' },
              { value: 'week', label: 'Week' },
              { value: 'month', label: 'Month' },
            ]"
          />
        </div>

        <div :class="panel">
          <p :class="panelLabel">UiTable sortable · clickable · UiPagination</p>
          <UiTable
            caption="Documents"
            hide-caption
            :columns="[
              { key: 'id', label: 'Document', sortable: true },
              { key: 'size', label: 'Size', align: 'right', sortable: true },
            ]"
            :rows="sortedDocs"
            row-key="id"
            :sort-key="dash.sort.key"
            :sort-direction="dash.sort.direction"
            :loading="dash.loading"
            clickable-rows
            @sort="dash.sort = $event"
            @row-click="notify(`Row ${$event.id}`)"
          />
          <div class="flex gap-2">
            <UiButton size="sm" variant="outline" color="gray" @click="dash.loading = !dash.loading"
              >Toggle loading</UiButton
            >
          </div>
          <UiTable caption="Empty" hide-caption :columns="[{ key: 'a', label: 'A' }]" :rows="[]">
            <template #empty>
              <UiEmptyState
                compact
                icon="mdi:sync"
                title="No apps yet"
                description="Register an app to give its clients a place to sync."
              >
                <UiButton size="sm"><UiIcon name="mdi:plus" class="size-4" />New app</UiButton>
              </UiEmptyState>
            </template>
          </UiTable>
          <UiPagination v-model:page="dash.page" :page-size="20" :total="534" />
        </div>

        <div :class="panel">
          <p :class="panelLabel">UiDescriptionList · UiCopyField</p>
          <UiDescriptionList
            :items="[
              { label: 'App id', value: 'notes', mono: true },
              { label: 'Storage', value: 'postgres' },
              { label: 'Audience', value: null, hint: 'Optional app/aud claim' },
              { key: 'url', label: 'Connect URL', value: 'wss://crdt.numori.app/notes' },
              { key: 'secret', label: 'Signing key', value: '7f3c9a0e1b2d4c5f6a7b8c9d0e1f2a3b' },
            ]"
          >
            <template #value="{ item, value }">
              <UiCopyField v-if="item.key === 'url'" :value="value" size="sm" />
              <UiCopyField
                v-else-if="item.key === 'secret'"
                :value="value"
                size="sm"
                secret
                show-copy-text
              />
              <template v-else>{{ value ?? '—' }}</template>
            </template>
          </UiDescriptionList>
          <UiDescriptionList
            layout="grid"
            :items="[
              { label: 'Uptime', value: '3d 4h' },
              { label: 'Version', value: '2.0.0' },
              { label: 'Database', value: 'ok' },
            ]"
          />
        </div>
      </section>
    </div>

    <!-- Teleported overlays -->
    <UiModal
      :show="modal.show"
      :max-width="modal.maxWidth"
      :persistent="modal.persistent"
      :fullscreen-mobile="modal.fullscreenMobile"
      @close="modal.show = false"
    >
      <div class="space-y-4 p-6">
        <h3 class="text-lg font-semibold">Modal · max-width={{ modal.maxWidth }}</h3>
        <p class="text-sm text-gray-500 dark:text-gray-400">
          persistent={{ modal.persistent }} · fullscreen-mobile={{ modal.fullscreenMobile }}.
          {{ modal.persistent ? 'Backdrop click is disabled.' : 'Click the backdrop to close.' }}
        </p>
        <div class="flex justify-end gap-2">
          <UiButton variant="ghost" color="gray" @click="modal.show = false">Close</UiButton>
          <UiButton @click="modal.show = false">Got it</UiButton>
        </div>
      </div>
    </UiModal>

    <UiPrompt
      :show="promptShow"
      :title="promptTitle"
      body="This action cannot be undone."
      :icon="promptIcon"
      :confirm-color="promptColor"
      :confirm-label="promptColor === 'red' ? 'Delete' : 'Confirm'"
      :loading="promptLoading"
      @close="promptShow = false"
      @confirm="onConfirm"
    />

    <UiPrompt :show="promptActions" title="Export options" @close="promptActions = false">
      Include results in the export?
      <template #actions>
        <UiButton variant="ghost" color="gray" @click="promptActions = false">Without</UiButton>
        <UiButton @click="promptActions = false">With results</UiButton>
      </template>
    </UiPrompt>

    <UiToast :toasts="toasts" />
  </div>
</template>

<script setup>
/**
 * Vite playground — an exhaustive, labeled showcase of every Numori UI
 * component and every one of its prop variations.
 *
 * Every `Ui*` tag is auto-imported by `numori-ui/vite`; note the absence of
 * component imports. That is the point: it proves the plugin resolves the
 * components out of the package, and that Tailwind generates their utilities
 * from the `@source` declarations in `numori-ui/css`.
 */
import { computed, ref, reactive, onMounted } from 'vue'

// Shared panel styling so each component/variation is easy to identify.
const panel =
  'space-y-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900/40'
const panelLabel = 'font-mono text-xs font-medium text-gray-400 dark:text-gray-500'
const subLabel = 'text-[11px] font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500'

// ── 0.6.0: layout and list primitives ──
const splitSize = ref(260)
const virtualRef = ref(null)
const virtualRange = ref({ start: 0, end: 0 })
const virtualItems = Array.from({ length: 10_000 }, (_, i) => ({
  id: i,
  label: `Row ${(i + 1).toLocaleString('en-GB')}`,
  initials: String.fromCharCode(65 + (i % 26)) + String.fromCharCode(65 + ((i * 7) % 26)),
}))
const treeSelected = ref('inbox')
const treeExpanded = ref(['work'])
const treeLog = ref('')
const treeNodes = [
  { id: 'inbox', label: 'Inbox', icon: 'mdi:inbox-outline', badge: 12 },
  {
    id: 'work',
    label: 'Work',
    icon: 'mdi:folder-outline',
    children: [
      { id: 'work/clients', label: 'Clients', icon: 'mdi:folder-outline', badge: 2 },
      {
        id: 'work/archive',
        label: 'Archive',
        icon: 'mdi:folder-outline',
        children: [{ id: 'work/archive/2025', label: '2025', icon: 'mdi:folder-outline' }],
      },
    ],
  },
  { id: 'receipts', label: 'Receipts', icon: 'mdi:folder-outline' },
  { id: 'locked', label: 'Shared (read only)', icon: 'mdi:folder-outline', disabled: true },
]

// ── 0.7.0: compose and mobile ──
const chipRecipients = ref([{ name: 'Priya Raman', address: 'priya@example.com' }])
const chipTags = ref(['work'])
const contacts = [
  { name: 'Priya Raman', address: 'priya@example.com' },
  { name: 'Tomás Ferreira', address: 'tomas@example.net' },
  { name: 'Hannah Okafor', address: 'hannah@example.org' },
  { name: 'Hans Becker', address: 'hans@example.com' },
]
const parseRecipient = (text) => {
  const m = text.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/)
  return m ? { name: m[1].trim(), address: m[2].trim() } : { name: '', address: text.trim() }
}
const suggestRecipients = (text) => {
  const q = text.toLowerCase()
  return contacts.filter((c) => c.name.toLowerCase().includes(q) || c.address.includes(q))
}
const drawerSide = ref(null)
const undoToasts = ref([])
const undoLog = ref('')
let undoSeq = 0
const notifyUndo = () => {
  const id = ++undoSeq
  undoToasts.value = [
    ...undoToasts.value,
    {
      id,
      message: `Moved message ${id} to Archive`,
      icon: 'mdi:archive-outline',
      action: 'Undo',
      dismissible: true,
    },
  ]
  setTimeout(() => (undoToasts.value = undoToasts.value.filter((t) => t.id !== id)), 6000)
}
const undoToast = (toast) => {
  undoLog.value = `Undid message ${toast.id}`
  undoToasts.value = undoToasts.value.filter((t) => t.id !== toast.id)
}
const dismissToast = (toast) => {
  undoToasts.value = undoToasts.value.filter((t) => t.id !== toast.id)
}

// ── Variation matrices ──
const buttonVariants = ['solid', 'outline', 'ghost', 'dashed', 'text', 'link']
const buttonColors = ['primary', 'gray', 'red', 'green', 'amber', 'white']
const buttonSizes = ['xs', 'sm', 'md', 'lg', 'xl']
const buttonShapes = ['round', 'pill', 'square']
const badgeColors = ['primary', 'gray', 'red', 'green', 'amber']
const badgeSizes = ['xs', 'sm', 'md']
const alertColors = ['red', 'amber', 'green', 'blue', 'gray']
const alertSizes = ['xs', 'sm', 'md']
const alertIcons = {
  red: 'mdi:alert-circle',
  amber: 'mdi:alert-outline',
  green: 'mdi:check-circle',
  blue: 'mdi:information-outline',
  gray: 'mdi:bell-outline',
}
const iconTileColors = ['primary', 'gray', 'success', 'warning', 'error', 'blue']
const iconTileSizes = ['sm', 'md', 'lg', 'xl']
const avatarSizes = ['xs', 'sm', 'md', 'lg', 'xl']
const progressColors = ['primary', 'green', 'red', 'amber']
const progressHeights = ['xs', 'sm', 'md']
const spinnerSizes = ['xs', 'sm', 'md', 'lg', 'xl']
const toggleColors = ['primary', 'green', 'red']
const toggleSizes = ['sm', 'md']
const dividerColors = ['light', 'medium', 'dark']
const bannerColors = ['info', 'success', 'warning', 'error', 'neutral']
const bannerIcons = {
  info: 'mdi:information-outline',
  success: 'mdi:check-circle-outline',
  warning: 'mdi:alert-outline',
  error: 'mdi:alert-circle-outline',
  neutral: 'mdi:bell-outline',
}
const tooltipPositions = ['top', 'bottom', 'left', 'right']
const sectionSizes = ['sm', 'md', 'lg']
const cardPaddings = ['none', 'xs', 'sm', 'md', 'lg']
const cardRadii = ['lg', 'xl', '2xl']
const checkableSizes = ['sm', 'md', 'lg']
const stepperLayouts = ['both-sides', 'stacked-left', 'stacked-right', 'none']
const modalWidths = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', 'full']
const dropdownConfigs = [
  { label: 'left / down', align: 'left', drop: 'down' },
  { label: 'right / down', align: 'right', drop: 'down' },
  { label: 'left / up', align: 'left', drop: 'up' },
]

// ── Option sets ──
const segOptions = [
  { value: 'a', label: 'One' },
  { value: 'b', label: 'Two' },
  { value: 'c', label: 'Three' },
]
const viewOptions = [
  { value: 'grid', icon: 'mdi:view-grid', title: 'Grid' },
  { value: 'list', icon: 'mdi:view-list', title: 'List' },
  { value: 'columns', icon: 'mdi:view-column', title: 'Columns', disabled: true },
]
const fruitOptions = [
  { value: 'apple', label: 'Apple', icon: 'mdi:food-apple-outline' },
  { value: 'cherries', label: 'Cherries', icon: 'mdi:fruit-cherries', subtitle: 'In season' },
  { value: 'grapes', label: 'Grapes', icon: 'mdi:fruit-grapes' },
  { value: 'watermelon', label: 'Watermelon', icon: 'mdi:fruit-watermelon' },
  { value: 'pineapple', label: 'Pineapple', icon: 'mdi:fruit-pineapple' },
]
const assigneeOptions = [
  { value: 'ada', label: 'Ada Lovelace', icon: 'mdi:account', group: 'Engineering' },
  { value: 'alan', label: 'Alan Turing', icon: 'mdi:account', group: 'Engineering' },
  { value: 'grace', label: 'Grace Hopper', icon: 'mdi:account', group: 'Leadership' },
]
const breadcrumbItems = [
  { label: 'Home', href: '#' },
  { label: 'Components', href: '#' },
  { label: 'Breadcrumb' },
]
const teamColumns = [
  { key: 'name', label: 'Name' },
  { key: 'role', label: 'Role' },
  { key: 'commits', label: 'Commits', align: 'right' },
]
const teamRows = [
  { key: 'ada', name: 'Ada Lovelace', role: 'Engineer', commits: 128 },
  { key: 'grace', name: 'Grace Hopper', role: 'Lead', commits: 342 },
  { key: 'alan', name: 'Alan Turing', role: 'Research', commits: 87 },
]
const compareColumns = [
  { key: 'feature', label: 'Feature', header: true },
  { key: 'numori', label: 'Numori', highlight: true, icon: 'mdi:check-circle' },
  { key: 'usual', label: 'The usual suite', icon: 'mdi:minus-circle-outline' },
]
const compareRows = [
  {
    key: 'oss',
    feature: 'Open source',
    numori: 'Entire ecosystem',
    usual: 'The client, sometimes',
  },
  { key: 'sync', feature: 'Sync', numori: 'End-to-end encrypted', usual: 'Readable on the server' },
  { key: 'price', feature: 'Pricing', numori: 'One flat price', usual: 'Per-seat tiers' },
]

// ── Theme (see nuxt.config: <html class="dark"> by default) ──
const isDark = ref(true)
const toggleTheme = () => {
  isDark.value = !isDark.value
  document.documentElement.classList.toggle('dark', isDark.value)
}
onMounted(() => (isDark.value = document.documentElement.classList.contains('dark')))

// ── Buttons ──
const loading = ref(false)
const fakeSave = () => {
  loading.value = true
  setTimeout(() => (loading.value = false), 1200)
}

// ── Segmented (one value per demo) ──
const seg = reactive({ a: 'a', b: 'a', c: 'a', d: 'a', e: 'a', f: 'grid', g: 'a', h: 'a', i: 'a' })

// ── Form state ──
const form = reactive({
  text: '',
  text2: '',
  num: 3,
  pass: '',
  email: '',
  phone: '',
  notes: '',
  left: '',
  right: '',
  clear: 'Clearable',
  ro: 'Read only',
  err: 'Invalid value',
  user: '',
})
const sel = reactive({ a: 'apple', b: 'cherries', c: '', d: '', e: '', f: 'watermelon' })
const volume = ref(40)

// One interactive on/off value per colour×size toggle cell.
const toggleState = reactive({})
for (const c of toggleColors) for (const s of toggleSizes) toggleState[c + s] = true

// Radio groups — each `name` shares a single v-model, so picking one clears the rest.
const planOptions = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'lifetime', label: 'Lifetime' },
]
const radioPlan = ref('yearly')
const radioSize = ref('md')
const radioTier = ref('free')

const fileName = ref('')
const onFile = (file) => (fileName.value = file.name)
const onFiles = (files) => (fileName.value = `${files.length} files`)

// ── Numpad ──
const pin = ref('')
const onDigit = (d) => {
  if (pin.value.length < 6) pin.value += String(d)
}
const onBackspace = () => (pin.value = pin.value.slice(0, -1))

// ── Data display ──
const step = ref(2)
const wordWrap = ref(true)

// ── Overlays ──
const modal = reactive({ show: false, maxWidth: 'sm', persistent: false, fullscreenMobile: true })
const openModal = (maxWidth, opts = {}) => {
  Object.assign(modal, { maxWidth, persistent: false, fullscreenMobile: true }, opts, {
    show: true,
  })
}

const popupOpen = ref(false)
const popup2Open = ref(false)

const promptShow = ref(false)
const promptActions = ref(false)
const promptColor = ref('primary')
const promptIcon = ref('mdi:information-outline')
const promptTitle = ref('Are you sure?')
const promptLoading = ref(false)
let promptWaits = false
const openPrompt = (color, waits = false) => {
  promptColor.value = color
  promptIcon.value = color === 'red' ? 'mdi:trash-can-outline' : 'mdi:information-outline'
  promptTitle.value = color === 'red' ? 'Delete this note?' : 'Please confirm'
  promptWaits = waits
  promptLoading.value = false
  promptShow.value = true
}
const onConfirm = () => {
  if (promptWaits) {
    promptLoading.value = true
    setTimeout(() => {
      promptLoading.value = false
      promptShow.value = false
      notify('Done', 'success')
    }, 1400)
  } else {
    promptShow.value = false
    notify(
      promptColor.value === 'red' ? 'Deleted' : 'Confirmed',
      promptColor.value === 'red' ? 'error' : 'success',
    )
  }
}

const bannerOpen = ref(true)

// ── Dashboard demo ──
const dash = reactive({
  nav: 'apps',
  tab: 'overview',
  pill: 'week',
  page: 3,
  loading: false,
  sort: { key: 'size', direction: 'desc' },
})
const docs = [
  { id: 'doc-alpha', size: 2048 },
  { id: 'doc-beta', size: 512 },
  { id: 'doc-gamma', size: 8192 },
]
const sortedDocs = computed(() => {
  const { key, direction } = dash.sort
  const sign = direction === 'desc' ? -1 : 1
  return [...docs].sort((a, b) => (a[key] > b[key] ? sign : a[key] < b[key] ? -sign : 0))
})

// ── Toasts ──
const TOAST_ICONS = {
  success: 'mdi:check-circle',
  error: 'mdi:alert-circle',
  warning: 'mdi:alert-outline',
  info: 'mdi:information-outline',
}
const toasts = ref([])
let toastSeq = 0
const notify = (message, type = 'info', icon) => {
  const id = ++toastSeq
  toasts.value.push({ id, message, type, icon: icon ?? TOAST_ICONS[type] })
  setTimeout(() => {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }, 2600)
}
</script>

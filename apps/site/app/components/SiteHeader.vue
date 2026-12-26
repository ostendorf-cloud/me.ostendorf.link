<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
// The name on the left, the profile switch in the middle. On the right, in this order: the group
// of the UI library with the language and the color mode control, and the repository as an icon
// link. On a phone the parts wrap below the name, so nothing scrolls sideways. The locale is in
// the path, so a reload shows the same language.
const { t, locale, locales, setLocale } = useI18n()
const localePath = useLocalePath()
const settings = useSiteSettings()
const repository = computed(() => settings.repositoryUrl || null)

const language = computed({
  get: () => locale.value,
  set: (code: string) => {
    void setLocale(code as typeof locale.value)
  },
})
const languages = computed(() => locales.value.map((item) => ({ code: item.code, name: item.name ?? item.code })))
const languageLabel = computed(() =>
  t('preferences.languageCurrent', {
    name: languages.value.find((item) => item.code === locale.value)?.name ?? locale.value,
  }),
)
</script>

<template>
  <header class="sticky top-0 z-40 border-b bg-background">
    <div
      class="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:px-6"
    >
      <NuxtLink
        :to="localePath('/vtech')"
        :aria-label="t('nav.home')"
        class="rounded-md font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {{ t('app.name') }}
      </NuxtLink>
      <ProfileSwitch />
      <div class="flex items-center gap-1">
        <CustomHeaderControls
          v-model="language"
          :locales="languages"
          :language-label="languageLabel"
          :theme-label="t('preferences.theme')"
          :light-label="t('theme.light')"
          :dark-label="t('theme.dark')"
          :system-label="t('theme.system')"
        />
        <UiButton v-if="repository" as-child variant="ghost" size="icon">
          <a :href="repository" :aria-label="t('nav.repository')" :title="t('nav.repository')">
            <GithubMark />
          </a>
        </UiButton>
      </div>
    </div>
  </header>
</template>

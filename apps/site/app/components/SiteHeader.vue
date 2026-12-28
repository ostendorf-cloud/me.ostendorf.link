<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
// Center the profile switch across the header. On narrow screens it sits below the name and controls.
const { t, locale, locales, setLocale } = useI18n()
const localePath = useLocalePath()
const settings = useSiteSettings()
const repository = computed(() => settings.repositoryUrl || null)

const language = computed({
  get: () => locale.value as string,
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
  <CustomSiteHeader
    v-model="language"
    :home-to="localePath('/vtech')"
    :home-label="t('nav.home')"
    :nav-label="t('profile.label')"
    container-class="site-header max-w-4xl"
    :locales="languages"
    :language-label="languageLabel"
    :theme-label="t('preferences.theme')"
    :light-label="t('theme.light')"
    :dark-label="t('theme.dark')"
    :system-label="t('theme.system')"
  >
    <template #logo>{{ t('app.name') }}</template>
    <ProfileSwitch />
    <template #controls>
      <UiButton v-if="repository" as-child variant="ghost" size="icon">
        <a :href="repository" :aria-label="t('nav.repository')" :title="t('nav.repository')">
          <GithubMark />
        </a>
      </UiButton>
    </template>
  </CustomSiteHeader>
</template>

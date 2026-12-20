<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
// The name on the left, the profile switch in the middle. On the right, in this order: the
// language control, the color mode control and the repository as an icon link. On a phone the
// parts wrap below the name, so nothing scrolls sideways.
const { t } = useI18n()
const localePath = useLocalePath()
const settings = useSiteSettings()
const repository = computed(() => settings.repositoryUrl || null)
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
        <LanguageMenu />
        <ThemeMenu />
        <UiButton v-if="repository" as-child variant="ghost" size="icon">
          <a :href="repository" :aria-label="t('nav.repository')" :title="t('nav.repository')">
            <GithubMark />
          </a>
        </UiButton>
      </div>
    </div>
  </header>
</template>

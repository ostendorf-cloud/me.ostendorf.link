<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
import { buildHead } from '../../shared/seo'
import { isProfile, type Profile } from '../../shared/settings'

// One page for both profiles: `/de-DE/vtech`, `/en-US/vtech`, `/de-DE/dev` and `/en-US/dev`. Any other name
// is an unknown address.
definePageMeta({ validate: (route) => isProfile(route.params.profile) })

const { t, locale } = useI18n()
const route = useRoute()
const settings = useSiteSettings()
const profile = computed(() => route.params.profile as Profile)

useHead(() =>
  buildHead({
    settings,
    locale: locale.value,
    profile: profile.value,
    title: t(`meta.title.${profile.value}`),
    description: t(`meta.description.${profile.value}`),
    imageAlt: t(`meta.imageAlt.${profile.value}`),
  }),
)
</script>

<template>
  <div :class="['pf-root', profile === 'vtech' ? 'vt-root' : 'dv-root']">
    <!-- Decoration behind the page. It is hidden from a screen reader. -->
    <div v-if="profile === 'vtech'" class="vt-stage" aria-hidden="true">
      <span class="vt-beam" />
      <span class="vt-beam" />
      <span class="vt-beam" />
      <span class="vt-beam" />
    </div>

    <div class="pf-card">
      <header class="pf-hero">
        <div class="pf-mark">
          <VtechMark v-if="profile === 'vtech'" :label="t('profile.vtech.logo')" />
          <DevMark v-else />
        </div>
        <h1 class="pf-title">{{ t('app.name') }}</h1>
        <p class="pf-subtitle">{{ t(`profile.${profile}.subtitle`) }}</p>
        <p v-if="profile === 'vtech'" class="pf-detail">{{ t('profile.vtech.services') }}</p>
      </header>

      <ProfileLinks :profile="profile" />
    </div>
  </div>
</template>

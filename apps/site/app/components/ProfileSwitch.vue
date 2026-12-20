<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
import { profiles, type Profile } from '../../shared/settings'

// The switch between the profiles: a nav with one real link for each profile. The current one is
// marked with aria-current. The language stays, because the links are built with the locale path.
const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()

const current = computed<Profile | null>(() => {
  const name = String(route.params.profile ?? '')
  return (profiles as readonly string[]).includes(name) ? (name as Profile) : null
})
</script>

<template>
  <nav :aria-label="t('profile.label')" class="profile-switch">
    <NuxtLink
      v-for="profile in profiles"
      :key="profile"
      :to="localePath(`/${profile}`)"
      :aria-label="t(`profile.${profile}.name`)"
      :aria-current="current === profile ? 'page' : undefined"
      :class="['profile-switch-link', { 'is-current': current === profile }]"
    >
      <span class="profile-switch-long" aria-hidden="true">{{ t(`profile.${profile}.name`) }}</span>
      <span class="profile-switch-short" aria-hidden="true">{{ t(`profile.${profile}.short`) }}</span>
    </NuxtLink>
  </nav>
</template>

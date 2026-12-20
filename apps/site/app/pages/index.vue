<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
import { defaultProfile, pageUrl } from '../../shared/settings'

// `/de-DE` and `/en-US` have no content of their own. They lead to the start profile: a refresh in the
// head, a canonical link and a link for the case that the browser ignores the refresh.
// static-server has no redirect rules, so the page itself is the redirect.
const { t, locale } = useI18n()
const localePath = useLocalePath()
const settings = useSiteSettings()
const target = computed(() => `${localePath(`/${defaultProfile}`)}/`)

useHead(() => ({
  htmlAttrs: { lang: locale.value },
  title: t('root.title'),
  meta: [
    { 'http-equiv': 'refresh', content: `0; url=${target.value}` },
    { name: 'robots', content: 'noindex, follow' },
  ],
  link: [{ rel: 'canonical', href: pageUrl(settings, locale.value, defaultProfile) }],
}))
</script>

<template>
  <section class="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
    <h1 class="text-3xl font-semibold tracking-tight">{{ t('root.title') }}</h1>
    <p class="mt-4 text-muted-foreground">{{ t('root.text') }}</p>
    <p class="mt-6">
      <NuxtLink :to="target" class="underline underline-offset-4">
        {{ t('root.link', { name: t(`profile.${defaultProfile}.name`) }) }}
      </NuxtLink>
    </p>
  </section>
</template>

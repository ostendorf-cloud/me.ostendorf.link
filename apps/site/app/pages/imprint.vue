<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
import { operatorPlaceholders } from '#ui/operator'
import { buildHead } from '../../shared/seo'
import { defaultProfile } from '../../shared/settings'

const { t, locale } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const settings = useSiteSettings()

useHead(() =>
  buildHead({
    settings,
    locale: locale.value,
    page: 'imprint',
    title: `${t('imprint.title')} · ${t('app.name')}`,
    description: t('imprint.description'),
    imageAlt: t(`meta.imageAlt.${defaultProfile}`),
  }),
)
</script>

<template>
  <CustomLegalPage
    :title="t('imprint.title')"
    :locale="locale"
    :operator="operatorPlaceholders"
    :missing-label="t('legal.missing')"
    :german-to="switchLocalePath('de-DE')"
  >
    <CustomLegalOperator kind="imprint" :locale="locale" :operator="operatorPlaceholders" />
  </CustomLegalPage>
</template>

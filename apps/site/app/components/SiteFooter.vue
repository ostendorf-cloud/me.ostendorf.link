<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
// The footer of the UI library with the addresses of the settings. A link shows when the running
// image names its address. The site has no documentation.
const { t } = useI18n()
const settings = useSiteSettings()
</script>

<template>
  <CustomSiteFooter
    container-class="max-w-4xl"
    :copyright="t('footer.copyright')"
    :repository-url="settings.repositoryUrl"
    :imprint-url="settings.imprintUrl"
    :privacy-url="settings.privacyUrl"
    :repository-label="t('footer.github')"
    docs-label=""
    :imprint-label="t('footer.imprint')"
    :privacy-label="t('footer.privacy')"
    :links-label="t('footer.label')"
    :legal-label="t('footer.legalLabel')"
  />
</template>

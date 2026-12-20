<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
import { legalLinks } from '../../shared/settings'

const { t } = useI18n()
const settings = useSiteSettings()

const linkClass =
  'inline-flex items-center gap-1.5 rounded-sm underline-offset-4 hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none'

const repository = computed(() => settings.repositoryUrl || null)
// The imprint and the privacy policy are hosted by the operator. They show when the settings of
// the running image name them, and they are absent otherwise.
const legal = computed(() =>
  legalLinks(settings).map((item) => ({ href: item.href, label: t(`footer.${item.kind}`) })),
)
// The nav stays while one of its links is set. The file server reads this attribute.
const legalSettings = computed(() => legal.value.map((item) => item.href).join(' '))
</script>

<template>
  <footer class="border-t px-4 py-8 sm:px-6">
    <div class="mx-auto flex max-w-4xl flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <p class="text-sm text-muted-foreground">{{ t('footer.copyright') }}</p>
      <div class="flex flex-col gap-3 sm:items-end">
        <nav v-if="repository" :data-ss-any="repository" :aria-label="t('footer.label')">
          <a :class="[linkClass, 'text-sm']" :href="repository"><GithubMark />{{ t('footer.github') }}</a>
        </nav>
        <nav v-if="legal.length > 0" :data-ss-any="legalSettings" :aria-label="t('footer.legalLabel')">
          <ul class="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <li v-for="item in legal" :key="item.href" :data-ss-any="item.href">
              <a :class="linkClass" :href="item.href" target="_blank" rel="noopener noreferrer"
                >{{ item.label }}<span class="sr-only"> {{ t('footer.newTab') }}</span></a
              >
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </footer>
</template>

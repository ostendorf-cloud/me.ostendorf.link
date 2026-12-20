<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
import { linksFor, type LinkEntry } from '../data/links'
import type { Profile } from '../../shared/settings'

// The links of a profile as rows of one size and one structure, and the contact download below.
// The rows are real links: they work without a script.
const props = defineProps<{ profile: Profile }>()
const { t } = useI18n()

const links = computed(() => linksFor(props.profile))
const labelOf = (link: LinkEntry): string => {
  if (link.label) return link.label
  if (link.kind === 'phone') return t('kind.phone')
  if (link.kind === 'email') return t('kind.email')
  return t('kind.website')
}
</script>

<template>
  <nav :aria-label="t(`profile.${profile}.links`)">
    <ul class="pf-links">
      <li v-for="link in links" :key="link.id">
        <a :href="link.href" class="pf-row" :data-link="link.id">
          <span class="pf-tile"><LinkIcon :name="link.icon" /></span>
          <span class="pf-text">
            <span class="pf-label">{{ labelOf(link) }}</span>
            <span class="pf-handle">{{ link.handle }}</span>
          </span>
          <span class="pf-trail" aria-hidden="true">
            <span v-if="profile === 'vtech'" class="vt-meter"><span /><span /><span /><span /><span /></span>
            <span v-else class="dv-arrow">&rarr;</span>
          </span>
        </a>
      </li>
    </ul>
  </nav>
  <div class="pf-save">
    <a href="/contact.vcf" download="simon-ostendorf.vcf" class="pf-vcf" data-testid="vcf-download">
      {{ t('vcf.button') }}
    </a>
    <p class="pf-hint">{{ t('vcf.hint') }}</p>
  </div>
</template>

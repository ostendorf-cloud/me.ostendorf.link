// SPDX-License-Identifier: Apache-2.0

// The pictures for link previews (Open Graph and Twitter card). One file for each profile and
// language, in public/og, drawn by `task generate:og-images`. The size is the one the platforms
// ask for. The import names its extension, because `node` runs the generator without a bundler.

import type { Profile, Settings } from './settings.ts'

export const ogWidth = 1200
export const ogHeight = 630
export const ogDirectory = 'og'

export function ogName(locale: string, profile: Profile): string {
  return `${profile}-${locale}.png`
}

/** The address of the picture. It comes from the site address, like the canonical link. */
export function ogUrl(settings: Settings, locale: string, profile: Profile): string {
  return `${settings.siteUrl}/${ogDirectory}/${ogName(locale, profile)}`
}

// SPDX-License-Identifier: Apache-2.0

import type { StartPageOptions } from '#ui/start-page'
import { defaultLocale, defaultProfile, type Settings } from './settings'

// The addresses without a language. Each one is a start page of the UI library: it sends a visitor
// on to the stored language, else to the one of the browser, and it has a link for each language.

const languages = [
  { code: 'de-DE', name: 'Deutsch' },
  { code: 'en-US', name: 'English' },
] as const

// The final slash of a legal page avoids a redirect of static-server.
const pages = {
  root: { title: 'Simon Ostendorf', path: `/${defaultProfile}/` },
  imprint: { title: 'Impressum / Imprint', path: '/imprint/' },
  privacy: { title: 'Datenschutz / Privacy', path: '/privacy/' },
} as const

/** The options of one start page. The site runs at the root of its host, so it has no base path. */
export function startOptions(settings: Settings, page: keyof typeof pages): StartPageOptions {
  return {
    locales: languages,
    defaultLocale,
    siteUrl: settings.siteUrl,
    icon: '/favicon.svg',
    ...pages[page],
  }
}

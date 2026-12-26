// SPDX-License-Identifier: Apache-2.0

import { defaultLocale, readSettings } from './shared/settings'

// The addresses are build-time settings, read in one place: shared/settings.ts.
const settings = readSettings(process.env)
// The link page of Simon Ostendorf. A static site: every page is rendered to HTML at build time.
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  telemetry: false,

  // The shared UI library.
  extends: ['@ostendorf-cloud/ui'],

  modules: ['@nuxt/eslint', '@nuxtjs/i18n'],

  // The tokens of the site, loaded after the layer, and the looks of the two profiles.
  css: ['~/assets/css/site.css', '~/assets/css/profile.css', '~/assets/css/vtech.css', '~/assets/css/dev.css'],

  typescript: { strict: true, typeCheck: false },

  devServer: { host: '127.0.0.1', port: 3200 },

  runtimeConfig: { public: { ...settings } },

  nitro: {
    prerender: {
      // The start pages of the addresses without a language, the two files for search engines and
      // the page for an unknown address. The pages of the languages are listed too: no page links
      // to all of them.
      routes: [
        '/index.html',
        '/imprint/index.html',
        '/privacy/index.html',
        '/de-DE',
        '/en-US',
        '/de-DE/vtech',
        '/en-US/vtech',
        '/de-DE/dev',
        '/en-US/dev',
        '/de-DE/imprint',
        '/en-US/imprint',
        '/de-DE/privacy',
        '/en-US/privacy',
        '/robots.txt',
        '/sitemap.xml',
        '/404.html',
      ],
      failOnError: true,
    },
  },

  app: {
    head: {
      meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
    },
  },

  i18n: {
    strategy: 'prefix',
    defaultLocale,
    baseUrl: settings.siteUrl,
    locales: [
      { code: 'de-DE', language: 'de-DE', name: 'Deutsch', file: 'de-DE.json' },
      { code: 'en-US', language: 'en-US', name: 'English', file: 'en-US.json' },
    ],
    // The language is in the path, and no cookie is set: the start pages read the browser.
    detectBrowserLanguage: false,
  },
})

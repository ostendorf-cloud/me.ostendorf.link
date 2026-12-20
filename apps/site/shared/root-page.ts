// SPDX-License-Identifier: Apache-2.0

import { defaultLocale, defaultProfile, pageUrl, type Settings } from './settings'

// The page at the root address. Every page of the site lives under a locale, so the root only
// sends a visitor on: a script reads the language of the browser, and a link for each language
// works without a script. The page is written once at build time. The script is a file of its
// own (public/choose-language.js), so the page has no inline code.

const languages = [
  { code: 'de-DE', name: 'Deutsch' },
  { code: 'en-US', name: 'English' },
] as const

export function rootPage(settings: Settings): string {
  const alternates = [
    ...languages.map(
      (language) =>
        `    <link rel="alternate" hreflang="${language.code}" href="${pageUrl(settings, language.code, defaultProfile)}">`,
    ),
    `    <link rel="alternate" hreflang="x-default" href="${pageUrl(settings, defaultLocale, defaultProfile)}">`,
  ].join('\n')
  const links = languages
    .map(
      (language) =>
        `        <li><a href="/${language.code}/${defaultProfile}/" lang="${language.code}">${language.name}</a></li>`,
    )
    .join('\n')
  const target = `/${defaultLocale}/${defaultProfile}/`
  return `<!doctype html>
<html lang="${defaultLocale}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Simon Ostendorf</title>
    <meta name="robots" content="noindex, follow">
    <meta http-equiv="refresh" content="0; url=${target}">
    <link rel="canonical" href="${pageUrl(settings, defaultLocale, defaultProfile)}">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="stylesheet" href="/root.css">
${alternates}
    <script src="/choose-language.js"></script>
  </head>
  <body>
    <main>
      <h1>Simon Ostendorf</h1>
      <ul>
${links}
      </ul>
    </main>
  </body>
</html>
`
}

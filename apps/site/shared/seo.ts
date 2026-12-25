// SPDX-License-Identifier: Apache-2.0

import { ogHeight, ogUrl, ogWidth } from './og'
import { defaultLocale, defaultProfile, locales, pageUrl, profiles, type Profile, type Settings } from './settings'

// The head of a page and the two files for search engines. Pure functions, so tests can read them.

export interface HeadInput {
  settings: Settings
  locale: string
  profile: Profile
  title: string
  description: string
  /** What the picture of the link preview shows. */
  imageAlt: string
}

// The language of a locale in the form of Open Graph: de_DE.
const ogLocales: Record<string, string> = { 'de-DE': 'de_DE', 'en-US': 'en_US' }

type LinkTag = { rel: 'canonical'; href: string } | { rel: 'alternate'; hreflang: string; href: string }

export function buildHead(input: HeadInput) {
  const { settings, locale, profile, title, description, imageAlt } = input
  const canonical = pageUrl(settings, locale, profile)
  const image = ogUrl(settings, locale, profile)
  const meta = [
    { name: 'description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Simon Ostendorf' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: canonical },
    { property: 'og:locale', content: ogLocales[locale] ?? locale },
    ...locales
      .filter((other) => other !== locale)
      .map((other) => ({ property: 'og:locale:alternate', content: ogLocales[other] ?? other })),
    { property: 'og:image', content: image },
    { property: 'og:image:width', content: String(ogWidth) },
    { property: 'og:image:height', content: String(ogHeight) },
    { property: 'og:image:alt', content: imageAlt },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:image', content: image },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
  ]
  const link: LinkTag[] = [
    { rel: 'canonical', href: canonical },
    ...locales.map((other) => ({
      rel: 'alternate' as const,
      hreflang: other,
      href: pageUrl(settings, other, profile),
    })),
    { rel: 'alternate', hreflang: 'x-default', href: pageUrl(settings, defaultLocale, profile) },
  ]
  const script = [{ type: 'application/ld+json' as const, innerHTML: structuredData(input) }]
  return { htmlAttrs: { lang: locale }, title, meta, link, script }
}

// A `<` in a string of the data would end the script element, so it is written as an escape.
const lessThan = '\\' + 'u003c'

/**
 * The structured data of the page for search engines: the page and the person it is about. It
 * holds only what the page says: the name, the description, the address and the language.
 */
export function structuredData(input: HeadInput): string {
  const { settings, locale, profile, description } = input
  const page = pageUrl(settings, locale, profile)
  const graph = [
    {
      '@type': 'ProfilePage',
      '@id': `${page}#page`,
      url: page,
      inLanguage: locale,
      description,
      mainEntity: { '@type': 'Person', name: 'Simon Ostendorf' },
    },
  ]
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', lessThan)
}

// robots.txt exists at the root of a host. It allows everything and names the sitemap.
export function robotsTxt(settings: Settings): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${settings.siteUrl}/sitemap.xml\n`
}

export function sitemapXml(settings: Settings): string {
  const entries = profiles
    .flatMap((profile) => locales.map((locale) => ({ profile, locale })))
    .map(({ profile, locale }) => {
      const alternates = [
        ...locales.map(
          (other) =>
            `    <xhtml:link rel="alternate" hreflang="${other}" href="${pageUrl(settings, other, profile)}"/>`,
        ),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl(settings, defaultLocale, profile)}"/>`,
      ].join('\n')
      return `  <url>\n    <loc>${pageUrl(settings, locale, profile)}</loc>\n${alternates}\n  </url>`
    })
    .join('\n')
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    `${entries}\n</urlset>\n`
  )
}

/** The profile a root page leads to. */
export { defaultProfile }

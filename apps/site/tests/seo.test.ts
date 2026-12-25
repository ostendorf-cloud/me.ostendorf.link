// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest'
import { buildHead, robotsTxt, sitemapXml, structuredData } from '../shared/seo'
import { readSettings } from '../shared/settings'

const settings = readSettings({ SITE_URL: 'https://me.example.com' })
const input = {
  settings,
  locale: 'en-US',
  profile: 'dev' as const,
  title: 'Simon Ostendorf · Development',
  description: 'Links of the developer.',
  imageAlt: 'Shell prompt and name.',
}

describe('buildHead', () => {
  const head = buildHead(input)

  it('sets the language, the title and the description', () => {
    expect(head.htmlAttrs.lang).toBe('en-US')
    expect(head.title).toBe(input.title)
    expect(head.meta).toContainEqual({ name: 'description', content: input.description })
  })

  it('has a canonical link of the page itself', () => {
    expect(head.link).toContainEqual({ rel: 'canonical', href: 'https://me.example.com/en-US/dev/' })
  })

  it('has an alternate link for every language and x-default, for the same profile', () => {
    const alternates = head.link.filter((link) => link.rel === 'alternate')
    expect(alternates).toEqual([
      { rel: 'alternate', hreflang: 'de-DE', href: 'https://me.example.com/de-DE/dev/' },
      { rel: 'alternate', hreflang: 'en-US', href: 'https://me.example.com/en-US/dev/' },
      { rel: 'alternate', hreflang: 'x-default', href: 'https://me.example.com/de-DE/dev/' },
    ])
  })

  it('has Open Graph and Twitter card data for the language', () => {
    expect(head.meta).toContainEqual({ property: 'og:url', content: 'https://me.example.com/en-US/dev/' })
    expect(head.meta).toContainEqual({ property: 'og:locale', content: 'en_US' })
    expect(head.meta).toContainEqual({ property: 'og:locale:alternate', content: 'de_DE' })
    expect(head.meta).toContainEqual({ name: 'twitter:card', content: 'summary_large_image' })
  })

  it('names the preview picture of the profile and the language', () => {
    const image = 'https://me.example.com/og/dev-en-US.png'
    expect(head.meta).toContainEqual({ property: 'og:image', content: image })
    expect(head.meta).toContainEqual({ property: 'og:image:width', content: '1200' })
    expect(head.meta).toContainEqual({ property: 'og:image:height', content: '630' })
    expect(head.meta).toContainEqual({ property: 'og:image:alt', content: input.imageAlt })
    expect(head.meta).toContainEqual({ name: 'twitter:image', content: image })
  })

  it('has structured data that is JSON and cannot end its script element', () => {
    const data = structuredData({ ...input, description: '</script><b>' })
    expect(data).not.toContain('<')
    expect(JSON.parse(data)['@graph'][0]).toMatchObject({ '@type': 'ProfilePage', inLanguage: 'en-US' })
  })
})

describe('robots.txt and sitemap', () => {
  it('names the sitemap and allows everything', () => {
    expect(robotsTxt(settings)).toBe('User-agent: *\nAllow: /\n\nSitemap: https://me.example.com/sitemap.xml\n')
  })

  it('lists both profiles in both languages with their alternates', () => {
    const xml = sitemapXml(settings)
    const pages = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
    expect(pages).toEqual([
      'https://me.example.com/de-DE/vtech/',
      'https://me.example.com/en-US/vtech/',
      'https://me.example.com/de-DE/dev/',
      'https://me.example.com/en-US/dev/',
    ])
    expect(xml.match(/hreflang="x-default"/g)).toHaveLength(4)
  })

  it('lists no root page and no redirect page', () => {
    const pages = [...sitemapXml(settings).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
    expect(pages.filter((page) => !/\/(vtech|dev)\/$/.test(page ?? ''))).toEqual([])
  })
})

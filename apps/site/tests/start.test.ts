// SPDX-License-Identifier: Apache-2.0

import { startPage } from '#ui/start-page'
import { describe, expect, it } from 'vitest'
import { readSettings } from '../shared/settings'
import { startOptions } from '../shared/start'

const settings = readSettings({ SITE_URL: 'https://me.example.com' })

describe.each([
  { page: 'root' as const, path: '/vtech/' },
  { page: 'imprint' as const, path: '/imprint/' },
  { page: 'privacy' as const, path: '/privacy/' },
])('the start page $page', ({ page, path }) => {
  const html = startPage(startOptions(settings, page))

  it('has a link to the page in each language', () => {
    expect(html).toContain(`<a href="/de-DE${path}" lang="de-DE">Deutsch</a>`)
    expect(html).toContain(`<a href="/en-US${path}" lang="en-US">English</a>`)
  })

  it('has the alternate links with the default language as x-default', () => {
    for (const [hreflang, code] of [
      ['de-DE', 'de-DE'],
      ['en-US', 'en-US'],
      ['x-default', 'de-DE'],
    ]) {
      expect(html).toContain(`<link rel="alternate" hreflang="${hreflang}" href="https://me.example.com/${code}${path}">`)
    }
  })

  it('is not indexed', () => {
    expect(html).toContain('<meta name="robots" content="noindex, follow">')
  })
})

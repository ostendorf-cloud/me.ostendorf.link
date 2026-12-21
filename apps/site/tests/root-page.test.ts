// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest'
import { rootPage } from '../shared/root-page'
import { readSettings } from '../shared/settings'

const page = rootPage(readSettings({ SITE_URL: 'https://me.example.com' }))

describe('rootPage', () => {
  it('refreshes to the start profile in German', () => {
    expect(page).toContain('<meta http-equiv="refresh" content="0; url=/de-DE/vtech/">')
  })

  it('has a canonical link and a link for each language', () => {
    expect(page).toContain('<link rel="canonical" href="https://me.example.com/de-DE/vtech/">')
    expect(page).toContain('href="/de-DE/vtech/" lang="de-DE">Deutsch')
    expect(page).toContain('href="/en-US/vtech/" lang="en-US">English')
  })

  it('is not indexed and holds no inline script', () => {
    expect(page).toContain('<meta name="robots" content="noindex, follow">')
    expect(page).not.toMatch(/<script(?![^>]*\ssrc=)/i)
    expect(page).toContain('<script src="/choose-language.js"></script>')
  })
})

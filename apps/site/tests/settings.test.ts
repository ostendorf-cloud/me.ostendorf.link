// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest'
import { isProfile, legalLinks, normalizeUrl, pageUrl, readSettings, variables } from '../shared/settings'

describe('readSettings', () => {
  it('has the public repository as the default and no legal address', () => {
    expect(readSettings({})).toEqual({
      siteUrl: 'https://example.com',
      repositoryUrl: 'https://github.com/ostendorf-cloud/me.ostendorf.link',
      imprintUrl: '',
      privacyUrl: '',
    })
  })

  it('takes every address from its variable and drops a trailing slash', () => {
    const settings = readSettings({
      [variables.siteUrl]: 'https://me.example.com/',
      [variables.imprintUrl]: 'https://legal.example.com/imprint',
      [variables.privacyUrl]: 'https://legal.example.com/privacy///',
    })
    expect(settings).toMatchObject({
      siteUrl: 'https://me.example.com',
      imprintUrl: 'https://legal.example.com/imprint',
      privacyUrl: 'https://legal.example.com/privacy',
    })
  })

  it('treats an empty variable as unset', () => {
    expect(readSettings({ [variables.imprintUrl]: '  ' }).imprintUrl).toBe('')
  })

  it('refuses a value that is no http address and names the variable', () => {
    expect(() => readSettings({ [variables.siteUrl]: 'example.com' })).toThrow(/SITE_URL/)
    expect(() => readSettings({ [variables.repositoryUrl]: 'ftp://example.com' })).toThrow(/http/)
  })
})

describe('normalizeUrl', () => {
  it('refuses a query and a fragment', () => {
    expect(() => normalizeUrl('X', 'https://example.com/?a=1')).toThrow(/query/)
    expect(() => normalizeUrl('X', 'https://example.com/#a')).toThrow(/fragment/)
  })
})

describe('legalLinks', () => {
  const base = readSettings({})

  it('lists no link without addresses', () => {
    expect(legalLinks(base)).toEqual([])
  })

  it('lists the imprint and the privacy policy in this order when both are set', () => {
    const settings = { ...base, imprintUrl: 'https://legal.example.com/imprint', privacyUrl: 'https://legal.example.com/privacy' }
    expect(legalLinks(settings)).toEqual([
      { kind: 'imprint', href: 'https://legal.example.com/imprint' },
      { kind: 'privacy', href: 'https://legal.example.com/privacy' },
    ])
  })

  it('removes the link whose setting is empty', () => {
    expect(legalLinks({ ...base, privacyUrl: 'https://legal.example.com/privacy' })).toEqual([
      { kind: 'privacy', href: 'https://legal.example.com/privacy' },
    ])
    expect(legalLinks({ ...base, imprintUrl: 'https://legal.example.com/imprint' })).toEqual([
      { kind: 'imprint', href: 'https://legal.example.com/imprint' },
    ])
  })
})

describe('profiles and addresses', () => {
  it('knows the two profiles only', () => {
    expect(isProfile('vtech')).toBe(true)
    expect(isProfile('dev')).toBe(true)
    expect(isProfile('imprint')).toBe(false)
    expect(isProfile(undefined)).toBe(false)
  })

  it('builds the address of a profile page in a locale', () => {
    expect(pageUrl(readSettings({}), 'en-US', 'dev')).toBe('https://example.com/en-US/dev/')
  })
})

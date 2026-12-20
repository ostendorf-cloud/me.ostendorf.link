// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest'
import { dialable, linksFor, phoneHref, whatsAppHref } from '../app/data/links'

const phone = '+49 30 0000000'

describe('vtech links', () => {
  it('keep the order of the old page with a phone number', () => {
    expect(linksFor('vtech', phone).map((link) => [link.id, link.href])).toEqual([
      ['vtech-phone', 'tel:+49300000000'],
      ['vtech-whatsapp', 'https://wa.me/49300000000'],
      ['vtech-instagram', 'https://instagram.com/simonostendorf.vtech'],
      ['vtech-website', 'https://ostendorf.tech'],
      ['vtech-email', 'mailto:simon@ostendorf.tech'],
      ['vtech-facebook', 'https://facebook.com/simonostendorf.vtech/'],
    ])
  })

  it('show the number on the phone and the WhatsApp row', () => {
    const [call, chat] = linksFor('vtech', phone)
    expect(call).toMatchObject({ kind: 'phone', icon: 'phone', handle: phone })
    expect(chat).toMatchObject({ label: 'WhatsApp', icon: 'whatsapp', handle: phone })
  })

  it('leave the phone and WhatsApp rows out without a number', () => {
    expect(linksFor('vtech', '').map((link) => link.id)).toEqual([
      'vtech-instagram',
      'vtech-website',
      'vtech-email',
      'vtech-facebook',
    ])
    expect(linksFor('vtech', '   ')).toHaveLength(4)
  })

  it('end with Facebook', () => {
    expect(linksFor('vtech', phone).at(-1)?.label).toBe('Facebook')
  })
})

describe('dev links', () => {
  it('keep the order of the old page and ignore the phone number', () => {
    expect(linksFor('dev', phone).map((link) => [link.id, link.handle, link.href])).toEqual([
      ['dev-website', 'ostendorf.dev', 'https://ostendorf.dev'],
      ['dev-email', 'simon@ostendorf.dev', 'mailto:simon@ostendorf.dev'],
      ['dev-linkedin', 'in/simonostendorf', 'https://linkedin.com/in/simonostendorf'],
      ['dev-github', '@simonostendorf', 'https://github.com/simonostendorf'],
    ])
  })
})

describe('phone addresses', () => {
  it('keep the plus sign and the digits for tel:', () => {
    expect(dialable('+49 (30) 000-00 00')).toBe('+49300000000')
    expect(phoneHref('+49 30 0000000')).toBe('tel:+49300000000')
  })

  it('use the digits only for wa.me', () => {
    expect(whatsAppHref('+49 30 0000000')).toBe('https://wa.me/49300000000')
  })

  it('every link has a unique id', () => {
    for (const profile of ['vtech', 'dev'] as const) {
      const ids = linksFor(profile, phone).map((link) => link.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
})

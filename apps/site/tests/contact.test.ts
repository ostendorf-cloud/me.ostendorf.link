// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest'
import contact from '../shared/contact.json'

describe('contact data', () => {
  it('has the fields the contact card needs', () => {
    expect(contact).toMatchObject({
      givenName: 'Simon',
      familyName: 'Ostendorf',
      email: 'simon@ostendorf.dev',
      url: 'https://ostendorf.dev',
    })
    expect(typeof contact.phone).toBe('string')
  })

  it('has a phone number in the international form or none', () => {
    expect(contact.phone).toMatch(/^(\+\d[\d ]{5,})?$/)
  })
})

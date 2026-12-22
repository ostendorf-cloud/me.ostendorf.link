// SPDX-License-Identifier: Apache-2.0

import contact from '../../shared/contact.json'
import links from '../../shared/links.json'
import type { Profile } from '../../shared/settings'

// The links of both profiles, in display order.

export type IconName = 'instagram' | 'facebook' | 'whatsapp' | 'website' | 'email' | 'phone' | 'github' | 'linkedin'

/** The kind of a link without a brand name: its label is a translated word. */
export type LinkKind = 'website' | 'email' | 'phone'

export interface LinkEntry {
  id: string
  icon: IconName
  /** The brand name. A link without one takes the translated word of its kind. */
  label?: string
  kind?: LinkKind
  /** The handle line under the label: a handle, an address or a number. */
  handle: string
  href: string
}

/** The digits and the plus sign of a phone number, as `tel:` wants them. */
export function dialable(phone: string): string {
  return phone.replace(/[^\d+]/g, '')
}

export function phoneHref(phone: string): string {
  return `tel:${dialable(phone)}`
}

/** The wa.me link of a phone number: its digits, with no plus. The number is in the international form. */
export function whatsAppHref(phone: string): string {
  return `https://wa.me/${dialable(phone).replace(/\D/g, '')}`
}

/** The phone and WhatsApp rows. None without a number. */
function phoneLinks(phone: string): LinkEntry[] {
  if (phone.trim() === '') return []
  return [
    { id: 'vtech-phone', icon: 'phone', kind: 'phone', handle: phone, href: phoneHref(phone) },
    { id: 'vtech-whatsapp', icon: 'whatsapp', label: 'WhatsApp', handle: phone, href: whatsAppHref(phone) },
  ]
}

/** The links of one profile. The phone number is in shared/contact.json, the file the contact card reads too. */
export function linksFor(profile: Profile, phone: string = contact.phone): readonly LinkEntry[] {
  if (profile === 'vtech') {
    return [
      ...phoneLinks(phone),
      { id: 'vtech-instagram', icon: 'instagram', label: 'Instagram', ...links.vtech.instagram },
      { id: 'vtech-website', icon: 'website', kind: 'website', ...links.vtech.website },
      { id: 'vtech-email', icon: 'email', kind: 'email', ...links.vtech.email },
      { id: 'vtech-facebook', icon: 'facebook', label: 'Facebook', ...links.vtech.facebook },
    ]
  }
  return [
    { id: 'dev-website', icon: 'website', kind: 'website', ...links.dev.website },
    { id: 'dev-email', icon: 'email', kind: 'email', handle: contact.email, href: `mailto:${contact.email}` },
    { id: 'dev-linkedin', icon: 'linkedin', label: 'LinkedIn', ...links.dev.linkedin },
    { id: 'dev-github', icon: 'github', label: 'GitHub', ...links.dev.github },
  ]
}

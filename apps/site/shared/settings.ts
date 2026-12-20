// SPDX-License-Identifier: Apache-2.0

// The build-time settings of the site, in one place. The page, the sitemap and the canonical links
// read the addresses from here, and nothing else holds an address.
//
// The image is built once. Its build sets every variable to a placeholder of the file server, and
// the file server writes the real value into the files when the container starts. A build for
// development or for the tests takes the defaults below.

export const locales = ['de-DE', 'en-US'] as const
export type LocaleCode = (typeof locales)[number]
export const defaultLocale: LocaleCode = 'de-DE'

export const profiles = ['vtech', 'dev'] as const
export type Profile = (typeof profiles)[number]
export const defaultProfile: Profile = 'vtech'

export interface Settings {
  /** The public address of this site. Canonical links, alternate links and the sitemap carry it. */
  siteUrl: string
  /** The source repository. Empty means no link. */
  repositoryUrl: string
  /** The imprint and the privacy policy, hosted by the operator. Empty means no link. */
  imprintUrl: string
  privacyUrl: string
}

const defaults: Settings = {
  siteUrl: 'https://example.com',
  repositoryUrl: 'https://github.com/ostendorf-cloud/me.ostendorf.link',
  imprintUrl: '',
  privacyUrl: '',
}

// The environment variable of each setting.
export const variables: Record<keyof Settings, string> = {
  siteUrl: 'SITE_URL',
  repositoryUrl: 'REPOSITORY_URL',
  imprintUrl: 'IMPRINT_URL',
  privacyUrl: 'PRIVACY_URL',
}

/** Checks that a value is an http or https address and returns it without a trailing slash. */
export function normalizeUrl(name: string, value: string): string {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new Error(`${name} is not an address: ${value}`)
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`${name} must start with http:// or https://: ${value}`)
  }
  if (url.search !== '' || url.hash !== '') {
    throw new Error(`${name} must have no query and no fragment: ${value}`)
  }
  return value.replace(/\/+$/, '')
}

/** Reads the settings from the environment of the build. An empty variable counts as unset. */
export function readSettings(env: Record<string, string | undefined>): Settings {
  const result = { ...defaults }
  for (const key of Object.keys(variables) as (keyof Settings)[]) {
    const name = variables[key]
    const value = env[name]?.trim()
    // An empty address stays empty: the link is removed from the page.
    result[key] = value ? normalizeUrl(name, value) : defaults[key]
  }
  return result
}

/** True for a profile name that has a page. */
export function isProfile(value: unknown): value is Profile {
  return typeof value === 'string' && (profiles as readonly string[]).includes(value)
}

/**
 * The address of a profile page of this site in one locale. It ends with a slash: static-server
 * answers a directory without the slash with a redirect, so the address with the slash is the page.
 */
export function pageUrl(settings: Settings, locale: string, profile: Profile): string {
  return `${settings.siteUrl}/${locale}/${profile}/`
}

export type LegalKind = 'imprint' | 'privacy'

/** The legal links of the footer, in order. A link with an empty setting is left out. */
export function legalLinks(settings: Settings): { kind: LegalKind; href: string }[] {
  return [
    { kind: 'imprint' as const, href: settings.imprintUrl },
    { kind: 'privacy' as const, href: settings.privacyUrl },
  ].filter((item) => item.href !== '')
}

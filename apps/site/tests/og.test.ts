// SPDX-License-Identifier: Apache-2.0

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { ogDirectory, ogName } from '../shared/og'
import { locales, profiles } from '../shared/settings'

const pictures = locales.flatMap((locale) => profiles.map((profile) => ogName(locale, profile)))

describe('preview pictures', () => {
  it('has its own file for each profile and language', () => {
    expect(new Set(pictures).size).toBe(locales.length * profiles.length)
  })

  it.each(pictures)('%s is committed as a PNG of 1200x630', (name) => {
    const data = readFileSync(fileURLToPath(new URL(`../public/${ogDirectory}/${name}`, import.meta.url)))
    expect(data.subarray(0, 8).toString('latin1')).toBe('\x89PNG\r\n\x1a\n')
    expect(data.subarray(12, 16).toString('latin1')).toBe('IHDR')
    expect([data.readUInt32BE(16), data.readUInt32BE(20)]).toEqual([1200, 630])
  })
})

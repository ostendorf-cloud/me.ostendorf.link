// SPDX-License-Identifier: Apache-2.0

// `task generate:og-images`: draws the pictures for link previews, one for each profile and
// language. A picture shows the mark of the profile, the name and the subtitle, drawn as SVG and
// saved as PNG. The texts come from the message files, so the picture says what the page says.
// The files are committed: a build needs no font. The bytes depend on the fonts of the host.
import { mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { ogDirectory, ogHeight, ogName, ogWidth } from '../shared/og.ts'
import { locales, profiles, type Profile } from '../shared/settings.ts'

const outDir = fileURLToPath(new URL(`../public/${ogDirectory}`, import.meta.url))
const localeDir = fileURLToPath(new URL('../i18n/locales', import.meta.url))

interface Messages {
  app: { name: string }
  profile: { vtech: { subtitle: string; services: string }; dev: { subtitle: string } }
}

// The colors are the dark half of the profile palettes, the original look.
// From app/assets/css/vtech.css.
const vtech = { background: '#07060f', text: '#f2f1fb', muted: '#bab9c8', cyan: '#1ee3f5', violet: '#7b3cf5' }
// From app/assets/css/dev.css.
const dev = {
  background: '#05070d',
  panel: '#0d1220',
  border: 'rgb(255 255 255 / 0.08)',
  dot: 'rgb(255 255 255 / 0.05)',
  text: '#eef0f7',
  muted: '#a0a4b2',
  faint: '#8d92a5',
  accent: '#ff4b52',
}

const sans = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif"
const mono = "Menlo, Consolas, 'DejaVu Sans Mono', monospace"

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function line(y: number, size: number, fill: string, text: string, weight = 400): string {
  return `<text x="${ogWidth / 2}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="${weight}" fill="${fill}">${escape(text)}</text>`
}

// The bars of VtechMark.vue: x, y and height. Each is 10 wide with round ends.
const bars = [
  [7, 32, 20], [7, 56, 12], [23, 21, 15], [23, 40, 39], [39, 10, 52], [39, 66, 24], [55, 2, 22],
  [55, 28, 70], [71, 10, 38], [71, 52, 38], [87, 21, 39], [87, 64, 15], [103, 32, 10], [103, 46, 22],
]

// A beam hangs from above: the point at the top and the two corners at the bottom.
function beam(top: number, left: number, right: number, gradient: string): string {
  return `<polygon points="${top},-40 ${right},${ogHeight} ${left},${ogHeight}" fill="url(#${gradient})"/>`
}

function fade(id: string, color: string, opacity: number): string {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity="${opacity}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient>`
}

function vtechPicture(messages: Messages): string {
  const rects = bars.map(([x, y, height]) => `<rect x="${x}" y="${y}" width="10" height="${height}" rx="5"/>`).join('')
  // 120 by 100 units, scaled 2.5 times and centered.
  return `<defs>
${fade('cyan', vtech.cyan, 0.2)}
${fade('violet', vtech.violet, 0.32)}
<linearGradient id="logo" x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${vtech.cyan}"/><stop offset="1" stop-color="${vtech.violet}"/></linearGradient>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
</defs>
<rect width="${ogWidth}" height="${ogHeight}" fill="${vtech.background}"/>
<g filter="url(#soft)">${beam(110, 120, 500, 'cyan')}${beam(400, 40, 330, 'violet')}${beam(790, 850, 1180, 'cyan')}${beam(1090, 700, 1100, 'violet')}</g>
<g transform="translate(450 60) scale(2.5)" fill="url(#logo)">${rects}</g>
${line(422, 76, vtech.text, messages.app.name, 700)}
${line(490, 40, vtech.cyan, messages.profile.vtech.subtitle, 600)}
${line(552, 32, vtech.muted, messages.profile.vtech.services)}`
}

function devPicture(messages: Messages): string {
  // The prompt of DevMark.vue in one line, so the parts follow each other in any mono font. The
  // cursor is a block character for the same reason.
  return `<defs>
<pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="2" fill="${dev.dot}"/></pattern>
</defs>
<rect width="${ogWidth}" height="${ogHeight}" fill="${dev.background}"/>
<rect width="${ogWidth}" height="${ogHeight}" fill="url(#dots)"/>
<rect x="210" y="130" width="780" height="96" rx="48" fill="${dev.panel}" stroke="${dev.border}" stroke-width="2"/>
<text x="${ogWidth / 2}" y="191" text-anchor="middle" font-family="${mono}" font-size="38" fill="${dev.faint}" xml:space="preserve"><tspan fill="${dev.muted}">simon@ostendorf</tspan>:~$ <tspan fill="${dev.accent}">whoami</tspan><tspan fill="${dev.text}"> █</tspan></text>
${line(382, 84, dev.text, messages.app.name, 700)}
${line(460, 40, dev.muted, messages.profile.dev.subtitle)}`
}

const pictures: Record<Profile, (messages: Messages) => string> = { vtech: vtechPicture, dev: devPicture }

function svg(profile: Profile, messages: Messages): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ogWidth}" height="${ogHeight}" viewBox="0 0 ${ogWidth} ${ogHeight}" font-family="${sans}">
${pictures[profile](messages)}
</svg>`
}

await mkdir(outDir, { recursive: true })
for (const locale of locales) {
  const messages = JSON.parse(await readFile(join(localeDir, `${locale}.json`), 'utf8')) as Messages
  for (const profile of profiles) {
    const target = join(outDir, ogName(locale, profile))
    await sharp(Buffer.from(svg(profile, messages))).png({ compressionLevel: 9 }).toFile(target)
    console.log(`og-image: ${profile} ${locale} -> ${target}`)
  }
}

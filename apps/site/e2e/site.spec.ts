// SPDX-License-Identifier: Apache-2.0

import { readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// The contact data is the file of the repository: the page and the contact card read it.
const contact = JSON.parse(readFileSync(new URL('../shared/contact.json', import.meta.url), 'utf8')) as {
  phone: string
}

const pages = [
  { locale: 'de', profile: 'vtech', heading: 'Simon Ostendorf', subtitle: 'Veranstaltungstechnik' },
  { locale: 'en', profile: 'vtech', heading: 'Simon Ostendorf', subtitle: 'Event technology' },
  { locale: 'de', profile: 'dev', heading: 'Simon Ostendorf', subtitle: 'DevOps & Cloud Engineer' },
  { locale: 'en', profile: 'dev', heading: 'Simon Ostendorf', subtitle: 'DevOps & Cloud Engineer' },
]

const schemes = ['light', 'dark'] as const

// The page is prerendered, so a click before the page has loaded opens nothing: try again until it does.
async function openMenu(page: Page, button: RegExp, item: string) {
  await expect(async () => {
    await page.getByRole('button', { name: button }).click()
    await expect(page.getByRole('menuitemradio', { name: item })).toBeVisible({ timeout: 1000 })
  }).toPass({ timeout: 15_000 })
}

for (const entry of pages) {
  for (const scheme of schemes) {
    test(`/${entry.locale}/${entry.profile} in ${scheme} mode has no accessibility finding`, async ({ page }) => {
      // The rows fade in. A scan in the middle of the fade reads the colors of a half transparent
      // row, so the scan runs without the entrance animation, as a visitor who asks for less motion sees it.
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
      await page.goto(`/${entry.locale}/${entry.profile}`)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(entry.heading)
      await expect(page.locator(scheme === 'dark' ? 'html.dark' : 'html.light')).toHaveCount(1)
      // The rules include color-contrast at 4.5:1 for normal text, as the style tests of the old site checked.
      const result = await new AxeBuilder({ page }).analyze()
      expect(
        result.violations.flatMap((v) =>
          v.nodes.map((node) => `${v.id}: ${node.target.join(' ')}: ${node.any[0]?.message ?? v.help}`),
        ),
      ).toEqual([])
    })
  }
}

test.describe('links', () => {
  test('vtech lists its links in the order of the old page', async ({ page }) => {
    await page.goto('/de/vtech')
    const hrefs = await page.locator('a.pf-row').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')))
    const phone = contact.phone.trim()
    const digits = phone.replace(/\D/g, '')
    expect(hrefs).toEqual([
      ...(phone ? [`tel:${phone.replace(/[^\d+]/g, '')}`, `https://wa.me/${digits}`] : []),
      'https://instagram.com/simonostendorf.vtech',
      'https://ostendorf.tech',
      'mailto:simon@ostendorf.tech',
      'https://facebook.com/simonostendorf.vtech/',
    ])
  })

  test('dev lists its links in the order of the old page', async ({ page }) => {
    await page.goto('/en/dev')
    const hrefs = await page.locator('a.pf-row').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')))
    expect(hrefs).toEqual([
      'https://ostendorf.dev',
      'mailto:simon@ostendorf.dev',
      'https://linkedin.com/in/simonostendorf',
      'https://github.com/simonostendorf',
    ])
  })

  test('a word without a brand name is translated', async ({ page }) => {
    await page.goto('/de/dev')
    await expect(page.locator('a.pf-row').first().locator('.pf-label')).toHaveText('Webseite')
    await page.goto('/en/dev')
    await expect(page.locator('a.pf-row').first().locator('.pf-label')).toHaveText('Website')
  })
})

test.describe('switches', () => {
  test('the profile switch is a nav with one real link per profile and keeps the language', async ({ page }) => {
    await page.goto('/en/vtech')
    const nav = page.getByRole('navigation', { name: 'Profile' })
    await expect(nav.getByRole('link')).toHaveCount(2)
    await expect(nav.getByRole('link', { name: 'Event technology' })).toHaveAttribute('aria-current', 'page')
    await expect(nav.getByRole('link', { name: 'Development' })).toHaveAttribute('href', '/en/dev')
    await nav.getByRole('link', { name: 'Development' }).click()
    await expect(page).toHaveURL(/\/en\/dev$/)
    await expect(nav.getByRole('link', { name: 'Development' })).toHaveAttribute('aria-current', 'page')
  })

  test('the language switch shows the flag and keeps the profile', async ({ page }) => {
    await page.goto('/de/dev')
    const button = page.getByRole('banner').getByRole('button', { name: /^Sprache/ })
    await expect(button.locator('svg rect[fill="#dd0000"]')).toHaveCount(1)
    await openMenu(page, /^Sprache/, 'English')
    await page.getByRole('menuitemradio', { name: 'English' }).click()
    await expect(page).toHaveURL(/\/en\/dev$/)
    await expect(page.getByRole('banner').getByRole('button', { name: /^Language/ }).locator('svg rect[fill="#3c3b6e"]')).toHaveCount(1)
  })

  test('the color mode control switches to dark and keeps the choice', async ({ page }) => {
    await page.goto('/en/vtech')
    await openMenu(page, /^Theme/, 'Dark')
    await page.getByRole('menuitemradio', { name: 'Dark' }).click()
    await expect(page.locator('html.dark')).toHaveCount(1)
    expect(await page.evaluate(() => window.localStorage.getItem('ui-color-mode'))).toBe('dark')
    await page.reload()
    await expect(page.locator('html.dark')).toHaveCount(1)
  })

  test('the site sets no cookie and stores the color mode only', async ({ page, context }) => {
    await page.goto('/de/vtech')
    await openMenu(page, /^Farbschema/, 'Hell')
    await page.getByRole('menuitemradio', { name: 'Hell' }).click()
    expect(await context.cookies()).toEqual([])
    const keys = await page.evaluate(() => Object.keys(window.localStorage))
    expect(keys).toEqual(['ui-color-mode'])
  })
})

test.describe('the root pages lead to the start profile', () => {
  for (const [path, language, target] of [
    ['/', 'de-DE', '/de/vtech'],
    ['/', 'en-US', '/en/vtech'],
    ['/', 'fr-FR', '/de/vtech'],
    ['/de', 'en-US', '/de/vtech'],
    ['/en', 'de-DE', '/en/vtech'],
  ] as const) {
    test(`${path} in a browser set to ${language} reaches ${target}`, async ({ browser }) => {
      const context = await browser.newContext({ locale: language })
      const page = await context.newPage()
      await page.goto(path)
      await expect(page).toHaveURL(new RegExp(`${target}/?$`))
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Simon Ostendorf')
      await context.close()
    })
  }

  test('without a script the root page still refreshes to the start profile', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/')
    await expect(page).toHaveURL(/\/de\/vtech\/?$/)
    await context.close()
  })

  test('the pages of /de and /en are no content of their own and are not indexed', async ({ page }) => {
    await page.goto('/en')
    await page.waitForURL(/\/en\/vtech\/?$/)
    const html = await (await page.request.get('/en')).text()
    expect(html).toContain('http-equiv="refresh" content="0; url=/en/vtech/"')
    expect(html).toContain('<meta name="robots" content="noindex, follow">')
  })
})

test('the contact card downloads as simon-ostendorf.vcf', async ({ page }) => {
  await page.goto('/de/vtech')
  const link = page.getByTestId('vcf-download')
  await expect(link).toHaveAttribute('href', '/contact.vcf')
  await expect(link).toHaveAttribute('download', 'simon-ostendorf.vcf')
  const [download] = await Promise.all([page.waitForEvent('download'), link.click()])
  expect(download.suggestedFilename()).toBe('simon-ostendorf.vcf')
  const response = await page.request.get('/contact.vcf')
  expect(response.status()).toBe(200)
  const body = await response.text()
  expect(body.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n')).toBe(true)
  expect(body).toContain('FN:Simon Ostendorf\r\n')
  expect(body.endsWith('END:VCARD\r\n')).toBe(true)
})

test.describe('footer', () => {
  test('has the imprint from the settings and not a privacy link that is not set', async ({ page }) => {
    await page.goto('/de/vtech')
    const footer = page.getByRole('contentinfo')
    await expect(footer.getByRole('link', { name: /Impressum/ })).toHaveAttribute('href', 'https://example.com/imprint')
    await expect(footer.getByRole('link', { name: /Datenschutz/ })).toHaveCount(0)
    await expect(footer.getByRole('link', { name: 'Quellcode' })).toHaveAttribute(
      'href',
      'https://github.com/example/me.ostendorf.link',
    )
  })
})

test('an unknown address answers 404 with the page of the site', async ({ page }) => {
  const response = await page.goto('/de/no-such-profile')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

for (const entry of pages) {
  test(`/${entry.locale}/${entry.profile} does not scroll sideways at 360 pixels`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 })
    await page.goto(`/${entry.locale}/${entry.profile}`)
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(sideways).toBeLessThanOrEqual(0)
  })
}

test.describe('reduced motion', () => {
  const animated = ['.vt-beam', '.vt-logo-bar', '.pf-hero']

  test('vtech runs animations by default', async ({ page }) => {
    await page.goto('/de/vtech')
    for (const selector of animated) {
      const name = await page.locator(selector).first().evaluate((node) => getComputedStyle(node).animationName)
      expect(name, selector).not.toBe('none')
    }
  })

  test('vtech stops every animation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/de/vtech')
    for (const selector of [...animated, '.pf-links li']) {
      const name = await page.locator(selector).first().evaluate((node) => getComputedStyle(node).animationName)
      expect(name, selector).toBe('none')
    }
  })

  test('the cursor of dev blinks by default and stops under reduced motion', async ({ page, browser }) => {
    await page.goto('/en/dev')
    expect(await page.locator('.dv-cursor').evaluate((node) => getComputedStyle(node).animationName)).not.toBe('none')
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const quiet = await context.newPage()
    await quiet.goto('/en/dev')
    expect(await quiet.locator('.dv-cursor').evaluate((node) => getComputedStyle(node).animationName)).toBe('none')
    await context.close()
  })
})

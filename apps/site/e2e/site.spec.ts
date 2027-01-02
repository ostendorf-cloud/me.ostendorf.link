// SPDX-License-Identifier: Apache-2.0

import { readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

// The contact data is the file of the repository: the page and the contact card read it.
const contact = JSON.parse(readFileSync(new URL('../shared/contact.json', import.meta.url), 'utf8')) as {
  phone: string
}

const pages = [
  { locale: 'de-DE', profile: 'vtech', heading: 'Simon Ostendorf', subtitle: 'Veranstaltungstechnik' },
  { locale: 'en-US', profile: 'vtech', heading: 'Simon Ostendorf', subtitle: 'Event technology' },
  { locale: 'de-DE', profile: 'dev', heading: 'Simon Ostendorf', subtitle: 'DevOps & Cloud Engineer' },
  { locale: 'en-US', profile: 'dev', heading: 'Simon Ostendorf', subtitle: 'DevOps & Cloud Engineer' },
]

const schemes = ['light', 'dark'] as const

// The server without legal addresses and operator: playwright.config.ts.
const bare = 'http://127.0.0.1:4274'
// The server with an operator but without Cloudflare: playwright.config.ts.
const direct = 'http://127.0.0.1:4275'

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
    await page.goto('/de-DE/vtech')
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
    await page.goto('/en-US/dev')
    const hrefs = await page.locator('a.pf-row').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')))
    expect(hrefs).toEqual([
      'https://ostendorf.dev',
      'mailto:simon@ostendorf.dev',
      'https://linkedin.com/in/simonostendorf',
      'https://github.com/simonostendorf',
    ])
  })

  test('a word without a brand name is translated', async ({ page }) => {
    await page.goto('/de-DE/dev')
    await expect(page.locator('a.pf-row').first().locator('.pf-label')).toHaveText('Webseite')
    await page.goto('/en-US/dev')
    await expect(page.locator('a.pf-row').first().locator('.pf-label')).toHaveText('Website')
  })
})

test.describe('switches', () => {
  test('the profile switch is a nav with one real link per profile and keeps the language', async ({ page }) => {
    await page.goto('/en-US/vtech')
    const nav = page.getByRole('navigation', { name: 'Profile' })
    await expect(nav.getByRole('link')).toHaveCount(2)
    await expect(nav.getByRole('link', { name: 'Event technology' })).toHaveAttribute('aria-current', 'page')
    await expect(nav.getByRole('link', { name: 'Development' })).toHaveAttribute('href', '/en-US/dev')
    await nav.getByRole('link', { name: 'Development' }).click()
    await expect(page).toHaveURL(/\/en-US\/dev$/)
    await expect(nav.getByRole('link', { name: 'Development' })).toHaveAttribute('aria-current', 'page')
  })

  test('the vtech logo keeps its gradient when switching from dev with style attributes blocked', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/en-US/dev')
    // The test server sends no policy. Apply the restriction of the dev document before switching.
    await page.evaluate(() => {
      const policy = document.createElement('meta')
      policy.httpEquiv = 'Content-Security-Policy'
      policy.content = "style-src-attr 'none'"
      document.head.append(policy)
    })
    await page.getByRole('navigation', { name: 'Profile' }).getByRole('link', { name: 'Event technology' }).click()
    const stops = page.locator('#vt-logo-gradient stop')
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1)
    await expect(stops.first()).toHaveCSS('stop-color', 'rgb(10, 165, 189)')
    await expect(stops.last()).toHaveCSS('stop-color', 'rgb(123, 60, 245)')
  })

  test('the language switch shows the flag and keeps the profile', async ({ page }) => {
    await page.goto('/de-DE/dev')
    const button = page.getByRole('banner').getByRole('button', { name: /^Sprache/ })
    await expect(button.locator('svg rect[fill="#dd0000"]')).toHaveCount(1)
    await openMenu(page, /^Sprache/, 'English')
    await page.getByRole('menuitemradio', { name: 'English' }).click()
    await expect(page).toHaveURL(/\/en-US\/dev$/)
    await expect(page.getByRole('banner').getByRole('button', { name: /^Language/ }).locator('svg rect[fill="#3c3b6e"]')).toHaveCount(1)
  })

  test('the color mode control switches to dark and keeps the choice', async ({ page }) => {
    await page.goto('/en-US/vtech')
    await openMenu(page, /^Theme/, 'Dark')
    await page.getByRole('menuitemradio', { name: 'Dark' }).click()
    await expect(page.locator('html.dark')).toHaveCount(1)
    expect(await page.evaluate(() => window.localStorage.getItem('ui-color-mode'))).toBe('dark')
    await page.reload()
    await expect(page.locator('html.dark')).toHaveCount(1)
  })

  test('the site sets no cookie and stores the color mode and the language only after a choice', async ({
    page,
    context,
  }) => {
    const keys = () => page.evaluate(() => Object.keys(window.localStorage).sort())
    await page.goto('/de-DE/vtech')
    // An open menu shows that the page runs: only then does a missing key say something.
    await openMenu(page, /^Farbschema/, 'Hell')
    expect(await keys()).toEqual([])
    await page.getByRole('menuitemradio', { name: 'Hell' }).click()
    await openMenu(page, /^Sprache/, 'English')
    await page.getByRole('menuitemradio', { name: 'English' }).click()
    await expect(page).toHaveURL(/\/en-US\/vtech$/)
    expect(await keys()).toEqual(['ui-color-mode', 'ui-locale'])
    expect(await context.cookies()).toEqual([])
    await page.goto('/')
    await expect(page).toHaveURL(/\/en-US\/vtech\/$/)
  })

  test('both header menus work with the keyboard', async ({ page }) => {
    await page.goto('/en-US/vtech')
    const banner = page.getByRole('banner')
    const language = banner.getByRole('button', { name: /^Language/ })
    const theme = banner.getByRole('button', { name: 'Theme' })
    const menu = page.getByRole('menu')
    const items = page.getByRole('menuitemradio')

    await language.focus()
    await page.keyboard.press('Tab')
    await expect(theme).toBeFocused()
    // The page is prerendered, so a key before the page has loaded opens nothing: try again until it does.
    await expect(async () => {
      await theme.press('Enter')
      await expect(menu).toBeVisible({ timeout: 1000 })
    }).toPass({ timeout: 15_000 })
    await expect(items).toHaveText(['Light', 'Dark', 'System'])
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(theme).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(menu).toBeVisible()
    await page.keyboard.press('Home')
    await expect(items.filter({ hasText: 'Light' })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(items.filter({ hasText: 'Dark' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('html.dark')).toHaveCount(1)
  })

  test('the color mode is stored only while it is not system', async ({ page }) => {
    const stored = () => page.evaluate(() => window.localStorage.getItem('ui-color-mode'))
    await page.goto('/en-US/vtech')
    // An open menu shows that the page runs: only then does a missing key say something.
    await openMenu(page, /^Theme/, 'Dark')
    await expect.poll(stored).toBeNull()
    await page.getByRole('menuitemradio', { name: 'Dark' }).click()
    await expect.poll(stored).toBe('dark')
    await openMenu(page, /^Theme/, 'System')
    await page.getByRole('menuitemradio', { name: 'System' }).click()
    await expect.poll(stored).toBeNull()
  })

  test('the color mode button shows the icon of the stored choice', async ({ page }) => {
    await page.addInitScript(() => window.localStorage.setItem('ui-color-mode', 'dark'))
    await page.goto('/en-US/vtech')
    const icon = page.getByRole('banner').getByRole('button', { name: 'Theme' }).locator('svg:visible')
    await expect(icon).toHaveCount(1)
    await expect(icon).toHaveClass(/(^|\s)theme-icon-dark(\s|$)/)
  })
})

test.describe('an address without a language', () => {
  for (const [language, target] of [
    ['de-DE', '/de-DE/vtech'],
    ['en-US', '/en-US/vtech'],
    ['en-GB', '/en-US/vtech'],
    ['de-AT', '/de-DE/vtech'],
    ['fr-FR', '/de-DE/vtech'],
  ] as const) {
    test(`/ in a browser set to ${language} reaches ${target}`, async ({ browser }) => {
      const context = await browser.newContext({ locale: language })
      const page = await context.newPage()
      await page.goto('/')
      await expect(page).toHaveURL(new RegExp(`${target}/?$`))
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Simon Ostendorf')
      await context.close()
    })
  }

  test('a stored language wins over the one of the browser', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'de-DE' })
    const page = await context.newPage()
    await page.addInitScript(() => window.localStorage.setItem('ui-locale', 'en-US'))
    await page.goto('/')
    await expect(page).toHaveURL(/\/en-US\/vtech\/$/)
    await context.close()
  })

  test('without a script the root page has a link for each language and stays', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'Deutsch' })).toHaveAttribute('href', '/de-DE/vtech/')
    await expect(page.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/en-US/vtech/')
    await expect(page).toHaveURL(/\/$/)
    expect(new URL(page.url()).pathname).toBe('/')
    await context.close()
  })

  for (const path of ['/imprint', '/privacy']) {
    for (const language of ['de-DE', 'en-US']) {
      test(`${path} in a browser set to ${language} leads to the page in that language`, async ({ browser }) => {
        const context = await browser.newContext({ locale: language })
        const page = await context.newPage()
        await page.goto(path)
        await expect(page).toHaveURL(new RegExp(`/${language}${path}/$`))
        await context.close()
      })
    }
  }

  test('/de-DE and /en-US lead to the start profile and are not indexed', async ({ page }) => {
    await page.goto('/en-US')
    await page.waitForURL(/\/en-US\/vtech\/?$/)
    const html = await (await page.request.get('/en-US')).text()
    expect(html).toContain('http-equiv="refresh" content="0; url=/en-US/vtech/"')
    expect(html).toContain('<meta name="robots" content="noindex, follow">')
  })
})

test('the old addresses of the first version answer 404', async ({ page }) => {
  for (const path of ['/de', '/en/', '/de/vtech', '/en/dev/']) {
    expect((await page.request.get(path)).status()).toBe(404)
  }
})

test('the contact card downloads as simon-ostendorf.vcf', async ({ page }) => {
  await page.goto('/de-DE/vtech')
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
  test('has both legal links with the addresses of the settings', async ({ page }) => {
    await page.goto('/de-DE/vtech')
    const footer = page.getByRole('contentinfo')
    await expect(footer.getByRole('link', { name: 'Impressum' })).toHaveAttribute('href', 'https://example.com/imprint')
    await expect(footer.getByRole('link', { name: 'Datenschutz' })).toHaveAttribute('href', 'https://example.com/privacy')
    await expect(footer.getByRole('link', { name: 'Quellcode' })).toHaveAttribute(
      'href',
      'https://github.com/example/me.ostendorf.link',
    )
  })

  test('has no legal link without the addresses', async ({ page }) => {
    await page.goto(`${bare}/de-DE/vtech`)
    const footer = page.getByRole('contentinfo')
    await expect(footer.getByRole('link', { name: 'Quellcode' })).toBeVisible()
    await expect(footer.getByRole('link', { name: /Impressum|Datenschutz/ })).toHaveCount(0)
  })
})

const legalPages = [
  { path: '/de-DE/imprint', heading: 'Impressum', own: null, disputeNotice: 'Streitbeilegungsverfahren' },
  { path: '/en-US/imprint', heading: 'Imprint', own: null, disputeNotice: 'dispute resolution proceedings' },
  { path: '/de-DE/privacy', heading: 'Datenschutzerklärung', own: 'Anfrage per WhatsApp' },
  { path: '/en-US/privacy', heading: 'Privacy policy', own: 'Inquiry via WhatsApp' },
]

/** Collects the errors of the page and of the console. */
function errorsOf(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  return errors
}

test.describe('legal pages', () => {
  for (const entry of legalPages) {
    test(`${entry.path} shows the operator and can be indexed`, async ({ page }) => {
      const errors = errorsOf(page)
      await page.goto(entry.path)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(entry.heading)
      await expect(page.getByRole('main')).toContainText('Erika Beispiel')
      if (entry.own) await expect(page.getByRole('heading', { name: entry.own })).toBeVisible()
      if (entry.disputeNotice) await expect(page.getByRole('main')).toContainText(entry.disputeNotice)
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0)
      expect(await page.content()).not.toContain('__ss_')
      expect(errors).toEqual([])
    })

    test(`${entry.path} shows the title and one sentence without the operator`, async ({ page }) => {
      const errors = errorsOf(page)
      await page.goto(`${bare}${entry.path}`)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(entry.heading)
      await expect(page.getByRole('main')).toContainText(
        entry.path.startsWith('/de')
          ? 'Für diese Installation sind keine Angaben zum Betreiber hinterlegt.'
          : 'No details of the operator are set for this installation.',
      )
      await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveCount(0)
      expect(await page.content()).not.toContain('__ss_')
      expect(errors).toEqual([])
    })

    for (const scheme of schemes) {
      test(`${entry.path} in ${scheme} mode has no accessibility finding`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
        await page.goto(entry.path)
        await expect(page.locator(scheme === 'dark' ? 'html.dark' : 'html.light')).toHaveCount(1)
        const result = await new AxeBuilder({ page }).analyze()
        expect(result.violations.flatMap((v) => v.nodes.map((node) => `${v.id}: ${node.target.join(' ')}`))).toEqual([])
      })
    }
  }

  for (const { path, contract } of [
    { path: '/de-DE/privacy', contract: 'Mit Cloudflare besteht ein Vertrag über Auftragsverarbeitung.' },
    { path: '/en-US/privacy', contract: 'A data processing agreement is in place with Cloudflare.' },
  ]) {
    test(`${path} names the contract with Cloudflare only when the setting is on`, async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('main')).toContainText(contract)
      await page.goto(`${direct}${path}`)
      await expect(page.getByRole('main')).toContainText('Erika Beispiel')
      await expect(page.getByRole('main')).not.toContainText('Cloudflare')
    })
  }

  test('the sitemap lists them', async ({ page }) => {
    const sitemap = await (await page.request.get('/sitemap.xml')).text()
    for (const entry of legalPages) expect(sitemap).toContain(`${entry.path}/</loc>`)
  })
})

test('an unknown address answers 404 with the page of the site', async ({ page }) => {
  const response = await page.goto('/de-DE/no-such-profile')
  expect(response?.status()).toBe(404)
  await checkHeader(page)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

async function visibleRect(locator: Locator) {
  await expect(locator).toBeVisible()
  return locator.evaluate((element) => {
    const { left, right, top, bottom, width } = element.getBoundingClientRect()
    return { left, right, top, bottom, width }
  })
}

async function checkHeader(page: Page) {
  const banner = page.getByRole('banner')
  const home = banner.getByRole('link', { name: /^Simon Ostendorf,/ })
  const language = banner.getByRole('button', { name: /^(Sprache|Language):/ })
  const theme = banner.getByRole('button', { name: /^(Farbschema|Theme)$/ })
  const repository = banner.getByRole('link', { name: /GitHub$/ })
  const profiles = banner.getByRole('navigation', { name: /^Profile?$/ })
  const event = profiles.getByRole('link', { name: /^(Veranstaltungstechnik|Event technology)$/ })
  const development = profiles.getByRole('link', { name: /^(Entwicklung|Development)$/ })

  await page.evaluate(() => document.fonts.ready)
  await expect(event).toBeVisible()
  await expect(development).toBeVisible()
  const bar = await visibleRect(banner)
  const toggle = await visibleRect(event.locator('..'))
  const midpoint = (rect: typeof bar) => rect.left + rect.width / 2
  expect(Math.abs(midpoint(toggle) - midpoint(bar))).toBeLessThanOrEqual(1)
  expect(toggle.left).toBeGreaterThanOrEqual(bar.left)
  expect(toggle.right).toBeLessThanOrEqual(bar.right)
  expect(toggle.top).toBeGreaterThanOrEqual(bar.top)
  expect(toggle.bottom).toBeLessThanOrEqual(bar.bottom)

  const languageRect = await visibleRect(language)
  const themeRect = await visibleRect(theme)
  expect(themeRect.top).toBe(languageRect.top)
  for (const rect of [await visibleRect(home), languageRect, themeRect, await visibleRect(repository)]) {
    expect(rect.left).toBeGreaterThanOrEqual(bar.left)
    expect(rect.right).toBeLessThanOrEqual(bar.right)
    const separate =
      rect.right <= toggle.left || rect.left >= toggle.right || rect.bottom <= toggle.top || rect.top >= toggle.bottom
    expect(separate).toBe(true)
  }
}

for (const path of [
  ...pages.map((entry) => `/${entry.locale}/${entry.profile}`),
  ...legalPages.map((entry) => entry.path),
]) {
  test(`${path} centers the profile switch without horizontal scrolling`, async ({ page }) => {
    await page.goto(path)
    for (const width of [360, 479, 480, 481, 751, 752, 753, 768, 1280]) {
      await test.step(`${width} pixels`, async () => {
        await page.setViewportSize({ width, height: 800 })
        await checkHeader(page)
        const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        expect(sideways).toBeLessThanOrEqual(0)
      })
    }
  })
}

test('the header fits a phone with text at 200%', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/de-DE/vtech')
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  await page.getByRole('banner').evaluate(async (banner) => {
    const transitions = banner.getAnimations({ subtree: true }).filter((animation) => animation instanceof CSSTransition)
    await Promise.all(transitions.map((animation) => animation.finished))
  })
  await checkHeader(page)
})

test.describe('reduced motion', () => {
  const animated = ['.vt-beam', '.vt-logo-bar', '.pf-hero']

  test('vtech runs animations by default', async ({ page }) => {
    await page.goto('/de-DE/vtech')
    for (const selector of animated) {
      const name = await page.locator(selector).first().evaluate((node) => getComputedStyle(node).animationName)
      expect(name, selector).not.toBe('none')
    }
  })

  test('vtech stops every animation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/de-DE/vtech')
    for (const selector of [...animated, '.pf-links li']) {
      const name = await page.locator(selector).first().evaluate((node) => getComputedStyle(node).animationName)
      expect(name, selector).toBe('none')
    }
  })

  test('the cursor of dev blinks by default and stops under reduced motion', async ({ page, browser }) => {
    await page.goto('/en-US/dev')
    expect(await page.locator('.dv-cursor').evaluate((node) => getComputedStyle(node).animationName)).not.toBe('none')
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const quiet = await context.newPage()
    await quiet.goto('/en-US/dev')
    expect(await quiet.locator('.dv-cursor').evaluate((node) => getComputedStyle(node).animationName)).toBe('none')
    await context.close()
  })
})

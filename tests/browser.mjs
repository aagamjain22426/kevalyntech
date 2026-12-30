import assert from 'node:assert/strict'
import { readFile, mkdir } from 'node:fs/promises'
import { AxeBuilder } from '@axe-core/playwright'
import { projects } from '../src/projects.ts'
import { testimonials } from '../src/testimonials.ts'
import { withBuild } from './fixture.mjs'
import { database } from '../server/database.mjs'
import {
  business,
  address,
  mapUrl,
  services,
  pathFor,
  enquire,
  workPath,
  guidePath,
} from '../src/catalogue.ts'
const paths = JSON.parse(await readFile('dist/routes.json', 'utf8'))
const db = await database({ temporary: true })
const checks = []
const check = (value, label) => {
  if (!value) checks.push(label)
}
const obsolete =
  /cloud (?:&(?:amp;)? )?devops|\biot\b|machine learning|IT consultancy|social media management|technologies|happy clients|concept work|Linea Interiors|First Light Coffee|Relay Enquiries/i
const output = 'test-results'
await mkdir(output, { recursive: true })
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const save = async (key, fields) => {
  await wait(250)
  return db.save(key, fields)
}
async function verify(page, baseURL) {
  const titles = new Set(),
    descriptions = new Set()
  page.on('pageerror', (error) => checks.push('Browser exception ' + error.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error' && !msg.text().includes('Failed to load resource'))
      checks.push(msg.text().slice(0, 400))
  })
  const sitemap = await readFile('dist/sitemap.xml', 'utf8')
  for (const path of paths) {
    const { status, body } = await fetch(baseURL + path).then(async (r) => ({
      status: r.status,
      body: await r.text(),
    }))
    assert.equal(status, 200)
    assert.equal((body.match(/<h1[ >]/g) || []).length, 1, path)
    assert.ok(!obsolete.test(body), path)
    assert.ok(body.includes(address), 'Missing office address on ' + path)
    const schema = JSON.parse(body.match(/<script[^>]+id="schema">(.*?)<\/script>/)[1])
    const office = schema['@graph'][0].address
    assert.equal(office.postalCode, business.postalCode)
    assert.equal(office.streetAddress, business.street)
    assert.ok(body.includes('rel="canonical" href="' + business.url + path + '"'), path)
    assert.equal(sitemap.includes('<loc>' + business.url + path + '</loc>'), path !== guidePath)
    titles.add(body.match(/<title>(.*?)<\/title>/)[1])
    descriptions.add(body.match(/<meta name="description" content="([^"]+)/)[1])
    for (const [, href] of body.matchAll(/<a [^>]*href="([^"]*)"/g)) {
      assert.ok(href)
      const dest = new URL(href, baseURL + path)
      if (dest.origin === baseURL) assert.ok(paths.includes(dest.pathname), dest.href)
      if (dest.hash) assert.ok(body.includes('id="' + dest.hash.slice(1) + '"'), dest.hash)
    }
  }
  assert.equal(titles.size, paths.length)
  assert.equal(descriptions.size, paths.length)
  for (const url of ['/sitemap.xml', '/robots.txt', '/social.jpg', '/logo.png']) {
    assert.equal((await fetch(baseURL + url)).status, 200)
  }
  console.log(
    'Pre-rendered headings, service catalogue, links, sitemap, social media and unique metadata verified.',
  )
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: width < 400 ? 760 : 900 })
    for (const route of [...paths, '/missing']) {
      const result = await page.goto(route)
      assert.equal(result.status(), route === '/missing' ? 404 : 200)
      await page.evaluate(() => document.fonts.ready)
      const overflow = await page.evaluate(() => {
        const w = document.documentElement.clientWidth
        return [
          ...document.querySelectorAll(
            'header a, main h1,main h2,main h3,main p, main a,button,summary,main img,main input,textarea,footer a, .scene, .delivery, .work-art, .contact-links',
          ),
        ]
          .filter((el) => {
            const r = el.getBoundingClientRect()
            return (
              r.width > 0 &&
              (r.right > w + 1 ||
                r.left < -1 ||
                (el.scrollWidth > el.clientWidth + 3 &&
                  el.clientWidth > 0 &&
                  el.matches('h1,h2,p,button')))
            )
          })
          .map((el) => el.className + ' ' + el.textContent.slice(0, 40))
      })
      check(!overflow.length, width + ' ' + route + ' overflow ' + overflow)
      check(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        width + ' scroll ' + route,
      )
      if (route === '/contact') {
        for (const container of ['footer', '.contact-links']) {
          const card = page.locator(container + ' .studio-address')
          assert.equal(await card.locator('div').textContent(), address)
          assert.equal(await card.locator('a').getAttribute('href'), mapUrl)
          assert.equal(new URL(mapUrl).searchParams.get('query'), address)
        }
      }
      if (route === '/') {
        const box = await page.locator('h1').boundingBox()
        assert.ok(
          Math.abs(
            box.height /
              (await page.locator('h1').evaluate((el) => parseFloat(getComputedStyle(el).lineHeight))) -
              2,
          ) < 0.03,
        )
        const cta = await page.locator('.hero-actions .pill').boundingBox()
        assert.ok(cta.y + cta.height < 760)
        const links = await page.locator('.strip-inner a').allTextContents()
        assert.deepEqual(
          links,
          services.map((s) => s.name),
        )
        const scene = await page.locator('.scene').boundingBox()
        check(scene.x + scene.width <= width - scene.x + 1, 'Scene gutter ' + width)
        await page.locator('.hero-actions .text-link').click()
        await page.waitForURL('**/#how-it-works')
        await page.locator('.step button').nth(1).click()
        await page.locator('.step button').nth(2).click()
        await page.locator('.selected p').filter({ hasText: 'AI summarises' }).waitFor()
        const quote = page.locator('.voices figure:visible')
        assert.equal(await page.locator('.voices figure').count(), 5)
        for (const review of testimonials) {
          assert.equal(await quote.locator('strong').textContent(), review.name)
          assert.equal(await quote.locator('blockquote').textContent(), '“' + review.quote + '”')
          await page.getByRole('button', { name: 'Next testimonial' }).click()
        }
        assert.equal(await quote.locator('strong').textContent(), testimonials[0].name)
        await page.getByRole('button', { name: 'Previous testimonial' }).press('Enter')
        assert.equal(await quote.locator('strong').textContent(), testimonials.at(-1).name)
        await page.locator('.faq summary').first().click()
        await page.locator('.faq details[open]').waitFor()
      }
    }
    console.log('Checked ' + width + 'px across all pages and 404.')
  }
  for (const path of ['/technologies', '/careers', '/missing/deep-link']) {
    assert.equal((await page.goto(path)).status(), 404)
    await page.getByRole('link', { name: 'Back home' }).click()
    await page.locator('.hero').waitFor()
  }
  const nav = page.getByRole('navigation', { name: 'Main', exact: true })
  const toggle = nav.getByRole('button', { name: 'Services' })
  await toggle.press('ArrowDown')
  await page.locator('#service-list a:first-child:focus').waitFor()
  await page.keyboard.press('Escape')
  await page.locator('.services-toggle button:focus').waitFor()
  await page.keyboard.press('Enter')
  await page.locator('#service-list').waitFor()
  await page.screenshot({ animations: 'disabled', path: output + '/desktop-menu.png' })
  await nav.getByText(services[0].name).click()
  await page.waitForURL('**' + pathFor(services[0]))
  await page.setViewportSize({ width: 375, height: 812 })
  await page.getByLabel('Open menu').click()
  await toggle.click()
  await page.screenshot({ animations: 'disabled', path: output + '/mobile-menu.png' })
  await nav.getByText(services[2].name).click()
  await page.waitForURL('**' + pathFor(services[2]))
  assert.ok(!(await nav.isVisible()))
  for (const s of services) {
    await page.goto('/')
    await page.locator('.strip-inner').getByText(s.name).click()
    await page.waitForURL('**' + pathFor(s))
    await page.locator('.service-intro .pill').click()
    await page.waitForURL(baseURL + enquire(s))
    assert.equal(await page.locator('select').inputValue(), s.slug)
    await page.reload()
    await page.waitForFunction((slug) => document.querySelector('select')?.value === slug, s.slug)
  }
  console.log('Keyboard dropdown, mobile menu and all four service selections verified after reload.')
  await page.goto(workPath)
  const stories = page.locator('.work-index article')
  assert.equal(await stories.count(), 7)
  for (const [i, project] of projects.entries()) {
    const row = stories.nth(i)
    assert.equal(await row.locator('h2').textContent(), project.title)
    assert.equal(await row.locator('a').getAttribute('href'), project.url)
    if (!project.alt) {
      assert.equal(await row.locator('img').count(), 0)
      continue
    }
    await row.getByRole('button', { name: /Enlarge website/ }).click()
    const viewer = page.getByRole('dialog')
    await viewer.getByLabel('Mobile website').click()
    await viewer.locator('img').evaluate((img) => img.decode())
    assert.equal(await viewer.locator('img').evaluate((img) => img.naturalWidth), 390)
    await viewer.getByLabel('Desktop website').click()
    await viewer.locator('img').evaluate((img) => img.decode())
    assert.equal(await viewer.locator('img').evaluate((img) => img.naturalWidth), 1440)
    await page.keyboard.press('Escape')
    await viewer.waitFor({ state: 'hidden' })
  }
  for (const [filter, count] of [
    ['Management system', 1],
    ['Android app', 1],
    ['Website only', 5],
    ['All work', 7],
  ]) {
    await page.locator('.work-filters').getByText(filter, { exact: true }).click()
    assert.equal(await stories.count(), count)
  }
  await page.goto('/')
  await page.getByLabel('Previous project').click()
  assert.equal(await page.locator('.work-copy h3').textContent(), projects.at(-1).title)
  await page.getByLabel('Next project').click()
  assert.equal(await page.locator('.work-copy h3').textContent(), projects[0].title)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.getByLabel('Show Kashjet').click()
  assert.equal(await page.locator('.work-copy h3').textContent(), 'Kashjet')
  for (const width of [1440, 320, 390]) {
    await page.setViewportSize({ width, height: width === 320 ? 650 : 850 })
    await page.getByLabel('Ask Kiva').click()
    const panel = page.getByRole('dialog', { name: 'Kiva quick answers' })
    await panel.getByRole('button', { name: 'Our services' }).click()
    await panel.getByRole('button', { name: services[2].name }).click()
    await panel.getByRole('button', { name: 'Cost & timing' }).click()
    assert.equal(await panel.getByText('Request an estimate').getAttribute('href'), enquire(services[2]))
    await panel.getByRole('button', { name: 'Talk to the team' }).click()
    assert.equal(await panel.locator('a[href^="mailto:"]').textContent(), business.email)
    await panel.getByRole('button', { name: 'Office address' }).click()
    assert.ok((await panel.locator('.kiva-answer').last().textContent()).includes(address))
    assert.equal(await panel.getByText('View on Google Maps').getAttribute('href'), mapUrl)
    await panel.getByLabel('Reset conversation').click()
    await panel.getByLabel('Your question').fill('website ka kitna kharcha hoga?')
    await panel.getByLabel('Your question').press('Enter')
    assert.equal(await panel.getByText('Request an estimate').getAttribute('href'), enquire(services[0]))
    assert.ok(await panel.evaluate((e) => e.scrollWidth <= e.clientWidth))
    await panel.getByLabel('Reset conversation').click()
    await page.keyboard.press('Escape')
    await panel.waitFor({ state: 'hidden' })
    await page.getByLabel('Ask Kiva').click()
    await panel.getByLabel('Your question').fill('वेबसाइट की कीमत क्या है?')
    await panel.getByLabel('Send question').click()
    await panel.getByText('Request an estimate').click()
    await page.waitForURL(baseURL + enquire(services[0]))
    assert.equal(await page.locator('select').inputValue(), services[0].slug)
    await page.goto('/')
  }
  console.log(
    'Confirmed seven projects, full-size previews, filters, carousel, Kiva and service handover.',
  )
  await page.goto('/contact')
  await page.getByRole('button', { name: 'Send enquiry' }).click()
  assert.equal(await page.locator('.field-error').count(), 4)
  await page.locator('#name:focus').waitFor()
  await page.fill('#name', 'Review Test')
  await page.fill('#email', 'review@example.com')
  await page.selectOption('select', services[1].slug)
  await page.fill('textarea', 'Please review a local campaign.')
  // Lose the first response after a real save. A retry must reuse the request ID.
  await page.route(
    '**/api/contact',
    async (route) => {
      const first = await route.fetch()
      assert.equal(first.status(), 201)
      await route.fulfill({ status: 503, json: { error: 'Simulated gateway failure' } })
    },
    { times: 1 },
  )
  await page.locator('form button').click()
  assert.ok(await page.locator('form button').isDisabled())
  await page.locator('.form-error').waitFor()
  assert.equal(await page.locator('textarea').inputValue(), 'Please review a local campaign.')
  assert.equal(await page.locator('select').inputValue(), services[1].slug)
  await page.getByText('Try again').click()
  await page.getByText('Enquiry received.').waitFor()
  assert.equal(await db.model.countDocuments(), 1)
  await page.getByText('Send another enquiry').click()
  assert.equal(await page.locator('textarea').inputValue(), '')
  console.log('Validation, pending, failure, retry, confirmation and single stored record verified.')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.locator('.sculpture img').hover()
  assert.equal(
    await page.locator('.sculpture img').evaluate((el) => getComputedStyle(el).transform),
    'none',
  )
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1440, height: 900 })
  for (const path of [
    '/',
    '/contact',
    '/services',
    pathFor(services[0]),
    workPath,
    '/about',
    '/insights',
    guidePath,
    '/missing',
  ]) {
    await page.goto(path)
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    for (const v of violations)
      checks.push('axe ' + path + ' ' + v.id + ' ' + v.nodes.map((n) => n.target).slice(0, 4))
  }
  console.log('Reduced motion and axe scans completed.')
  assert.deepEqual([...new Set(checks)], [])
}
try {
  await withBuild(verify, save)
} finally {
  await db.close()
}

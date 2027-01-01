import assert from 'node:assert/strict'
import { readFile, mkdir } from 'node:fs/promises'
import { AxeBuilder } from '@axe-core/playwright'
import { campaigns } from '../src/campaigns.ts'
import { projects } from '../src/projects.ts'
import { developerProjects, screenshot } from '../src/developerProjects.ts'
import { testimonials } from '../src/testimonials.ts'
import { withBuild } from './fixture.mjs'
import { database } from '../server/database.mjs'
import {
  business,
  founders,
  address,
  mapUrl,
  services,
  pathFor,
  enquire,
  workPath,
  campaignsPath,
  designMatePath,
  developerFilter,
  developerPath,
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
async function scanAccessibility(page, path) {
  // Measure text contrast once the entrance fades have finished.
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.allSettled(
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getComputedTiming().endTime < Infinity)
        .map((animation) => animation.finished),
    )
  })
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  for (const v of violations)
    checks.push('axe ' + path + ' ' + v.id + ' ' + v.nodes.map((n) => n.target).slice(0, 4))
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
  const documents = new Map()
  const anchors = new Set()
  for (const path of paths) {
    const { status, body } = await fetch(baseURL + path).then(async (r) => ({
      status: r.status,
      body: await r.text(),
    }))
    assert.equal(status, 200)
    assert.equal((body.match(/<h1[ >]/g) || []).length, 1, path)
    assert.ok(!obsolete.test(body), path)
    if (path === workPath) {
      for (const item of developerProjects) assert.ok(body.includes(item.title), item.title)
    }
    assert.ok(body.includes(address), 'Missing office address on ' + path)
    assert.ok(body.includes('104, Ratanlok Colony, Near Medanta Hospital, Vijaynagar'))
    assert.ok(!/Sahyog Apartment|452016/.test(body))
    const schema = JSON.parse(body.match(/<script[^>]+id="schema">(.*?)<\/script>/)[1])
    const graph = schema['@graph']
    const company = graph.find((item) => item['@type'] === 'LocalBusiness')
    const office = company.address
    assert.deepEqual(company.founder.map((person) => person.name), [
      'Aagam Jain',
      'Anekant Jain',
      'Akatva Jain',
    ])
    if (path === '/' || path === '/about') {
      assert.ok(body.includes('id="team"'))
      assert.ok(body.includes('/media/kevalyn-mark.webp'))
      assert.ok(!body.includes('/media/loop'))
      for (const { id, name, role } of founders) {
        const person = company.founder.find((item) => item.name === name)
        assert.equal(person.jobTitle, role)
        assert.equal(person.image, business.url + '/team/' + id + '.webp')
        assert.ok(body.includes('id="' + id + '"'))
      }
    }
    const url = business.url + path
    const webPage = graph.find((item) => item['@id'] === url + '#page')
    assert.equal(webPage.url, url)
    assert.equal(graph.find((item) => item['@id'] === webPage.isPartOf['@id']).name, business.name)
    if (path !== '/') {
      const crumbs = graph.find((item) => item['@id'] === webPage.breadcrumb['@id']).itemListElement
      assert.equal(crumbs.at(-1).item, url)
      assert.equal(crumbs[0].item, business.url + '/')
    }
    const service = services.find((s) => pathFor(s) === path)
    if (service) {
      const entity = graph.find((item) => item['@id'] === webPage.mainEntity['@id'])
      assert.equal(entity.name, service.name)
      assert.equal(entity.provider['@id'], business.url + '/#business')
      assert.ok(body.match(/<title>(.*?)<\/title>/)[1].includes('Indore'))
    }
    assert.equal(body.includes('name="robots" content="noindex,follow"'), path === guidePath)
    assert.ok(body.includes('property="og:url" content="' + url + '"'))
    assert.equal((body.match(/rel="canonical"/g) || []).length, 1)
    assert.equal(office.postalCode, business.postalCode)
    assert.equal(office.streetAddress, business.street)
    assert.ok(body.includes('rel="canonical" href="' + business.url + path + '"'), path)
    assert.equal(sitemap.includes('<loc>' + business.url + path + '</loc>'), path !== guidePath)
    titles.add(body.match(/<title>(.*?)<\/title>/)[1])
    descriptions.add(body.match(/<meta name="description" content="([^"]+)/)[1])
    documents.set(path, body)
    for (const [, href] of body.matchAll(/<a [^>]*href="([^"]*)"/g)) {
      assert.ok(href)
      const dest = new URL(href, baseURL + path)
      if (dest.origin === baseURL) assert.ok(paths.includes(dest.pathname), dest.href)
      if (dest.origin === baseURL && dest.hash) anchors.add(dest.pathname + dest.hash)
    }
  }
  for (const target of anchors) {
    const [path, id] = target.split('#')
    assert.ok(documents.get(path).includes('id="' + id + '"'), target)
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
  assert.equal(services.length, 5)
  assert.equal(services[1].name, 'Performance Marketing')
  assert.equal(services[4].name, 'CRM')
  await page.goto('/services/digital-marketing?from=bookmark')
  await page.waitForURL(baseURL + pathFor(services[1]) + '?from=bookmark')
  await page.goto('/contact?service=digital-marketing')
  await page.waitForFunction(
    (slug) => document.querySelector('select')?.value === slug,
    services[1].slug,
  )
  await page.goto('/portfolio?service=digital-marketing')
  await page.waitForFunction(() => document.querySelectorAll('.work-index article').length === 6)
  console.log(
    'Keyboard dropdown, mobile menu, legacy links and all five service selections verified after reload.',
  )
  await page.goto('/')
  await page.getByRole('link', { name: 'Our team', exact: true }).click()
  await page.waitForURL(baseURL + '/about#team')
  await page.locator('#team:focus').waitFor()
  const team = page.locator('#team')
  assert.equal(await team.locator('h2').textContent(), 'The Minds Behind Kevalyn')
  assert.equal(await team.locator('article').count(), 3)
  for (const { id, name, role, bio } of founders) {
    const member = team.locator('#' + id)
    assert.equal(await member.locator('h3').textContent(), name)
    assert.deepEqual(await member.locator('p').allTextContents(), [role, bio])
    const portrait = member.getByAltText(name)
    await portrait.scrollIntoViewIfNeeded()
    await portrait.evaluate((img) => img.decode())
  }
  await page.goto(workPath)
  const selectedTitles = [
    'TotalTrust Solutions',
    'Panchamlal and Sons',
    'Maternity wear',
    'Local Self-Improving RAG',
    'Efuel India',
  ]
  const allStories = page.locator('.work-index article')
  const portfolioTitles = await page.locator('.work-index article h2, .gallery-card h3').allTextContents()
  assert.equal(portfolioTitles.length, 35)
  assert.equal(new Set(portfolioTitles).size, 35)
  assert.deepEqual(portfolioTitles.slice(0, selectedTitles.length), selectedTitles)
  assert.equal(await page.locator('main a[href="https://anekantjainsagar.netlify.app/"]').count(), 0)
  const stories = page.locator('.work-index article:not(.campaign-story):not(.developer-story)')
  assert.equal(await stories.count(), 8)
  for (const project of projects) {
    const row = stories.filter({ has: page.getByRole('heading', { name: project.title, exact: true }) })
    assert.equal(await row.count(), 1)
    if (project.id === 'designmate') {
      assert.equal(await row.locator('a').getAttribute('href'), enquire(services[0]))
      assert.deepEqual(await row.locator('.work-tags span').allTextContents(), [
        'Flutter',
        'SaaS',
        'Android & iOS app',
      ])
      const phone = row.locator('.dm-device')
      assert.equal(await phone.locator('strong').textContent(), 'Studio overview')
      await row.getByRole('button', { name: 'Team', exact: true }).click()
      assert.deepEqual(await phone.locator('.dm-lines b').allTextContents(), ['Supervisors', 'Vendors'])
      await phone.click()
      const app = row.getByRole('dialog')
      await app.getByRole('button', { name: 'Billing', exact: true }).click()
      assert.deepEqual(await app.locator('.dm-lines b').allTextContents(), ['Quotations', 'Invoices'])
      await app.getByLabel('Close DesignMate preview').click()
      await row.getByRole('button', { name: 'Home', exact: true }).click()
      continue
    }
    assert.equal(await row.locator('a').getAttribute('href'), project.url)
    if (project.id === 'mahavira') assert.equal(project.url, 'https://mahavirasystems.netlify.app/')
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
  const marketing = page.locator('.work-index .campaign-story')
  assert.equal(await marketing.count(), 6)
  let screenshots = 0
  for (const [i, campaign] of campaigns.entries()) {
    const row = marketing.nth(i)
    assert.equal(await row.locator('h2').textContent(), campaign.title)
    assert.equal(await row.locator('.work-copy p').textContent(), campaign.summary)
    assert.equal(await row.locator('.campaign-credit').count(), 0)
    await row.locator('.text-link').click()
    const dialog = page.getByRole('dialog')
    for (const report of campaign.reports) {
      if (report.label === 'Store') await dialog.getByRole('button', { name: 'Store' }).click()
      assert.deepEqual(
        await dialog.locator('dd').allTextContents(),
        report.metrics.map(([value]) => value),
      )
      assert.deepEqual(
        await dialog.locator('dt').allTextContents(),
        report.metrics.map(([, label]) => label),
      )
      const path =
        '/work/reports/' + campaign.id + (report.label === 'Store' ? '-store' : '-meta') + '.png'
      assert.equal(await dialog.locator('a').getAttribute('href'), path)
      assert.equal(await dialog.locator('img').getAttribute('src'), path)
      await dialog.locator('img').evaluate((img) => img.decode())
      assert.ok(await dialog.locator('img').evaluate((img) => img.naturalWidth > 1500))
      assert.ok(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth))
      screenshots++
    }
    if (i === 0) await scanAccessibility(page, 'campaign dialog')
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert.ok(await row.locator('.text-link').evaluate((el) => document.activeElement === el))
  }
  assert.equal(screenshots, 10)
  const cards = page.locator('.gallery-card')
  assert.equal(new Set(developerProjects.map((item) => item.id)).size, 21)
  assert.ok(!developerProjects.some((item) => item.id === 'developer-portfolio'))
  assert.equal(await cards.count(), 19)
  for (const item of developerProjects) {
    const card = page.locator('.developer-story, .gallery-card').filter({
      has: page.getByRole('heading', { name: item.title, exact: true }),
    })
    assert.equal(await card.count(), 1)
    assert.equal(await card.locator('p').textContent(), item.summary)
    const href = await card.locator('a').getAttribute('href')
    assert.equal(href, item.type === 'preview' ? screenshot(item) : item.link)
    assert.equal(new URL(href).protocol, 'https:')
    if (item.id === 'niyamax') assert.ok(href.includes('/Niyamax'))
    if (item.id === 'mindbridge') assert.equal(href, screenshot(item))
    const enlarge = card.locator('button.gallery-cover')
    if (await enlarge.count()) {
      await enlarge.click()
      const viewer = card.getByRole('dialog')
      await viewer.locator('img').evaluate((img) => img.decode())
      await viewer.getByLabel('Close preview').click()
      await viewer.waitFor({ state: 'hidden' })
    } else {
      assert.equal(await card.locator('.gallery-tile svg').count(), 1)
    }
  }
  for (const [filter, count, extra = 0] of [
    [services[0].name, 10, 19],
    [services[1].name, 6],
    [developerFilter.name, 0, 21],
    [services[2].name, 1, 5],
    [services[3].name, 1],
    ['Management system', 1, 1],
    [services[4].name, 1, 1],
    ['Android app', 2, 1],
    ['iOS app', 1],
    ['Website only', 6, 7],
    ['All work', 16, 19],
  ]) {
    await page.locator('.work-filters').getByText(filter, { exact: true }).click()
    await page.waitForFunction(
      ([n, m]) =>
        document.querySelectorAll('.work-index article').length === n &&
        document.querySelectorAll('.gallery-card').length === m,
      [count, extra],
    )
    assert.equal(await allStories.count(), count)
    assert.equal(await cards.count(), extra)
    if (filter === 'iOS app')
      assert.equal(await allStories.first().locator('h2').textContent(), 'DesignMate')
    if (filter === 'SEO')
      assert.equal(await allStories.first().locator('h2').textContent(), 'Efuel India')
    if (filter === 'CRM')
      assert.equal(await allStories.first().locator('h2').textContent(), 'TotalTrust Solutions')
  }
  await page.goto(pathFor(services[3]))
  await page.getByText('View SEO project').click()
  await page.waitForURL(baseURL + workPath + '?service=seo')
  await page.locator('.work-index h2').filter({ hasText: 'Efuel India' }).waitFor()
  await page.goto(pathFor(services[1]))
  await page.getByText('View campaigns').click()
  await page.waitForURL(baseURL + campaignsPath)
  await page.reload()
  await page
    .locator('.work-page > .work-filters [aria-pressed=true]')
    .filter({ hasText: services[1].name })
    .waitFor()
  assert.equal(await allStories.count(), 6)
  assert.equal(await marketing.count(), 6)
  await page.goto('/')
  const browse = page.locator('.gallery-link')
  assert.equal((await browse.textContent()).trim(), 'Explore all 35 projects')
  await browse.click()
  await page.waitForURL(baseURL + workPath)
  await allStories.first().waitFor()
  await cards.first().waitFor()
  assert.equal((await allStories.count()) + (await cards.count()), 35)
  await page.goto(developerPath)
  await page.reload()
  await page
    .locator('.work-page > .work-filters [aria-pressed=true]')
    .filter({ hasText: developerFilter.name })
    .waitFor()
  assert.equal(await allStories.count(), 0)
  assert.equal(await cards.count(), 21)
  await page.goto('/')
  const reel = page.locator('.work-reel')
  const currentTitle = reel.locator('.work-copy h3')
  const choices = reel.locator('.work-choices button')
  assert.deepEqual(await choices.evaluateAll((buttons) => buttons.map((b) => b.title)), selectedTitles)
  const domains = await choices.evaluateAll((buttons) => buttons.map((b) => b.dataset.service))
  assert.deepEqual(domains.sort(), services.map((s) => s.slug).sort())
  await reel.getByLabel('Previous project').click()
  assert.equal(await currentTitle.textContent(), selectedTitles.at(-1))
  await reel.getByLabel('Next project').click()
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const [i, title] of selectedTitles.entries()) {
      assert.ok(await choices.nth(i).isVisible())
      await choices.nth(i).click()
      assert.equal(await currentTitle.textContent(), title)
      assert.equal(await choices.nth(i).getAttribute('aria-pressed'), 'true')
      const campaign = title === 'Maternity wear'
      assert.equal(await reel.locator('.campaign-story').count(), Number(campaign))
      if (campaign) {
        await reel.getByRole('button', { name: 'View campaign reports' }).click()
        const report = reel.getByRole('dialog')
        await report.getByRole('button', { name: 'Store' }).click()
        await report.locator('img').evaluate((img) => img.decode())
        await report.getByLabel('Close campaign results').click()
        await report.waitFor({ state: 'hidden' })
      }
      const cover = reel.locator('button.gallery-cover')
      if (await cover.count()) {
        await cover.click()
        const viewer = reel.getByRole('dialog')
        await viewer.locator('img').evaluate((img) => img.decode())
        await page.keyboard.press('Escape')
        await viewer.waitFor({ state: 'hidden' })
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await reel.getByLabel('Next project').click()
    }
    assert.equal(await currentTitle.textContent(), selectedTitles[0])
  }
  for (const width of [1440, 320, 390]) {
    await page.setViewportSize({ width, height: width === 320 ? 650 : 850 })
    await page.getByLabel('Ask Kiva').click()
    const panel = page.getByRole('dialog', { name: 'Kiva quick answers' })
    await panel.getByRole('button', { name: 'See projects' }).click()
    await panel.getByRole('button', { name: 'DesignMate' }).click()
    assert.equal(await panel.getByText('View DesignMate').getAttribute('href'), designMatePath)
    await panel.getByRole('button', { name: 'See projects' }).click()
    await panel.getByRole('button', { name: 'Marketing campaigns' }).click()
    assert.equal(await panel.getByText('View campaigns').getAttribute('href'), campaignsPath)
    await panel.getByLabel('Reset conversation').click()
    await panel.getByRole('button', { name: 'See projects' }).click()
    await panel.getByRole('button', { name: developerFilter.name }).click()
    assert.equal(await panel.getByText('Explore developer projects').getAttribute('href'), developerPath)
    await panel.getByRole('button', { name: 'FarmRent' }).click()
    const rental = panel.getByText('Visit FarmRent')
    assert.equal(await rental.getAttribute('href'), 'https://farmrent.netlify.app/')
    await panel.getByLabel('Reset conversation').click()
    await panel.getByRole('button', { name: 'See projects' }).click()
    await panel.getByRole('button', { name: 'SEO project' }).click()
    assert.equal(
      await panel.getByRole('link', { name: 'View SEO project' }).getAttribute('href'),
      workPath + '?service=seo',
    )
    await panel.getByLabel('Reset conversation').click()
    await panel.getByRole('button', { name: 'Our services' }).click()
    await panel.getByRole('button', { name: 'CRM', exact: true }).click()
    assert.equal(
      await panel.getByRole('link', { name: 'CRM', exact: true }).getAttribute('href'),
      pathFor(services[4]),
    )
    await panel.getByRole('button', { name: 'Start a project' }).click()
    assert.equal(
      await panel.getByRole('link', { name: 'Start a project' }).getAttribute('href'),
      enquire(services[4]),
    )
    await panel.getByLabel('Reset conversation').click()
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
    'Confirmed one selected project per service, 35 unique portfolio entries, ten reports, previews, filters, carousel, Kiva and service handover.',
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
    pathFor(services[1]),
    pathFor(services[4]),
    designMatePath,
    developerPath,
    campaignsPath,
    workPath,
    '/about',
    '/insights',
    guidePath,
    '/missing',
  ]) {
    await page.goto(path)
    await scanAccessibility(page, path)
  }
  console.log('Reduced motion and axe scans completed.')
  assert.deepEqual([...new Set(checks)], [])
}
try {
  await withBuild(verify, save)
} finally {
  await db.close()
}

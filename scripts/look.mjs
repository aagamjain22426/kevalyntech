// Capture the built site with local assets and the isolated Express fixture.
import { withBuild } from '../tests/fixture.mjs'
import { mkdir } from 'node:fs/promises'
const out = 'test-results'
await mkdir(out, { recursive: true })
await withBuild(async (page) => {
  page.on('pageerror', (e) => console.log('ERROR', e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 250))
  })
  for (const width of [1440, 390, 768, 1024, 320, 375]) {
    await page.setViewportSize({ width, height: width === 390 ? 964 : width < 500 ? 860 : 900 })
    for (const route of width === 1440 || width === 375
      ? [
          '/',
          '/portfolio',
          '/contact?service=web-app-development',
          '/services',
          '/services/web-app-development',
          '/about',
          '/insights',
          '/insights/google-ads-landing-page',
        ]
      : ['/']) {
      await page.goto(route)
      await page.evaluate(async () => {
        document.querySelectorAll('img').forEach((i) => (i.loading = 'eager'))
        await Promise.all([document.fonts.ready, ...Array.from(document.images).map((i) => i.decode())])
      })
      await page.waitForTimeout(120)
      const file = route === '/' ? 'home' : route.split('?')[0].split('/').at(-1)
      if (route === '/') await page.screenshot({ path: out + '/' + width + '.png' })
      if (width === 1440 || width === 375)
        await page.screenshot({ path: out + '/' + width + '-' + file + '.png', fullPage: true })
      if (route.includes('/contact'))
        console.log('Preselected service at', width, await page.locator('select').inputValue())
    }
  }
  await page.setViewportSize({ width: 1200, height: 630 })
  await page.goto('/')
  await page.addStyleTag({
    content: `.site-header, .ask-kiva, .hero-actions, .service-strip, .how{display:none}
 .hero-inner{height:630px;padding:0}
 .hero .brand{display:flex;margin-bottom:48px}
 .hero h1{font-size:85px}
 .hero .eyebrow{display:none}
 .intro-copy{font-size:21px}`,
  })
  await page.evaluate(async () => {
    document.querySelector('.hero-intro').prepend(document.querySelector('.brand').cloneNode(true))
    await document.fonts.ready
  })
  await page.screenshot({ path: 'public/social.jpg', quality: 94 })
})

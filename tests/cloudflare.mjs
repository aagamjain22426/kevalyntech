import { strict as assert } from 'node:assert'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { unstable_dev } from 'wrangler'
import { chromium } from 'playwright'
import { services, enquire } from '../src/catalogue.ts'

const worker = await unstable_dev('cloudflare/worker.ts', {
  config: 'wrangler.jsonc',
  ip: '127.0.0.1',
  port: 0,
  inspectorPort: 0,
  persist: false,
  local: true,
  vars: { RESEND_API_KEY: '' },
  experimental: { disableExperimentalWarning: true, forceLocal: true, watch: false },
})
const origin = 'http://127.0.0.1:' + worker.port
const api = origin + '/api/contact'
const payload = {
  name: 'Test Example',
  email: 'review@example.com',
  message: 'Please build a catalogue.',
  service: services[0].slug,
}
async function post(key, data = payload, headers = {}) {
  return fetch(api, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', 'Idempotency-Key': key, ...headers },
    body: typeof data === 'string' ? data : JSON.stringify(data),
  })
}
try {
  const verification = 'google456d2d3d95d9bef3.html'
  const file = await fetch(origin + '/' + verification, { redirect: 'manual' })
  assert.equal(file.status, 200)
  assert.equal(await file.text(), 'google-site-verification: ' + verification)
  const paths = JSON.parse(await readFile('dist/routes.json', 'utf8'))
  for (const route of paths) {
    const response = await fetch(origin + route, { redirect: 'manual' })
    assert.equal(response.status, 200, route)
    assert.match(await response.text(), /<h1[ >]/)
    assert.ok(response.headers.get('content-security-policy'), route)
  }
  const redirect = await fetch(origin + '/services/digital-marketing?from=legacy', {
    redirect: 'manual',
  })
  assert.equal(redirect.status, 301)
  assert.equal(
    new URL(redirect.headers.get('location'), origin).pathname,
    '/services/performance-marketing',
  )
  const missing = await fetch(origin + '/unavailable/page')
  assert.equal(missing.status, 404)
  assert.match(await missing.text(), /Page Not Found/)
  assert.equal((await fetch(api)).status, 405)
  console.log('All public URLs, static headers, custom 404 and API method guard passed.')
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  })
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.setDefaultTimeout(8000)
    await page.goto(origin + enquire(services[4]))
    await page.waitForFunction(
      (slug) => document.querySelector('select')?.value === slug,
      services[4].slug,
    )
    await page.fill('#name', payload.name)
    await page.fill('#email', payload.email)
    await page.fill('#message', payload.message)
    const accepted = page.waitForResponse(api)
    await page.locator('form button').click()
    const result = await accepted
    assert.equal(result.status(), 201)
    await page.getByText('Enquiry received.').waitFor()
    assert.deepEqual(errors, [])
    console.log('Mobile submission reached the local Worker and D1.')
  } finally {
    await browser.close()
  }
  assert.equal((await post(randomUUID(), payload, { Origin: 'https://elsewhere.example' })).status, 403)
  assert.equal((await post(randomUUID(), payload, { 'Content-Type': 'text/plain' })).status, 415)
  assert.equal((await post(randomUUID(), { ...payload, service: 'unavailable' })).status, 422)
  assert.equal((await post('missing')).status, 400)
  assert.equal((await post(randomUUID(), '{')).status, 400)
  assert.equal((await post(randomUUID(), 'x'.repeat(25000))).status, 413)
  const key = randomUUID()
  const results = await Promise.all([post(key), post(key)])
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 201])
  for (const res of results) assert.deepEqual(await res.json(), { accepted: true })
  assert.equal((await post(key, { ...payload, name: 'Updated' })).status, 409)
  console.log('D1 duplicate retries, conflict, payload limits, validation and origin checks passed.')
  const limited = []
  for (let i = 0; i < 12; i++) limited.push((await post('bad-id')).status)
  assert.ok(limited.includes(429), 'Expected a rate-limited request')
  console.log('Rate limit passed.')
} finally {
  await worker.stop()
}

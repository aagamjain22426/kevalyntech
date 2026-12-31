import assert from 'node:assert/strict'
import test from 'node:test'
import { randomUUID } from 'node:crypto'
import { getPlatformProxy } from 'wrangler'
import worker from '../cloudflare/worker.ts'
import { business, services } from '../src/catalogue.ts'

test('Worker stores first, queues once and retries notifications without changing the message ID', async (t) => {
  const proxy = await getPlatformProxy({
    configPath: 'wrangler.jsonc',
    envFiles: [],
    persist: false,
    remoteBindings: false,
  })
  t.after(() => proxy.dispose())
  const db = proxy.env.ENQUIRIES
  const env = { ENQUIRIES: db, CONTACT_LIMIT: { limit: async () => ({ success: true }) } }
  const mail = []
  let online = false
  const original = globalThis.fetch
  t.mock.method(globalThis, 'fetch', (url, options) => {
    if (String(url) !== 'https://api.resend.com/emails') return original(url, options)
    mail.push({ body: JSON.parse(options.body), headers: options.headers })
    return Promise.resolve(online ? Response.json({ id: 'mock' }) : new Response(null, { status: 503 }))
  })
  const id = randomUUID()
  const fields = {
    name: 'Customer',
    email: 'customer@example.org',
    phone: '+91 1234567890',
    message: 'Looking for a booking app.',
    service: services[0].slug,
    to: 'not-a-recipient@example.org',
  }
  const tasks = []
  const post = async (key, body = fields) => {
    const req = new Request('https://local.test/api/contact', {
      method: 'POST',
      headers: {
        origin: 'https://local.test',
        'content-type': 'application/json',
        'idempotency-key': key,
      },
      body: JSON.stringify(body),
    })
    return (await worker.fetch(req, env, { waitUntil: (p) => tasks.push(p) })).status
  }
  const job = () => db.prepare('SELECT * FROM enquiry_mail WHERE id=?').bind(id).first()
  assert.equal(await post(id), 201)
  assert.equal(await post(id), 200)
  assert.equal((await job()).attempts, 0)
  assert.equal(mail.length, 0)
  env.RESEND_API_KEY = 'mock-only'
  await Promise.all([worker.scheduled({}, env), worker.scheduled({}, env)])
  assert.equal(mail.length, 1)
  assert.equal((await job()).status, 'pending')
  assert.equal((await job()).attempts, 1)
  const { body, headers } = mail[0]
  assert.deepEqual(body.to, [business.email])
  assert.equal(body.reply_to, fields.email)
  assert.ok(body.subject.includes(services[0].name))
  for (const k of ['message', 'phone', 'name', 'email']) assert.ok(body.text.includes(fields[k]))
  assert.equal(headers.Authorization, 'Bearer mock-only')
  assert.equal(headers['Idempotency-Key'], 'enquiry-' + id)
  online = true
  await db.prepare('UPDATE enquiry_mail SET next_attempt=0').run()
  await worker.scheduled({}, env)
  assert.equal((await job()).status, 'accepted')
  assert.deepEqual(mail[1], mail[0])
  await worker.scheduled({}, env)
  assert.equal(await post(id), 200)
  assert.equal(await post(id, { ...fields, name: 'Conflict' }), 409)
  assert.equal(await post(randomUUID(), { ...fields, email: 'a,b@example.org' }), 422)
  assert.equal(mail.length, 2)
  env.ENQUIRY_FROM = 'Kevalyn <site@example.org>'
  env.ENQUIRY_TO = 'owner@example.org'
  assert.equal(await post(randomUUID()), 201)
  await Promise.all(tasks)
  assert.equal(mail.length, 3)
  assert.equal(mail[2].body.from, env.ENQUIRY_FROM)
  assert.deepEqual(mail[2].body.to, [env.ENQUIRY_TO])
  assert.notEqual(mail[2].headers['Idempotency-Key'], headers['Idempotency-Key'])
  for (const service of [services[1], services[4]]) {
    assert.equal(await post(randomUUID(), { ...fields, service: service.slug }), 201)
    await Promise.all(tasks)
    assert.ok(mail.at(-1).body.subject.includes(service.name))
  }
})

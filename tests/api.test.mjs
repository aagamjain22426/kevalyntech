import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { randomUUID } from 'node:crypto'
import request from 'supertest'
import { createApp } from '../server/app.mjs'
import { database } from '../server/database.mjs'
import { services } from '../src/catalogue.ts'
const origin = 'http://localhost:3000'
const origins = [origin]
const sample = {
  name: '  Review Test ',
  email: 'sample@example.com',
  message: 'I need a booking page.',
  service: services[0].slug,
}
let app, db
before(async () => {
  db = await database({ temporary: true })
  app = createApp({ origins, save: db.save, limit: 100 })
})
after(async () => {
  await db?.close()
})
const post = (target = app, id = randomUUID()) =>
  request(target).post('/api/contact').set('Origin', origin).set('Idempotency-Key', id)
test('saves all five service choices, strips unrelated fields and accepts omitted phone', async () => {
  for (const s of services) {
    const id = randomUUID()
    const payload = { ...sample, service: s.slug, extra: 'ignored' }
    const res = await post(app, id).send(payload).expect(201)
    assert.deepEqual(res.body, { accepted: true })
    const doc = await db.model.findById(id).lean()
    assert.equal(doc.name, sample.name.trim())
    assert.equal(doc.phone, '')
    assert.equal(doc.service, s.slug)
    assert.equal(doc.extra, undefined)
  }
})
test('older campaign forms still submit to performance marketing', async () => {
  const id = randomUUID()
  await post(app, id)
    .send({ ...sample, service: 'digital-marketing' })
    .expect(201)
  assert.equal((await db.model.findById(id).lean()).service, 'performance-marketing')
})
test('replaying the same request after a lost response does not create another enquiry', async () => {
  const id = randomUUID()
  const res = await Promise.all(Array.from({ length: 3 }, () => post(app, id).send(sample)))
  assert.deepEqual(res.map((r) => r.status).sort(), [200, 200, 201])
  assert.equal(await db.model.countDocuments({ _id: id }), 1)
  await post(app, id)
    .send({ ...sample, name: 'Other' })
    .expect(409)
})
test('validates fields, types and limits on the server', async () => {
  for (const [key, value] of [
    ['email', 'x@'],
    ['name', ' '],
    ['name', 'a'.repeat(101)],
    ['phone', '+91 abc'],
    ['message', 'short'],
    ['message', 'a'.repeat(2501)],
    ['service', 'other'],
    ['name', {}],
    ['email', ['test@example.com']],
  ]) {
    const r = await post()
      .send({ ...sample, [key]: value })
      .expect(422)
    assert.ok(r.body.errors[key], key)
  }
})
test('enforces the origin, content type, request size and key', async () => {
  await post().set('Origin', 'https://elsewhere.example').send(sample).expect(403)
  await request(app).post('/api/contact').send(sample).expect(403)
  await post().send('text').expect(415)
  await post().type('json').send('{').expect(400)
  await post()
    .send({ ...sample, message: 'x'.repeat(30000) })
    .expect(413)
  await post(app, 'no').send(sample).expect(400)
  await request(app).get('/api/contact').expect(404)
})
test('limits requests without echoing fields', async () => {
  const target = createApp({ origins, save: db.save, limit: 1 })
  await post(target).send(sample).expect(201)
  await post(target).send(sample).expect(429)
})
test('storage failure is retryable and does not expose details', async () => {
  const target = createApp({
    origins,
    save: async () => {
      throw new Error(sample.email)
    },
  })
  const r = await post(target).send(sample).expect(503)
  assert.equal(r.text.includes(sample.email), false)
  assert.equal(r.body.accepted, undefined)
})

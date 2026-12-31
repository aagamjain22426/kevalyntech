import { isRequestId, validate, type Fields } from '../src/enquiry.ts'

import { prepareDatabase, deliver, retryMail } from './outbox.ts'
import type { MailConfig } from '../server/notify.ts'

interface Env extends MailConfig {
  ASSETS: Fetcher
  ENQUIRIES: D1Database
  CONTACT_LIMIT: RateLimit
}

const maxBytes = 20 * 1024
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
const reply = (status: number, body: object) => Response.json(body, { status, headers })

// Check each chunk too, since a streaming request may omit Content-Length.
async function readBody(request: Request): Promise<string | null> {
  if (Number(request.headers.get('content-length')) > maxBytes) return null
  if (!request.body) return ''
  const reader = request.body.getReader()
  const decoder = new TextDecoder()
  let total = 0
  let text = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return text + decoder.decode()
    total += value.byteLength
    if (total > maxBytes) {
      await reader.cancel()
      return null
    }
    text += decoder.decode(value, { stream: true })
  }
}

// An empty, automatically provisioned database needs no manual SQL step.
// Repeating this on a cold start is safe even when different locations start together.
let ready = false
async function ensureDatabase(db: D1Database) {
  if (!ready) {
    await prepareDatabase(db)
    ready = true
  }
}
async function save(db: D1Database, id: string, fields: Fields) {
  await ensureDatabase(db)
  const values = [id, fields.name, fields.email, fields.phone, fields.service, fields.message]
  const inserted = await db
    .prepare(
      `INSERT INTO enquiries (id, name, email, phone, service, message)
    VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING RETURNING id`,
    )
    .bind(...values)
    .first()
  if (inserted) return reply(201, { accepted: true })
  // An identical retry can be confirmed without returning any stored contact details.
  const same = await db
    .prepare(
      `SELECT 1 FROM enquiries
    WHERE id=? AND name=? AND email=? AND phone=? AND service=? AND message=?`,
    )
    .bind(...values)
    .first()
  return same ? reply(200, { accepted: true }) : reply(409, { error: 'Request ID already used.' })
}

export default {
  async scheduled(_event, env) {
    if (!env.RESEND_API_KEY) return
    await ensureDatabase(env.ENQUIRIES)
    await retryMail(env)
  },
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    // Serve the exact Search Console filename without the static HTML redirect.
    if (url.pathname === '/google456d2d3d95d9bef3.html') {
      url.pathname = url.pathname.slice(0, -5)
      return env.ASSETS.fetch(new Request(url, request))
    }
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request)
    if (url.pathname !== '/api/contact') return reply(404, { error: 'Endpoint not found.' })
    if (request.method !== 'POST')
      return new Response(null, { status: 405, headers: { ...headers, Allow: 'POST' } })
    if (request.headers.get('origin') !== url.origin) return reply(403, { error: 'Origin not allowed.' })
    const mime = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
    if (mime !== 'application/json') return reply(415, { error: 'Expected JSON.' })

    try {
      const key = request.headers.get('CF-Connecting-IP') || 'local'
      const quota = await env.CONTACT_LIMIT.limit({ key })
      if (!quota.success) return reply(429, { error: 'Too many enquiries. Please try again later.' })
      const id = request.headers.get('idempotency-key') || ''
      if (!isRequestId(id)) return reply(400, { error: 'Missing or invalid request ID.' })
      const body = await readBody(request)
      if (body === null) return reply(413, { error: 'Request too large.' })
      let data: unknown
      try {
        data = JSON.parse(body)
      } catch {
        return reply(400, { error: 'Invalid request.' })
      }
      const { fields, errors } = validate(data)
      if (Object.keys(errors).length) return reply(422, { errors })
      const saved = await save(env.ENQUIRIES, id, fields)
      if (saved.status === 201 && env.RESEND_API_KEY) {
        ctx.waitUntil(deliver(env, id).catch(() => console.warn('Mail dispatch deferred.')))
      }
      return saved
    } catch {
      return reply(503, { error: 'Unable to save the enquiry.' })
    }
  },
} satisfies ExportedHandler<Env>

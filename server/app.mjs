import express from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import { resolve } from 'node:path'
import { readFile } from 'node:fs/promises'
import { validate, isRequestId } from '../src/enquiry.ts'

export function createApp({ save, origins, proxyHops = 0, dev = false, limit = 12 }) {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', proxyHops)
  app.use(
    helmet({
      contentSecurityPolicy: dev ? false : { directives: { 'upgrade-insecure-requests': null } },
      strictTransportSecurity: false,
    }),
  )
  app.get(['/services/digital-marketing', '/services/digital-marketing/index.html'], (req, res) => {
    res.redirect(301, '/services/performance-marketing' + req.url.slice(req.path.length))
  })
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })
  app.post(
    '/api/contact',
    (req, res, next) => {
      if (!origins.includes(req.get('origin')))
        return res.status(403).json({ error: 'Origin not allowed.' })
      if (!req.is('application/json')) return res.status(415).json({ error: 'Expected JSON.' })
      next()
    },
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: 'Too many enquiries. Please try again later.' },
    }),
    express.json({ limit: '20kb' }),
    async (req, res) => {
      const key = req.get('idempotency-key') || ''
      if (!isRequestId(key)) return res.status(400).json({ error: 'Missing or invalid request ID.' })
      const { fields, errors } = validate(req.body)
      if (Object.keys(errors).length) return res.status(422).json({ errors })
      const result = await save(key, fields)
      if (result === 'conflict') return res.status(409).json({ error: 'Request ID already used.' })
      res.status(result === 'created' ? 201 : 200).json({ accepted: true })
    },
  )
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint not found.' }))
  app.use((err, _req, res, _next) => {
    if (res.headersSent) return _next(err)
    const status = err.type === 'entity.too.large' ? 413 : err.type === 'entity.parse.failed' ? 400 : 503
    res
      .status(status)
      .json({ error: status === 503 ? 'Unable to save the enquiry.' : 'Invalid request.' })
  })
  return app
}

export async function serveBuild(app) {
  const dir = resolve('dist')
  const pages = JSON.parse(await readFile(resolve(dir, 'routes.json'), 'utf8'))
  app.use('/assets', express.static(resolve(dir, 'assets'), { immutable: true, maxAge: '1y' }))
  // Keep pre-rendered entry points on their canonical, extensionless URL.
  app.get(/\/index\.html$/, (req, res, next) => {
    const route = req.path.slice(0, -11) || '/'
    if (!pages.includes(route)) return next()
    res.redirect(308, route + req.url.slice(req.path.length))
  })
  app.use(express.static(dir, { index: false, redirect: false, extensions: false }))
  app.get(/.*/, (req, res) => {
    const route = req.path.replace(/\/+$/, '') || '/'
    const known = pages.includes(route)
    res
      .status(known ? 200 : 404)
      .sendFile(known ? resolve(dir, '.' + route, 'index.html') : resolve(dir, '404.html'))
  })
}

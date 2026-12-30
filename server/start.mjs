import { createServer } from 'node:http'
import { createApp, serveBuild } from './app.mjs'
import { notify } from './notify.ts'
import { database } from './database.mjs'

const dev = process.argv.includes('--dev')
const prod = process.env.NODE_ENV === 'production'
const port = Number(process.env.PORT || 3000)
const host = process.env.HOST || '0.0.0.0'
const uri = process.env.MONGODB_URI
const allowed = process.env.ALLOWED_ORIGINS?.split(',')
  .map((x) => x.trim())
  .filter(Boolean)
if (prod && (!uri || !allowed?.length || dev))
  throw new Error('Production requires MONGODB_URI, ALLOWED_ORIGINS and a production build.')
const origins = allowed?.length ? allowed : [`http://localhost:${port}`, `http://127.0.0.1:${port}`]
if (!prod && process.env.CODEX_PREVIEW_HOST) origins.push('https://' + process.env.CODEX_PREVIEW_HOST)
const db = await database({ uri }).catch(() => {
  throw new Error('MongoDB connection failed. Check the database configuration or local binary.')
})
const app = createApp({
  async save(id, fields) {
    const result = await db.save(id, fields)
    if (result === 'created' && process.env.RESEND_API_KEY) {
      void notify(process.env, id, fields).then((sent) => {
        if (!sent) console.warn('Enquiry stored. Check the mail provider configuration.')
      })
    }
    return result
  },
  origins,
  dev,
  proxyHops: Number(process.env.TRUST_PROXY_HOPS || 0),
})
const http = createServer(app)
let vite
if (dev) {
  const { createServer: createVite } = await import('vite')
  vite = await createVite({
    server: {
      middlewareMode: true,
      hmr: { server: http },
      fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.data/**'] },
      watch: { ignored: ['**/.data/**'] },
    },
  })
  app.use(vite.middlewares)
} else await serveBuild(app)
http.listen(port, host, () => console.log('Kevalyn listening on port ' + port))
async function shutdown() {
  http.close()
  await vite?.close()
  await db.close()
}
process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)

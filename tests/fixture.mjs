import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { once } from 'node:events'
import { createApp, serveBuild } from '../server/app.mjs'

export async function withBuild(run, save) {
  const origins = []
  const app = createApp({ origins, save })
  await serveBuild(app)
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const baseURL = 'http://127.0.0.1:' + server.address().port
  origins.push(baseURL)
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  })
  try {
    const context = await browser.newContext({ baseURL })
    const page = await context.newPage()
    page.setDefaultTimeout(6000)
    await run(page, baseURL)
  } finally {
    await browser.close()
    server.close()
  }
}

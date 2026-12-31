// Post-deploy check. Only --submit contacts IndexNow, after the live checks pass.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { business, indexablePaths } from '../.render/render.js'

const base = business.url
const key = '7a654b87b71c4b8db746ceb3990873e9'
const keyLocation = base + '/' + key + '.txt'
const urls = indexablePaths.map((path) => base + path)
async function read(url) {
  const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20000) })
  assert.equal(res.status, 200, url + ' returned ' + res.status)
  assert.doesNotMatch(res.headers.get('x-robots-tag') || '', /noindex|none/i, url)
  return res.text()
}

const sitemap = await read(base + '/sitemap.xml')
assert.deepEqual(
  Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]),
  urls,
)
assert.ok((await read(base + '/robots.txt')).includes('Sitemap: ' + base + '/sitemap.xml'))
assert.equal((await read(keyLocation)).trim(), key, 'IndexNow key mismatch')
for (const path of indexablePaths) {
  const url = base + path
  const html = await read(url)
  const local = await readFile('dist' + (path === '/' ? '' : path) + '/index.html', 'utf8')
  const title = local.match(/<title>.*?<\/title>/)?.[0]
  assert.ok(title && html.includes(title), 'Title differs from this build at ' + url)
  assert.ok(html.includes('<link rel="canonical" href="' + url + '"'), url)
  assert.match(html, /name="robots" content="index,follow[",]/, url)
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, url)
  const schema = JSON.parse(html.match(/id="schema">(.*?)<\/script>/s)[1])
  assert.ok(
    schema['@graph'].some((item) => item['@id'] === url + '#page' && item.url === url),
    url,
  )
  console.log('OK', url)
}
console.log('Live sitemap, crawler rules, key and', urls.length, 'canonical pages checked.')
if (process.argv.includes('--submit')) {
  const selected = process.argv.slice(2).filter((arg) => arg !== '--submit')
  for (const path of selected)
    assert.ok(indexablePaths.includes(path), 'Not in the public sitemap: ' + path)
  const urlList = selected.length ? [...new Set(selected)].map((path) => base + path) : urls
  const result = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(25000),
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(base).hostname, key, keyLocation, urlList }),
  })
  console.log('IndexNow response', result.status, 'for', urlList.length, 'URLs')
  if (result.status === 202) console.log('Received, key validation pending.')
  else if (result.status !== 200)
    throw new Error('IndexNow submission failed with HTTP ' + result.status)
}

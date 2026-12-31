import test from 'node:test'
import assert from 'node:assert/strict'
import redirect from '../cloudflare/https.ts'

test('HTTP and apex URLs use the canonical HTTPS host and keep paths and queries', () => {
  for (const origin of [
    'http://kevalyntech.com',
    'https://kevalyntech.com',
    'http://www.kevalyntech.com',
  ]) {
    for (const path of ['/', '/portfolio', '/contact?service=seo&from=a%20b', '//example.org/page']) {
      const response = redirect.fetch(new Request(origin + path))
      assert.equal(response.status, 308)
      assert.equal(response.headers.get('Location'), 'https://www.kevalyntech.com' + path)
    }
  }
})

test('Redirect refuses unrelated domains and the canonical HTTPS site', () => {
  for (const url of ['http://kevalyntech.com.example.org', 'https://www.kevalyntech.com']) {
    const response = redirect.fetch(new Request(url))
    assert.equal(response.status, 400)
    assert.equal(response.headers.has('Location'), false)
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import redirect from '../cloudflare/https.ts'

test('HTTP upgrades keep both website hostnames, paths and query strings', () => {
  for (const host of ['kevalyntech.com', 'www.kevalyntech.com']) {
    for (const path of ['/', '/portfolio', '/contact?service=seo&from=a%20b', '//example.org/page']) {
      const response = redirect.fetch(new Request('http://' + host + path))
      assert.equal(response.status, 308)
      assert.equal(response.headers.get('Location'), 'https://' + host + path)
    }
  }
})

test('Redirect only handles the two exact HTTP hosts', () => {
  for (const url of ['http://kevalyntech.com.example.org', 'https://www.kevalyntech.com']) {
    const response = redirect.fetch(new Request(url))
    assert.equal(response.status, 400)
    assert.equal(response.headers.has('Location'), false)
  }
})

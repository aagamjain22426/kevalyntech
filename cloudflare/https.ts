// Serve only the two HTTP routes and non-www HTTPS. Never redirect the canonical site to itself.
export default {
  fetch(request: Request) {
    const url = new URL(request.url)
    const apex = url.hostname === 'kevalyntech.com'
    const allowed =
      (url.protocol === 'http:' && (apex || url.hostname === 'www.kevalyntech.com')) ||
      (url.protocol === 'https:' && apex)
    if (!allowed) {
      return new Response(null, { status: 400 })
    }
    url.protocol = 'https:'
    url.hostname = 'www.kevalyntech.com'
    url.port = ''
    return Response.redirect(url.toString(), 308)
  },
} satisfies ExportedHandler

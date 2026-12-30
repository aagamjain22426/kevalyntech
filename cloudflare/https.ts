// Only plain HTTP is routed here. HTTPS stays on the static-assets Worker.
export default {
  fetch(request: Request) {
    const url = new URL(request.url)
    if (
      url.protocol !== 'http:' ||
      (url.hostname !== 'kevalyntech.com' && url.hostname !== 'www.kevalyntech.com')
    ) {
      return new Response(null, { status: 400 })
    }
    url.protocol = 'https:'
    url.port = ''
    return Response.redirect(url.toString(), 308)
  },
} satisfies ExportedHandler

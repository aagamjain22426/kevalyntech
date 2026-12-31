import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { render, paths, indexablePaths, business } from '../.render/render.js'
const template = await readFile('dist/index.html', 'utf8')
const fonts = (await readdir('dist/assets'))
  .filter((x) => x.endsWith('.woff2'))
  .map((f) => '<link rel="preload" href="/assets/' + f + '" as="font" type="font/woff2" crossorigin>')
  .join('\n')
for (const path of [...paths, '/404']) {
  const { html, head } = render(path)
  const file = path === '/404' ? 'dist/404.html' : 'dist' + (path === '/' ? '' : path) + '/index.html'
  await mkdir(file.slice(0, file.lastIndexOf('/')), { recursive: true })
  await writeFile(
    file,
    template.replace('<!--metadata-->', () => head + '\n' + fonts).replace('<!--app-->', () => html),
  )
}
await writeFile('dist/routes.json', JSON.stringify(paths))
const urls = indexablePaths.map((path) => '<url><loc>' + business.url + path + '</loc></url>').join('\n')
await writeFile(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls +
    '\n</urlset>',
)
await writeFile(
  'dist/robots.txt',
  'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /routes.json\nSitemap: ' +
    business.url +
    '/sitemap.xml\n',
)
console.log('Rendered ' + paths.length + ' public pages and 404.')

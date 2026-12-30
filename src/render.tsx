import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App'
import { paths, metadata } from './metadata'
import { guidePath, business } from './catalogue'
export { paths, guidePath, business }
const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
export function render(path: string) {
  const html = renderToString(
    <StaticRouter location={path}>
      <App />
    </StaticRouter>,
  )
  const meta = metadata(path)
  const head = [
    '<title>' + escape(meta.title) + '</title>',
    '<link rel="canonical" href="' + meta.url + '">',
    ...Object.entries(meta.tags).map(
      ([name, value]) =>
        '<meta ' +
        (name.startsWith('og:') ? 'property' : 'name') +
        '="' +
        name +
        '" content="' +
        escape(value) +
        '">',
    ),
    '<script type="application/ld+json" id="schema">' + JSON.stringify(meta.structured) + '</script>',
  ].join('\n')
  return { html, head }
}

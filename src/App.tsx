import { useEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Header, Footer } from './shared'
import { services, pathFor, guidePath, workPath } from './catalogue'
import { metadata } from './metadata'
import { Home } from './Home'
import { Work } from './Work'
import { Kiva } from './Kiva'
import { Contact } from './Contact'
import { Services, ServicePage, About, Insights, Article, NotFound } from './Pages'
export default function App() {
  const location = useLocation()
  const first = useRef(true)
  useEffect(() => {
    const meta = metadata(location.pathname)
    document.title = meta.title
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', meta.url)
    for (const [name, value] of Object.entries(meta.tags)) {
      document
        .querySelector('meta[name="' + name + '"],meta[property="' + name + '"]')
        ?.setAttribute('content', value)
    }
    const json = document.getElementById('schema')
    if (json) json.textContent = JSON.stringify(meta.structured)
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1))
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
    } else if (!first.current && !location.state?.workFilter) {
      document.getElementById('main')?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
    first.current = false
  }, [location])
  return (
    <div id="top">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header key={location.key} />
      <main tabIndex={-1} id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          {services.map((s) => (
            <Route path={pathFor(s)} key={s.slug} element={<ServicePage key={s.slug} service={s} />} />
          ))}
          <Route path="/about" element={<About />} />
          <Route path={workPath} element={<Work />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/insights" element={<Insights />} />
          <Route path={guidePath} element={<Article />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Kiva />
    </div>
  )
}

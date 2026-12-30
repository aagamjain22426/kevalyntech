import { useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, Monitor, Smartphone, X } from 'lucide-react'
import { projects, type Project } from './projects'
import { services } from './catalogue'
import { Eyebrow, Invite } from './shared'
import './work.css'

const number = (n: number) => String(n).padStart(2, '0')

function Website({ project }: { project: Project }) {
  const viewer = useRef<HTMLDialogElement>(null)
  const [phone, setPhone] = useState(false)
  const { id, title, url, tint, alt } = project
  const host = new URL(url).hostname.replace(/^www\./, '')
  const style = { '--tint': tint } as CSSProperties
  if (!alt)
    return (
      <div className="work-art work-illustration" style={style} aria-hidden="true">
        <svg
          viewBox="0 0 440 280"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        >
          <g transform="translate(24 28) skewY(-9)">
            <rect x="48" y="47" width="222" height="135" rx="9" fill="#d2daff" />
            <rect x="40" y="42" width="222" height="135" rx="9" fill="white" />
            <rect x="49" y="51" width="204" height="106" rx="3" fill="currentColor" />
            <path
              d="M140 90l-21 15 21 15m22-30 21 15-21 15m-6-38-10 47"
              stroke="white"
              strokeWidth="4"
            />
            <path d="M130 177v22l-18 6v4h78v-4l-18-6v-22m-31-10h20" fill="white" />
            <path d="M64 219h165l-20 26H40z" fill="white" />
            <path d="M65 227h147m-154 8h149" strokeDasharray="7 3" />
            <path d="M282 92l35-7 44 13v139l-35 7-44-13z" fill="#d2daff" />
            <path d="M282 92l44 13v139l-44-13z" fill="white" />
            <circle cx="304" cy="130" r="5" />
            <path d="M291 204l26 8m-26-16 26 8m-26-16 26 8m9-91 35-7" />
          </g>
        </svg>
        <span>Computer systems · Illustration</span>
      </div>
    )
  return (
    <>
      <button
        className="work-art"
        style={style}
        aria-label={'Enlarge website preview for ' + title + ' at ' + host}
        aria-haspopup="dialog"
        onClick={() => {
          setPhone(false)
          viewer.current?.showModal()
        }}
      >
        <span className="work-browser">
          <span aria-hidden="true">
            <i />
            {host}
          </span>
          <img src={'/work/' + id + '.webp'} width="1440" height="900" loading="lazy" alt={alt} />
        </span>
        <span className="work-phone">
          <img src={'/work/' + id + '-mobile.webp'} width="390" height="844" loading="lazy" alt="" />
        </span>
        <span className="work-expand">
          <Expand size={17} />
        </span>
      </button>
      <dialog
        ref={viewer}
        className="work-view"
        aria-label={title + ' website preview'}
        onClick={(e) => {
          if (e.target === viewer.current) viewer.current.close()
        }}
      >
        <div>
          <div className="view-actions">
            <strong>{title}</strong>
            <button aria-pressed={!phone} onClick={() => setPhone(false)} aria-label="Desktop website">
              <Monitor size={19} />
            </button>
            <button aria-pressed={phone} onClick={() => setPhone(true)} aria-label="Mobile website">
              <Smartphone size={19} />
            </button>
            <button onClick={() => viewer.current?.close()} aria-label="Close preview">
              <X size={21} />
            </button>
          </div>
          {phone ? (
            <img src={'/work/' + id + '-mobile.webp'} alt={'Mobile website of ' + title} />
          ) : (
            <img src={'/work/' + id + '.webp'} alt={alt} />
          )}
        </div>
      </dialog>
    </>
  )
}

function Story({ project, featured = false }: { project: Project; featured?: boolean }) {
  const { title, sector, url, summary, product } = project
  const Heading = featured ? 'h3' : 'h2'
  return (
    <article className="work-story">
      <Website project={project} />
      <div className="work-copy">
        <div className="work-sector">
          <span>{number(projects.indexOf(project) + 1)}</span>
          {sector}
        </div>
        <Heading>{title}</Heading>
        <div className="work-tags">
          <span>Public website</span>
          {product && <span>{product}</span>}
        </div>
        <p>{summary}</p>
        <a
          className="text-link"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={'Visit website for ' + title + ' (opens in a new tab)'}
        >
          Visit website <ArrowUpRight />
        </a>
      </div>
    </article>
  )
}

export function Projects() {
  const [index, select] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  const project = projects[index]
  function move(step: number) {
    select((current) => (current + step + projects.length) % projects.length)
  }
  return (
    <div
      className="work-reel"
      role="region"
      aria-label="Selected projects"
      aria-roledescription="carousel"
    >
      <div className="work-controls">
        <div className="work-thumbs" role="group" aria-label="Choose a project">
          {projects.map((p, i) => (
            <button
              key={p.id}
              title={p.title}
              aria-label={'Show ' + p.title}
              aria-pressed={i === index}
              onClick={() => select(i)}
            >
              {p.alt ? (
                <img
                  src={'/work/' + p.id + '-thumb.webp'}
                  width="200"
                  height="125"
                  alt=""
                  loading="lazy"
                />
              ) : (
                <Monitor size={20} />
              )}
            </button>
          ))}
        </div>
        <div className="work-paging">
          <button aria-label="Previous project" onClick={() => move(-1)}>
            <ArrowLeft size={20} />
          </button>
          <span>
            {number(index + 1)} <span>/ {number(projects.length)}</span>
          </span>
          <button aria-label="Next project" onClick={() => move(1)}>
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
      <div
        aria-live="polite"
        aria-atomic="true"
        onTouchStart={(e) => {
          const t = e.touches[0]
          start.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
        }}
        onTouchEnd={(e) => {
          if (!start.current || (e.target instanceof Element && e.target.closest('dialog'))) return
          const dx = e.changedTouches[0].clientX - start.current.x
          const dy = e.changedTouches[0].clientY - start.current.y
          start.current = null
          if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(dy)) move(dx < 0 ? 1 : -1)
        }}
      >
        <Story key={project.id} project={project} featured />
      </div>
    </div>
  )
}

const filters = ['All work', 'Website only', 'Management system', 'Android app']
export function Work() {
  const [active, setActive] = useState(filters[0])
  const rows = projects.filter((p) => active === filters[0] || (p.product || filters[1]) === active)
  return (
    <>
      <section className="wrap work-page">
        <div className="page-heading section-heading">
          <div>
            <Eyebrow>Client projects</Eyebrow>
            <h1>
              Our <em>work.</em>
            </h1>
          </div>
          <p>
            Explore the websites our clients share with the world and the tools we built for the people
            behind them.
          </p>
        </div>
        <div
          className="work-filters"
          role="group"
          aria-label={'Filter ' + services[0].name + ' projects by scope'}
        >
          {filters.map((label) => (
            <button key={label} aria-pressed={active === label} onClick={() => setActive(label)}>
              {label}
            </button>
          ))}
        </div>
        <div className="work-index" aria-live="polite">
          {rows.map((p) => (
            <Story key={p.id} project={p} />
          ))}
        </div>
      </section>
      <Invite />
    </>
  )
}

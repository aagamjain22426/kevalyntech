import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, Monitor, Smartphone, X } from 'lucide-react'
import { projects, type Project, type WebsiteProject } from './projects'
import { useSearchParams, Link } from 'react-router-dom'
import { campaigns, type Campaign } from './campaigns'
import { DesignMateArt } from './DesignMateArt'
import { CampaignStory } from './CampaignStory'
import { canonicalService, developerFilter, enquire, services, workPath } from './catalogue'
import { developerProjects, type DeveloperProject } from './developerProjects'
import { DeveloperStory, ProjectGallery } from './ProjectGallery'
import { Eyebrow, icons, Invite } from './shared'
import { useCarousel } from './useCarousel'
import './work.css'

type WorkItem = Project | DeveloperProject | Campaign

// One featured project per service. Keep the CRM case study first.
const selection = [
  { service: services[4], short: 'CRM', id: 'totaltrust' },
  { service: services[0], short: 'Web/App', id: 'pns' },
  { service: services[1], short: 'Ads', id: 'maternity' },
  { service: services[2], short: 'AI', id: 'local-rag' },
  { service: services[3], short: 'SEO', id: 'efuel-india' },
]
const catalogue: WorkItem[] = [...projects, ...campaigns, ...developerProjects]
const selected = selection.map(({ id, service }) => {
  const project = catalogue.find((item) => item.id === id)
  if (!project || !matchesFilter(project, service))
    throw new Error('Missing or mismatched project for ' + service.name)
  return project
})
const selectedIds = new Set(selection.map(({ id }) => id))
const portfolio: WorkItem[] = [...selected]
for (let i = 0; i < Math.max(projects.length, campaigns.length); i++) {
  if (projects[i] && !selectedIds.has(projects[i].id)) portfolio.push(projects[i])
  if (campaigns[i] && !selectedIds.has(campaigns[i].id)) portfolio.push(campaigns[i])
}
portfolio.push(...developerProjects.filter((p) => !selectedIds.has(p.id)))

const number = (n: number) => String(n).padStart(2, '0')

function Website({ project }: { project: WebsiteProject }) {
  const viewer = useRef<HTMLDialogElement>(null)
  const [phone, setPhone] = useState(false)
  const { id, title, url, tint, alt } = project
  const host = new URL(url).hostname.replace(/^www\./, '')
  const style = { '--tint': tint } as CSSProperties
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

function Story({
  project,
  position,
  featured = false,
}: {
  project: WorkItem
  position: number
  featured?: boolean
}) {
  if ('reports' in project)
    return <CampaignStory campaign={project} number={number(position)} featured={featured} />
  if ('category' in project)
    return <DeveloperStory project={project} number={number(position)} featured={featured} />
  const { title, sector, summary, product } = project
  const isWebsite = 'url' in project
  const Heading = featured ? 'h3' : 'h2'
  return (
    <article className="work-story">
      {isWebsite ? <Website project={project} /> : <DesignMateArt />}
      <div className="work-copy">
        <div className="work-sector">
          <span>{number(position)}</span>
          {sector}
        </div>
        <Heading>{title}</Heading>
        <div className="work-tags">
          {isWebsite ? (
            <span>Public website</span>
          ) : (
            <>
              <span>Flutter</span>
              <span>SaaS</span>
            </>
          )}
          {isWebsite && project.clientManagement && <span>{services[4].name}</span>}
          {product && <span>{product}</span>}
        </div>
        <p>{summary}</p>
        {isWebsite ? (
          <a
            className="text-link"
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={'Visit website for ' + title + ' (opens in a new tab)'}
          >
            Visit website <ArrowUpRight />
          </a>
        ) : (
          <Link className="text-link" to={enquire(services[0])}>
            Discuss a similar app <ArrowUpRight />
          </Link>
        )}
      </div>
    </article>
  )
}

export function GalleryLink() {
  return (
    <Link to={workPath} className="gallery-link">
      <span className="gallery-stack" aria-hidden="true">
        {[services[0], services[1], services[2]].map(({ slug }) => {
          const Icon = icons[slug]
          return <span key={slug}><Icon size={22} /></span>
        })}
      </span>
      Explore all {portfolio.length} projects
      <ArrowRight size={22} aria-hidden="true" />
    </Link>
  )
}

export function Projects() {
  const { index, select, move, swipe } = useCarousel(selected.length)
  const project = selected[index]
  return (
    <div
      className="work-reel"
      role="region"
      aria-label="Selected projects"
      aria-roledescription="carousel"
    >
      <div className="work-controls">
        <div className="work-choices" role="group" aria-label="Choose a service">
          {selection.map(({ service, short }, i) => {
            const Icon = icons[service.slug]
            return (
              <button
                key={service.slug}
                title={selected[i].title}
                data-service={service.slug}
                aria-pressed={i === index}
                onClick={() => select(i)}
              >
                <Icon size={20} aria-hidden="true" />
                <span className="work-choice-full">{service.name}</span>
                <span className="work-choice-short">{short}</span>
                <span className="sr-only"> — {selected[i].title}</span>
              </button>
            )
          })}
        </div>
        <div className="work-paging">
          <button aria-label="Previous project" onClick={() => move(-1)}>
            <ArrowLeft size={20} />
          </button>
          <span>
            {number(index + 1)} <span>/ {number(selected.length)}</span>
          </span>
          <button aria-label="Next project" onClick={() => move(1)}>
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
      <div aria-live="polite" aria-atomic="true" {...swipe}>
        <Story key={project.id} project={project} position={index + 1} featured />
      </div>
    </div>
  )
}

const filters = [
  { slug: '', name: 'All work' },
  services[0],
  services[1],
  developerFilter,
  services[2],
  services[3],
  services[4],
  { slug: 'website', name: 'Website only' },
  { slug: 'management-system', name: 'Management system' },
  { slug: 'android-app', name: 'Android app' },
  { slug: 'ios-app', name: 'iOS app' },
]

function matchesFilter(p: WorkItem, active: (typeof filters)[number]) {
  if (!active.slug) return true
  if ('reports' in p) return active === services[1]
  if (active === services[0]) return true
  if ('category' in p) {
    if (active === developerFilter) return true
    if (active === services[2]) return p.ai
    if (active === services[3]) return p.seo
    if (active === services[4] || active.slug === 'management-system') return p.crm
    if (active.slug === 'android-app') return p.android
    return active.slug === 'website' && p.website
  }
  if (!('url' in p)) return active.slug === 'ios-app' || active.slug === 'android-app'
  if (active === services[4]) return p.clientManagement
  return (p.product || 'Website only') === active.name
}

export function Work() {
  const [params, setParams] = useSearchParams()
  const [active, setActive] = useState(filters[0])
  // Query links and the unfiltered page share the same pre-rendered HTML.
  useLayoutEffect(() => {
    setActive(filters.find((f) => f.slug === canonicalService(params.get('service'))) ?? filters[0])
  }, [params])
  const rows: WorkItem[] = []
  const gallery: DeveloperProject[] = []
  for (const project of portfolio) {
    if (!matchesFilter(project, active)) continue
    if ('category' in project && (active === developerFilter || !selectedIds.has(project.id)))
      gallery.push(project)
    else rows.push(project)
  }
  return (
    <>
      <section className="wrap work-page">
        <div className="page-heading section-heading">
          <div>
            <Eyebrow>Portfolio</Eyebrow>
            <h1>
              Our <em>work.</em>
            </h1>
          </div>
          <p>
            Explore websites, apps and business tools, or open the campaign reports to see how ads
            translated into purchases and enquiries.
          </p>
        </div>
        <div className="work-filters" role="group" aria-label="Filter projects by service or scope">
          {filters.map((filter) => (
            <button
              key={filter.slug}
              aria-pressed={active === filter}
              onClick={() => {
                const next = new URLSearchParams(params)
                if (filter.slug) next.set('service', filter.slug)
                else next.delete('service')
                setParams(next, { replace: true, state: { workFilter: true } })
              }}
            >
              {filter.name}
            </button>
          ))}
        </div>
        <span role="status" className="sr-only">
          {rows.length + gallery.length} projects in {active.name}
        </span>
        <div className="work-index">
          {rows.map((p, i) => (
            <Story key={p.id} project={p} position={i + 1} />
          ))}
        </div>
        <ProjectGallery items={gallery} />
      </section>
      <Invite />
    </>
  )
}

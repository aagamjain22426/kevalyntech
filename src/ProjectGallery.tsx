import { useRef } from 'react'
import { ArrowRight, ArrowUpRight, Expand, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { developerPath } from './catalogue'
import { developerProjects, screenshot, type DeveloperProject } from './developerProjects'
import './gallery.css'

const previews = import.meta.glob<string>('./generated/previews/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
const previewOf = ({ id }: DeveloperProject) => previews['./generated/previews/' + id + '.webp']

export function GalleryLink() {
  return (
    <Link to={developerPath} className="gallery-link">
      <span className="gallery-stack" aria-hidden="true">
        {developerProjects.slice(0, 3).map(({ id, icon: Icon }) => (
          <span key={id}>
            <Icon size={22} />
          </span>
        ))}
      </span>
      Explore {developerProjects.length} developer projects
      <ArrowRight size={22} aria-hidden="true" />
    </Link>
  )
}

const actions = {
  site: 'Visit website',
  code: 'View code',
  app: 'Google Play',
  preview: 'View screenshot',
}

function ProjectCover({ project }: { project: DeveloperProject }) {
  const viewer = useRef<HTMLDialogElement>(null)
  const { title, category, icon: Icon } = project
  const preview = previewOf(project)
  return preview ? (
    <>
      <button
        className="work-art gallery-cover"
        aria-haspopup="dialog"
        aria-label={'Enlarge preview for ' + title}
        onClick={() => viewer.current?.showModal()}
      >
        <span className="work-browser">
          <span aria-hidden="true"><i /></span>
          <img loading="lazy" decoding="async" src={preview} alt="" />
        </span>
        <span className="work-expand"><Expand size={16} /></span>
      </button>
      <dialog
        ref={viewer}
        className="work-view"
        aria-label={title + ' project preview'}
        onClick={(event) => {
          if (event.target === viewer.current) viewer.current.close()
        }}
      >
        <div>
          <div className="view-actions">
            <strong>{title}</strong>
            <button aria-label="Close preview" onClick={() => viewer.current?.close()}>
              <X size={21} />
            </button>
          </div>
          <img loading="lazy" src={preview} alt={title + ' — ' + category + ' interface'} />
        </div>
      </dialog>
    </>
  ) : (
    <div className="work-art gallery-cover" aria-hidden="true">
      <span className="gallery-tile"><Icon /></span>
    </div>
  )
}

function ProjectAction({ project }: { project: DeveloperProject }) {
  const url = project.type === 'preview' ? screenshot(project) : project.link
  const action = actions[project.type]
  return (
    <a
      className="text-link"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={action + ' for ' + project.title + ' (opens in a new tab)'}
    >
      {action} <ArrowUpRight aria-hidden="true" />
    </a>
  )
}

export function DeveloperStory({
  project,
  number,
  featured,
}: {
  project: DeveloperProject
  number: string
  featured: boolean
}) {
  const Heading = featured ? 'h3' : 'h2'
  return (
    <article className="work-story developer-story" data-project={project.id}>
      <ProjectCover project={project} />
      <div className="work-copy">
        <div className="work-sector">
          <span>{number}</span>
          {project.category}
        </div>
        <Heading>{project.title}</Heading>
        <div className="work-tags">
          {project.stack.split(' · ').map((tag) => <span key={tag}>{tag}</span>)}
          {project.android && <span>Android</span>}
        </div>
        <p>{project.summary}</p>
        <ProjectAction project={project} />
      </div>
    </article>
  )
}

function ProjectCard({ project }: { project: DeveloperProject }) {
  const { title, category, stack, summary } = project
  return (
    <li className="gallery-card">
      <ProjectCover project={project} />
      <div className="gallery-copy">
        <span className="work-sector">{category}</span>
        <h3>{title}</h3>
        <p>{summary}</p>
        <div>
          <span>{stack}</span>
          <ProjectAction project={project} />
        </div>
      </div>
    </li>
  )
}

export function ProjectGallery({ items }: { items: DeveloperProject[] }) {
  if (!items.length) return null
  return (
    <section className="project-gallery" aria-labelledby="gallery-heading">
      <h2 id="gallery-heading">
        Developer <em>projects.</em>
      </h2>
      <ul className="gallery-grid">
        {items.map((item) => <ProjectCard key={item.id} project={item} />)}
      </ul>
    </section>
  )
}

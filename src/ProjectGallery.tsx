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
const previewOf = ({ id, image }: DeveloperProject) =>
  previews['./generated/previews/' + id + '-' + image.split('/')[0] + '.webp']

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

const actions = { site: 'Visit website', code: 'View code', preview: 'View screenshot' }

function ProjectCard({ project }: { project: DeveloperProject }) {
  const viewer = useRef<HTMLDialogElement>(null)
  const { title, category, stack, summary, icon: Icon } = project
  const preview = previewOf(project)
  const url = project.type === 'preview' ? screenshot(project) : project.link
  const action = actions[project.type]
  return (
    <li className="gallery-card">
      {preview ? (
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
      )}
      <div className="gallery-copy">
        <span className="work-sector">{category}</span>
        <h3>{title}</h3>
        <p>{summary}</p>
        <div>
          <span>{stack}</span>
          <a
            className="text-link"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={action + ' for ' + title + ' (opens in a new tab)'}
          >
            {action} <ArrowUpRight aria-hidden="true" />
          </a>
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

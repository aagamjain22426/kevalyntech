import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Plus, Check, Clock3 } from 'lucide-react'
import { services, type Slug } from './catalogue'
import { Eyebrow, Invite } from './shared'

const projects: {
  id: string
  title: string
  services: Slug[]
  problem: string
  role: string
  delivery: string
}[] = [
  {
    id: 'linea',
    title: 'Linea Interiors',
    services: ['web-app-development', 'seo'],
    problem: 'Homeowners need to see similar rooms before committing to a visit.',
    role: 'Design a searchable project gallery and a direct booking path.',
    delivery:
      'A room-by-room portfolio concept with local search copy, project detail pages and a site-visit form.',
  },
  {
    id: 'first',
    title: 'First Light Coffee',
    services: ['digital-marketing', 'web-app-development'],
    problem: 'People coming from an ad can lose track of the blend that caught their eye.',
    role: 'Connect a campaign for morning coffee with a matching shop page.',
    delivery:
      'An ad concept, a product landing page and a plan to track the path from ad click to checkout.',
  },
  {
    id: 'relay',
    title: 'Relay Enquiries',
    services: ['ai-automation'],
    problem: 'A busy events team needs to sort venue requests without losing dates or preferences.',
    role: 'Map the handover between an AI assistant and a booking coordinator.',
    delivery:
      'A review screen that pairs the original message with an editable summary and a reminder to check availability.',
  },
]
function Artwork({ id }: { id: string }) {
  return (
    <div className={'art ' + id} aria-hidden="true">
      {id === 'relay' ? (
        <div className="mock relay-board">
          <strong>Relay</strong>
          <div>
            New enquiry <span>For review</span>
          </div>
          <b className="mock-name">Workshop space</b>
          <p>
            <Check /> Guest count <b>24 people</b>
          </p>
          <p>
            <Check /> Event date <b>18 July</b>
          </p>
          <p>
            <Clock3 /> Check availability <ArrowRight />
          </p>
        </div>
      ) : (
        <div className="mock">
          <img
            loading="lazy"
            width="1280"
            height="850"
            src={'/media/' + (id === 'linea' ? 'interior' : 'coffee') + '.webp'}
            alt=""
          />
          <div className="mock-top">
            <b>{id === 'linea' ? 'Linea.' : 'First Light'}</b>
            <span>About · {id === 'linea' ? 'Projects' : 'Shop'} · Contact</span>
          </div>
          <div className="mock-title">
            {id === 'linea' ? (
              <>
                Room to
                <br />
                slow down.
              </>
            ) : (
              <>
                Better
                <br />
                mornings.
              </>
            )}
          </div>
          <span className="mock-button">
            {id === 'linea' ? 'View spaces' : 'Shop coffee'} <ArrowUpRight />
          </span>
        </div>
      )}
    </div>
  )
}
export function Projects({ featured = false }: { featured?: boolean }) {
  const [filter, setFilter] = useState<Slug | ''>('')
  const list = featured
    ? projects.slice(0, 2)
    : projects.filter((p) => !filter || p.services.includes(filter))
  return (
    <>
      {!featured && (
        <div className="filters flex flex-wrap gap-2" role="group" aria-label="Filter work by service">
          <button aria-pressed={!filter} onClick={() => setFilter('')}>
            All work
          </button>
          {services.map((s) => (
            <button key={s.slug} aria-pressed={filter === s.slug} onClick={() => setFilter(s.slug)}>
              {s.name}
            </button>
          ))}
        </div>
      )}
      <div className="projects grid md:grid-cols-2" aria-live="polite">
        {list.map((p) => (
          <article key={p.id}>
            <details>
              <summary>
                <Artwork id={p.id} />
                <span className="project-title">
                  <span>{p.title}</span>
                  <Plus />
                </span>
                <span className="project-services">
                  {services
                    .filter((s) => p.services.includes(s.slug))
                    .map((s) => s.name)
                    .join('  ·  ')}
                </span>
              </summary>
              <dl>
                {[
                  ['The problem', p.problem],
                  ['Our role', p.role],
                  ['Concept deliverables', p.delivery],
                ].map(([label, copy]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{copy}</dd>
                  </div>
                ))}
              </dl>
            </details>
          </article>
        ))}
      </div>
    </>
  )
}
export function Work() {
  return (
    <>
      <section className="wrap section">
        <div className="page-heading">
          <Eyebrow>Concept work</Eyebrow>
          <h1>
            Our <em>work.</em>
          </h1>
          <p>
            Explore original demonstrations of how we approach a project. Open each concept to see the
            problem, our role and the proposed solution.
          </p>
        </div>
        <Projects />
      </section>
      <Invite />
    </>
  )
}

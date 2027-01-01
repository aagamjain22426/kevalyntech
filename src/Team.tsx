import { founders } from './catalogue'
import { Eyebrow } from './shared'
import './team.css'

export function Team() {
  return (
    <section id="team" className="team section wrap" tabIndex={-1} aria-labelledby="team-title">
      <Eyebrow>Founding team</Eyebrow>
      <h2 id="team-title">
        The Minds Behind <em>Kevalyn</em>
      </h2>
      <div className="team-grid">
        {founders.map(({ id, name, role, bio }) => (
          <article key={id} id={id} aria-labelledby={id + '-name'}>
            <div className="team-portrait">
              <img
                src={'/team/' + id + '.webp'}
                alt={name}
                width="740"
                height={id === 'anekant' ? 918 : 740}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div>
              <h3 id={id + '-name'}>{name}</h3>
              <p className="team-role">{role}</p>
              <p>{bio}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

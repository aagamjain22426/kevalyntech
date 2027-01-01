import { useState } from 'react'
import { ArrowUpRight, Check, Plus, Search, MousePointerClick, BellRing } from 'lucide-react'
import { workPath } from './catalogue'
import { Eyebrow, Button, Faq, Invite, TextLink, ServiceStrip, Sculpture } from './shared'
import { GalleryLink, Projects } from './Work'
import { Team } from './Team'
import { Testimonials } from './Testimonials'

const stages = [
  {
    title: 'Find a kitchen project',
    text: 'A homeowner finds the studio through an organic search result or clicks a paid ad. Both lead to a page about kitchen renovations.',
    icon: Search,
  },
  {
    title: 'Request a site visit',
    text: 'The homeowner compares kitchens with a similar layout, picks a project and asks for a site visit on the studio’s website.',
    icon: MousePointerClick,
  },
  {
    title: 'Confirm a time',
    text: 'AI summarises the request in the studio’s CRM. A reminder prompts the team to check availability and confirm a time with the homeowner.',
    icon: BellRing,
  },
]
function Example() {
  const [step, setStep] = useState(0)
  return (
    <section id="how-it-works" tabIndex={-1} className="section wrap how">
      <div className="section-heading">
        <div>
          <Eyebrow>Illustrative example</Eyebrow>
          <h2>
            How it <em>works.</em>
          </h2>
        </div>
        <p>See how an interior design studio turns a search for a new kitchen into a site visit.</p>
      </div>
      <div className="flow-grid">
        <div className="scene" aria-hidden="true">
          <img src="/media/kitchen.webp" loading="lazy" alt="" width="900" height="600" />
          <div key={step} className="scene-layer">
            {step === 0 ? (
              <>
                <div className="search-sample">
                  <Search />
                  Kitchen designers in Indore
                </div>
                <div className="sources">
                  <span>Organic search</span>or<span>Paid ad</span>
                </div>
              </>
            ) : step === 1 ? (
              <div className="mini-panel">
                <span>Kitchen renovation</span>
                <strong>Plan a kitchen consultation</strong>
                <b>
                  Request a site visit <ArrowUpRight />
                </b>
              </div>
            ) : (
              <div className="mini-panel">
                <span>
                  <BellRing size={17} /> CRM reminder
                </span>
                <strong>Confirm the site visit</strong>
                <p>Kitchen renovation in Indore. Saturday morning preferred.</p>
                <b>
                  <Check size={18} /> Summary ready
                </b>
              </div>
            )}
          </div>
        </div>
        <div className="flow-steps">
          {stages.map(({ title, text, icon: Icon }, i) => (
            <div key={title} className={step === i ? 'step selected' : 'step'}>
              <h3>
                <button
                  onClick={() => setStep(i)}
                  aria-expanded={step === i}
                  aria-disabled={step === i}
                  aria-controls={'step-' + i}
                >
                  <Icon />
                  <span>{title}</span>
                  <Plus />
                </button>
              </h3>
              <div id={'step-' + i} hidden={step !== i}>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
export function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-intro">
            <Eyebrow>Digital agency in Indore</Eyebrow>
            <h1>
              From click
              <br />
              <em>to customer.</em>
            </h1>
            <p className="intro-copy">
              We build websites and apps, attract customers with ads and SEO, and help teams follow up
              with CRM and AI.
            </p>
            <div className="hero-actions flex items-center">
              <Button />
              <TextLink to="#how-it-works" down>
                How it works
              </TextLink>
            </div>
          </div>
          <Sculpture />
        </div>
      </section>
      <ServiceStrip />
      <Example />
      <section className="work-home section">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <Eyebrow>Portfolio</Eyebrow>
              <h2>
                Selected <em>work.</em>
              </h2>
            </div>
            <TextLink to={workPath}>View all work</TextLink>
          </div>
          <Projects />
          <GalleryLink />
        </div>
      </section>
      <Testimonials />
      <Team />
      <Faq />
      <Invite />
    </>
  )
}

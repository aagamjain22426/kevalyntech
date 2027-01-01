import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react'
import {
  services,
  pathFor,
  enquire,
  campaignsPath,
  workPath,
  guidePath,
  business,
  type Service,
} from './catalogue'
import { Team } from './Team'
import { details, guide } from './content'
import { Eyebrow, Invite, Faq, icons, Button, TextLink, Sculpture, ServiceStrip } from './shared'

export function Services() {
  return (
    <>
      <section className="wrap section">
        <div className="page-heading">
          <Eyebrow>Services</Eyebrow>
          <h1>
            What we <em>do.</em>
          </h1>
          <p>
            Choose where you need help, from building a website and finding customers to managing client
            relationships.
          </p>
        </div>
        <div className="service-rows">
          {services.map((s) => {
            const Icon = icons[s.slug]
            return (
              <Link to={pathFor(s)} key={s.slug}>
                <Icon />
                <h2>{s.name}</h2>
                <p>{details[s.slug].description}</p>
                <ArrowUpRight />
              </Link>
            )
          })}
        </div>
      </section>
      <Invite />
    </>
  )
}
export function ServicePage({ service: s }: { service: Service }) {
  const { problem, deliverables, example, process, faq } = details[s.slug]
  const parts = s.name.split(' ')
  return (
    <>
      <section className="wrap section service-intro split">
        <div className="page-heading">
          <Link to="/services">
            <Eyebrow>Services</Eyebrow>
          </Link>
          <h1>
            {parts.slice(0, -1).join(' ')} <em>{parts.at(-1)}</em>
          </h1>
          <p>{problem}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2">
            <Button to={enquire(s)} />
            {s.slug === 'web-app-development' && (
              <TextLink to={workPath + '?service=' + s.slug}>See websites and apps</TextLink>
            )}
            {s.slug === 'performance-marketing' && (
              <TextLink to={campaignsPath}>View campaigns</TextLink>
            )}
            {s.slug === 'ai-automation' && (
              <TextLink to={workPath + '?service=' + s.slug}>Explore AI projects</TextLink>
            )}
            {s.slug === 'seo' && (
              <TextLink to={workPath + '?service=' + s.slug}>View SEO project</TextLink>
            )}
            {s.slug === 'crm' && (
              <TextLink to={workPath + '?service=' + s.slug}>View a project</TextLink>
            )}
          </div>
        </div>
        <div className="delivery">
          <h2>What we deliver</h2>
          <ul>
            {deliverables.map((item) => (
              <li key={item}>
                <Check />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="tinted">
        <div className="section wrap split example">
          <div>
            <Eyebrow>Illustrative example</Eyebrow>
            <h2>{example[0]}</h2>
          </div>
          <p>{example[1]}</p>
        </div>
      </section>
      <section className="wrap section process">
        <h2>
          Our <em>process.</em>
        </h2>
        <ol className="grid md:grid-cols-3 gap-8">
          {process.map(([title, info], i) => (
            <li key={title}>
              <span>0{i + 1}</span>
              <h3>{title}</h3>
              <p>{info}</p>
            </li>
          ))}
        </ol>
      </section>
      <Faq questions={faq} />
      <Invite to={enquire(s)} />
    </>
  )
}
export function About() {
  return (
    <>
      <section className="about tinted">
        <div className="section wrap split items-center">
          <div className="page-heading">
            <Eyebrow>About {business.name}</Eyebrow>
            <h1>
              Based in <em>{business.city}.</em>
            </h1>
            <p>
              We bring development, marketing and day-to-day operations together. Our founders work
              with you from the first conversation through launch.
            </p>
            <Button>Let’s talk</Button>
          </div>
          <Sculpture small />
        </div>
      </section>
      <Team />
      <section className="section wrap split about-copy">
        <h2>
          How we <em>work.</em>
        </h2>
        <div>
          <p>
            We start with a customer’s question. Can they see what you offer, check whether it fits their
            needs and reach the right person? We follow that path with you to find the first place to
            improve.
          </p>
          <p>
            For a local studio, that could mean a faster project gallery. For a growing shop, it could
            mean connecting ad spend to orders. For a small team handling requests by hand, it could be
            one well-timed reminder.
          </p>
          <p>
            We work with businesses in India and abroad. You see the proposed scope, review work as it
            takes shape and get a walkthrough of what your team will use.
          </p>
          <TextLink to="/services">Explore our services</TextLink>
        </div>
      </section>
      <ServiceStrip />
      <Invite />
    </>
  )
}
export const guideTitle = 'How to prepare a landing page for Google Ads'
export function Insights() {
  return (
    <>
      <section className="section wrap">
        <div className="page-heading">
          <Eyebrow>Insights</Eyebrow>
          <h1>
            Practical <em>guides.</em>
          </h1>
        </div>
        <section className="insight-checks">
          <h2>Where are you losing enquiries?</h2>
          <p>
            Pick one recent enquiry. Trace how that person found you, what they saw and who replied.
            Start with the first step you can’t explain.
          </p>
          <ol>
            <li>
              <h3>Few people find the page</h3>
              <p>
                In Google Search Console, inspect the page URL. If it’s indexed, check which searches
                show the page and compare those words with the service in your headline.
              </p>
              <TextLink to={pathFor(services[3])}>Explore SEO</TextLink>
            </li>
            <li>
              <h3>People click but leave</h3>
              <p>
                Open your ad on a phone. Can you see the offer and the next step without hunting through
                the menu? Test the form and check that the confirmation appears.
              </p>
              <TextLink to={campaignsPath}>See campaign results</TextLink>
            </li>
            <li>
              <h3>Quotes go unanswered</h3>
              <p>
                Check the last five quotes you sent. For each one, find the date of the last
                conversation, the person responsible and the next call. A missing detail tells you where
                to start.
              </p>
              <TextLink to={pathFor(services[4])}>Explore CRM</TextLink>
            </li>
          </ol>
        </section>
        <Link to={guidePath} className="feature-guide">
          <div className="article-art" aria-hidden="true">
            <div>
              Kitchen designers in Indore <ArrowRight />
            </div>
          </div>
          <div>
            <Eyebrow>Draft for review</Eyebrow>
            <h2>{guideTitle}</h2>
            <p>
              Five checks to make before you start paying for clicks, with an example from an interior
              studio.
            </p>
            <span className="text-link">
              Read the guide <ArrowRight />
            </span>
          </div>
        </Link>
      </section>
      <Invite />
    </>
  )
}
export function Article() {
  return (
    <>
      <article className="wrap section guide">
        <Link className="back-link" to="/insights">
          ← All insights
        </Link>
        <div className="page-heading">
          <Eyebrow>Draft for review</Eyebrow>
          <h1>{guideTitle}</h1>
          <p>
            Before switching on a campaign, try the journey yourself. Start with the words a customer
            might type and end in the inbox where your team receives their request.
          </p>
        </div>
        {guide.map(([title, copy], i) => (
          <section key={title}>
            <h2>
              <em>0{i + 1}</em> {title}
            </h2>
            <p>{copy}</p>
          </section>
        ))}
        <TextLink to={pathFor(services[1])}>Explore {services[1].name}</TextLink>
      </article>
      <Invite to={enquire(services[1])} />
    </>
  )
}
export function NotFound() {
  return (
    <section className="wrap section missing">
      <div className="page-heading">
        <Eyebrow>404</Eyebrow>
        <h1>
          Page <em>not found.</em>
        </h1>
        <p>This link may be out of date. Explore our services or head back to the homepage.</p>
        <div className="flex flex-wrap items-center gap-6">
          <Button to="/">Back home</Button>
          <TextLink to="/services">Our services</TextLink>
        </div>
      </div>
    </section>
  )
}

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  CodeXml,
  ContactRound,
  Menu,
  X,
  Plus,
  MapPin,
  Megaphone,
  Sparkles,
  Search,
  type LucideIcon,
} from 'lucide-react'
import { business, address, mapUrl, services, pathFor, workPath, type Slug } from './catalogue'
import { commonQuestions, type Questions } from './content'

export const icons: Record<Slug, LucideIcon> = {
  'web-app-development': CodeXml,
  'performance-marketing': Megaphone,
  'ai-automation': Sparkles,
  seo: Search,
  crm: ContactRound,
}
export function Brand() {
  return (
    <Link className="brand inline-flex items-center" to="/" aria-label="Kevalyn Tech home">
      <img src="/logo.png" width="203" height="176" alt="" />
      {business.name}
    </Link>
  )
}
export function Button({
  to = '/contact',
  children = 'Start a project',
  className = '',
}: {
  to?: string
  children?: ReactNode
  className?: string
}) {
  return (
    <Link className={'pill ' + className} to={to}>
      {children}
      <ArrowUpRight />
    </Link>
  )
}
export function TextLink({
  to,
  children,
  down = false,
}: {
  to: string
  children: ReactNode
  down?: boolean
}) {
  return (
    <Link className="text-link" to={to}>
      {children}
      {down ? <ArrowDown /> : <ArrowRight />}
    </Link>
  )
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow">{children}</p>
}
const links = [
  [workPath, 'Our Work'],
  ['/about', 'About'],
  ['/insights', 'Insights'],
]

export function Header() {
  const [mobile, setMobile] = useState(false)
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const group = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const close = () => {
    setMobile(false)
    setOpen(false)
  }
  useEffect(() => {
    const outside = (e: Event) => {
      if (!group.current?.contains(e.target as Node)) setOpen(false)
      if (!header.current?.contains(e.target as Node)) setMobile(false)
    }
    const breakpoint = matchMedia('(min-width: 880px)')
    breakpoint.addEventListener('change', close)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      breakpoint.removeEventListener('change', close)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [])
  return (
    <header
      ref={header}
      className="site-header"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a')) close()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          if (open) {
            setOpen(false)
            toggle.current?.focus()
          } else if (mobile) {
            close()
            menuButton.current?.focus()
          }
        }
      }}
    >
      <div className="wrap top-bar">
        <Brand />
        <nav className={mobile ? 'main-nav expanded' : 'main-nav'} id="nav" aria-label="Main">
          <div className="services-toggle" ref={group}>
            <button
              ref={toggle}
              className={location.pathname.startsWith('/services') ? 'active' : ''}
              aria-expanded={open}
              aria-controls="service-list"
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault()
                  setOpen(true)
                  requestAnimationFrame(() => group.current?.querySelector('a')?.focus())
                }
              }}
              onClick={() => setOpen((v) => !v)}
            >
              Services
              <ChevronDown size={16} />
            </button>
            <div className="menu-panel" id="service-list" hidden={!open}>
              <NavLink to="/services" end>
                All services <ArrowRight size={18} />
              </NavLink>
              {services.map((s) => {
                const Icon = icons[s.slug]
                return (
                  <NavLink key={s.slug} to={pathFor(s)}>
                    <Icon size={20} />
                    {s.name}
                  </NavLink>
                )
              })}
            </div>
          </div>
          {links.map(([url, label]) => (
            <NavLink key={url} to={url}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="nav-actions flex items-center">
          <Button className="talk" to="/contact">
            Let’s talk
          </Button>
          <button
            className="menu-button"
            aria-controls="nav"
            aria-expanded={mobile}
            aria-label={mobile ? 'Close menu' : 'Open menu'}
            ref={menuButton}
            onClick={() => {
              setOpen(false)
              setMobile(!mobile)
              if (!mobile) requestAnimationFrame(() => toggle.current?.focus({ preventScroll: true }))
            }}
          >
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
export function ServiceStrip() {
  return (
    <nav className="service-strip" aria-label="Explore our services">
      <div className="wrap strip-inner">
        {services.map((s) => {
          const Icon = icons[s.slug]
          return (
            <Link key={s.slug} to={pathFor(s)}>
              <Icon className="service-icon" />
              <span>{s.name}</span>
              <ArrowUpRight className="strip-arrow" />
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
export function Faq({ questions = commonQuestions }: { questions?: Questions }) {
  return (
    <section className="wrap split section faq">
      <div>
        <Eyebrow>FAQ</Eyebrow>
        <h2>
          Common <em>questions.</em>
        </h2>
      </div>
      <div>
        {questions.map(([q, a]) => (
          <details key={q} name="faq">
            <summary>
              {q}
              <Plus />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
export function Invite({ to = '/contact' }: { to?: string }) {
  return (
    <section className="invite">
      <div className="wrap flex flex-wrap items-center justify-between gap-8">
        <div>
          <h2>
            Let’s talk about <em>your project.</em>
          </h2>
          <p>Tell us what you’re working on and where you need a hand.</p>
        </div>
        <Button to={to} />
      </div>
    </section>
  )
}
export function Contacts() {
  return (
    <>
      <a href={'mailto:' + business.email}>{business.email}</a>
      <a href={'tel:' + business.phone.replaceAll(' ', '')}>{business.phone}</a>
      <address className="studio-address">
        <div>{address}</div>
        <a href={mapUrl} target="_blank" rel="noopener noreferrer">
          <MapPin size={17} /> View on Google Maps <ArrowUpRight size={16} />
        </a>
      </address>
    </>
  )
}
export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Brand />
            <p>
              Digital agency in {business.city}, {business.country}.
            </p>
          </div>
          <div>
            <h2>
              <Link to="/services">Services</Link>
            </h2>
            {services.map((s) => (
              <Link to={pathFor(s)} key={s.slug}>
                {s.name}
              </Link>
            ))}
          </div>
          <div>
            <h2>Explore</h2>
            {[...links, ['/about#team', 'Our team'], ['/contact', 'Contact']].map(([url, label]) => (
              <Link to={url} key={url}>
                {label}
              </Link>
            ))}
          </div>
          <div>
            <h2>Get in touch</h2>
            <Contacts />
          </div>
        </div>
        <div className="footer-base flex items-center justify-between">
          <span>
            © {new Date().getFullYear()} {business.name}
          </span>
          <a href="#top">
            Back to top <ArrowUp size={17} />
          </a>
        </div>
      </div>
    </footer>
  )
}
export function Sculpture({ small = false }: { small?: boolean }) {
  const panel = useRef<HTMLDivElement>(null)
  return (
    <div
      className={'sculpture' + (small ? ' small' : '')}
      ref={panel}
      aria-hidden="true"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const { width, height, left, top } = e.currentTarget.getBoundingClientRect()
        const x = (e.clientX - left) / width - 0.5,
          y = (e.clientY - top) / height - 0.5
        panel.current?.style.setProperty(
          '--tilt',
          `perspective(900px) translate(${x * 13}px,${y * 12}px) rotateX(${-y * 10}deg) rotateY(${x * 11}deg) rotateZ(${x * 5}deg)`,
        )
      }}
      onPointerLeave={() => panel.current?.style.removeProperty('--tilt')}
    >
      <div className="wash" />
      <img
        width="1200"
        height="1116"
        alt=""
        fetchPriority={small ? 'auto' : 'high'}
        src="/media/kevalyn-mark.webp"
        srcSet="/media/kevalyn-mark-sm.webp 600w, /media/kevalyn-mark.webp 1200w"
        sizes={small ? '360px' : '(max-width: 699px) 80vw, (max-width: 1400px) 41vw, 570px'}
      />
    </div>
  )
}

import { services, founders, business as b, pathFor, guidePath, workPath, type Slug } from './catalogue'

type Page = { title: string; description: string; noindex?: boolean }
const servicePages: Record<Slug, Page> = {
  'web-app-development': {
    title: 'Web & App Development in Indore',
    description:
      'Build a business website, online store or mobile app with Kevalyn Tech in Indore. Explore our work on bookings, billing and client management.',
  },
  'performance-marketing': {
    title: 'Performance Marketing Agency in Indore',
    description:
      'Plan Google Ads and Meta Ads with Kevalyn Tech. Track leads and purchases from ad to enquiry, and review six campaigns with original reports.',
  },
  'ai-automation': {
    title: 'AI Assistants & Workflow Automation in Indore',
    description:
      'Kevalyn Tech builds AI assistants that summarise enquiries, route tasks and remind your team to follow up. Keep a person in control of replies.',
  },
  seo: {
    title: 'SEO Services in Indore',
    description:
      'Help customers find your business in search. Kevalyn Tech checks indexing, fixes technical SEO issues and improves local visibility and website content.',
  },
  crm: {
    title: 'CRM Setup & Client Management in Indore',
    description:
      'Organise client records, quotations and sales follow-ups with a CRM that fits your team. Kevalyn Tech connects website enquiries and existing customer data.',
  },
}
const pages: Record<string, Page> = {
  '/': {
    title: 'Web Development & Performance Marketing in Indore',
    description:
      'Kevalyn Tech is a digital agency in Indore for website and app development, performance marketing, SEO, CRM and AI automation. Explore the portfolio.',
  },
  '/services': {
    title: 'Web, Marketing & Automation Services',
    description:
      'Compare web and app development, performance marketing, SEO, CRM and AI automation. See deliverables, practical examples and how each project works.',
  },
  '/about': {
    title: 'About Our Digital Agency in Indore',
    description:
      'Meet Aagam Jain, Anekant Jain and Akatva Jain, the founders of Kevalyn Tech in Indore. See how they approach client projects, technology and marketing.',
  },
  [workPath]: {
    title: 'Web, App & Performance Marketing Portfolio',
    description:
      'Explore CRM software for TotalTrust, the P&S Android app, performance marketing reports, local AI search and technical SEO for Efuel India.',
  },
  '/insights': {
    title: 'Website & Marketing Guides for Businesses',
    description:
      'Find practical checks for your website, ad campaigns and sales follow-ups. Learn where potential customers get stuck before you change your marketing budget.',
  },
  [guidePath]: {
    title: 'Preparing a Landing Page for Google Ads',
    description:
      'Five checks before launching your ads, from matching the search to testing a completed enquiry. Draft for review.',
    noindex: true,
  },
  '/contact': {
    title: 'Contact Our Indore Team',
    description:
      'Speak to Kevalyn Tech in Indore about a website, app, ad campaign, SEO, CRM or automation project. Find our address, phone number and enquiry form.',
  },
}
for (const s of services) pages[pathFor(s)] = servicePages[s.slug]
export const paths = Object.keys(pages)
export const indexablePaths = paths.filter((path) => !pages[path].noindex)
const missing: Page = {
  title: 'Page Not Found',
  description: 'Find your way back to the Kevalyn Tech homepage or explore our services.',
  noindex: true,
}

const home = b.url + '/'
const businessRef = { '@id': home + '#business' }
const siteRef = { '@id': home + '#website' }
const image = home + 'social.jpg'
const org = {
  '@type': 'LocalBusiness',
  ...businessRef,
  name: b.name,
  url: home,
  logo: home + 'logo.png',
  image,
  email: b.email,
  telephone: b.phone,
  address: {
    '@type': 'PostalAddress',
    streetAddress: b.street,
    addressLocality: b.city,
    addressRegion: b.region,
    postalCode: b.postalCode,
    addressCountry: 'IN',
  },
  founder: founders.map(({ id, name, role }) => ({
    '@type': 'Person',
    '@id': home + 'about#' + id,
    name,
    jobTitle: role,
    image: home + 'team/' + id + '.webp',
  })),
}
const site = {
  '@type': 'WebSite',
  ...siteRef,
  url: home,
  name: b.name,
  publisher: businessRef,
  inLanguage: 'en-IN',
}
const labels: Record<string, string> = {
  '/services': 'Services',
  '/about': 'About',
  '/contact': 'Contact',
  [workPath]: 'Our Work',
  '/insights': 'Insights',
}
export function metadata(path: string) {
  const route = path.replace(/\/+$/, '') || '/'
  const found = paths.includes(route)
  const page = found ? pages[route] : missing
  const { description } = page
  const title = page.title + ' | ' + b.name
  const url = b.url + (found ? route : '/404')
  const service = services.find((s) => pathFor(s) === route)
  const serviceId = url + '#service'
  const crumbId = url + '#breadcrumb'
  const pageId = url + '#page'
  const crumbs = [{ name: 'Home', item: home }]
  if (service) crumbs.push({ name: 'Services', item: b.url + '/services' })
  if (route === guidePath) crumbs.push({ name: 'Insights', item: b.url + '/insights' })
  if (found && route !== '/')
    crumbs.push({ name: service?.name ?? labels[route] ?? page.title, item: url })
  const pageTypes: Record<string, string> = {
    '/about': 'AboutPage',
    '/contact': 'ContactPage',
    '/services': 'CollectionPage',
    [workPath]: 'CollectionPage',
    '/insights': 'CollectionPage',
  }
  const graph: object[] = [
    org,
    site,
    {
      '@type': pageTypes[route] ?? 'WebPage',
      '@id': pageId,
      url,
      name: title,
      description,
      isPartOf: siteRef,
      publisher: businessRef,
      inLanguage: 'en-IN',
      ...(crumbs.length > 1 && { breadcrumb: { '@id': crumbId } }),
      ...(service && { mainEntity: { '@id': serviceId } }),
      ...(route === '/about' && { mainEntity: businessRef }),
    },
  ]
  if (crumbs.length > 1)
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': crumbId,
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, ...c })),
    })
  if (service)
    graph.push({
      '@type': 'Service',
      '@id': serviceId,
      url,
      name: service.name,
      serviceType: service.name,
      description,
      provider: businessRef,
    })
  if (route === '/services')
    graph.push({
      '@type': 'ItemList',
      '@id': url + '#services',
      mainEntityOfPage: { '@id': pageId },
      itemListElement: services.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: s.name,
        url: b.url + pathFor(s),
      })),
    })
  const structured = { '@context': 'https://schema.org', '@graph': graph }
  const tags = {
    description,
    robots: page.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large',
    'og:site_name': b.name,
    'og:locale': 'en_IN',
    'og:title': title,
    'og:description': description,
    'og:type': route === guidePath ? 'article' : 'website',
    'og:url': url,
    'og:image': image,
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:type': 'image/jpeg',
    'og:image:alt': 'Kevalyn Tech’s three-dimensional cobalt monogram',
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': image,
    'twitter:image:alt': 'Kevalyn Tech’s three-dimensional cobalt monogram',
  }
  return { title, tags, url, structured }
}

import { services, business as b, pathFor, guidePath, workPath } from './catalogue'
import { details } from './content'
const pages: Record<string, [string, string]> = {
  '/': [
    'Digital Agency in Indore',
    'Kevalyn Tech in Indore builds websites, apps and CRM systems, attracts customers through ads and SEO, and automates follow-ups with AI.',
  ],
  '/services': [
    'Our Services',
    'Explore web and app development, performance marketing, AI and automation, SEO and customer relationship management (CRM) at Kevalyn Tech.',
  ],
  '/about': [
    'About Us',
    'Get to know Kevalyn Tech, the Indore digital agency founded by Aagam Jain, and how we work with small businesses and growing brands.',
  ],
  [workPath]: [
    'Our Work',
    'Explore Kevalyn Tech’s portfolio of websites, apps, business tools and six performance marketing campaigns with original Meta Ads and store reports.',
  ],
  '/insights': [
    'Insights',
    'Practical guides to improving your website, planning campaigns and managing customer enquiries.',
  ],
  [guidePath]: [
    'Preparing a Landing Page for Google Ads',
    'Five checks before launching your ads, from matching the search to testing a completed enquiry. Draft for review.',
  ],
  '/contact': [
    'Contact',
    'Start a project with Kevalyn Tech. Share your goals and choose the service you would like to discuss.',
  ],
}
for (const s of services) pages[pathFor(s)] = [s.name, details[s.slug].description]
export const paths = Object.keys(pages)
export function metadata(path: string) {
  const route = path.replace(/\/+$/, '') || '/'
  const found = paths.includes(route)
  const [name, description] = found
    ? pages[route]
    : ['Page Not Found', 'Find your way back to the Kevalyn Tech homepage or explore our services.']
  const title = name + ' | ' + b.name
  const url = b.url + (found ? route : '/404')
  const org = {
    '@type': 'Organization',
    '@id': b.url + '/#business',
    name: b.name,
    url: b.url + '/',
    logo: b.url + '/logo.png',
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
    founder: { '@type': 'Person', name: b.founder },
  }
  const service = services.find((s) => pathFor(s) === route)
  const structured = {
    '@context': 'https://schema.org',
    '@graph': [
      org,
      {
        '@type': service
          ? 'Service'
          : route === '/contact'
            ? 'ContactPage'
            : route === '/about'
              ? 'AboutPage'
              : 'WebPage',
        url,
        name,
        description,
        ...(service ? { provider: { '@id': org['@id'] } } : { publisher: { '@id': org['@id'] } }),
      },
    ],
  }
  const tags = {
    description,
    robots: found && route !== guidePath ? 'index,follow' : 'noindex,follow',
    'og:title': title,
    'og:description': description,
    'og:type': route === guidePath ? 'article' : 'website',
    'og:url': url,
    'og:image': b.url + '/social.jpg',
    'og:image:alt': 'Kevalyn Tech’s cobalt loop sculpture',
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': b.url + '/social.jpg',
  }
  return { title, tags, url, structured }
}

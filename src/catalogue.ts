export const services = [
  { slug: 'web-app-development', name: 'Web & App Development' },
  { slug: 'performance-marketing', name: 'Performance Marketing' },
  { slug: 'ai-automation', name: 'AI & Automation' },
  { slug: 'seo', name: 'SEO' },
  { slug: 'crm', name: 'CRM' },
] as const
export type Service = (typeof services)[number]
export type Slug = Service['slug']
// Preserve old links, saved enquiries and pending email notifications.
export const canonicalService = (slug: string | null) =>
  slug === 'digital-marketing' ? 'performance-marketing' : slug
export const pathFor = (service: Service) => '/services/' + service.slug
export const enquire = (service: Service) => '/contact?service=' + service.slug
export const business = {
  name: 'Kevalyn Tech',
  url: 'https://www.kevalyntech.com',
  email: 'kevalyntech@outlook.com',
  phone: '+91 9977071458',
  street: '104, Ratanlok Colony, Near Medanta Hospital, Vijaynagar',
  city: 'Indore',
  region: 'Madhya Pradesh',
  postalCode: '452010',
  country: 'India',
  founder: 'Aagam Jain',
}
export const founders = [
  {
    id: 'aagam',
    name: business.founder,
    role: 'Founder & Operator',
    bio: 'Aagam leads operations and client delivery. He starts by asking what needs to change in your business, then works with you to set priorities, agree on a timeline and keep decisions moving.',
  },
  {
    id: 'anekant',
    name: 'Anekant Jain',
    role: 'Co-Founder & Tech Lead',
    bio: 'Anekant builds web apps and AI tools. He walks through a real task with the people who do it every day, then puts a working version in their hands so they can shape the next one.',
  },
  {
    id: 'akatva',
    name: 'Akatva Jain',
    role: 'Co-Founder & Growth Catalyst',
    bio: 'Akatva runs paid search and social campaigns. He asks which enquiries turn into customers, then tests ads and landing pages with you to see where your budget works hardest.',
  },
]
export const address = [
  business.street,
  business.city,
  business.region + ' ' + business.postalCode,
  business.country,
].join(', ')
export const mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address)
export const guidePath = '/insights/google-ads-landing-page'
export const workPath = '/portfolio'
export const developerFilter = { slug: 'developer-projects', name: 'Developer projects' }
export const developerPath = workPath + '?service=' + developerFilter.slug
export const designMatePath = workPath + '?service=ios-app'
export const campaignsPath = workPath + '?service=' + services[1].slug

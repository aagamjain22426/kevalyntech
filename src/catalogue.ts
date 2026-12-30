export const services = [
  { slug: 'web-app-development', name: 'Web & App Development' },
  { slug: 'digital-marketing', name: 'Digital Marketing' },
  { slug: 'ai-automation', name: 'AI & Automation' },
  { slug: 'seo', name: 'SEO' },
] as const
export type Service = (typeof services)[number]
export type Slug = Service['slug']
export const pathFor = (service: Service) => '/services/' + service.slug
export const enquire = (service: Service) => '/contact?service=' + service.slug
export const business = {
  name: 'Kevalyn Tech',
  url: 'https://www.kevalyntech.com',
  email: 'kevalyntech@outlook.com',
  phone: '+91 9977071458',
  city: 'Indore',
  country: 'India',
  founder: 'Aagam Jain',
}
export const guidePath = '/insights/google-ads-landing-page'
export const workPath = '/portfolio'

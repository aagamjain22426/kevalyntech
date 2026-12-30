export type Project = {
  id: string
  title: string
  sector: string
  url: string
  summary: string
  product?: 'Management system' | 'Android app'
  alt?: string
  tint: string
}

// The two device views always show the public website. Internal tools stay private.
export const projects: Project[] = [
  {
    id: 'careerly',
    title: 'Careerly',
    sector: 'Education & recruitment',
    url: 'https://careerlyjobs.in/',
    summary:
      'A graduate looking for training and a recruiter looking for talent arrive with different questions. We gave each a distinct route through Careerly, with career programmes and placement support on one side and hiring enquiries on the other.',
    alt: 'Careerly’s sunset skyline and separate paths for candidates and employers',
    tint: '#f8ded4',
  },
  {
    id: 'totaltrust',
    title: 'TotalTrust Solutions',
    sector: 'Facility management',
    url: 'https://www.ttrustsolutions.com/',
    summary:
      'From electrical servicing to a full office renovation, facilities teams need to know exactly what a quote covers. We built a site where they can review completed work and request an itemised estimate, plus a management system for TotalTrust’s quotations, billing and client records.',
    product: 'Management system',
    alt: 'TotalTrust’s facility maintenance services, office renovation and quotation request',
    tint: '#cce5fb',
  },
  {
    id: 'aiod',
    title: 'All in One Decor Solutions',
    sector: 'Workplace interiors',
    url: 'https://www.aiodsolutions.com/',
    summary:
      'For AIOD, the office itself makes the first impression. We paired full-width interior photography with a project brief that asks about floor area, the type of workspace and what needs to change. A visitor can go from exploring a fit-out to describing their own.',
    alt: 'All in One Decor Solutions’ glass-walled office and workspace project enquiry',
    tint: '#e6ded2',
  },
  {
    id: 'pns',
    title: 'Panchamlal and Sons',
    sector: 'Construction',
    url: 'https://p-s-oolq.vercel.app/',
    summary:
      'P&S needed to show prospective clients what it builds and give its team a way to run the work. We created a public portfolio for residential and commercial projects, alongside an Android app for quotations, billing, daily operations and employee management.',
    product: 'Android app',
    alt: 'Panchamlal and Sons’ construction website with links to projects and a quote request',
    tint: '#d1def0',
  },
  {
    id: 'kashjet',
    title: 'Kashjet',
    sector: 'Financial technology',
    url: 'https://www.kashjet.in/',
    summary:
      'How much do I need, and for how long? We put those two questions at the centre of Kashjet’s lending website. An amount slider and a choice of repayment periods sit alongside an explanation of eligibility and the steps involved in applying.',
    alt: 'Kashjet’s credit amount slider and repayment period selector',
    tint: '#c6e8dd',
  },
  {
    id: 'bhavya',
    title: 'Bhavya Enterprises',
    sector: 'Furniture manufacturing',
    url: 'https://www.bemadawara.com/',
    summary:
      'A wardrobe and a row of office workstations call for different decisions. We organised Bhavya’s furniture collections by the spaces people are furnishing, then showed how the team takes a custom piece from material selection through manufacturing to installation.',
    alt: 'Bhavya Enterprises’ living room furniture collection and project enquiry',
    tint: '#ede1cf',
  },
  {
    id: 'mahavira',
    title: 'Mahavira Systems',
    sector: 'Computer systems',
    url: 'https://www.mahavirasystems.com/',
    summary:
      'For a computer systems company, the first challenge is explaining a technical business to a potential buyer. We built Mahavira Systems’ public website to introduce the company in plain language and give customers a starting point for discussing their computing needs.',
    tint: '#dee4ff',
  },
]

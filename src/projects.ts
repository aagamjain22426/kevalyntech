type ProjectInfo = {
  id: string
  title: string
  sector: string
  summary: string
  tint: string
}

export type WebsiteProject = ProjectInfo & {
  url: string
  alt: string
  product?: 'Management system' | 'Android app'
  clientManagement?: boolean
}
export type Project = WebsiteProject | (ProjectInfo & { product: 'Android & iOS app' })

// The two device views always show the public website. Internal tools stay private.
export const projects: Project[] = [
  {
    id: 'totaltrust',
    title: 'TotalTrust Solutions',
    sector: 'Facility management',
    url: 'https://www.ttrustsolutions.com/',
    summary:
      'From electrical servicing to office renovations, facilities teams can review past work and request an itemised estimate online. TotalTrust’s staff use a role-based CRM to manage client records, prepare quotations, issue GST invoices and record payments.',
    product: 'Management system',
    clientManagement: true,
    alt: 'TotalTrust’s facility maintenance services, office renovation and quotation request',
    tint: '#cce5fb',
  },
  {
    id: 'designmate',
    title: 'DesignMate',
    sector: 'Architecture',
    product: 'Android & iOS app',
    summary:
      'DesignMate brings site coordination and billing into one mobile app for architecture firms. We built this SaaS product in Flutter so teams can manage supervisors and vendors, prepare quotations and issue invoices on Android and iOS.',
    tint: '#173fa6',
  },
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
    url: 'https://mahavirasystems.netlify.app/',
    summary:
      'A buyer choosing a custom workstation needs different advice from a team planning CCTV coverage. Mahavira’s website separates computing and security services, with direct paths to the product range and an expert consultation.',
    alt: 'Mahavira Systems homepage with High-Config Computing Solutions and product and consultation links',
    tint: '#cee1f2',
  },
]

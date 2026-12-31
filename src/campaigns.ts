import {
  Baby,
  Building2,
  Footprints,
  GraduationCap,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from 'lucide-react'

type Metric = [value: string, label: string]
type Report = {
  label: 'Meta Ads' | 'Store'
  metrics: [Metric, Metric, Metric]
  context: string
}

export type Campaign = {
  id: string
  title: string
  sector: string
  summary: string
  focus: string
  icon: LucideIcon
  tint: string
  accent: string
  reports: [Report, Report?]
}

// Figures follow the totals in the partner's screenshots. Store reports cover all channels.
function sales(roas: string, purchases: string, campaigns: string): Report {
  return {
    label: 'Meta Ads',
    metrics: [
      [roas + '×', 'Return on ad spend'],
      [purchases, 'Attributed purchases'],
      [campaigns, 'Campaigns'],
    ],
    context:
      'Meta calculates return on ad spend by dividing the value of purchases it attributes to ads by the amount spent.',
  }
}
function leads(count: string, cost: string, campaigns: string): Report {
  return {
    label: 'Meta Ads',
    metrics: [
      [count, 'Leads'],
      [cost, 'Cost per lead'],
      [campaigns, 'Campaigns'],
    ],
    context:
      'Meta counts enquiries as leads. Cost per lead is the average amount spent on ads for each enquiry.',
  }
}
function store(start: string, total: string, orders: string, sessions: string): Report {
  return {
    label: 'Store',
    metrics: [
      [total, 'Total sales'],
      [orders, 'Orders'],
      [sessions, 'Sessions'],
    ],
    context:
      'From ' +
      start +
      ' to 30 June 2026, these totals cover the whole store across all sales channels, including paid ads.',
  }
}

export const campaigns: Campaign[] = [
  {
    id: 'maternity',
    title: 'Maternity wear',
    sector: 'Direct to consumer',
    focus: 'Seasonal sales',
    summary:
      'Which ads should run when a seasonal sale opens? For this maternity label, Akatva tested different ad concepts and paired the strongest ones with the product catalogue in Meta Advantage+ shopping campaigns.',
    icon: Baby,
    tint: '#f7dce6',
    accent: '#852454',
    reports: [sales('6.56', '176,120', '113'), store('1 June 2024', '₹374.18M', '211.3K', '11.9M')],
  },
  {
    id: 'bottomwear',
    title: 'Bottomwear brand launch',
    sector: 'Fashion retail',
    focus: 'Customer retention',
    summary:
      'Akatva helped launch a clothing label from scratch. Creator partnerships introduced the collection, Shopify handled orders and WhatsApp gave the brand a way to reach past buyers again.',
    icon: ShoppingBag,
    tint: '#d9e7ff',
    accent: '#1c429f',
    reports: [sales('5.22', '29,445', '37'), store('30 June 2024', '₹44.78M', '36.6K', '2.89M')],
  },
  {
    id: 'education',
    title: 'Creator course enrolment',
    sector: 'Online education',
    focus: 'Lead generation',
    summary:
      'A creator with over two million followers needed a way to follow up with prospective students. A course page collected enquiries from Meta ads in one customer database. Akatva trained the sales team to guide students through enrolment on WhatsApp.',
    icon: GraduationCap,
    tint: '#e2dbff',
    accent: '#5735a9',
    reports: [leads('606', '₹155.50', '5')],
  },
  {
    id: 'property',
    title: 'Real estate enquiries',
    sector: 'Property',
    focus: 'Lead generation',
    summary:
      'Some homebuyers prefer filling in a form. Others want to ask an agent a question right away. Akatva developed the brand identity and ad content, then helped the sales team handle both form enquiries and WhatsApp conversations.',
    icon: Building2,
    tint: '#d0ede7',
    accent: '#126050',
    reports: [leads('1,229', '₹291.24', '10')],
  },
  {
    id: 'footwear',
    title: 'Premium footwear',
    sector: 'Fashion retail',
    focus: 'Creator partnerships',
    summary:
      'From a creator’s first post to a catalogue ad, each appearance had to feel like the same premium shoe brand. Akatva coordinated creator partnerships, social content and Meta ads across 201 campaigns.',
    icon: Footprints,
    tint: '#fbe1c8',
    accent: '#894119',
    reports: [sales('3.48', '19,949', '201'), store('30 June 2024', '₹104.8M', '23.8K', '2.36M')],
  },
  {
    id: 'subscription',
    title: 'Food subscriptions',
    sector: 'Canada & USA',
    focus: 'International growth',
    summary:
      'This food subscription service wanted to reach customers on both sides of the US–Canada border. Akatva adapted Meta ads for each country and worked with local creators to introduce the subscription to their audiences.',
    icon: Utensils,
    tint: '#e6efc7',
    accent: '#425c15',
    reports: [sales('7.92', '1,520', '15'), store('30 June 2025', 'CA$361.1K', '1,978', '89.9K')],
  },
]

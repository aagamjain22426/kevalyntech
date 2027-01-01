import {
  business,
  address,
  mapUrl,
  enquire,
  pathFor,
  services,
  workPath,
  campaignsPath,
  designMatePath,
  developerFilter,
  developerPath,
  type Service,
} from './catalogue'
import { projects } from './projects'
import { developerProjects, screenshot } from './developerProjects'

export type Answer = {
  text: string
  link?: [string, string]
  choices?: string[]
  service?: Service
  human?: boolean
}

export const topics = ['Our services', 'See projects', 'Cost & timing', 'Talk to the team']
const serviceNames = services.map((s) => s.name)
const crmIntent =
  /\b(crm|(?:customer|client)s? (?:relationship |relations )?management|lead (?:management|tracking)|sales pipeline)\b|सीआरएम|सी आर एम|क्लाइंट मैनेजमेंट/
const matches = [
  /\b(web|website[s]?|site|mobile app|apps?|android|ios|portal|billing|software|e-?commerce|store|redesign)\b|वेबसाइट|ऐप|बिलिंग/,
  /\b(ads?|advertis\w*|marketing|campaigns?|leads?|social media|ppc)\b|मार्केटिंग|विज्ञापन/,
  /\b(ai|automation|automate|chatbots?|bot|follow[- ]?ups?)\b|ऑटोमेशन|चैटबॉट/,
  /\b(seo|organic|rank\w*|search|google)\b|सर्च|गूगल/,
]

const descriptions = [
  'We build public websites, online shops and apps. For example, the P&S Android app handles quotes, billing and team operations.',
  'We plan campaigns, build landing pages and track which ads turn into enquiries. Start with the audience and the action you want them to take.',
  'We help teams sort incoming enquiries, prepare summaries and set reminders. Tell us which repetitive step takes the most time.',
  'We check how search engines find your pages, improve the content and help local customers discover your business.',
  'A CRM keeps client details, notes and quotes together. We set up sales stages and reminders so your team can see who needs a follow-up and when.',
]

export function answer(question: string, previous?: Service): Answer {
  const q = question.trim().toLowerCase()
  const index = crmIntent.test(q)
    ? services.findIndex((s) => s.slug === 'crm')
    : matches.findIndex((pattern) => pattern.test(q))
  const service = index < 0 ? previous : services[index]
  const contact = service ? enquire(service) : '/contact'
  const client = projects.find(
    (p) =>
      q.includes(p.id) ||
      q.includes(p.title.toLowerCase()) ||
      (p.id === 'designmate' && q.includes('design mate')) ||
      (p.id === 'pns' && /p&s|pancham/.test(q)) ||
      (p.id === 'totaltrust' && q.includes('total trust')),
  )
  if (client)
    return {
      text: client.summary,
      link:
        'url' in client ? ['Visit ' + client.title, client.url] : ['View DesignMate', designMatePath],
      service: 'clientManagement' in client && client.clientManagement ? services[4] : services[0],
      choices: ['See projects', 'Start a project'],
    }
  const example = developerProjects.find(
    (p) =>
      q.includes(p.title.toLowerCase()) ||
      (p.id === 'movie-recommendation' && q.includes('cinematch')) ||
      (p.id === 'golden-brick-trident-hills' && q.includes('trident hills')) ||
      (p.id === 'anantam' && q.includes('anantam')) ||
      (p.id === 'local-rag' && /\brag\b/.test(q)),
  )
  if (example)
    return {
      text: example.summary,
      link:
        example.type === 'preview'
          ? ['View screenshot', screenshot(example)]
          : example.type === 'app'
            ? ['View on Google Play', example.link]
            : [example.type === 'code' ? 'View code' : 'Visit ' + example.title, example.link],
      service: example.crm ? services[4] : example.ai ? services[2] : example.seo ? services[3] : services[0],
      choices: [developerFilter.name, 'See projects', 'Start a project'],
    }
  if (
    /\b(address|directions?|location|office|map|maps|where are you|where is kevalyn|kaha|kahan|pata)\b|पता|कहाँ|कहां|ऑफिस|लोकेशन/.test(
      q,
    )
  )
    return {
      text: address,
      link: ['View on Google Maps', mapUrl],
      choices: ['Talk to the team', 'Start a project'],
    }
  if (
    /\b(call|phone|whatsapp|number|contact|human|team|person|email|e-mail|talk|support|agent|speak|baat|sampark)\b|संपर्क|बात|नंबर|फ़ोन|फोन|ईमेल/.test(
      q,
    )
  )
    return {
      text: 'You can call or email Kevalyn Tech directly. To send the team a brief, use the enquiry form.',
      human: true,
      link: ['Send an enquiry', contact],
      choices: ['Office address', 'Our services', 'See projects'],
    }
  if (
    /\b(cost\w*|budget|price\w*|pricing|charges?|estimate|quote|quotation|rates?|packages?|how much|how long|timeline|time|timing|days?|kitn[aei]|paisa|paise|kharcha|daam|din)\b|कीमत|कितन|लागत|समय|खर्च|पैसे|दिन/.test(
      q,
    )
  )
    return {
      text: 'Pricing and timing depend on the scope. Share your goals, key features and any deadline. The team will outline the work, cost and timeline for you to review.',
      link: ['Request an estimate', contact],
      service,
      choices: ['See projects', 'Talk to the team'],
    }
  if (/\b(start|hire|brief|enquiry|inquiry|book|shuru|begin)\b|शुरू/.test(q))
    return {
      text: 'Tell us what you want to build and who will use it. The team will review your enquiry and follow up by email.',
      link: ['Start a project', contact],
      service,
    }
  if (/\bdeveloper projects?\b/.test(q))
    return {
      text:
        'Explore ' + developerProjects.length +
        ' projects, including the Golden Brick CRM app, ONAAR’s export store and FarmRent’s rental marketplace.',
      link: ['Explore developer projects', developerPath],
      choices: ['Golden Brick CRM', 'ONAAR', 'FarmRent', 'See projects'],
    }
  if (index === 3 && /\b(portfolio|examples?|projects?|case studies|past work)\b|प्रोजेक्ट/.test(q))
    return {
      text: 'Efuel India’s EV charger catalogue uses an XML sitemap and structured data to help search engines understand the website.',
      link: ['View SEO project', workPath + '?service=' + services[3].slug],
      service: services[3],
      choices: ['Efuel India', 'See projects', 'Start a project'],
    }
  if (
    index === 1 &&
    /\b(campaigns|portfolio|examples?|projects?|results?|case studies|reports?|past work)\b|प्रोजेक्ट/.test(
      q,
    )
  )
    return {
      text: 'Explore six marketing campaigns across fashion, education, real estate and food subscriptions. Open each report to see purchases, leads and ad costs.',
      link: ['View campaigns', campaignsPath],
      service: services[1],
      choices: ['Start a project', 'Talk to the team'],
    }
  if (
    /\b(projects?|portfolio|clients?|examples?|samples?|past work|previous work|case studies|kaam dikhao|show me your work)\b|प्रोजेक्ट|काम दिखा/.test(
      q,
    )
  )
    return {
      text: 'Explore Kevalyn’s portfolio, from the TotalTrust management system and P&S Android app to websites and performance marketing campaigns.',
      link: ['Browse all projects', workPath],
      choices: [
        'TotalTrust Solutions',
        'P&S',
        'Marketing campaigns',
        'Local RAG',
        'SEO project',
        developerFilter.name,
        'DesignMate',
        'Start a project',
      ],
    }
  if (/\b(indore|city|india|remote|outside)\b|इंदौर/.test(q))
    return {
      text:
        'We’re based in ' +
        business.city +
        ', ' +
        business.country +
        ' and can work remotely with teams in other time zones.',
      link: ['About Kevalyn', '/about'],
    }
  if (/\b(founder|owner|who started)\b|मालिक/.test(q))
    return {
      text: business.founder + ' founded Kevalyn Tech in ' + business.city + '.',
      link: ['About Kevalyn', '/about'],
    }
  if (/existing (website|site)|redesign|revamp|पुरानी वेबसाइट/.test(q))
    return {
      text: 'Yes, we can work with your current site. Share the link and tell us where visitors get stuck so we can review what to keep and what to improve.',
      link: ['Discuss a redesign', enquire(services[0])],
      service: services[0],
      choices: ['See projects', 'Cost & timing'],
    }
  if (index >= 0) {
    const s = services[index]
    return {
      text: descriptions[index],
      link: [s.name, pathFor(s)],
      service: s,
      choices: ['Cost & timing', 'Start a project', 'Our services'],
    }
  }
  if (/\b(services?|offer|do you do|help|options|kya|kaam)\b|सेवा|काम|क्या/.test(q))
    return {
      text: 'Choose a service to see how we can help.',
      choices: serviceNames,
      link: ['Explore services', '/services'],
    }
  if (/^(hey|hi|hello|namaste|thanks|thank you|who are you)\b|^नमस्ते/.test(q))
    return {
      text: 'I’m Kiva, Kevalyn’s automated guide. Ask about services, project examples, pricing or how to reach the team.',
    }
  return {
    text: 'I don’t have an answer for that yet. Pick a topic below or ask the team directly.',
    link: ['Ask the team', contact],
  }
}

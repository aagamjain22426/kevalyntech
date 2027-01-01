import {
  Building2,
  CalendarDays,
  ChartColumn,
  ClipboardCheck,
  CodeXml,
  ContactRound,
  Film,
  GraduationCap,
  Heart,
  Layers,
  Lightbulb,
  MapPin,
  MessagesSquare,
  PencilRuler,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sprout,
  Tractor,
  Type,
  Zap,
  type LucideIcon,
} from 'lucide-react'

export type DeveloperProject = {
  id: string
  title: string
  category: string
  icon: LucideIcon
  stack: string
  summary: string
  image: string
  website?: boolean
  ai?: boolean
  crm?: boolean
  android?: boolean
} & ({ type: 'code' | 'site' | 'app'; link: string } | { type: 'preview' })

export const screenshot = (project: DeveloperProject) =>
  project.image.startsWith('https://')
    ? project.image
    : 'https://anekantjainsagar.netlify.app/media/projects/' + project.image

// TotalTrust already leads the featured list. Keep just one entry for each project.
export const developerProjects: DeveloperProject[] = [
  {
    id: 'local-rag',
    title: 'Local Self-Improving RAG',
    category: 'AI search',
    icon: Search,
    stack: 'RAG · RAGAS',
    summary:
      'A local AI search tool finds passages in a document collection before answering a question. RAGAS measures how well the answer follows its sources and helps fine-tune which passages the tool retrieves.',
    type: 'preview',
    image: 'local-rag.webp',
    ai: true,
  },
  {
    id: 'golden-brick-crm',
    title: 'Golden Brick CRM',
    category: 'Real estate app',
    icon: Smartphone,
    stack: 'Expo · TypeScript',
    summary:
      'A real estate CRM for Android brings customer records to sales teams during site visits. Bulk CSV imports let staff move existing data into the app without retyping each entry.',
    type: 'app',
    link: 'https://play.google.com/store/apps/details?id=com.reos.goldenbrick&hl=en_IN',
    image: 'reos-mobile.png',
    crm: true,
    android: true,
  },
  {
    id: 'onaar',
    title: 'ONAAR',
    category: 'Agro commerce',
    icon: Sprout,
    stack: 'Next.js · TypeScript',
    summary:
      'One agricultural catalogue serves retail shoppers and wholesale buyers. Visitors can explore individual products or take a separate route to discuss bulk quantities and export orders.',
    type: 'site',
    link: 'https://anurag-project-indol.vercel.app/',
    image: 'onaar-agro.webp',
  },
  {
    id: 'creative-constructions',
    title: 'Creative Constructions',
    category: 'Interior design',
    icon: PencilRuler,
    stack: 'Moodboards · Quoting',
    summary:
      'Homeowners collect design ideas in a moodboard and compare a 3D proposal with the finished room using a slider. Their selections form the starting point for a turnkey quote.',
    type: 'site',
    link: 'https://creative-constructions-website.vercel.app/',
    image: 'creative-constructions.webp',
    website: true,
  },
  {
    id: 'anantam',
    title: 'Anantam by VLC Group',
    category: 'Commercial property',
    icon: Building2,
    stack: 'Pricing · EMI calculator',
    summary:
      'Buyers can compare unit prices, follow a construction-linked payment schedule and estimate monthly instalments before deciding which commercial space fits their budget.',
    type: 'site',
    link: 'https://vlc-group.vercel.app/',
    image: 'vlc-group.webp',
    website: true,
  },
  {
    id: 'golden-brick-trident-hills',
    title: 'Golden Brick · Trident Hills',
    category: 'Plot planning',
    icon: MapPin,
    stack: 'Next.js · Cost estimator',
    summary:
      'Prospective buyers can explore plot costs alongside Haryana RERA information. An escrow estimator breaks payments into eight milestones so buyers can plan when funds are due.',
    type: 'site',
    link: 'https://golden-brick-website.vercel.app/',
    image: 'golden-brick.webp',
    website: true,
  },
  {
    id: 'developer-portfolio',
    title: 'Portfolio v1 → v2 Redesign',
    category: 'Interaction design',
    icon: Layers,
    stack: 'Vite · Lenis',
    summary:
      'The redesign brings a project archive, fluid page transitions and an AI portfolio assistant into a lighter site. Visitors can browse individual builds or ask a question about the work.',
    type: 'site',
    link: 'https://anekantjainsagar.netlify.app/',
    image: 'portfolio.webp',
    website: true,
  },
  {
    id: 'efuel-india',
    title: 'Efuel India',
    category: 'EV charging',
    icon: Zap,
    stack: 'Product catalogue',
    summary:
      'A product showcase helps people compare charging equipment by power and use case. It brings smaller charging units and high-capacity commercial systems into one catalogue.',
    type: 'site',
    link: 'https://www.efuelindia.com/',
    image: 'efuelindia.jpg',
    website: true,
  },
  {
    id: 'consciousleap',
    title: 'Consciousleap',
    category: 'Therapy matching',
    icon: CalendarDays,
    stack: 'Next.js · Zoho',
    summary:
      'Visitors can find a therapist and book a session online. A matching system helps narrow the list of practitioners, while Zoho handles the appointment workflow.',
    type: 'preview',
    image: 'consciousleap.webp',
    ai: true,
  },
  {
    id: 'mindbridge',
    title: 'MindBridge',
    category: 'Mental health',
    icon: Heart,
    stack: 'Next.js · Socket.IO',
    summary:
      'MindBridge brings an AI chat assistant, therapist matching and private messaging into one place. People can move from an initial question to a conversation with a practitioner.',
    type: 'preview',
    image: 'mindbridge.webp',
    ai: true,
  },
  {
    id: 'movie-recommendation',
    title: 'CineMatch AI',
    category: 'Movie recommendations',
    icon: Film,
    stack: 'Next.js · Flask',
    summary:
      'Start with a Bollywood film you like. CineMatch compares films by content to suggest related titles, then analyses IMDb reviews to show how audiences responded.',
    type: 'site',
    link: 'https://movie-recommendation-delta.vercel.app/',
    image: 'movie-recommend.webp',
    ai: true,
  },
  {
    id: 'whatsapp-chat-analyzer',
    title: 'WhatsApp Chat Analyzer',
    category: 'Analytics',
    icon: ChartColumn,
    stack: 'Next.js · Flask',
    summary:
      'The analyzer turns a chat export into daily and monthly activity charts. Explore message counts, shared links and favourite emoji in a group or a one-to-one chat.',
    type: 'site',
    link: 'https://whatsapp-chat-analysis-tawny.vercel.app/',
    image: 'whatsapp.webp',
    ai: true,
  },
  {
    id: 'raj-sarees-enterprises',
    title: 'Raj Sarees Enterprises',
    category: 'E-commerce',
    icon: ShoppingBag,
    stack: 'Next.js · MongoDB',
    summary:
      'An online saree store puts fabric, colour and pattern at the centre of the shopping experience, bringing the collection to customers beyond the showroom.',
    type: 'site',
    link: 'https://raj-sarees.vercel.app/',
    image: 'raj-sarees.webp',
  },
  {
    id: 'master-mind-securities',
    title: 'Master Mind Securities',
    category: 'Security services',
    icon: ShieldCheck,
    stack: 'Next.js · Tailwind',
    summary:
      'A service website gives people looking for security cover a place to learn about the company and review its services before making an enquiry.',
    type: 'site',
    link: 'https://mastermindsecurities.com/',
    image: 'mastermindsecurities.webp',
    website: true,
  },
  {
    id: 'trubuddies',
    title: 'Trubuddies',
    category: 'Wellness',
    icon: MessagesSquare,
    stack: 'Next.js · Socket.IO',
    summary:
      'A guided wellness platform pairs self-care resources with live chat. Someone reading about a topic can continue the conversation with a support provider in real time.',
    type: 'preview',
    image: 'trubuddies.webp',
  },
  {
    id: 'hirexa',
    title: 'Hirexa',
    category: 'Hiring',
    icon: ClipboardCheck,
    stack: 'Python · React',
    summary:
      'A hiring prototype explores soft skills assessment through recorded interviews. Separate video and audio analysis tools examine facial expressions and the tone of spoken responses.',
    type: 'code',
    link: 'https://github.com/WittyhacksCR003/WH013_Unstoppable',
    image: 'https://res.cloudinary.com/dpbsogbtr/image/upload/v1692094965/fqjdy4ckspovyvkrnseh.png',
    ai: true,
  },
  {
    id: 'tapkaro',
    title: 'TapKaro',
    category: 'Digital identity',
    icon: ContactRound,
    stack: 'React · GSAP',
    summary:
      'A profile platform pairs an NFC business card with a digital contact page. Owners can update the information people see when they tap the card, without ordering a reprint.',
    type: 'preview',
    image: 'tapkaro.webp',
    website: true,
  },
  {
    id: 'sociopath',
    title: 'Sociopath',
    category: 'Community',
    icon: CodeXml,
    stack: 'React · Express',
    summary:
      'A community app prototype for programmers brings project discussions and social networking together, helping developers find people with similar interests.',
    type: 'code',
    link: 'https://github.com/Anekantjainsagar/Sociopath',
    image: 'sociopath.webp',
  },
  {
    id: 'farmrent',
    title: 'FarmRent',
    category: 'Equipment rental',
    icon: Tractor,
    stack: 'React · Firebase',
    summary:
      'Farmers can list idle equipment and set a rental rate. A neighbour who needs a tool for a few days can find it and send the owner a request.',
    type: 'site',
    link: 'https://farmrent.netlify.app/',
    image: 'farmrent.webp',
  },
  {
    id: 'niyamax',
    title: 'Niyamax',
    category: 'Lighting',
    icon: Lightbulb,
    stack: 'HTML · JavaScript',
    summary:
      'A compact lighting catalogue shows cork lights in yellow, warm white and multicolour, with a product range and a direct route to the seller’s contact details.',
    type: 'site',
    link: 'https://anekantjainsagar.github.io/Niyamax/',
    image: 'niyamax.webp',
    website: true,
  },
  {
    id: 'textutils',
    title: 'TextUtils',
    category: 'Writing tools',
    icon: Type,
    stack: 'React',
    summary:
      'A browser utility combines text analysis and conversion. Writers can paste a passage, check its length and change the case without switching tools.',
    type: 'site',
    link: 'https://textutils-test.netlify.app/',
    image: 'textutils.webp',
  },
  {
    id: 'technical-club-flux',
    title: 'Technical Club Flux',
    category: 'Student community',
    icon: GraduationCap,
    stack: 'React',
    summary:
      'A campus portal gives software and robotics enthusiasts a place to discover the club, see student projects and learn what they could build together.',
    type: 'site',
    link: 'https://fluxsati.netlify.app/',
    image: 'flux.webp',
    website: true,
  },
]

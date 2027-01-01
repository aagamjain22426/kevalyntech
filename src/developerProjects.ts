import {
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
  MessagesSquare,
  ShieldCheck,
  ShoppingBag,
  Tractor,
  Type,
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
} & ({ type: 'code' | 'site'; link: string } | { type: 'preview' })

export const screenshot = (project: DeveloperProject) =>
  'https://res.cloudinary.com/dpbsogbtr/image/upload/' + project.image

// Match the portfolio's versioned snapshots. MindBridge has no confirmed public site.
export const developerProjects: DeveloperProject[] = [
  {
    id: 'consciousleap',
    title: 'Consciousleap',
    category: 'Scheduling',
    icon: CalendarDays,
    stack: 'Next.js · Zoho',
    summary:
      'Visitors can choose a time to meet a therapist online. A Zoho integration connects the appointment scheduler to the team’s booking workflow.',
    type: 'site',
    link: 'https://consciousleap.co/',
    image: 'v1700045716/sejwkg5wmdsfroliq6ez.png',
  },
  {
    id: 'tapkaro',
    title: 'TapKaro',
    category: 'NFC cards',
    icon: ContactRound,
    stack: 'React · GSAP',
    summary:
      'An animated product site explains how NFC business cards work, showing how a single tap can share contact details with someone you’ve just met.',
    type: 'site',
    link: 'https://tapkaro.com/',
    image: 'v1700045605/sqnqnra0l1ga88brtctj.png',
    website: true,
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
    image: 'v1692095380/gveohepgiz7udhssvxzk.png',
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
    image: 'v1711662133/cfdzque6g0wlyyvlm0ej.png',
  },
  {
    id: 'trubuddies',
    title: 'Trubuddies',
    category: 'Live chat',
    icon: MessagesSquare,
    stack: 'Next.js · Node.js',
    summary:
      'Friends can exchange messages in a browser and see replies arrive without refreshing the page. The chat interface keeps the conversation in view as it grows.',
    type: 'site',
    link: 'https://trubuddies.com/',
    image: 'v1700046033/bchwyru37qx6rv9mwvr0.png',
  },
  {
    id: 'hirexa',
    title: 'Hirexa',
    category: 'Hiring',
    icon: ClipboardCheck,
    stack: 'Python · React',
    summary:
      'A hiring prototype automates soft skills tests. Recruiters can use the same assessment across applicants before deciding whom to interview.',
    type: 'code',
    link: 'https://github.com/WittyhacksCR003/WH013_Unstoppable',
    image: 'v1692094965/fqjdy4ckspovyvkrnseh.png',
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
    image: 'v1719053029/msgw2isknnhkm5vrfubv.png',
  },
  {
    id: 'movie-recommendation',
    title: 'Movie Recommendation',
    category: 'Film discovery',
    icon: Film,
    stack: 'Next.js · Flask',
    summary:
      'Start with a Bollywood film you like. The tool compares titles for similarity and suggests what to watch next, with film details and reviews to help you choose.',
    type: 'site',
    link: 'https://movie-recommendation-delta.vercel.app/',
    image: 'v1719052813/eudnfpcnptdytdlkzr3g.png',
    ai: true,
  },
  {
    id: 'mindbridge',
    title: 'MindBridge',
    category: 'Mental health',
    icon: Heart,
    stack: 'Next.js · Socket.IO',
    summary:
      'MindBridge explores how AI features and real-time conversations can work together on a mental wellbeing website.',
    type: 'preview',
    image: 'v1719055577/ino0yj50ujuf3akaywuf.png',
    ai: true,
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
    image: 'v1719051878/cdy5jqjyyo6elbvibyln.png',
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
    image: 'v1691423849/u1iqb5fdskgnsagdwptm.png',
  },
  {
    id: 'niyamax',
    title: 'Niyamax',
    category: 'Lighting',
    icon: Lightbulb,
    stack: 'HTML · JavaScript',
    summary:
      'A compact lighting catalogue shows cork lights in yellow, warm white and multicolour, with a product range and a direct route to the seller’s contact details.',
    type: 'code',
    link: 'https://github.com/Anekantjainsagar/Niyamax',
    image: 'v1692096040/cszpj0jqiucxsdu7mucz.png',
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
    image: 'v1692096310/b16slxdbttrdcelr1aql.png',
  },
  {
    id: 'technical-club-flux',
    title: 'Technical Club Flux',
    category: 'Student community',
    icon: GraduationCap,
    stack: 'React',
    summary:
      'A demo site for a campus tech club gives students a way to learn about the group and explore its projects before getting involved.',
    type: 'site',
    link: 'https://fluxsati.netlify.app/',
    image: 'v1692096508/zfjiuffnahzl9gl8votx.png',
    website: true,
  },
  {
    id: 'developer-portfolio',
    title: 'Developer Portfolio',
    category: 'Portfolio',
    icon: Layers,
    stack: 'Next.js · GSAP',
    summary:
      'An animated project index pairs each build with its tools, screenshots and available demos. Visitors can move from a quick overview to the code behind a project.',
    type: 'site',
    link: 'https://anekantjainsagar.netlify.app',
    image: 'v1691423806/dnnea6cz6toxuk8cfbi3.png',
    website: true,
  },
]

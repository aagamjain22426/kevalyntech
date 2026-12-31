import type { Slug } from './catalogue'
export type Questions = [string, string][]
type Detail = {
  description: string
  problem: string
  deliverables: string[]
  example: [string, string]
  process: [string, string][]
  faq: Questions
}
export const details: Record<Slug, Detail> = {
  'web-app-development': {
    description:
      'Give people a clear path to book, buy or ask a question on a website, online shop or app.',
    problem:
      'Customers keep calling to check prices, availability or order details. We build websites and apps that put the answers and the next step in one place.',
    deliverables: [
      'Business websites with project galleries and enquiry forms',
      'E-commerce stores with product filters, checkout and order updates',
      'Web applications for bookings, accounts and team workflows',
      'Mobile apps for customers on the move',
    ],
    example: [
      'A simpler way to book a class',
      'A fitness studio publishes a live timetable on its website. Members use a mobile app to reserve a spot, cancel or join a waiting list. Staff manage capacity from one screen.',
    ],
    process: [
      ['Map the task', 'Walk through the steps people take today and where they get stuck.'],
      ['Test the flow', 'Try a clickable design on a phone before committing to the build.'],
      [
        'Build and hand over',
        'Connect the tools you use, test real scenarios and show your team how to make updates.',
      ],
    ],
    faq: [
      [
        'Do I need an app as well as a website?',
        'A mobile-friendly site is often the best starting point. An app can make sense for repeat tasks, offline access or features that rely on the phone itself.',
      ],
      [
        'Can you improve an existing site?',
        'Yes. Share the address and what customers struggle with. We can review the current setup and identify what is worth keeping.',
      ],
    ],
  },
  'performance-marketing': {
    description:
      'Plan and run Google Ads and Meta Ads, then trace enquiries back to the campaigns that brought them in.',
    problem:
      'Ad reports show clicks, but your team needs to know which ads lead to useful conversations. We connect the campaign, the landing page and the enquiry record.',
    deliverables: [
      'Campaign plans with a defined audience, offer and budget',
      'Meta Ads for Facebook and Instagram',
      'Google Ads built around what your customers search for',
      'Enquiry tracking from the first click to a qualified lead',
    ],
    example: [
      'From a local search to a site visit',
      'An interior studio runs a Google ad for kitchen renovations and a project showcase on Instagram. Each leads to a matching portfolio page. The team can see which campaign led to each site-visit request.',
    ],
    process: [
      [
        'Choose a goal',
        'Agree on what counts as a qualified enquiry and the budget you want to work with.',
      ],
      [
        'Build and check',
        'Prepare the ads, match the message on the page and test tracking with a sample request.',
      ],
      [
        'Review lead quality',
        'Compare the enquiries with your team’s notes and adjust the audience, keywords or message.',
      ],
    ],
    faq: [
      [
        'Should we start with Google or Meta?',
        'Google Search works well when people already look for a specific service. A visual offer that people discover while browsing may be better suited to Facebook or Instagram.',
      ],
      [
        'What do you measure?',
        'We agree on a useful action such as a completed booking. When your team records which leads became customers, we can compare campaigns on that basis too.',
      ],
    ],
  },
  'ai-automation': {
    description:
      'Use AI assistants and simple workflows to summarise enquiries, assign tasks and remind people to follow up.',
    problem:
      'When requests land in several inboxes, your team can spend more time sorting messages than replying. We help them spot what matters and choose what to do next.',
    deliverables: [
      'AI assistants grounded in your approved business information',
      'Enquiry summaries with missing details highlighted',
      'Workflow automation to route requests into your existing tools',
      'Follow-up reminders with a named owner and due date',
    ],
    example: [
      'A better handover for a sales team',
      'A customer emails a long event brief. An assistant extracts the date, venue and guest count, flags a missing budget and prepares a draft reply. A sales coordinator checks the details before sending.',
    ],
    process: [
      ['Find the repetition', 'Choose one task and review examples with sensitive details removed.'],
      [
        'Set boundaries',
        'Decide what the assistant can use, what needs approval and when to involve a person.',
      ],
      [
        'Test exceptions',
        'Run through incomplete requests, mistakes and duplicate messages with the team before rollout.',
      ],
    ],
    faq: [
      [
        'Can a person check each response?',
        'Yes. We can keep replies in draft until a team member approves them and send uncertain requests to a person.',
      ],
      [
        'Do we need to change our current tools?',
        'Often your inbox, calendar or existing customer records can stay in place. We first check what connections and permissions your tools allow.',
      ],
    ],
  },
  seo: {
    description:
      'Help nearby customers and people searching for your services find the right pages in organic search.',
    problem:
      'Your best work may be hard to find when people search for a specific service or location. We make pages easier for customers to understand and search engines to discover.',
    deliverables: [
      'Technical SEO checks for indexing, links and page performance',
      'On-page improvements to titles, headings and internal links',
      'Local search updates for your service area and business profile',
      'Content optimisation based on real customer questions',
    ],
    example: [
      'Making each project easier to find',
      'A design studio has a gallery of kitchens with no project details. We create a kitchen page describing layouts, materials and the area served, link to relevant projects and make it easy to arrange a visit.',
    ],
    process: [
      [
        'Check visibility',
        'Review how search engines see your site and the terms people use to find you.',
      ],
      [
        'Fix and improve',
        'Resolve barriers to indexing and make priority pages answer the questions customers ask.',
      ],
      [
        'Watch what changes',
        'Compare search queries, visits and enquiries to decide which pages need more attention.',
      ],
    ],
    faq: [
      [
        'Can you guarantee a ranking?',
        'No. Rankings depend on many factors, including other sites and changes to search engines. We report what changed and track relevant visits and enquiries.',
      ],
      [
        'Does local search matter if I travel to customers?',
        'Yes. Clearly describing where you work can help people in your service area decide whether to get in touch.',
      ],
    ],
  },
  crm: {
    description:
      'Keep customer details, quotes and follow-ups together in a customer relationship management (CRM) system.',
    problem:
      'A client calls about a quote. Who spoke to them last, what changed and when is the next call due? We set up customer relationship management (CRM) systems that put those answers in one place.',
    deliverables: [
      'Client profiles with contact details and conversation history',
      'A sales pipeline from first enquiry to accepted quote',
      'Follow-up reminders with an owner and a due date',
      'Reports on open leads, pending quotes and overdue tasks',
    ],
    example: [
      'Picking up a client conversation',
      'A furniture buyer asks for a revised wardrobe quote. The salesperson records the change and schedules a call. When a colleague takes over, they can see the latest quote, the buyer’s notes and the promise to call on Friday.',
    ],
    process: [
      [
        'Map the handover',
        'Follow one enquiry from the first message to the final decision. Identify who needs to see and update each detail.',
      ],
      [
        'Set up the CRM',
        'Define stages, permissions and reminders. Match fields from existing records and review duplicates before importing them.',
      ],
      [
        'Test with the team',
        'Run through a new lead, a revised quote and a missed call with the people who will use the system.',
      ],
    ],
    faq: [
      [
        'Can we bring over our client spreadsheets?',
        'Yes. We review the columns with you, check for duplicate contacts and test a small import before moving the remaining records.',
      ],
      [
        'Can website enquiries go straight into our CRM?',
        'Yes, when your form and CRM support a connection. We check the available integrations and test how each enquiry reaches the right person.',
      ],
      [
        'Can you work with our existing CRM?',
        'We can review your current setup, access permissions and reporting needs before recommending any changes.',
      ],
    ],
  },
}
export const commonQuestions: Questions = [
  [
    'Which service should I start with?',
    'Start with the point where customers get stuck. If they can’t find you, look at search or ads. If they visit without enquiring, review the page. If enquiries get lost between teammates, start with CRM.',
  ],
  [
    'Can you work with our existing website and tools?',
    'Yes. Share your site and the tools you use for enquiries. We’ll look at what can stay and explain any changes the project needs.',
  ],
  [
    'How do you estimate the cost and timeline?',
    'We review your goals, the pages or features involved and any connections to other tools. We then outline the work, timing and costs for you to review before starting.',
  ],
  [
    'Do you work with businesses outside India?',
    'Yes. We’re based in Indore and can work remotely with your team. We agree on meeting times, written updates and review points around your time zone.',
  ],
]
export const guide = [
  [
    'Match the search to the page',
    'Write down the search that should trigger your ad. Someone searching for “modular kitchen designers in Indore” wants examples of kitchens in their area. Send them to a kitchen design page, with that service and location in the heading, instead of a general gallery.',
  ],
  [
    'Show the work behind the offer',
    'Use a relevant project photo you have permission to share. Explain the layout, the problem and how the design solved it. If the ad mentions a site visit, explain what happens during that visit and who can book one.',
  ],
  [
    'Choose one useful action',
    'Use a specific button like “Request a site visit”. Ask only for details the team needs to respond. If a request still needs confirmation, make that clear after the form is submitted.',
  ],
  [
    'Try the page on a phone',
    'Open the final ad link on mobile data. Check that the heading and action appear quickly, the keyboard fits the form and errors are easy to fix. Try a slow connection and make sure a second tap won’t send a duplicate.',
  ],
  [
    'Measure a completed enquiry',
    'Agree on consent requirements before enabling tracking. Count a conversion only after the server accepts the enquiry. Test with a clearly marked sample and confirm that the source is visible to the person who will follow up. Then remove the sample from campaign reporting.',
  ],
]

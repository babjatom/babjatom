import { TOMI_OWN_CAL_URL } from '@/infrastructure/tomi-schedule-api'

export const RESUME_LINKS = {
  bookCall: TOMI_OWN_CAL_URL,
  email: 'mailto:babjatom@gmail.com',
  linkedin: 'https://www.linkedin.com/in/babyak',
  github: 'https://github.com/babjatom',
} as const

export type ResumeProject = {
  id: string
  name: string
  years: string
  /** One line under the name: what it is. */
  kind: string
  /** Names from TECH_LOGOS or plain text, shown as a line of tools. */
  stack: string[]
  points: string[]
  /** Page on this site that shows the project live. */
  to?: string
  /** Public page of the product. The picture and a text link open it. */
  link?: { href: string; label: string; kind: 'app_store' | 'website' }
}

/** Facts come from cv/cv.html. Change them there first. */
export const RESUME_PROJECTS: ResumeProject[] = [
  {
    id: 'adsb-radar',
    name: 'ADS-B radar',
    years: '2023',
    kind: 'My favourite side project that I built from scratch, from the hardware and antenna that collect overhead aircraft signals to the frontend, backend, database and infrastructure',
    stack: ['C/C++', 'Raspberry Pi'],
    points: [
      'My own receiver picks up the signals aircraft broadcast and maps the traffic overhead, live.',
      'I chose C/C++ over Python to fit the limited CPU and memory of the Pi.',
    ],
    to: '/adsb-radar',
  },
  {
    id: 'plots',
    name: 'Plots',
    years: '2024–2026',
    kind: 'Lifestyle social and event ticketing platform',
    stack: ['React', 'Next.js', 'TypeScript', 'Go', 'PostgreSQL', 'DynamoDB', 'AWS'],
    points: [
      'Built the event-manager dashboard: ticket sales, revenue and audience analytics on customizable charts.',
      'Built the audience tools, so managers can filter attendees and reach them by SMS, push and email.',
      'Built QR-code tickets and the web scanner that event crews used at the door.',
    ],
    link: {
      href: 'https://apps.apple.com/us/app/plots-host-find-events/id1633178565',
      label: 'View on the App Store',
      kind: 'app_store',
    },
  },
  {
    id: 'elitebrains',
    name: 'Elitebrains',
    years: '2021–2024',
    kind: 'Tech-hiring and coding-assessment platform',
    stack: ['React', 'Next.js', 'TypeScript', 'Node.js', 'PHP', 'MongoDB', 'Kubernetes'],
    points: [
      'Led a 3-person engineering team and owned the platform end to end.',
      'Built the assessment app and connected it to the older PHP system through a Node.js API.',
      'Ran autoscaled code grading on Kubernetes, so busy test days were covered and quiet ones cost little.',
    ],
    link: {
      href: 'https://www.elitebrains.com/',
      label: 'Visit the website',
      kind: 'website',
    },
  },
  {
    id: 'propertyguru',
    name: 'PropertyGuru',
    years: '2017–2021',
    kind: 'Southeast Asia’s leading property portal',
    stack: ['React', 'TypeScript', 'NestJS', 'MongoDB', 'MySQL', 'AWS', 'Google Cloud'],
    points: [
      'Built an image-moderation pipeline for 80M+ listing photos with the data science team.',
      'Rolled out a location data change for 20M+ building records, one country at a time.',
      'Led a 4-person team on listing statistics, supply and demand, and user management.',
    ],
    link: {
      href: 'https://apps.apple.com/sg/app/propertyguru-singapore/id482524585',
      label: 'View on the App Store',
      kind: 'app_store',
    },
  },
  {
    id: 'rabbit',
    name: 'Rabbit Care',
    years: '2014–2017',
    kind: 'Insurance and credit-card comparison',
    stack: ['Node.js', 'TypeScript', 'PHP', 'Laravel', 'MongoDB', 'PostgreSQL'],
    points: [
      'Moved production from MongoDB to PostgreSQL overnight with zero downtime: 500k customers, 1M products.',
      'Led a small team on the comparison site and the call-center CRM.',
      'Built the web and CRM products for a Bangkok Skytrain rewards program.',
    ],
    // Named Rabbit Finance until its rebrand; rabbitfinance.com redirects here.
    link: {
      href: 'https://rabbitcare.com/en',
      label: 'Visit the website',
      kind: 'website',
    },
  },
]

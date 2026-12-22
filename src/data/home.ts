// Copy for the home page, kept in one place so wording can be iterated
// without touching layout code. Inline *emphasis* is rendered as <em>.

export const hero = {
  // First screen: the photo, with only this short caption.
  name: 'Alex Root-Roatch',
  blurb: 'Custom websites, booking systems, and integrations, built by hand for businesses across Tennessee.',
  place: 'Upper Cumberland, Tennessee',
  // Second screen: the pitch, once the photo has fallen into the page.
  heading: 'Software built by hand, for the way your business actually works.',
  lede:
    "I'm Alex Root-Roatch. I build websites, booking systems, and the connections between the tools you already use, written carefully, tested thoroughly, and made to last.",
};

export type DrawingKind = 'joinery' | 'calendar' | 'elevation' | 'dovetail';

export const services: {
  title: string;
  body: string;
  tags: string[];
  drawing: DrawingKind;
  example: string;
}[] = [
  {
    title: 'Integrations & automations',
    body:
      "Your job tracker, QuickBooks, and spreadsheets kept in sync automatically, so nobody re-types an invoice or chases down which project it belongs to.",
    example: 'Job tracking ⇄ QuickBooks for a construction company',
    tags: ['QuickBooks', 'Node.js', 'Clojure', 'PostgreSQL'],
    drawing: 'joinery',
  },
  {
    title: 'Booking & rental systems',
    body:
      'Online booking for rentals of any kind: homes, party supplies, equipment, portable restrooms. Live availability, deposits, and reminders, handled for you.',
    example: 'Reservations, payments, and delivery schedules',
    tags: ['Stripe', 'PostgreSQL', 'JavaScript'],
    drawing: 'calendar',
  },
  {
    title: 'Business websites',
    body:
      'Fast, hand-built sites that tell customers exactly what you do and make it easy to call, book, or request a quote. No bloated page builders.',
    example: 'Service companies, contractors, local shops',
    tags: ['Astro', 'HTML', 'CSS', 'JavaScript'],
    drawing: 'elevation',
  },
  {
    title: 'Custom web apps',
    body:
      "When off-the-shelf software doesn't fit how you work: customer portals, dashboards, and internal tools that are built around your process instead of the other way around.",
    example: 'Portals, dashboards, internal tools',
    tags: ['Clojure', 'ClojureScript', 'React', 'TypeScript'],
    drawing: 'dovetail',
  },
];

export const onAi = {
  heading: 'About AI',
  body:
    "I write my code by hand. I use AI the way a carpenter uses a power tool: where it's genuinely the right tool, never as a substitute for knowing the craft. If an AI feature will truly save you time, I'll build it well. If it won't, I'll tell you, and build something that will.",
};

export const process = {
  heading: 'Measure twice, cut once.',
  steps: [
    {
      title: 'Talk it through',
      body: 'A free call about how your business runs today, where the friction is, and what a good outcome looks like for you.',
    },
    {
      title: 'Measure',
      body: "A written plan in plain English: what I'll build, what it'll cost, and when you'll have it. No surprises later.",
    },
    {
      title: 'Build, with you watching',
      body: "Regular check-ins where you click through real, working pieces. Everything is tested as it's built, so it keeps working.",
    },
    {
      title: 'Launch & hand over',
      body: "I deploy it, walk your team through it, and make sure you own everything: the code, the accounts, the data.",
    },
    {
      title: 'Stand behind it',
      body: "Support and maintenance afterward, from the same person who built it. You'll always know who to call.",
    },
  ],
  verse: { text: 'And whatsoever ye do, do it heartily, as to the Lord, and not unto men.', ref: 'Colossians 3:23' },
};

// The About story: three chapters of work in Nashville, then the one real
// move, up to the Cumberland Plateau. Each stop names where Alex was (and its
// elevation) and the towns the contour map should frame while it's read.
export const journey = {
  heading: 'From the Nashville basin to the Cumberland Plateau.',
  stops: [
    {
      chapter: 'Audio engineer',
      place: 'Nashville',
      ft: 476,
      focus: ['Nashville'],
      body:
        'For ten years I was a professional audio engineer in Nashville: local venues, commercial studios, *arena tours*. Building a sound system for 20,000 people teaches you that the details nobody notices are exactly the ones that make the night work.',
    },
    {
      chapter: 'Running my own shop',
      place: 'Nashville',
      ft: 476,
      focus: ['Nashville'],
      body:
        'In 2019 I started Sound Roots Productions, supplying audio and lighting crews to venues across three cities. I ran all of it: hiring, scheduling, payroll, invoicing. I built my own web apps and spreadsheet automations to keep it running and they saved real money every year. I know what it’s like to run a business on *too many tools that don’t talk to each other*.',
    },
    {
      chapter: 'All-in on software',
      place: 'Nashville',
      ft: 476,
      focus: ['Nashville'],
      body:
        'Then I went all-in on software. I trained as a software craftsman at Clean Coders, a bespoke development firm, and was promoted to senior engineer within six months, leading client work in payroll, accounting, drone traffic management, e-commerce, and online education. I rebuilt a stalled commerce backend *in three weeks* and wrote a library that made an app *six times faster*.',
    },
    {
      chapter: 'Home',
      place: 'Cumberland Plateau',
      ft: 1852,
      focus: ['Cookeville', 'Crossville'],
      body:
        'Now I live on a homestead in the Tennessee countryside, where I serve at my local church, play classical guitar, and build software for the businesses around me the way a good carpenter builds a cabinet: *measured, fitted, and made to last*.',
    },
  ],
};

export const contact = {
  heading: 'Tell me what you’re trying to get done.',
  body:
    "A sentence or two is plenty. I'll write back within a business day, and we can set up a call if it sounds like a fit.",
};

export const game = {
  // Two parts, so the game's name never breaks at its hyphens.
  heading: ['Care for a game of', 'Tic-Tac-Toe?'],
  site: 'https://tic-tac-toe.arootroatch.dev/',
};

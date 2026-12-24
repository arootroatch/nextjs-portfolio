// Copy for the home page, kept in one place so wording can be iterated
// without touching layout code. Inline *emphasis* is rendered as <em>.

export const hero = {
  // First screen: the photo, with only this short caption.
  name: 'Alex Root-Roatch',
  blurb: 'Custom websites, booking systems, integrations, and automations, hand-crafted for businesses across Tennessee.',
  place: 'Upper Cumberland, Tennessee',
  // Second screen: the pitch, once the photo has fallen into the page.
  heading: 'Hand-crafted software to help you run your business your way.',
  lede:
    "I'm Alex Root-Roatch. I partner with businesses across Middle Tennessee to build high-quality custom software, from simple websites to complex automations that help keep your business moving.",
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
      "It's frustrating when you have multiple tools that can't stay in sync or when repetitive tasks take up too many man hours. " +
      "I can automate those parts of your business so you can focus on the real work.",
    example: 'Job tracker ⇄ QuickBooks',
    tags: ['Node.js', 'Clojure', 'PostgreSQL'],
    drawing: 'joinery',
  },
  {
    title: 'Booking & rental systems',
    body:
      'Online booking for rentals and services of any kind. Live availability, deposits, and reminders, handled for you.',
    example: 'Tent rentals for weddings and parties',
    tags: ['Stripe', 'PostgreSQL', 'JavaScript'],
    drawing: 'calendar',
  },
  {
    title: 'Business websites',
    body:
      "Fast, eye-popping sites that tell customers exactly what you do and make it easy to call, book, or request a quote. " +
      "Edit the content yourself, even if you aren't tech savvy",
    example: 'Service companies, contractors, local shops',
    tags: ['Astro', 'HTML', 'CSS', 'JavaScript'],
    drawing: 'elevation',
  },
  {
    title: 'Custom web apps',
    body:
      "When off-the-shelf software doesn't fit how you work: customer portals, dashboards, and internal tools that are " +
      "built around your process instead of the other way around.",
    example: 'Inventory tracking, personnel management',
    tags: ['Clojure', 'ClojureScript', 'React', 'TypeScript'],
    drawing: 'dovetail',
  },
];

export const toolkit = {
  heading: 'The right tool for the job',
  lede:
    "I use a variety of coding languages and technologies, choosing not only what helps me be the most productive but will work best for your application's needs. " +
    "Here's a few of the technologies that I use.",
  tools: [
    'Clojure',
    // 'ClojureScript',
    'JavaScript',
    // 'TypeScript',
    'React',
    'Astro',
    // 'Ruby',
    'Ruby on Rails',
    'HTMX',
    'PostgreSQL',
    'MongoDB',
  ],
};

export const process = {
  heading: "How it's made, step by step",
  steps: [
    {
      title: 'Talk it through',
      body: 'A free consult about how your business runs today, where the friction is, and what a good outcome looks like for you.',
    },
    {
      title: 'Measure',
      body: "A written plan in plain English: what I'll build, what it'll cost, and when you'll have it. No surprises later.",
    },
    {
      title: 'Build, with you watching',
      body: "Regular check-ins where you click through real, working pieces. You see fully tested, deployed, and functional features.",
    },
    {
      title: 'Launch & hand over',
      body: "I officially release the app to real users, walk your team through it, and make sure you own everything: the code, the accounts, the data.",
    },
    {
      title: 'Stand behind it',
      body: "Support and maintenance afterward, from the same person who built it. You'll always know who to call. " +
        "Bug-free guarantee: you're never charged for things that weren't right to begin with.",
    },
    {
      title: 'Keep building',
      body: "New features are pay-per-feature: " +
        "I'll provide an estimate of what it will cost and you can decide if you want to proceed."
    },
  ],
  verse: { text: 'And whatsoever ye do, do it heartily, as to the Lord, and not unto men.', ref: 'Colossians 3:23' },
};

// The About story: three chapters of work in Nashville, then the one real
// move, up to the Cumberland Plateau. Each stop names where Alex was (and its
// elevation) and the towns the contour map should frame while it's read.
export const journey = {
  heading: 'My story',
  stops: [
    {
      chapter: 'Audio engineer',
      place: 'Nashville',
      ft: 476,
      focus: ['Nashville'],
      body:
        'For ten years I was a professional live audio engineer in Nashville, doing everything from local venues to complex audio systems for *arena tours*. ' +
        'This was the intersection of my love for technology, music, and live entertainment, and helped me discover how much I love *understanding complex systems*.',
    },
    {
      chapter: 'Running my own shop',
      place: 'Nashville',
      ft: 476,
      focus: ['Nashville'],
      body:
        'In 2019 I started Sound Roots Productions, supplying audio and lighting crews to venues across three cities. ' +
        'I ran all of it: hiring, scheduling, payroll, invoicing, inventory, repair, etc. I began coding so I could build my own web apps ' +
        'and spreadsheet automations, which ended up saving real time and money. If it was *tedious and time-consuming*, ' +
        'I made something to automate it. I know what it’s like to run a business on *too many tools that don’t talk to each other*.',
    },
    {
      chapter: 'All-in on software',
      place: 'Nashville',
      ft: 476,
      focus: ['Nashville'],
      body:
        "Then I went all-in on software. I trained as a software craftsman at Clean Coders, a bespoke development firm, " +
        "and was promoted in six months. There I was part of building software systems for payroll, accounting, " +
        "drone traffic management, e-commerce, and online education. While I was there I earned my CSSLP certificate, which " +
        "is a fancy way of saying that *I think about security* a little more than the average software developer, and I know how to navigate " +
        "projects that need to be *compliant with regulations* like HIPAA.",
    },
    {
      chapter: 'Home',
      place: 'Cumberland Plateau',
      ft: 1852,
      focus: ['Cookeville', 'Crossville'],
      body:
        'Now I live on a homestead in the Tennessee countryside on the Cumberland Plateau with my wife, where I serve at my local church ' +
        '(mostly by running sound and building and maintaining the website), ' +
        'play classical guitar, and provide software services on a contract basis. I still go out and run sound on the weekends, ' +
        'just to scratch that showbiz itch and see some old friends.',
    },
  ],
};

// Each quote is a list of paragraphs. The first quote starts on top of the deck.
export const testimonials = {
  heading: 'What it’s like to work with me.',
  quotes: [
    {
      name: 'Micah Martin',
      role: 'President, Clean Coders LLC, and master Software Engineer',
      body: [
        'Alex is an amazingly sharp thinker who consistently delivers well above and beyond expectations. ' +
          'He has a remarkable talent for taking solid ideas and pushing them into significantly better places. ',
          // 'drawing on his wide breadth of experience and versatile skill set to elevate every task. ' +
          // 'His presentation skills are excellent, clear, confident, and highly engaging.',
        'What truly sets Alex apart is his friendly, approachable personality combined with a deeply professional attitude. ' +
          'He is humble yet impossible to underestimate, and he raises the bar for any team fortunate enough to have him. ' +
          'Working with Alex is not only productive—it’s genuinely enjoyable.',
        // 'I recommend Alex without hesitation. ' +
        //   'He will be an outstanding member of any organization or team that brings him on board.',
      ],
    },
    {
      name: 'Olive Price',
      role: 'UX Engineer, Inner Worlds',
      body: [
        // 'Alex is an incredible teammate and someone I can always rely on. ' +
        //   'He consistently shows up prepared and engaged, bringing strong ideas and clear thinking to every discussion. ' +
        //   'He works exceptionally well with others, creating space for collaboration while elevating the quality of the work as a whole. ' +
          'Alex has impressive technical depth and confidence, and he uses it in a way that lifts the people around him, ' +
          'helping others grow and perform at a higher level.',
        'There have been many times when he has gone out of his way to spend extra time helping me learn something new, ' +
          'not because it was required, but because he genuinely loves his craft and helping others grow. ' +
          'He is kind, thoughtful, and cares about his teammates, while maintaining a high level of professionalism. ' +
          'On top of that, he is a gifted communicator and teacher who has the ability to make complex ideas accessible to others.',
      ],
    },
    {
      name: 'Andy Fry',
      role: 'CTO, TrioMRR',
      body: [
        'I get the feeling of the codebase improving and tightening up while reading your PRs. ' +
          'I’m excited to see where things are going to end up after a few months with your influence on the app.',
      ],
    },
  ],
};

export const contact = {
  heading: 'Tell me what you’re trying to get done.',
  body:
    "A sentence or two is plenty. I'll write back within a business day, and we can set up a consult if it sounds like a fit.",
};

export const game = {
  // Two parts, so the game's name never breaks at its hyphens.
  heading: ['Care for a game of', 'Tic-Tac-Toe?'],
  site: 'https://tic-tac-toe.arootroatch.dev/',
};

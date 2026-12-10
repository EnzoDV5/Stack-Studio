/**
 * Case studies. Each entry drives a card on /work and a full page at /work/:slug.
 * Media comes from data/media.ts. Metrics are real, client-approved figures only: leave the list
 * empty until there are some (the metrics section is skipped when it's empty).
 */
import type { Project } from '@/types'
import { media } from './media'

export const projects: Project[] = [
  {
    slug: 'forge-your-future',
    name: 'Forge Your Future', // COPY:
    client: 'Open Window', // COPY:
    year: 2026, // COPY: confirm
    summary:
      'A Digital Open Day for Open Window: four degree worlds to explore, a quiz and a campaign for school learners.', // COPY:
    sector: 'Higher education', // COPY:
    services: ['Campaign website', 'Interactive design', 'Motion', 'Development'], // COPY:
    stages: ['build'],
    liveUrl: 'https://virtualwindow.co.za/fyf/forge-your-future/',
    featured: true,
    thumbnail: media.projects.forgeYourFuture.card,
    showcase: media.projects.forgeYourFuture.showcase,
    logo: media.projects.forgeYourFuture.logo,
    screen: media.projects.forgeYourFuture.screen,
    preview: media.projects.forgeYourFuture.preview,
    hero: {
      image: media.projects.forgeYourFuture.showcase,
      video: media.projects.forgeYourFuture.heroVideo,
    },
    narrative: {
      problem: {
        heading: 'An open day for people who can’t come in.', // COPY:
        paragraphs: [
          'Open Window wanted school learners, and anyone without a degree, to explore its creative fields before they ever set foot on campus. A list of qualifications doesn’t show what studying design, film, animation or technology actually feels like.', // COPY:
        ],
      },
      approach: {
        heading: 'Four schools, four worlds.', // COPY:
        paragraphs: [
          'We built the Digital Open Day around Forge Your Future, the campaign’s own artwork: four planets orbit the character, one for each school. Pick one and its world comes to the front, with its majors, student work and a way in.', // COPY:
        ],
      },
      build: {
        heading: 'Playful on top, clear underneath.', // COPY:
        paragraphs: [
          'Each degree has its own arrival page with a mini game, the campaign poster rebuilt from its layers so the items burst out of the bag, a quiz that matches learners to a school and degree, and a campus map for the three campuses. It works on phones, and respects reduced motion.', // COPY:
        ],
      },
      result: {
        heading: 'A world to explore, from anywhere.', // COPY:
        paragraphs: [
          'Learners can now wander every school, see what students make and find the degree that fits them, from home. The site runs on Open Window’s own hosting as part of its Forge Your Future campaign.', // COPY:
        ],
      },
    },
    gallery: [
      { ...media.projects.forgeYourFuture.gallery[0], span: 'full', caption: 'The quiz' }, // COPY:
      {
        ...media.projects.forgeYourFuture.gallery[1],
        span: 'half',
        caption: 'Shape: Visual Communication Design',
      }, // COPY:
      {
        ...media.projects.forgeYourFuture.gallery[2],
        span: 'half',
        caption: 'Capture: Film Arts',
      }, // COPY:
      {
        ...media.projects.forgeYourFuture.gallery[3],
        span: 'full',
        caption: 'Imagine and Build',
      }, // COPY:
    ],
    metrics: [], // COPY: add real, client-approved results when there are some
    briefType: 'immersive-website',
  },
  {
    slug: 'mpg-foundation',
    name: 'MPG Foundation', // COPY:
    client: 'MPG Foundation', // COPY:
    year: 2026, // COPY: confirm
    summary: 'A foundation’s first website, built as charity work and grown with them ever since.', // COPY:
    sector: 'Non-profit', // COPY:
    services: ['Charity project', 'Web design', 'Development', 'Ongoing updates', 'Hosting & care'], // COPY:
    stages: ['build', 'grow', 'run'],
    liveUrl: 'https://mpgf.org.za/',
    featured: true,
    thumbnail: media.projects.mpgFoundation.card,
    showcase: media.projects.mpgFoundation.showcase,
    logo: media.projects.mpgFoundation.logo,
    screen: media.projects.mpgFoundation.screen,
    preview: media.projects.mpgFoundation.preview,
    hero: {
      image: media.projects.mpgFoundation.showcase,
      video: media.projects.mpgFoundation.heroVideo,
    },
    narrative: {
      problem: {
        heading: 'Starting from nothing.', // COPY:
        paragraphs: [
          'MPG Foundation does meaningful work in its community, but had no website at all: nowhere to explain what it does, show its projects or tell people how to give. We took it on as charity work.', // COPY:
        ],
      },
      approach: {
        heading: 'Tell the story, make giving simple.', // COPY:
        paragraphs: [
          'We shaped the foundation’s story with them from scratch, built around its projects and the people behind them, with a clear way to donate or get involved on every page.', // COPY:
        ],
      },
      build: {
        heading: 'Built to grow with them.', // COPY:
        paragraphs: [
          'The first version gave MPG a credible home online. Since then we’ve kept updating and improving it, adding projects, giving options and content as the foundation’s work has grown.', // COPY:
        ],
      },
      result: {
        heading: 'Reaching more people.', // COPY:
        paragraphs: [
          'The website now helps MPG reach more people and get a better response to its projects and appeals. We host it and look after it, so the team can focus on the work itself.', // COPY:
        ],
      },
    },
    gallery: [
      { ...media.projects.mpgFoundation.gallery[0], span: 'full', caption: 'What we do' }, // COPY:
      { ...media.projects.mpgFoundation.gallery[1], span: 'half', caption: 'Giving by EFT' }, // COPY:
      {
        ...media.projects.mpgFoundation.gallery[2],
        span: 'half',
        caption: 'How the work gets done',
      }, // COPY:
      {
        ...media.projects.mpgFoundation.gallery[3],
        span: 'full',
        caption: 'The waterfront project and giving',
      }, // COPY:
    ],
    metrics: [], // COPY: add real, client-approved results when there are some
    testimonialId: 'mpg-foundation',
    briefType: 'business-website',
  },
  {
    slug: 'salon-friend',
    name: 'Salon Friend', // COPY:
    client: 'Salon Friend', // COPY: confirm the client's full name
    year: 2026, // COPY: confirm
    summary:
      'From selling on Facebook and WhatsApp to an online store with its own admin dashboard.', // COPY:
    sector: 'Salons & beauty', // COPY: confirm
    services: ['E-commerce', 'Admin dashboard', 'Web design', 'Development', 'Hosting & care'], // COPY:
    stages: ['build', 'run', 'grow'],
    liveUrl: 'https://salon-friends.web.app/',
    thumbnail: media.projects.salonFriend.card,
    showcase: media.projects.salonFriend.showcase,
    logo: media.projects.salonFriend.logo,
    screen: media.projects.salonFriend.screen,
    preview: media.projects.salonFriend.preview,
    hero: { image: media.projects.salonFriend.showcase },
    narrative: {
      problem: {
        heading: 'Orders in the inbox.', // COPY:
        paragraphs: [
          'Salon Friend sold its products only through Facebook and WhatsApp. Every order meant messages back and forth, and keeping track of stock, payments and deliveries by hand.', // COPY:
        ],
      },
      approach: {
        heading: 'A shop for customers, a dashboard for the team.', // COPY:
        paragraphs: [
          'We planned two sides together: a store where customers can browse the catalogue and order themselves, and an admin dashboard where the team manages orders, products and everything behind them in one place.', // COPY:
        ],
      },
      build: {
        heading: 'An e-commerce site and an admin dashboard.', // COPY:
        paragraphs: [
          'A responsive online store with the full catalogue, product pages and checkout, plus a custom admin dashboard for orders, products and stock.', // COPY:
        ],
      },
      result: {
        heading: 'A real online business, still growing.', // COPY:
        paragraphs: [
          'Salon Friend now takes orders online instead of through chat threads. It’s an ongoing project: we host and look after the store and keep building on it with them.', // COPY:
        ],
      },
    },
    gallery: [
      { ...media.projects.salonFriend.gallery[0], span: 'full', caption: 'The catalogue' }, // COPY:
      { ...media.projects.salonFriend.gallery[1], span: 'half', caption: 'Product page' }, // COPY:
      { ...media.projects.salonFriend.gallery[2], span: 'half', caption: 'Catalogue on mobile' }, // COPY:
      {
        ...media.projects.salonFriend.gallery[3],
        span: 'full',
        caption: 'Brands and product pages',
      }, // COPY:
    ],
    metrics: [], // COPY: add real, client-approved results when there are some
    testimonialId: 'salon-friend',
    briefType: 'ecommerce',
  },
  {
    slug: 'enzo-portfolio',
    name: 'Enzo De Vittorio', // COPY:
    client: 'Enzo De Vittorio, co-founder of Stack Studio', // COPY:
    year: 2026, // COPY: confirm
    summary:
      'Our co-founder’s own portfolio: eighteen projects, each with its own story, on a site built to be quick.', // COPY:
    sector: 'Developer portfolio', // COPY:
    services: ['Personal brand', 'UX design', 'Motion', 'Development'], // COPY:
    stages: ['build'],
    liveUrl: 'https://enzodvportfolio.netlify.app/',
    thumbnail: media.projects.enzoPortfolio.card,
    showcase: media.projects.enzoPortfolio.showcase,
    logo: media.projects.enzoPortfolio.logo,
    screen: media.projects.enzoPortfolio.screen,
    preview: media.projects.enzoPortfolio.preview,
    hero: {
      image: media.projects.enzoPortfolio.showcase,
      video: media.projects.enzoPortfolio.heroVideo,
    },
    narrative: {
      problem: {
        heading: 'Show the work, not just the list.', // COPY:
        paragraphs: [
          'Enzo designs and builds across the whole stack, from interfaces to the APIs and pipelines behind them. A grid of thumbnails couldn’t show that range, or how each project came together.', // COPY:
        ],
      },
      approach: {
        heading: 'Code you can count on.', // COPY:
        paragraphs: [
          'We framed the site around one promise and let the work back it up: a bold first impression, the projects front and centre, then the process and the rules behind every build.', // COPY:
        ],
      },
      build: {
        heading: 'Fast, filterable and easy to add to.', // COPY:
        paragraphs: [
          'Every route is prerendered, so pages arrive ready. Projects filter by discipline and each has its own case study, motion stays smooth with GSAP and Lenis, and a new project is one content entry plus its images.', // COPY:
        ],
      },
      result: {
        heading: 'A portfolio that keeps up.', // COPY:
        paragraphs: [
          'Eighteen projects across development, UX, interactive work and campaigns sit in one place, with a CV to download and a quick way to get in touch. As new work ships, it goes straight in.', // COPY:
        ],
      },
    },
    gallery: [
      {
        ...media.projects.enzoPortfolio.gallery[0],
        span: 'full',
        caption: 'The work, filtered by discipline',
      }, // COPY:
      { ...media.projects.enzoPortfolio.gallery[1], span: 'half', caption: 'Homepage on mobile' }, // COPY:
      { ...media.projects.enzoPortfolio.gallery[2], span: 'half', caption: 'About on mobile' }, // COPY:
      {
        ...media.projects.enzoPortfolio.gallery[3],
        span: 'full',
        caption: 'About and the homepage',
      }, // COPY:
    ],
    metrics: [], // COPY: add real results when there are some
    briefType: 'immersive-website',
  },
]

export function getProject(slug: string | undefined): Project | undefined {
  return projects.find((p) => p.slug === slug)
}

/** The next project in the list (wraps around). */
export function getNextProject(slug: string): Project | undefined {
  const i = projects.findIndex((p) => p.slug === slug)
  return i === -1 ? undefined : projects[(i + 1) % projects.length]
}

export const featuredProjects = projects.filter((p) => p.featured)

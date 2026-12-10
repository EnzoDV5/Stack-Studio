/**
 * The mockup images rendered for each project (scripts/mockups/render.mjs), written to
 * public/media/projects/mockups/{project}-{name}-{width}.webp at every width of its shape.
 * `desktop`, `tablet` and `mobile` name captures from shots.mjs. Shapes match their slot
 * in src/data/media.ts (keep `mockupShapes` there in sync with `shapes` here).
 *
 * Each project gets its own composition for its Work card and its Home showcase, so no two
 * projects (and no two pages) repeat the same mockup:
 *   laptop-phone, laptop-phones, devices-trio, tablet-phone, phones-trio, browser-phone, perspective
 *   (three windows on a tilted plane), browser, browser-stack (first name in front), phone.
 */
export const themes = {
  // Deep space indigo, lit by the campaign's yellow and violet.
  'forge-your-future': {
    bg: '#110a33',
    glowA: 'rgba(250, 190, 60, 0.26)',
    glowB: 'rgba(124, 77, 255, 0.50)',
    spot: 'rgba(255, 255, 255, 0.06)',
    shadow: 0.6,
    grain: 0.08,
  },
  // Warm paper with MPG's green and orange as soft light.
  'mpg-foundation': {
    bg: '#f3efe6',
    glowA: 'rgba(92, 170, 60, 0.22)',
    glowB: 'rgba(240, 130, 40, 0.20)',
    spot: 'rgba(255, 255, 255, 0.7)',
    shadow: 0.24,
    grain: 0.05,
  },
  // Sand and gold, after Salon Friend's cream, black and gold.
  'salon-friend': {
    bg: '#ebe4d8',
    glowA: 'rgba(201, 162, 98, 0.38)',
    glowB: 'rgba(44, 32, 22, 0.14)',
    spot: 'rgba(255, 255, 255, 0.55)',
    shadow: 0.28,
    grain: 0.05,
  },
  // Cool paper with the portfolio's electric blue and lime as soft light.
  'enzo-portfolio': {
    bg: '#e8eaf1',
    glowA: 'rgba(43, 54, 245, 0.26)',
    glowB: 'rgba(205, 255, 60, 0.32)',
    spot: 'rgba(255, 255, 255, 0.6)',
    shadow: 0.26,
    grain: 0.05,
  },
}

/**
 * Output sizes. Each width is rendered separately (not downscaled), largest first. The
 * largest covers a full-bleed retina screen: the Home hero and reel are 100vw.
 */
export const shapes = {
  card: { aspect: 3 / 4, widths: [2400, 1600, 1200, 800] }, // Work cards, next-project card
  showcase: { aspect: 9 / 16, widths: [3840, 2560, 1920, 1280, 960] }, // Home hero, work reel, case hero
  wide: { aspect: 9 / 16, widths: [3840, 2560, 1920, 1280, 960] }, // full-width gallery images
  tall: { aspect: 5 / 4, widths: [2000, 1200, 900, 600] }, // half-width gallery images
}

export const scenes = [
  // Forge Your Future: the orbit home on a laptop with a world on a phone for the card; three
  // of the four degree worlds on a tilted plane on Home.
  {
    project: 'forge-your-future',
    name: 'card',
    shape: 'card',
    layout: 'laptop-phone',
    desktop: ['home'],
    mobile: ['shape'],
  },
  {
    project: 'forge-your-future',
    name: 'showcase',
    shape: 'showcase',
    layout: 'perspective',
    desktop: ['shape', 'home', 'capture'],
  },
  {
    project: 'forge-your-future',
    name: 'quiz',
    shape: 'wide',
    layout: 'browser',
    desktop: ['quiz'],
  },
  {
    project: 'forge-your-future',
    name: 'shape-mobile',
    shape: 'tall',
    layout: 'phone',
    mobile: ['shape'],
  },
  {
    project: 'forge-your-future',
    name: 'capture-mobile',
    shape: 'tall',
    layout: 'phone',
    mobile: ['capture'],
  },
  {
    project: 'forge-your-future',
    name: 'worlds',
    shape: 'wide',
    layout: 'browser-stack',
    desktop: ['imagine', 'build'],
  },

  // MPG Foundation: a tablet and phone on the card; a browser and phone on Home.
  {
    project: 'mpg-foundation',
    name: 'card',
    shape: 'card',
    layout: 'tablet-phone',
    tablet: 'home',
    mobile: ['what-we-do'],
  },
  {
    project: 'mpg-foundation',
    name: 'showcase',
    shape: 'showcase',
    layout: 'browser-phone',
    desktop: ['story'],
    mobile: ['donate'],
  },
  {
    project: 'mpg-foundation',
    name: 'what-we-do',
    shape: 'wide',
    layout: 'browser',
    desktop: ['what-we-do'],
  },
  {
    project: 'mpg-foundation',
    name: 'donate-mobile',
    shape: 'tall',
    layout: 'phone',
    mobile: ['donate'],
  },
  {
    project: 'mpg-foundation',
    name: 'what-we-do-mobile',
    shape: 'tall',
    layout: 'phone',
    mobile: ['what-we-do'],
  },
  {
    project: 'mpg-foundation',
    name: 'story',
    shape: 'wide',
    layout: 'browser-stack',
    desktop: ['donate', 'story'],
  },

  // Salon Friend: three phones on the card (it's a shop people use on the go); a laptop
  // between two phones on Home.
  {
    project: 'salon-friend',
    name: 'card',
    shape: 'card',
    layout: 'phones-trio',
    mobile: ['home', 'products', 'product'],
  },
  {
    project: 'salon-friend',
    name: 'showcase',
    shape: 'showcase',
    layout: 'laptop-phones',
    desktop: ['home'],
    mobile: ['products', 'product'],
  },
  {
    project: 'salon-friend',
    name: 'catalogue',
    shape: 'wide',
    layout: 'browser',
    desktop: ['products'],
  },
  {
    project: 'salon-friend',
    name: 'product-mobile',
    shape: 'tall',
    layout: 'phone',
    mobile: ['product'],
  },
  {
    project: 'salon-friend',
    name: 'catalogue-mobile',
    shape: 'tall',
    layout: 'phone',
    mobile: ['products'],
  },
  {
    project: 'salon-friend',
    name: 'brands',
    shape: 'wide',
    layout: 'browser-stack',
    desktop: ['product', 'brands'],
  },

  // Enzo's portfolio: the work page in a browser with the homepage on a phone for the card; the
  // device family (tablet, laptop, phone) on Home.
  {
    project: 'enzo-portfolio',
    name: 'card',
    shape: 'card',
    layout: 'browser-phone',
    desktop: ['work'],
    mobile: ['home'],
  },
  {
    project: 'enzo-portfolio',
    name: 'showcase',
    shape: 'showcase',
    layout: 'devices-trio',
    desktop: ['home'],
    tablet: 'about',
    mobile: ['work'],
  },
  { project: 'enzo-portfolio', name: 'work', shape: 'wide', layout: 'browser', desktop: ['work'] },
  {
    project: 'enzo-portfolio',
    name: 'home-mobile',
    shape: 'tall',
    layout: 'phone',
    mobile: ['home'],
  },
  {
    project: 'enzo-portfolio',
    name: 'about-mobile',
    shape: 'tall',
    layout: 'phone',
    mobile: ['about'],
  },
  {
    project: 'enzo-portfolio',
    name: 'about',
    shape: 'wide',
    layout: 'browser-stack',
    desktop: ['about', 'home'],
  },
]

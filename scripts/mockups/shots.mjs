/**
 * The screens captured from each live client site for the mockups (scripts/mockups).
 * `path` is relative to the site; `anchor` scrolls a section to the top of the viewport
 * first (one-page sites). Desktop is 1440×900, tablet 1180×820 (iPad landscape), mobile 390×844.
 */
export const sites = {
  // Open Window's Digital Open Day, in a subfolder of their site (it rewrites every route to the app).
  // Stitched so the campus map has loaded where it sits on the page.
  'forge-your-future': {
    url: 'https://virtualwindow.co.za/fyf/forge-your-future',
    stitch: { settle: 6000 },
  },
  'mpg-foundation': {
    url: 'https://mpgf.org.za',
    // A dated campaign announcement; hidden (and the nav offset it reserves removed) so the
    // mockups don't go stale.
    hide: '.announce',
    prepare: "document.body.classList.remove('has-announce')",
    // Its in-view reveals vanish from a fullPage screenshot; the story's sticky image is made
    // static for the still.
    stitch: {
      css:
        '.story__stack--mark { position: static !important; } ' +
        '.story__stack--mark .story__figure--photo { display: none !important; }',
    },
  },
  'salon-friend': { url: 'https://salon-friends.web.app' },
}

export const shots = [
  // Forge Your Future (Open Window): the orbit home, the four degree worlds and the quiz
  { project: 'forge-your-future', name: 'home', device: 'desktop', path: '/' },
  { project: 'forge-your-future', name: 'shape', device: 'desktop', path: '/worlds/shape' },
  { project: 'forge-your-future', name: 'capture', device: 'desktop', path: '/worlds/capture' },
  { project: 'forge-your-future', name: 'imagine', device: 'desktop', path: '/worlds/imagine' },
  { project: 'forge-your-future', name: 'build', device: 'desktop', path: '/worlds/build' },
  { project: 'forge-your-future', name: 'quiz', device: 'desktop', path: '/stress-buster' },
  { project: 'forge-your-future', name: 'shape', device: 'tablet', path: '/worlds/shape' },
  { project: 'forge-your-future', name: 'home', device: 'mobile', path: '/' },
  { project: 'forge-your-future', name: 'shape', device: 'mobile', path: '/worlds/shape' },
  { project: 'forge-your-future', name: 'capture', device: 'mobile', path: '/worlds/capture' },

  // MPG Foundation (one page: sections by anchor)
  { project: 'mpg-foundation', name: 'home', device: 'desktop', path: '/' },
  {
    project: 'mpg-foundation',
    name: 'what-we-do',
    device: 'desktop',
    path: '/',
    anchor: '#what-we-do',
  },
  { project: 'mpg-foundation', name: 'story', device: 'desktop', path: '/', anchor: '#story' },
  { project: 'mpg-foundation', name: 'donate', device: 'desktop', path: '/', anchor: '#donate' },
  { project: 'mpg-foundation', name: 'home', device: 'mobile', path: '/' },
  { project: 'mpg-foundation', name: 'home', device: 'tablet', path: '/' },
  { project: 'mpg-foundation', name: 'donate', device: 'mobile', path: '/', anchor: '#donate' },
  {
    project: 'mpg-foundation',
    name: 'what-we-do',
    device: 'mobile',
    path: '/',
    anchor: '#what-we-do',
  },

  // Salon Friend
  { project: 'salon-friend', name: 'home', device: 'desktop', path: '/' },
  { project: 'salon-friend', name: 'products', device: 'desktop', path: '/products' },
  {
    project: 'salon-friend',
    name: 'product',
    device: 'desktop',
    path: '/products/keratinplex-like-olaplex',
  },
  { project: 'salon-friend', name: 'brands', device: 'desktop', path: '/brands' },
  { project: 'salon-friend', name: 'home', device: 'mobile', path: '/' },
  { project: 'salon-friend', name: 'products', device: 'mobile', path: '/products' },
  {
    project: 'salon-friend',
    name: 'product',
    device: 'mobile',
    path: '/products/keratinplex-like-olaplex',
  },
]

export const devices = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 2 },
  tablet: { width: 1180, height: 820, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  mobile: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
}

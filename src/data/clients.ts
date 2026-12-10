/**
 * Real client references for Work / Case Studies. The home capability strip uses
 * data/technologies instead. Optional logos can be stored under /public/logos/.
 */
import type { Client } from '@/types'

export const clients: Client[] = [
  {
    id: 'forge-your-future',
    name: 'Open Window',
    sector: 'Higher education',
    logo: '/logos/clients/open-window-on-light.webp',
  },
  {
    id: 'mpg-foundation',
    name: 'MPG Foundation',
    sector: 'Non-profit',
    logo: '/logos/clients/mpg-foundation.webp',
  },
  {
    id: 'salon-friend',
    name: 'Salon Friend',
    sector: 'Salons & beauty',
    logo: '/logos/clients/salon-friend.webp',
  }, // COPY: confirm
  {
    id: 'enzo-portfolio',
    name: 'Enzo De Vittorio',
    sector: 'Developer portfolio',
    // Letters only: the reel uses the logo as a mask, which would fill the blue disc solid.
    logo: '/logos/clients/enzo-de-vittorio-mono.webp',
  },
]

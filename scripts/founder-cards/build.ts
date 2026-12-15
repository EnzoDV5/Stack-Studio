/**
 * Writes each founder's contact file, public/card/{id}.vcf, which their QR code on the Studio
 * page opens. Run with `npm run founders:cards` after changing a founder's details or photo.
 * The photo embedded in the contact is scripts/founder-cards/{id}-contact.jpg (square JPEG).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { site } from '@/data/site'
import { founders } from '@/data/studio'
import { toVCard, vcardPath } from '@/lib/vcard'

const root = new URL('../../', import.meta.url)

for (const founder of founders) {
  const photoFile = new URL(`scripts/founder-cards/${founder.id}-contact.jpg`, root)
  const photo = existsSync(photoFile) ? readFileSync(photoFile).toString('base64') : undefined
  const out = new URL(`public${vcardPath(founder.id)}`, root)
  mkdirSync(new URL('./', out), { recursive: true })
  writeFileSync(
    out,
    toVCard(founder, {
      org: site.name,
      url: site.url,
      city: site.location.city,
      region: site.location.region,
      country: site.location.country,
      photo,
    }),
  )
  console.info(`wrote public${vcardPath(founder.id)}${photo ? '' : ' (no photo)'}`)
}

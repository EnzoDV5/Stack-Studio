import type { Founder } from '@/types'

/*
 * A founder's contact as a vCard 3.0 file phones import straight into the address book (what the
 * QR codes on the Studio page open). Built by `npm run founders:cards` into public/card/{id}.vcf.
 */

// Text values escape backslash, comma, semicolon and newlines.
const esc = (value: string) =>
  value
    .replace(/\\/g, '\\\\')
    .replace(/([,;])/g, '\\$1')
    .replace(/\r?\n/g, '\\n')

// Lines longer than 75 octets are folded: CRLF, then a space before each continuation.
const fold = (line: string) => (line.match(/.{1,72}/gu) ?? ['']).join('\r\n ')

export interface VCardOptions {
  org: string
  url: string
  city: string
  region: string
  country: string
  /** A JPEG, base64. Embedded rather than linked, because iOS ignores photo URLs. */
  photo?: string
}

/** Where a founder's contact file is served (the QR codes point here). */
export const vcardPath = (founderId: string) => `/card/${founderId}.vcf`

export function toVCard(founder: Founder, options: VCardOptions) {
  const [first = '', ...rest] = founder.name.split(' ')
  const last = rest.join(' ')
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${esc(last)};${esc(first)};;;`,
    `FN:${esc(founder.name)}`,
    `ORG:${esc(options.org)}`,
    `TITLE:${esc(founder.role)}`,
    `EMAIL;TYPE=INTERNET,WORK:${esc(founder.card.email)}`,
    `TEL;TYPE=CELL,VOICE:${esc(founder.card.phone)}`,
    `URL;TYPE=WORK:${options.url}`,
    founder.linkedin && `X-SOCIALPROFILE;TYPE=linkedin:${founder.linkedin}`,
    options.photo && `PHOTO;ENCODING=b;TYPE=JPEG:${options.photo}`,
    `ADR;TYPE=WORK:;;;${esc(options.city)};${esc(options.region)};;${esc(options.country)}`,
    `NOTE:${esc(founder.bio)}`,
    'END:VCARD',
  ]
  return (
    lines
      .filter((l): l is string => Boolean(l))
      .map(fold)
      .join('\r\n') + '\r\n'
  )
}

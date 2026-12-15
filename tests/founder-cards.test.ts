import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { site } from '@/data/site'
import { founders } from '@/data/studio'
import { toVCard, vcardPath } from '@/lib/vcard'

const file = (path: string) => new URL(`../public${path}`, import.meta.url)

describe('founder contact cards', () => {
  for (const founder of founders) {
    it(`${founder.id}: public${vcardPath(founder.id)} matches the founder's details`, () => {
      const path = file(vcardPath(founder.id))
      assert.ok(existsSync(path), 'missing: run `npm run founders:cards`')
      const saved = readFileSync(path, 'utf8')
      // Compare without the photo, which the build script reads from a JPEG.
      const withoutPhoto = (vcf: string) => vcf.replace(/PHOTO;[\s\S]*?\r\n(?=[A-Z])/, '')
      const expected = toVCard(founder, {
        org: site.name,
        url: site.url,
        city: site.location.city,
        region: site.location.region,
        country: site.location.country,
      })
      assert.equal(withoutPhoto(saved), expected, 'out of date: run `npm run founders:cards`')
    })

    it(`${founder.id}: the card photo exists`, () => {
      assert.ok(existsSync(file(founder.card.photo)), founder.card.photo)
    })
  }

  it('folds long lines and escapes text values', () => {
    const [first] = founders
    assert.ok(first)
    const vcf = toVCard(
      { ...first, bio: 'A, b; c\nd'.repeat(20) },
      { org: 'O', url: 'u', city: 'c', region: 'r', country: 'k' },
    )
    for (const line of vcf.split('\r\n')) assert.ok(line.length <= 75, line)
    assert.match(vcf, /NOTE:A\\, b\\; c\\nd/)
  })
})

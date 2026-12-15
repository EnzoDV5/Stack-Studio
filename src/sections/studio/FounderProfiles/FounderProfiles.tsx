import { useId } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Section, type Tone } from '@/components/layout/Section'
import { ProfileCard } from '@/components/media/ProfileCard'
import { Tag } from '@/components/ui/Tag'
import { TextLink } from '@/components/ui/TextLink'
import { media } from '@/data/media'
import { site } from '@/data/site'
import { vcardPath } from '@/lib/vcard'
import { SectionHeader } from '@/sections/shared/SectionHeader'
import type { Founder, SectionIntro } from '@/types'
import styles from './FounderProfiles.module.css'

export interface FounderCardLabels {
  status: string
  contact: string
  qrTitle: string
  /** {name} is the founder's first name. */
  scanHint: string
  tapHint: string
  save: string
}

export interface FounderProfilesProps {
  intro: SectionIntro
  founders: Founder[]
  linkedinLabel: string
  cardLabels: FounderCardLabels
  tone?: Tone
}

const QR_SIZE = 104

/**
 * Founders, one per row: a holographic profile card that tilts and catches the light under the
 * pointer, then the bio, focus tags and a QR code that saves the founder's contact to a phone.
 * Phones can't scan their own screen, so on touch screens the QR code gives way to a button.
 */
export function FounderProfiles({
  intro,
  founders,
  linkedinLabel,
  cardLabels,
  tone = 'dark',
}: FounderProfilesProps) {
  const headingId = useId()
  return (
    <Section tone={tone} aria-labelledby={headingId}>
      <div className="container-site">
        <SectionHeader
          id={headingId}
          variant="split"
          eyebrow={intro.eyebrow}
          title={intro.title}
          intro={intro.intro}
        />
        <ul className="mt-16 grid gap-16 lg:grid-cols-2 lg:gap-x-10 xl:gap-x-14">
          {founders.map((founder) => {
            const firstName = founder.name.split(' ')[0] ?? founder.name
            const fill = (text: string) => text.replace('{name}', firstName)
            const contactUrl = vcardPath(founder.id)
            return (
              <li
                key={founder.id}
                className="grid content-start items-start gap-8 sm:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-1 xl:grid-cols-[15rem_minmax(0,1fr)] 2xl:grid-cols-[16.5rem_minmax(0,1fr)] 2xl:gap-10"
              >
                <ProfileCard
                  className="mx-auto max-w-72 sm:mx-0 sm:max-w-none lg:max-w-68 xl:max-w-none"
                  avatarUrl={founder.card.photo}
                  name={founder.name}
                  title={founder.role}
                  handle={founder.card.handle}
                  status={cardLabels.status}
                  contactText={cardLabels.contact}
                  contactHref={`mailto:${founder.card.email}`}
                  patternUrl={media.brandPattern}
                />
                <div className="@container min-w-0">
                  <p className="max-w-[48ch] text-muted">{founder.bio}</p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {founder.focus.map((f) => (
                      <Tag key={f}>{f}</Tag>
                    ))}
                  </div>

                  <div className={styles.qr}>
                    <QRCodeSVG
                      className={styles.code}
                      value={`${site.url}${contactUrl}`}
                      size={QR_SIZE}
                      level="H"
                      marginSize={2}
                      bgColor="#f5f3ef"
                      fgColor="#0a0a0a"
                      title={`QR code: ${firstName}’s contact card`}
                      imageSettings={{
                        src: media.brandMark,
                        width: Math.round(QR_SIZE * 0.2),
                        height: Math.round(QR_SIZE * 0.2 * 0.955),
                        excavate: true,
                      }}
                    />
                    <div className="grid min-w-0 justify-items-start gap-1.5">
                      <p className="font-semibold">{cardLabels.qrTitle}</p>
                      <p className="text-sm text-muted">
                        <span className={styles.scan}>{fill(cardLabels.scanHint)}</span>
                        <span className={styles.tap}>{fill(cardLabels.tapHint)}</span>
                      </p>
                      <a href={contactUrl} className={styles.save}>
                        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path
                            d="M8 2v8.5M4.5 7 8 10.5 11.5 7M2.75 13.5h10.5"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        {cardLabels.save}
                      </a>
                      <TextLink
                        href={`mailto:${founder.card.email}`}
                        className="mt-1 max-w-full wrap-anywhere"
                      >
                        {founder.card.email}
                      </TextLink>
                    </div>
                  </div>

                  {founder.linkedin && (
                    <p className="mt-6">
                      <TextLink
                        href={founder.linkedin}
                        aria-label={`${founder.name} on ${linkedinLabel}`}
                      >
                        {linkedinLabel}
                      </TextLink>
                    </p>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </Section>
  )
}

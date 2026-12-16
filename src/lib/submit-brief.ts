/**
 * Sends the brief to every channel that is configured (src/lib/config.ts), at the same time:
 *   - EmailJS: the team notification, plus a client reply when linked in the dashboard.
 *   - Supabase: a row in public.enquiries, so the brief is kept even if email fails.
 *   - VITE_FORM_ENDPOINT: a JSON POST (Formspree or similar), kept as a fallback.
 * The brief counts as sent when at least one channel accepts it.
 */
import type { BriefPathId } from '@/types'
import { createBriefRecord, type BriefRecord } from './brief-record'
import type { ValidBrief } from './brief-schema'
import { config } from './config'
import { briefEnquiryRow, saveEnquiry } from './enquiry-store'
import type { EstimateKind } from './estimate'

export interface BriefPayload {
  path: BriefPathId
  brief: ValidBrief
  /** Human-readable answers, keyed by step label, so the email reads well on its own. */
  summary: Record<string, string>
  result: {
    kind: EstimateKind
    /** Plain-language recommendation, e.g. "R 23 000 – R 31 000" or "Website Care Essential". */
    recommendation: string
  }
  meta: {
    /** Reference quoted to the client, e.g. "SS-261013-7K4Q" (createBriefRef). */
    ref: string
    submittedAt: string
    page: string
    userAgent: string
  }
}

export interface BriefSubmission {
  /** What was sent (the success screen offers it as a PDF). */
  record: BriefRecord
  /** Whether EmailJS accepted the team email request. */
  emailed: boolean
  /** Whether the brief was saved to Supabase. */
  saved: boolean
}

export async function submitBrief(payload: BriefPayload): Promise<BriefSubmission> {
  const record = createBriefRecord(payload)
  const { emailjs, supabase, formEndpoint } = config

  const [email, save, form] = await Promise.allSettled([
    emailjs
      ? import('./emailjs-brief').then(({ sendBriefEmails }) => sendBriefEmails(record))
      : Promise.resolve(),
    supabase ? saveEnquiry(briefEnquiryRow(record), supabase) : Promise.resolve(),
    formEndpoint ? postToFormEndpoint(formEndpoint, payload) : Promise.resolve(),
  ])

  const emailed = emailjs !== null && email.status === 'fulfilled'
  const saved = supabase !== null && save.status === 'fulfilled'
  const posted = formEndpoint !== null && form.status === 'fulfilled'
  const errors = [email, save, form].flatMap((result) =>
    result.status === 'rejected' ? [result.reason] : [],
  )
  if (email.status === 'rejected') console.error('[brief] EmailJS send failed', email.reason)
  if (save.status === 'rejected') console.error('[brief] Supabase save failed', save.reason)
  if (form.status === 'rejected') console.error('[brief] Form endpoint failed', form.reason)

  if (emailed || saved || posted) return { record, emailed, saved }

  // Nothing got through. Rethrow the email error when there is one: email-delivery.ts turns
  // it into a precise message for the visitor.
  if (email.status === 'rejected') throw email.reason
  if (errors.length) throw new Error('Brief delivery failed', { cause: errors })

  if (!config.isDev) throw new Error('No brief delivery channel is configured.')
  console.info('[brief] No delivery channel set: stub submit', payload)
  await new Promise((resolve) => setTimeout(resolve, 900))
  return { record, emailed: false, saved: false }
}

async function postToFormEndpoint(endpoint: string, payload: BriefPayload): Promise<void> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      ...payload.summary,
      Reference: payload.meta.ref,
      Path: payload.path,
      Result: payload.result.kind,
      Recommendation: payload.result.recommendation,
      _subject: `New brief ${payload.meta.ref} (${payload.path}): ${payload.brief.contact.name}`,
      _replyto: payload.brief.contact.email,
      payload,
    }),
  })

  if (!response.ok) throw new Error(`Brief submission failed (${response.status})`)
}

/**
 * Saves website enquiries to the Supabase `enquiries` table
 * (supabase/migrations/20261216120000_enquiries.sql).
 *
 * One POST to the Data API with the publishable key: no client library, so the form chunks stay
 * small. The table only accepts inserts from the browser, and `return=minimal` asks for nothing
 * back, because visitors are not allowed to read rows.
 */
import type { BriefPathId } from '@/types'
import type { BriefRecord } from './brief-record'
import type { ContactEnquiry } from './contact-email'

export interface SupabaseConfig {
  /** Project URL, e.g. https://abcd.supabase.co */
  url: string
  /** Publishable (anon) key. Safe in the browser: Row Level Security decides what it can do. */
  key: string
}

/** One row of public.enquiries, as the browser may write it. */
export interface EnquiryRow {
  kind: 'contact' | 'brief'
  reference: string | null
  path: BriefPathId | null
  name: string
  email: string
  phone: string
  company: string
  subject: string
  message: string
  answers: [string, string][]
  estimate: { kind: string; recommendation: string } | null
  page: string
}

export function briefEnquiryRow(record: BriefRecord): EnquiryRow {
  return {
    kind: 'brief',
    reference: record.ref,
    path: record.path,
    name: record.contact.name.trim(),
    email: record.contact.email.trim(),
    phone: record.contact.phone.trim(),
    company: record.contact.company.trim(),
    subject: '',
    message: record.contact.message.trim(),
    answers: record.answers,
    estimate: { kind: record.estimate.kind, recommendation: record.estimate.recommendation },
    page: record.page.slice(0, 500),
  }
}

export function contactEnquiryRow(enquiry: ContactEnquiry, page: string): EnquiryRow {
  return {
    kind: 'contact',
    reference: null,
    path: null,
    name: enquiry.name.trim(),
    email: enquiry.email.trim(),
    phone: '',
    company: '',
    subject: enquiry.subject.trim().replace(/[\r\n]+/g, ' '),
    message: enquiry.message.trim(),
    answers: [],
    estimate: null,
    page: page.slice(0, 500),
  }
}

export async function saveEnquiry(
  row: EnquiryRow,
  supabase: SupabaseConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<void> {
  const endpoint = `${supabase.url.replace(/\/+$/, '')}/rest/v1/enquiries`
  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      apikey: supabase.key,
      // Legacy anon keys are JWTs and also go in Authorization; sb_publishable_ keys must not.
      ...(supabase.key.startsWith('eyJ') ? { Authorization: `Bearer ${supabase.key}` } : {}),
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(row),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`Saving the enquiry failed (${response.status}) ${detail.slice(0, 200)}`.trim())
  }
}

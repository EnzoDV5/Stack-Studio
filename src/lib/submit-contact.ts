/**
 * Sends a Contact form message to every configured channel at the same time: EmailJS (team
 * email plus the visitor's auto-reply) and Supabase (a row in public.enquiries). The message
 * counts as sent when at least one of them accepts it.
 */
import { config } from './config'
import type { ContactEnquiry } from './contact-email'
import { contactEnquiryRow, saveEnquiry } from './enquiry-store'

export interface ContactSubmission {
  /** Whether EmailJS accepted the email, so the visitor should get a copy. */
  emailed: boolean
  saved: boolean
}

export async function submitContact(
  enquiry: ContactEnquiry,
  page: string = typeof location === 'undefined' ? '' : location.href,
): Promise<ContactSubmission> {
  const { emailjs, supabase } = config

  const [email, save] = await Promise.allSettled([
    emailjs
      ? import('./emailjs-contact').then(({ sendContactEmail }) => sendContactEmail(enquiry))
      : Promise.reject(new Error('EmailJS is not configured.')),
    supabase ? saveEnquiry(contactEnquiryRow(enquiry, page), supabase) : Promise.resolve(),
  ])

  const emailed = emailjs !== null && email.status === 'fulfilled'
  const saved = supabase !== null && save.status === 'fulfilled'
  if (email.status === 'rejected' && emailjs)
    console.error('[contact] EmailJS send failed', email.reason)
  if (save.status === 'rejected') console.error('[contact] Supabase save failed', save.reason)

  if (emailed || saved) return { emailed, saved }
  // Nothing got through: the email error gives the visitor the most precise message.
  throw email.status === 'rejected'
    ? email.reason
    : save.status === 'rejected'
      ? save.reason
      : new Error('Contact delivery failed')
}

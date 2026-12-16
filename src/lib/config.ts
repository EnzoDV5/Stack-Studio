/**
 * The ONLY file that reads import.meta.env. See .env.example.
 */
const env = import.meta.env

function read(value: string | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

const emailjsPublicKey = read(env.VITE_EMAILJS_PUBLIC_KEY)
const emailjsServiceId = read(env.VITE_EMAILJS_SERVICE_ID)
const emailjsContactTemplateId = read(env.VITE_EMAILJS_CONTACT_TEMPLATE_ID)
const emailjsBriefTemplateId = read(env.VITE_EMAILJS_BRIEF_TEMPLATE_ID)
const emailjsTemplateId = emailjsContactTemplateId ?? emailjsBriefTemplateId

const emailjs =
  emailjsPublicKey && emailjsServiceId && emailjsTemplateId
    ? {
        publicKey: emailjsPublicKey,
        serviceId: emailjsServiceId,
        contactTemplateId: emailjsContactTemplateId ?? emailjsTemplateId,
        briefTemplateId: emailjsBriefTemplateId ?? emailjsTemplateId,
        attachPdf: read(env.VITE_EMAILJS_ATTACH_PDF) === 'true',
      }
    : null

const supabaseUrl = read(env.VITE_SUPABASE_URL)
const supabaseKey = read(env.VITE_SUPABASE_PUBLISHABLE_KEY)

export const config = {
  /** Optional JSON POST target for the brief. null uses a stub only in development. */
  formEndpoint: read(env.VITE_FORM_ENDPOINT),
  /** EmailJS: the Contact Us template (with its client auto-reply linked). null skips email. */
  emailjs,
  /** Supabase: saves every enquiry to public.enquiries (insert-only). null skips saving. */
  supabase: supabaseUrl && supabaseKey ? { url: supabaseUrl, key: supabaseKey } : null,
  /** Plausible-style site id (domain). null disables analytics entirely. */
  analyticsId: read(env.VITE_ANALYTICS_ID),
  /** Plausible-compatible script. Swap for a self-hosted Plausible or Umami-compatible proxy. */
  analyticsScriptSrc: 'https://plausible.io/js/script.manual.js',
  isDev: env.DEV,
} as const

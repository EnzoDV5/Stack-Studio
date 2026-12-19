/**
 * First-party, cookieless analytics into the Supabase `site_events` table
 * (Stack_Studio_Admin/supabase/migrations/20261217090000_admin.sql). The admin app reads it.
 *
 * Privacy: no cookies, no IP addresses, no personal data. A random id per browser tab
 * (sessionStorage) groups one visit's page views. Off in development, and off when the
 * browser sends Global Privacy Control or Do Not Track. Insert-only: visitors can't read rows.
 */
import { config } from './config'

type Kind = 'pageview' | 'event'

const enabled =
  typeof window !== 'undefined' &&
  config.supabase !== null &&
  !config.isDev &&
  !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl &&
  navigator.doNotTrack !== '1'

function sessionId(): string {
  try {
    let id = sessionStorage.getItem('ss-visit')
    if (!id) {
      id = crypto.randomUUID()
      sessionStorage.setItem('ss-visit', id)
    }
    return id
  } catch {
    return crypto.randomUUID()
  }
}

function device(): 'mobile' | 'tablet' | 'desktop' {
  const w = Math.min(window.screen.width, window.screen.height)
  if (w < 600) return 'mobile'
  if (w < 1024 && navigator.maxTouchPoints > 0) return 'tablet'
  return 'desktop'
}

/** External referrer host only (never the full URL, which can carry personal data). */
function referrer(): string {
  try {
    if (!document.referrer) return ''
    const ref = new URL(document.referrer)
    return ref.host === window.location.host ? '' : ref.host.replace(/^www\./, '')
  } catch {
    return ''
  }
}

function utm(key: string): string {
  return new URLSearchParams(window.location.search).get(key)?.slice(0, 100) ?? ''
}

export function recordSiteEvent(kind: Kind, name: string, props: Record<string, string | number | boolean> = {}): void {
  if (!enabled || !config.supabase) return
  const { url, key } = config.supabase
  const body = {
    kind,
    name: name.slice(0, 80),
    path: window.location.pathname.slice(0, 300),
    referrer: kind === 'pageview' ? referrer() : '',
    session_id: sessionId(),
    device: device(),
    language: (navigator.language || '').slice(0, 20),
    timezone: (Intl.DateTimeFormat().resolvedOptions().timeZone || '').slice(0, 60),
    utm_source: utm('utm_source'),
    utm_medium: utm('utm_medium'),
    utm_campaign: utm('utm_campaign'),
    props,
  }
  // Fire and forget: analytics must never slow down or break the page.
  void fetch(`${url.replace(/\/+$/, '')}/rest/v1/site_events`, {
    method: 'POST',
    keepalive: true,
    headers: {
      apikey: key,
      ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}),
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(body),
  }).catch(() => undefined)
}

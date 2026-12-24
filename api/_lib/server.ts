// Shared helpers for the Life Story API routes. Files under api/_lib are not deployed as routes.
import { timingSafeEqual } from 'node:crypto'

export type Subscriber = {
  id: string
  email: string
  status: 'pending' | 'confirmed' | 'unsubscribed'
  confirm_token: string
  unsubscribe_token: string
  confirmation_sent_at: string | null
}

export class ConfigError extends Error {}

const required = (name: string, fallback?: string) => {
  const value = process.env[name] ?? (fallback ? process.env[fallback] : undefined)
  if (!value) throw new ConfigError(`Missing environment variable ${name}`)
  return value
}

export const siteUrl = () => (process.env.SITE_URL ?? 'http://localhost:5173').replace(/\/$/, '')

export const json = (body: unknown, status = 200) => Response.json(body, {
  headers: { 'Cache-Control': 'no-store' },
  status,
})

export const redirect = (path: string) => new Response(null, {
  headers: { 'Cache-Control': 'no-store', Location: `${siteUrl()}${path}` },
  status: 303,
})

export const serverError = (error: unknown) => {
  console.error('[life-story]', error)
  return error instanceof ConfigError
    ? json({ error: 'Subscriptions are still being set up. Please try again soon.' }, 503)
    : json({ error: 'Something went wrong. Please try again.' }, 500)
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const isToken = (value: string | null): value is string => !!value && UUID.test(value)

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const normalizeEmail = (value: unknown) => {
  if (typeof value !== 'string') return null
  const email = value.trim().toLowerCase()
  return email.length <= 254 && EMAIL.test(email) ? email : null
}

export const secretMatches = (provided: string | null, expected: string) => {
  if (!provided) return false
  const a = Buffer.from(provided)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

export const adminSecret = () => required('LIFE_STORY_ADMIN_SECRET')

// --- Supabase (service role, server only) ---------------------------------------------------

export async function db<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = required('SUPABASE_URL', 'VITE_SUPABASE_URL').replace(/\/$/, '')
  const key = required('SUPABASE_SERVICE_ROLE_KEY')
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...init.headers,
    },
  })
  if (!response.ok) throw new Error(`Supabase ${response.status}: ${await response.text()}`)
  return response.status === 204 ? (undefined as T) : await response.json() as T
}

// --- Resend --------------------------------------------------------------------------------

export type OutgoingEmail = {
  to: string
  subject: string
  html: string
  text: string
  headers?: Record<string, string>
}

const fromAddress = () => required('RESEND_FROM')

async function resend(path: string, body: unknown) {
  const response = await fetch(`https://api.resend.com${path}`, {
    body: JSON.stringify(body),
    headers: {
      Authorization: `Bearer ${required('RESEND_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    method: 'POST',
  })
  if (!response.ok) throw new Error(`Resend ${response.status}: ${await response.text()}`)
}

export const sendEmail = (email: OutgoingEmail) => resend('/emails', { from: fromAddress(), ...email })

/** Resend's batch endpoint accepts up to 100 emails per call. */
export async function sendBatch(emails: OutgoingEmail[]) {
  const from = fromAddress()
  for (let i = 0; i < emails.length; i += 100) {
    await resend('/emails/batch', emails.slice(i, i + 100).map((email) => ({ from, ...email })))
  }
}

// --- Email templates -------------------------------------------------------------------------

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')

const layout = (inner: string, footer: string) => `<!doctype html>
<html><body style="margin:0;background:#dff6fc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;color:#063e5f">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden;box-shadow:0 12px 32px rgba(4,87,111,.12)">
        <tr><td style="background:linear-gradient(180deg,#1ba8cd,#7fdcef);padding:28px 32px">
          <p style="margin:0;color:#ffffff;font-size:12px;font-weight:800;letter-spacing:.14em">WAJEEH · LIFE STORY</p>
        </td></tr>
        <tr><td style="padding:28px 32px 8px;font-size:16px;line-height:1.6">${inner}</td></tr>
        <tr><td style="padding:16px 32px 28px;font-size:12px;line-height:1.5;color:#5b8396">${footer}</td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`

const button = (href: string, label: string) =>
  `<p style="margin:24px 0"><a href="${escapeHtml(href)}" style="display:inline-block;background:#f39c1f;color:#ffffff;font-weight:800;text-decoration:none;padding:12px 22px;border-radius:999px">${escapeHtml(label)}</a></p>`

export function confirmationEmail(email: string, confirmToken: string): OutgoingEmail {
  const link = `${siteUrl()}/api/confirm?token=${confirmToken}`
  return {
    to: email,
    subject: 'Confirm your Life Story subscription',
    html: layout(
      `<h1 style="margin:0 0 12px;font-size:24px">One more step ☁️</h1>
       <p style="margin:0">Tap below to confirm you want small updates from my life in your inbox. No spam, just the occasional chapter.</p>
       ${button(link, 'Confirm subscription')}`,
      `If you didn't sign up at ${escapeHtml(siteUrl())}, you can ignore this email and you won't hear from me.`,
    ),
    text: `Confirm your Life Story subscription:\n${link}\n\nIf you didn't sign up, ignore this email.`,
  }
}

export function updateEmail(
  email: string,
  unsubscribeToken: string | null,
  update: { subject: string, message: string, link: string },
): OutgoingEmail {
  const unsubscribePage = unsubscribeToken ? `${siteUrl()}/life-story/?unsubscribe=${unsubscribeToken}` : `${siteUrl()}/life-story/`
  const oneClick = unsubscribeToken ? `${siteUrl()}/api/unsubscribe?token=${unsubscribeToken}` : null
  const paragraphs = update.message.trim().split(/\n\s*\n/)
  return {
    to: email,
    subject: update.subject,
    html: layout(
      `<h1 style="margin:0 0 12px;font-size:24px">${escapeHtml(update.subject)}</h1>
       ${paragraphs.map((p) => `<p style="margin:0 0 14px">${escapeHtml(p).replace(/\n/g, '<br>')}</p>`).join('')}
       ${button(update.link, 'Read the full story')}`,
      `You're getting this because you subscribed to my Life Story. <a href="${escapeHtml(unsubscribePage)}" style="color:#5b8396">Unsubscribe</a>`,
    ),
    text: `${update.subject}\n\n${update.message.trim()}\n\nRead the full story: ${update.link}\n\nUnsubscribe: ${unsubscribePage}`,
    headers: oneClick
      ? { 'List-Unsubscribe': `<${oneClick}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' }
      : undefined,
  }
}

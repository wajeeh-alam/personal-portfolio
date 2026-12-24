import { confirmationEmail, db, json, normalizeEmail, sendEmail, serverError, type Subscriber } from './_lib/server.js'

const RESEND_COOLDOWN_MS = 10 * 60 * 1000
const OK = { ok: true, message: 'Check your inbox to confirm your subscription.' }

export async function POST(request: Request) {
  let body: { email?: unknown, company?: unknown }
  try {
    body = await request.json() as typeof body
  } catch {
    return json({ error: 'Invalid request.' }, 400)
  }

  // Honeypot field that real visitors never see. Pretend it worked.
  if (typeof body.company === 'string' && body.company.trim()) return json(OK)

  const email = normalizeEmail(body.email)
  if (!email) return json({ error: 'Please enter a valid email address.' }, 400)

  try {
    const [existing] = await db<Subscriber[]>(`life_story_subscribers?email=eq.${encodeURIComponent(email)}&select=*&limit=1`)

    // Same response whether or not the address is already on the list, so the form can't be used to probe it.
    if (existing?.status === 'confirmed') return json(OK)
    if (existing?.status === 'pending' && existing.confirmation_sent_at
      && Date.now() - Date.parse(existing.confirmation_sent_at) < RESEND_COOLDOWN_MS) return json(OK)

    const now = new Date().toISOString()
    const [subscriber] = existing
      ? await db<Subscriber[]>(`life_story_subscribers?id=eq.${existing.id}`, {
        body: JSON.stringify({ confirm_token: crypto.randomUUID(), confirmation_sent_at: now, status: 'pending' }),
        method: 'PATCH',
      })
      : await db<Subscriber[]>('life_story_subscribers', {
        body: JSON.stringify({ confirmation_sent_at: now, email }),
        method: 'POST',
      })

    await sendEmail(confirmationEmail(email, subscriber.confirm_token))
    return json(OK)
  } catch (error) {
    return serverError(error)
  }
}

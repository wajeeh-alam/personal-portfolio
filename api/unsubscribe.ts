import { db, isToken, json, redirect, serverError, type Subscriber } from './_lib/server.js'

// GET (a click on the email's link) only opens the page, which asks before unsubscribing,
// so link scanners in inboxes can't unsubscribe people by prefetching it.
export function GET(request: Request) {
  const token = new URL(request.url).searchParams.get('token')
  return redirect(isToken(token) ? `/life-story/?unsubscribe=${token}` : '/life-story/')
}

// POST is used by the page's button and by mail apps' one-click unsubscribe (RFC 8058).
export async function POST(request: Request) {
  let token = new URL(request.url).searchParams.get('token')
  if (!token && request.headers.get('content-type')?.includes('application/json')) {
    try {
      token = ((await request.json()) as { token?: string }).token ?? null
    } catch {
      token = null
    }
  }
  if (!isToken(token)) return json({ error: 'That unsubscribe link is not valid.' }, 400)

  try {
    await db<Subscriber[]>(`life_story_subscribers?unsubscribe_token=eq.${token}&status=neq.unsubscribed`, {
      body: JSON.stringify({ status: 'unsubscribed', unsubscribed_at: new Date().toISOString() }),
      method: 'PATCH',
    })
    return json({ ok: true })
  } catch (error) {
    return serverError(error)
  }
}

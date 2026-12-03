import { db, isToken, redirect, type Subscriber } from './_lib/server.js'

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get('token')
  if (!isToken(token)) return redirect('/life-story/?subscribed=invalid')

  try {
    const now = new Date().toISOString()
    const updated = await db<Subscriber[]>(`life_story_subscribers?confirm_token=eq.${token}&status=eq.pending`, {
      body: JSON.stringify({ confirmed_at: now, status: 'confirmed' }),
      method: 'PATCH',
    })
    if (updated.length) return redirect('/life-story/?subscribed=1')

    // Clicking the link twice is fine; anything else is a stale or unknown link.
    const [existing] = await db<Subscriber[]>(`life_story_subscribers?confirm_token=eq.${token}&select=status&limit=1`)
    return redirect(existing?.status === 'confirmed' ? '/life-story/?subscribed=1' : '/life-story/?subscribed=invalid')
  } catch (error) {
    console.error('[life-story]', error)
    return redirect('/life-story/?subscribed=error')
  }
}

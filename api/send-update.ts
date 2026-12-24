import {
  adminSecret,
  db,
  json,
  normalizeEmail,
  secretMatches,
  sendBatch,
  serverError,
  siteUrl,
  updateEmail,
  type Subscriber,
} from './_lib/server.js'

type UpdateRequest = {
  subject?: unknown
  message?: unknown
  link?: unknown
  /** Send only to this address (with a dummy unsubscribe link) to preview the email. */
  testTo?: unknown
}

export async function POST(request: Request) {
  try {
    const provided = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? null
    if (!secretMatches(provided, adminSecret())) return json({ error: 'Unauthorized.' }, 401)

    const body = await request.json() as UpdateRequest
    if (typeof body.subject !== 'string' || !body.subject.trim()
      || typeof body.message !== 'string' || !body.message.trim()) {
      return json({ error: 'subject and message are required.' }, 400)
    }

    const update = {
      subject: body.subject.trim(),
      message: body.message,
      link: typeof body.link === 'string' && body.link.startsWith('http') ? body.link : `${siteUrl()}/life-story/`,
    }

    if (body.testTo !== undefined) {
      const testTo = normalizeEmail(body.testTo)
      if (!testTo) return json({ error: 'testTo must be a valid email.' }, 400)
      await sendBatch([updateEmail(testTo, null, update)])
      return json({ ok: true, sent: 1, test: true })
    }

    const subscribers: Pick<Subscriber, 'email' | 'unsubscribe_token'>[] = []
    for (let offset = 0; ; offset += 1000) {
      const page = await db<Pick<Subscriber, 'email' | 'unsubscribe_token'>[]>(
        `life_story_subscribers?status=eq.confirmed&select=email,unsubscribe_token&order=created_at&limit=1000&offset=${offset}`,
      )
      subscribers.push(...page)
      if (page.length < 1000) break
    }

    await sendBatch(subscribers.map((s) => updateEmail(s.email, s.unsubscribe_token, update)))
    return json({ ok: true, sent: subscribers.length })
  } catch (error) {
    return serverError(error)
  }
}

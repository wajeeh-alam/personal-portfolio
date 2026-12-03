import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import radar from '../../assets/images/dragonball_radar.png'

function CountUp({ value }: { value: number }) {
  const motionValue = useMotionValue(0)
  const rounded = useTransform(motionValue, (latest) => Math.round(latest).toLocaleString())
  useEffect(() => {
    const controls = animate(motionValue, value, { duration: 1.4, ease: 'easeOut' })
    return () => controls.stop()
  }, [motionValue, value])
  return <motion.strong>{rounded}</motion.strong>
}

type Status = { kind: 'idle' | 'sending' } | { kind: 'success' | 'error', message: string }

export function SubscribeCard({ count, compact = false }: { count: number | null, compact?: boolean }) {
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setStatus({ kind: 'sending' })
    try {
      const response = await fetch('/api/subscribe', {
        body: JSON.stringify({ company, email }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      })
      const result = await response.json().catch(() => ({})) as { message?: string, error?: string }
      if (response.ok) {
        setStatus({ kind: 'success', message: result.message ?? 'Check your inbox to confirm.' })
        setEmail('')
      } else {
        setStatus({ kind: 'error', message: result.error ?? 'Could not subscribe right now. Please try again.' })
      }
    } catch {
      setStatus({ kind: 'error', message: 'Could not reach the server. Please try again.' })
    }
  }

  return (
    <div className={`subscribe-card${compact ? ' subscribe-card-compact' : ''}`}>
      <div className="subscribe-head">
        <img alt="" aria-hidden="true" className="subscribe-radar" src={radar} />
        <div>
          <p className="subscribe-kicker">GET THE NEXT CHAPTER</p>
          <p className="subscribe-count" aria-live="polite">
            {count === null
              ? 'Small updates from my life, straight to your inbox.'
              : count === 0
                ? <>Be the <strong>first</strong> to subscribe.</>
                : <><CountUp value={count} /> {count === 1 ? 'person' : 'people'} subscribed</>}
          </p>
        </div>
      </div>
      {status.kind === 'success' ? (
        <p className="subscribe-success" role="status">☁️ {status.message}</p>
      ) : (
        <form className="subscribe-form" onSubmit={submit}>
          <label className="visually-hidden" htmlFor={compact ? 'subscribe-email-footer' : 'subscribe-email'}>Email address</label>
          <input
            autoComplete="email"
            id={compact ? 'subscribe-email-footer' : 'subscribe-email'}
            inputMode="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@email.com"
            required
            type="email"
            value={email}
          />
          <input
            aria-hidden="true"
            autoComplete="off"
            className="subscribe-honeypot"
            name="company"
            onChange={(event) => setCompany(event.target.value)}
            tabIndex={-1}
            value={company}
          />
          <button disabled={status.kind === 'sending'} type="submit">
            {status.kind === 'sending' ? 'Sending…' : 'Subscribe'}
          </button>
        </form>
      )}
      {status.kind === 'error' && <p className="subscribe-error" role="alert">{status.message}</p>}
      <p className="subscribe-fine">No spam. Unsubscribe from any email in one click.</p>
    </div>
  )
}

/** Handles the ?subscribed= and ?unsubscribe= links that emails send people back with. */
export function EmailLinkBanner() {
  const [params] = useState(() => new URLSearchParams(window.location.search))
  const subscribed = params.get('subscribed')
  const unsubscribeToken = params.get('unsubscribe')
  const [unsubscribeState, setUnsubscribeState] = useState<'ask' | 'working' | 'done' | 'error'>('ask')
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (subscribed || unsubscribeToken) window.history.replaceState(null, '', window.location.pathname)
  }, [subscribed, unsubscribeToken])

  if (dismissed || (!subscribed && !unsubscribeToken)) return null

  const unsubscribe = async () => {
    setUnsubscribeState('working')
    try {
      const response = await fetch('/api/unsubscribe', {
        body: JSON.stringify({ token: unsubscribeToken }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      })
      setUnsubscribeState(response.ok ? 'done' : 'error')
    } catch {
      setUnsubscribeState('error')
    }
  }

  let message: ReactNode
  if (unsubscribeToken) {
    message = unsubscribeState === 'done'
      ? "You're unsubscribed. Thanks for following along."
      : unsubscribeState === 'error'
        ? 'Could not unsubscribe. The link may be invalid; please try again.'
        : <>Stop getting Life Story emails? <button disabled={unsubscribeState === 'working'} onClick={unsubscribe} type="button">{unsubscribeState === 'working' ? 'Unsubscribing…' : 'Unsubscribe'}</button></>
  } else if (subscribed === '1') {
    message = "You're subscribed! You'll get an email when a new chapter drops."
  } else if (subscribed === 'invalid') {
    message = 'That confirmation link has expired or was already used. Try subscribing again.'
  } else {
    message = 'Something went wrong confirming your subscription. Please try again.'
  }

  return (
    <motion.div animate={{ opacity: 1, y: 0 }} className="email-banner" initial={{ opacity: 0, y: -12 }} role="status" transition={{ delay: 2.3 }}>
      <p>{message}</p>
      <button aria-label="Dismiss" className="email-banner-close" onClick={() => setDismissed(true)} type="button">×</button>
    </motion.div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import radar from '../../assets/images/dragonball_radar.png'

const getSupabaseConfig = () => {
  const url = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY

  return url && key ? { key, url } : null
}

export function LikeButton() {
  const [likes, setLikes] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [pings, setPings] = useState(0)
  const supabase = useMemo(getSupabaseConfig, [])

  useEffect(() => {
    if (!supabase) return
    const load = async () => {
      try {
        const response = await fetch(`${supabase.url}/rest/v1/page_likes?slug=eq.portfolio&select=like_count&limit=1`, {
          headers: { apikey: supabase.key, Authorization: `Bearer ${supabase.key}` },
        })
        if (!response.ok) return
        const rows = await response.json() as Array<{ like_count: number }>
        setLikes((current) => Math.max(current ?? 0, rows[0]?.like_count ?? 0))
      } catch {
        // The button reports a clear error if the visitor tries to like while offline.
      }
    }
    void load()
  }, [supabase])

  const like = async () => {
    setPings((n) => n + 1)
    if (!supabase) {
      setError('Likes are being set up. Please try again shortly.')
      return
    }
    setError('')
    try {
      const response = await fetch(`${supabase.url}/rest/v1/rpc/increment_portfolio_likes`, {
        body: JSON.stringify({}),
        headers: { apikey: supabase.key, Authorization: `Bearer ${supabase.key}`, 'Content-Type': 'application/json' },
        method: 'POST',
      })
      if (!response.ok) {
        setError('Could not save that like. Please try again.')
        return
      }
      const updated = await response.json() as number
      setLikes((current) => Math.max(current ?? 0, updated))
    } catch {
      setError('Could not reach the likes service. Please try again.')
    }
  }

  return (
    <span className="like">
      <button aria-label={likes === null ? 'Like my portfolio' : `Like my portfolio. ${likes} likes so far.`} className="btn btn-quiet" data-counted={likes !== null} onClick={like} type="button">
        <span className="like-radar">
          <img alt="" src={radar} />
          {pings > 0 && <i key={pings} />}
        </span>
        <span>Like<span className="like-rest"> my portfolio</span></span>
        {likes !== null && <strong className="like-count" key={likes}>{likes}</strong>}
      </button>
      {error && <span className="like-error" role="alert">{error}</span>}
    </span>
  )
}

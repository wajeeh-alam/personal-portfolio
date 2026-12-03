import { useEffect, useState } from 'react'

const supabaseConfig = () => {
  const url = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY
  return url && key ? { key, url } : null
}

export function useSubscriberCount() {
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    const supabase = supabaseConfig()
    if (!supabase) return
    const controller = new AbortController()
    fetch(`${supabase.url}/rest/v1/rpc/life_story_subscriber_count`, {
      body: '{}',
      headers: { apikey: supabase.key, Authorization: `Bearer ${supabase.key}`, 'Content-Type': 'application/json' },
      method: 'POST',
      signal: controller.signal,
    })
      .then((response) => response.ok ? response.json() as Promise<number> : null)
      .then((value) => { if (typeof value === 'number') setCount(value) })
      .catch(() => { /* Counter stays hidden if the count can't load. */ })
    return () => controller.abort()
  }, [])

  return count
}

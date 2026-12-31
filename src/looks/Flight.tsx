import { useEffect, useRef, useState } from 'react'
import { Panel } from '../components/Panel'
import { sections } from '../data/sections'
import { BallNav } from '../stage/BallNav'
import { Rider } from '../stage/Rider'
import { flatten, mixPalette, onFrame, palettes, playOpening, powerUp, reduced, smooth, stage } from '../stage/stage'

type Pose = { x: number; y: number; s: number; calm: [number, number, number, number]; sea: number }
const L: Pose['calm'] = [0.24, 0.5, 0.34, 0.6], RIGHT: Pose['calm'] = [0.74, 0.5, 0.34, 0.6]
const tones = ['light', 'light', 'light', 'dark', 'dark', 'dark', 'dark']
const sides = ['left', 'right', 'left', 'left', 'right', 'left', 'left']
const skies = [palettes.morning, palettes.noon, palettes.gold, palettes.sunset, palettes.dusk, palettes.night, palettes.wish].map(flatten)
const poses: Pose[] = [
  { x: 0.71, y: 0.47, s: 1.06, calm: L, sea: 0.12 },
  { x: 0.24, y: 0.52, s: 1.1, calm: RIGHT, sea: 0.13 },
  { x: 0.77, y: 0.44, s: 1, calm: L, sea: 0.13 },
  { x: 0.8, y: 0.56, s: 0.95, calm: L, sea: 0.13 },
  { x: 0.23, y: 0.46, s: 1, calm: RIGHT, sea: 0.12 },
  { x: 0.79, y: 0.48, s: 1.05, calm: L, sea: 0.1 },
  { x: 0.7, y: 0.45, s: 1.2, calm: L, sea: 0.06 },
]
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** One flight from morning to night. The scroll flies him, every section hands over its ball, and at the end the seven light the sky. */
export function Flight() {
  const refs = useRef<Array<HTMLElement | null>>([])
  const [active, setActive] = useState(0)
  const [reached, setReached] = useState(0)
  const gather = useRef(0)
  const ring = useRef(0)
  /** the section a menu click is flying to, until he arrives or the visitor scrolls */
  const goal = useRef(-1)

  useEffect(() => {
    stage.cruise = 0.09
    let tops: number[] = [], ends: number[] = [], bottom = 0, lastY = scrollY, current = -1
    const measure = () => {
      tops = refs.current.map((el) => el!.offsetTop)
      const last = refs.current[refs.current.length - 1]!
      bottom = last.offsetTop + last.offsetHeight
      // where the words of each section stop, from its top
      ends = refs.current.map((el) => { const words = el!.firstElementChild!.lastElementChild as HTMLElement; return words.offsetTop + words.offsetHeight })
    }
    measure()
    const watch = new ResizeObserver(measure)
    refs.current.forEach((el) => { watch.observe(el!); watch.observe(el!.firstElementChild!) })
    const close = playOpening()
    const letGo = () => { goal.current = -1 }
    const inputs = ['wheel', 'touchmove', 'keydown']
    inputs.forEach((type) => addEventListener(type, letGo, { passive: true }))
    let stalled = 0
    /** Stacked layout: he takes the room under the words, and flies out of the way when there is none. */
    const under = (i: number, y: number) => {
      const w = stage.width, h = stage.height
      if (!i || i === tops.length - 1) {
        const top = i ? tops[i] + ends[i] - (bottom - h) : ends[i], room = h - (i ? 40 : 8) - top, s = clamp(Math.min((room - 44) / 394, (w / 2 - 30) / 262), 0.34, 0.95)
        return { x: w / 2, y: top + 24 + 190 * s + Math.max(0, (room - 394 * s - 44) / 2), s }
      }
      const top = Math.max(100, tops[i] + ends[i] - y), room = h - top, s = clamp(room / 560, 0.38, Math.min(0.8, w / 620))
      return room > 160 ? { x: w * 0.62, y: top + room / 2, s } : { x: w + 190 * s, y: h - 90, s }
    }
    const stop = onFrame((dt) => {
      const h = stage.height, y = scrollY, narrow = stage.stacked
      // how far the border into the next section has crossed the window, 0..1
      let from = 0, t = 0
      for (let i = 1; i < tops.length; i++) { const k = 1 - (tops[i] - y) / h; if (k >= 1) from = i; else if (k > 0) { t = k; break } }
      const to = Math.min(from + 1, tops.length - 1), e = smooth(0.24, 0.6, t)
      stage.paletteTarget = mixPalette(skies[from], skies[to], e)
      const a = poses[from], b = poses[to], fit = Math.min(1.15, stage.width / 1440, h / 800) * (stage.width < 1000 ? 0.9 : 1)
      stage.sea = mix(a.sea, b.sea, e) * (narrow ? 0.25 : h < 500 ? 0.4 : 1)
      stage.calm = narrow ? [0.5, 0.5, 0.9, 0.5] : a.calm.map((v, i) => mix(v, b.calm[i], e))
      const end = smooth(tops.length - 1.6, tops.length - 1.05, from + e)
      if (narrow) {
        const p = under(from, y), q = under(to, y)
        stage.heroTarget = { x: mix(p.x, q.x, e), y: mix(p.y, q.y, e), s: mix(p.s, q.s, e) }
      } else stage.heroTarget = { x: stage.width * mix(a.x, b.x, e), y: h * mix(a.y, b.y, e) + 10, s: mix(a.s, b.s, e) * fit }
      if (dt && !reduced()) stage.boost = Math.max(stage.boost, Math.min(1.5, Math.abs(y - lastY) / h / dt * 0.42))
      // browsers sometimes drop a smooth scroll half way: ask again
      if (goal.current >= 0) {
        if (Math.abs(y - tops[goal.current]) < 2) goal.current = -1
        else if ((stalled = y === lastY ? stalled + dt : 0) > 0.3) { stalled = 0; scrollTo({ top: tops[goal.current], behavior: reduced() ? 'auto' : 'smooth' }) }
      }
      lastY = y
      gather.current = Math.max(end, from ? 0 : 1 - smooth(0.04, 0.46, t))
      // the ring only sways, so no ball ever hides behind him, and it stops under the hand
      if (!reduced() && !document.querySelector('.ball:hover')) ring.current += dt
      refs.current.forEach((el, i) => {
        const shown = i === from ? narrow ? 1 - smooth(0.34, 0.56, t) : 1 - smooth(0.2, 0.42, t) : i === to ? smooth(0.5, 0.74, t) : 0
        const inner = el!.firstElementChild as HTMLElement
        inner.style.opacity = shown.toFixed(3)
        // words leave under the header instead of running through it
        const header = narrow ? 100 : h < 500 ? 88 : h < 760 ? 104 : 116
        // no header while the balls are around him: on the first screen, and again at the end
        const cut = y + (i ? mix(header, narrow ? 0 : Math.min(header, 60), end) : Math.min(header, y * 1.5)) - (el!.offsetTop + inner.offsetTop)
        inner.style.maskImage = shown && cut > 0 ? `linear-gradient(transparent ${cut}px, #000 ${cut + 16}px)` : ''
        inner.style.visibility = shown < 0.01 ? 'hidden' : 'visible'
      })
      const now = t > 0.5 ? to : from
      if (now !== current) { current = now; setActive(now); setReached((r) => Math.max(r, now)) }
    })
    return () => { close(); watch.disconnect(); stop(); inputs.forEach((type) => removeEventListener(type, letGo)) }
  }, [])

  const go = (i: number) => {
    if (!i && scrollY < 2) return powerUp()
    goal.current = i; scrollTo({ top: refs.current[i]!.offsetTop, behavior: reduced() ? 'auto' : 'smooth' }) }

  const place = (i: number) => {
    const { stacked, width, height } = stage, on = i === active
    // three menus: a row of named balls, or on small screens a tight row that only names the current one
    const small = width < 600, tight = !stacked && width < 1000, away = Math.sign(i - active) * 5
    const dock = stacked
      ? { x: width / 2 + (i - 3) * (small ? Math.min(46, (width - 56) / 7) : 72) + away, y: 46, s: (small ? (on ? 46.5 : 31) : on ? 62 : 46.5) / 102 }
      : tight
        ? { x: width - 58 - (6 - i) * 50 + away, y: height < 500 ? 36 : 48, s: (on ? 46.5 : 31) / 102 }
        : { x: width - 48 - 40 - (6 - i) * 98, y: height < 760 ? 48 : 58, s: (i <= reached ? 62 : 46.5) / 102 }
    const g = smooth(0, 1, gather.current * 1.5 - i * 0.07)
    if (!g) return { ...dock, layer: 'menu' as const }
    const a = (i / 7) * Math.PI * 2 - 0.225 + Math.sin(ring.current * 0.6) * 0.11, depth = Math.sin(a), { x, y, s } = stage.hero, rx = (stacked ? 262 : 325) * s
    return { x: mix(dock.x, x + Math.cos(a) * rx, g), y: mix(dock.y, y + 60 * s + depth * rx * 0.36, g), s: mix(dock.s, (0.85 + depth * 0.25) * s * 0.85, g), layer: g < 0.35 ? 'menu' as const : g < 0.7 || depth > 0 ? 'front' as const : 'back' as const }
  }

  return (
    <main className={`look look-flight tone-${tones[active]}`} data-end={active === sections.length - 1} data-home={!active}>
      <a className="mark" data-on={active > 0} href="#about" onClick={(e) => { e.preventDefault(); go(0) }} tabIndex={active > 0 ? 0 : -1}>WAJEEH</a>
      <Rider />
      <BallNav active={active} collected={(i) => i <= reached} className="docked" onSelect={go} place={place} />
      {sections.map((section, i) => (
        <section aria-labelledby={`${section.id}-title`} className={`leg leg-${sides[i]} tone-${tones[i]}`} id={section.id} key={section.id} ref={(el) => { refs.current[i] = el }}>
          <div className={`panel panel-${section.id}`}><Panel id={section.id} /></div>
          {i === sections.length - 1 && <footer>© 2027 Wajeeh Alam</footer>}
        </section>
      ))}
    </main>
  )
}

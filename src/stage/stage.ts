/** One clock and one set of damped values drive the sky, the rider, the balls and the particles. */
export type Palette = {
  /** top, mid, low sky, then cloud lit, body, shade, deep, then the light itself */
  colors: string[]
  light: [x: number, y: number, radius: number]
  stars: number
}

export const palettes = {
  morning: { colors: ['#148ebd', '#36aed2', '#b4ebf3', '#ffffff', '#cfeff7', '#96d6e9', '#66bbd8', '#ffe45c'], light: [0.9, 0.68, 0.09], stars: 0 },
  noon: { colors: ['#2aa6d6', '#6fcde6', '#d3f4f6', '#ffffff', '#d6f1f8', '#a3daeb', '#74c2dc', '#ffe45c'], light: [0.44, 0.74, 0.08], stars: 0 },
  gold: { colors: ['#5fb4cc', '#a9d6cf', '#ffe3a3', '#fffaf0', '#ffe9bf', '#f0bd92', '#d59a88', '#ffdf4d'], light: [0.6, 0.6, 0.1], stars: 0 },
  sunset: { colors: ['#35265f', '#8c3866', '#f58a55', '#ffdca2', '#ee8468', '#a84a74', '#613570', '#ffc53d'], light: [0.72, 0.36, 0.13], stars: 0.15 },
  dusk: { colors: ['#161a45', '#3a3176', '#96527f', '#d6a0bd', '#80599a', '#4d3d82', '#2f2a66', '#ffd9c0'], light: [0.8, 0.3, 0.07], stars: 0.6 },
  night: { colors: ['#050a22', '#0e1e46', '#274476', '#a5c0e2', '#4b6aa1', '#2a437c', '#192a59', '#eef3ff'], light: [0.78, 0.8, 0.055], stars: 1 },
  wish: { colors: ['#040818', '#0c1838', '#33304f', '#ffd66f', '#b57a4b', '#4d3e62', '#1f264f', '#ffc247'], light: [0.5, 0.55, 0], stars: 1 },
} satisfies Record<string, Palette>

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
export const flatten = (p: Palette) => [...p.colors.flatMap(rgb), ...p.light, p.stars]
export const damp = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-dt * rate))
export const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
export const mixPalette = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t)

/** the grid the small effects are drawn on */
export const PIXEL = 3
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Words above, Goku below: phones and upright tablets. The css uses the same line. */
const stacked = matchMedia('(max-width: 599px), (max-width: 899px) and (orientation: portrait)')

export const stage = {
  stacked: stacked.matches,
  time: 0,
  width: innerWidth,
  height: innerHeight,
  /** distance flown, in window heights */
  travel: 0,
  speed: 0.05,
  cruise: 0.05,
  boost: 0,
  paletteTarget: flatten(palettes.morning),
  palette: flatten(palettes.morning),
  /** where the clouds fade back so words can be read: centre x, y and radii, 0..1 */
  calm: [0.2, 0.5, 0.3, 0.5],
  sea: 0.16,
  pointer: { x: -9, y: -9, push: 0, on: false },
  /** rider target and damped position, px */
  heroTarget: { x: 0, y: 0, s: 1 },
  hero: { x: -400, y: innerHeight * 0.4, s: 1, vx: 0, vy: 0 },
  /** seconds of power left, and the smooth 0..1 strength everything about the power-up is drawn from */
  charge: 0,
  power: 0,
  /** px from the bottom left */
  shock: { x: 0, y: 0, age: 9 },
}

type Frame = (dt: number) => void
const frames = new Set<Frame>()
let handle = 0
let last = 0

function tick(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  const still = reduced()
  if (!still) stage.time += dt
  stage.boost *= Math.exp(-dt * 2.4)
  stage.speed = still ? 0 : damp(stage.speed, stage.cruise + stage.boost, 7, dt)
  stage.travel += stage.speed * dt
  stage.charge = Math.max(0, stage.charge - dt)
  stage.power = damp(stage.power, stage.charge > 0 ? 1 : 0, stage.charge > 0 ? 9 : 3.2, dt)
  stage.shock.age += dt
  stage.pointer.push = damp(stage.pointer.push, stage.pointer.on && !still ? 1 : 0, 5, dt)
  for (let i = 0; i < stage.palette.length; i++) stage.palette[i] = damp(stage.palette[i], stage.paletteTarget[i], still ? 30 : 5, dt)
  const { hero, heroTarget: to } = stage
  if (still) Object.assign(hero, to, { vx: 0, vy: 0 })
  else {
    // a slightly under-damped spring: he overshoots a little and settles
    hero.vx += ((to.x - hero.x) * 26 - hero.vx * 8.4) * dt
    hero.vy += ((to.y - hero.y) * 26 - hero.vy * 8.4) * dt
    hero.x += hero.vx * dt
    hero.y += hero.vy * dt
    hero.s = damp(hero.s, to.s, 4.5, dt)
  }
  frames.forEach((f) => f(dt))
  handle = requestAnimationFrame(tick)
}

export function onFrame(f: Frame) {
  frames.add(f)
  if (frames.size === 1) { last = performance.now(); handle = requestAnimationFrame(tick) }
  return () => { frames.delete(f); if (!frames.size) cancelAnimationFrame(handle) }
}

export function powerUp() {
  if (reduced()) return
  stage.charge = 1.5
  stage.boost = Math.max(stage.boost, 0.3)
  stage.shock = { x: stage.hero.x, y: stage.height - stage.hero.y, age: 0 }
}

let seen = false
try { seen = !!sessionStorage.getItem('opened'); sessionStorage.setItem('opened', '1') } catch { /* private window: play it */ }

/** true from the second page load of a visit on */
export const openedBefore = seen

/** The opening plays once per visit, and any input ends it. */
export function playOpening() {
  const root = document.documentElement
  const end = () => { root.dataset.opened = 'true'; window.clearTimeout(timer) }
  const timer = window.setTimeout(() => { powerUp(); end() }, seen ? 1e9 : 900)
  if (seen) {
    end()
    requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(stage.hero, stage.heroTarget)))
  }
  const events = ['wheel', 'touchstart', 'pointerdown', 'keydown']
  events.forEach((type) => addEventListener(type, end, { once: true, passive: true }))
  return () => { window.clearTimeout(timer); events.forEach((type) => removeEventListener(type, end)) }
}

addEventListener('resize', () => { stage.width = innerWidth; stage.height = innerHeight; stage.stacked = stacked.matches })
addEventListener('pointermove', (e) => { stage.pointer.x = e.clientX / innerWidth; stage.pointer.y = 1 - e.clientY / innerHeight; stage.pointer.on = e.pointerType === 'mouse' }, { passive: true })
document.addEventListener('pointerleave', () => { stage.pointer.on = false })

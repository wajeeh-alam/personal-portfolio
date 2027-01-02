import { useEffect, useRef } from 'react'
import { sections } from '../data/sections'
import { onFrame, reduced } from './stage'

const N = 31
const small = ['..x..', 'xxxxx', '.xxx.', '.x.x.']
const large = ['...x...', '...x...', 'xxxxxxx', '.xxxxx.', '..xxx..', '.xx.xx.', '.x...x.']
const tones: Array<[number, string]> = [[0.88, '#ffdf5a'], [0.42, '#ffb01f'], [0.02, '#f98a12'], [-9, '#d65f0a']]
/** star centres on a 23 grid, from the middle */
const spots: Array<Array<[number, number]>> = [
  [[0, 0]], [[-3, -2], [3, 2]], [[0, -4], [-4, 3], [4, 3]], [[-3, -3], [3, -3], [-3, 3], [3, 3]],
  [[-4, -4], [4, -4], [0, 0], [-4, 4], [4, 4]], [[-3, -5], [3, -5], [-5, 0], [5, 0], [-3, 5], [3, 5]],
  [[0, 0], [-3, -5], [3, -5], [-6, 0], [6, 0], [-3, 5], [3, 5]],
]
/** Flat tones and a dark line, drawn on Goku's kind of pixels. */
function drawBall(index: number) {
  const c = document.createElement('canvas'), ctx = c.getContext('2d')!, mid = (N - 1) / 2, r = N / 2
  c.width = c.height = N
  const inside = (x: number, y: number) => (x - mid) ** 2 + (y - mid) ** 2 < (r - 0.15) ** 2
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!inside(x, y)) continue
    const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)
    const dx = (x - mid) / r, dy = (y - mid) / r, light = -dx * 0.5 - dy * 0.62 + Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)) * 0.6
    ctx.fillStyle = edge ? '#3d1a04' : tones.find(([from]) => light > from)![1]
    ctx.fillRect(x, y, 1, 1)
  }
  ctx.fillStyle = '#fff'
  ctx.fillRect(8, 5, 5, 2); ctx.fillRect(6, 7, 3, 2); ctx.fillRect(5, 9, 2, 2)
  ctx.fillStyle = '#c01818'
  const shape = index ? small : large
  for (const [sx, sy] of spots[index]) shape.forEach((row, y) => [...row].forEach((v, x) => {
    if (v === 'x') ctx.fillRect(Math.round(mid + sx * 1.4) - (row.length >> 1) + x, Math.round(mid + sy * 1.4) - (shape.length >> 1) + y, 1, 1)
  }))
  return c.toDataURL()
}
let sprites: string[] | null = null
const ballSprites = () => (sprites ??= sections.map((_, i) => drawBall(i)))

export type Spot = { x: number; y: number; s: number; /** in front of him, behind him, or above everything as the menu */ layer: 'front' | 'back' | 'menu' }
type Props = {
  active: number
  className?: string
  /** where ball i belongs right now, in px */
  place: (index: number) => Spot
  onSelect: (index: number) => void
  collected?: (index: number) => boolean
}

export function BallNav({ active, className = '', collected, onSelect, place }: Props) {
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const placeRef = useRef(place)
  placeRef.current = place
  useEffect(() => {
    const at = sections.map(() => ({ x: 0, y: 0, s: 0, vx: 0, vy: 0, set: false }))
    return onFrame((dt) => refs.current.forEach((el, i) => {
      if (!el) return
      const to = placeRef.current(i), b = at[i]
      if (!b.set || reduced()) Object.assign(b, { x: to.x, y: to.y, s: to.s, vx: 0, vy: 0, set: true })
      b.vx += ((to.x - b.x) * 190 - b.vx * 24) * dt; b.vy += ((to.y - b.y) * 190 - b.vy * 24) * dt
      b.x += b.vx * dt; b.y += b.vy * dt; b.s += (to.s - b.s) * (1 - Math.exp(-dt * 12))
      el.style.transform = `translate3d(${b.x}px,${b.y}px,0) translate(-50%,-50%)`
      el.style.setProperty('--s', b.s.toFixed(3))
      el.style.zIndex = to.layer === 'menu' ? '9' : to.layer === 'front' ? '6' : '2'
    }))
  }, [])
  return (
    <nav aria-label="Portfolio sections" className={`balls ${className}`}>
      {sections.map((section, i) => (
        <button aria-current={i === active ? 'true' : undefined} aria-label={section.label} className="ball" data-collected={collected ? collected(i) : true} key={section.id} onClick={() => onSelect(i)} ref={(el) => { refs.current[i] = el }} type="button">
          <span className="ball-body" key={collected?.(i) ? 'on' : 'off'}><img alt="" draggable={false} src={ballSprites()[i]} /></span>
          <span className="ball-label">{section.label}</span>
        </button>
      ))}
    </nav>
  )
}

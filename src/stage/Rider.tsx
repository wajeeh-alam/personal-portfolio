import { useEffect, useRef } from 'react'
import goku from '../../assets/images/Goku_SSJ_Drawing.png'
import nimbus from '../../assets/images/flying_nimbus.png'
import { link, square } from './gl'
import { auraFragment, auraVertex } from './shader'
import { PIXEL, onFrame, powerUp, reduced, stage } from './stage'

type Bit = { x: number; y: number; vx: number; vy: number; r: number; age: number; life: number; kind: 'ki' | 'line' }
/** the golden ribbon the Nimbus leaves: rim, body, light */
const ribbon: Array<[number, string]> = [[1, '#e0a31a'], [0.72, '#ffd62e'], [0.34, '#fff2a0']]
const kiTones = ['#ffffff', '#ffe066', '#ff9d1c']

const FLAME = 150

/** How far every flame pixel is from the two sprites, 0..24, kept in the alpha channel. */
function outline(body: HTMLImageElement, cloud: HTMLImageElement) {
  const c = document.createElement('canvas'), ctx = c.getContext('2d', { willReadFrequently: true })!
  c.width = c.height = FLAME
  // where the css puts them inside the 600px flame, on its 4px grid
  ctx.drawImage(body, 54, 51, 42, 73)
  const marks = ctx.getImageData(0, 0, FLAME, FLAME)
  // the little red strokes around his hair are not part of him
  for (let i = 0; i < marks.data.length; i += 4) if (marks.data[i] > 220 && marks.data[i + 1] < 125 && marks.data[i + 2] < 70 && i / 4 / FLAME < 90) marks.data[i + 3] = 0
  ctx.putImageData(marks, 0, 0)
  ctx.drawImage(cloud, 34, 100, 80, 40)
  const image = ctx.getImageData(0, 0, FLAME, FLAME), solid: Array<[number, number]> = []
  for (let y = 0; y < FLAME; y++) for (let x = 0; x < FLAME; x++) if (image.data[(y * FLAME + x) * 4 + 3] > 120) solid.push([x, y])
  const far = new Float32Array(FLAME * FLAME).fill(24)
  for (const [sx, sy] of solid) {
    const at = (x: number, y: number) => x < 0 || y < 0 || x >= FLAME || y >= FLAME || image.data[(y * FLAME + x) * 4 + 3] <= 120
    far[sy * FLAME + sx] = 0
    if (!at(sx - 1, sy) && !at(sx + 1, sy) && !at(sx, sy - 1) && !at(sx, sy + 1)) continue
    for (let y = Math.max(0, sy - 9); y <= Math.min(FLAME - 1, sy + 9); y++) for (let x = Math.max(0, sx - 9); x <= Math.min(FLAME - 1, sx + 9); x++) {
      const i = y * FLAME + x
      far[i] = Math.min(far[i], Math.hypot(x - sx, y - sy))
    }
  }
  const data = new Uint8Array(FLAME * FLAME)
  for (let i = 0; i < data.length; i++) data[(FLAME - 1 - Math.floor(i / FLAME)) * FLAME + (i % FLAME)] = 255 - (far[i] / 24) * 255
  return data
}

/** The flame sits inside the rider, so it can never lag behind him. */
function createAura(canvas: HTMLCanvasElement, shape: Uint8Array) {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false })
  const program = gl && link(gl, auraVertex, auraFragment)
  if (!gl || !program) return null
  square(gl)
  gl.useProgram(program.program)
  gl.uniform2f(program.at('R'), FLAME, FLAME)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.ALPHA, FLAME, FLAME, 0, gl.ALPHA, gl.UNSIGNED_BYTE, shape)
  for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value)
  const draw = (power: number) => {
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform1f(program.at('T'), stage.time)
    gl.uniform1f(program.at('power'), power)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  draw(0) // the first real click must not wait for the graphics card
  return draw
}

/** Goku on the Nimbus. A click powers him up and the blast pushes the clouds away. */
export function Rider() {
  const root = useRef<HTMLButtonElement>(null)
  const body = useRef<HTMLImageElement>(null)
  const cloud = useRef<HTMLImageElement>(null)
  const flame = useRef<HTMLCanvasElement>(null)
  const fx = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = fx.current!, ctx = canvas.getContext('2d')!
    let aura: ReturnType<typeof createAura> = null, gone = false
    Promise.all([body.current!.decode(), cloud.current!.decode()]).then(() => { if (!gone && flame.current) aura = createAura(flame.current, outline(body.current!, cloud.current!)) }).catch(() => { /* no picture, no flame */ })
    let bits: Bit[] = [], owed = 0, lift = 0, liftV = 0, lit = false
    let px = 0, py = 0, walked = 0
    /** where the tail of the cloud has been, newest first, one entry per step to the left */
    const past: number[] = []
    let drift = 0
    const stop = onFrame((dt) => {
      const { hero, time, power, speed, pointer } = stage, still = reduced()
      const bob = still ? 0 : Math.sin(time * 1.5) * 9 * hero.s
      const lean = Math.max(-13, Math.min(13, hero.vx * 0.012 + stage.boost * 7)) + (still ? 0 : Math.sin(time * 1.5 + 0.9) * 1.1)
      const hum = Math.sin(time * 52) * 1.3 * power, grow = 1 + power * 0.07
      root.current!.style.transform = `translate3d(${hero.x + hum}px,${hero.y + bob}px,0) translate(-50%,-50%) rotate(${lean}deg) scale(${hero.s * grow})`
      // he follows the cloud a beat late, like standing on something soft
      const want = -hero.vy * 0.03 - Math.cos(time * 1.5) * 2 - power * 14
      liftV += ((want - lift) * 150 - liftV * 13) * dt
      lift += liftV * dt
      body.current!.style.transform = `translate3d(0,${lift}px,0)`
      cloud.current!.style.transform = `scale(${1 + lift * 0.0016},${1 - lift * 0.003})`
      if (power > 0.01) { aura?.(power); lit = true } else if (lit) { aura?.(0); lit = false }

      const w = Math.ceil(stage.width / PIXEL), h = Math.ceil(stage.height / PIXEL)
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
      ctx.clearRect(0, 0, w, h)
      if (still) return
      const cx = hero.x / PIXEL, cy = (hero.y + bob) / PIXEL, s = hero.s / PIXEL
      // the hand leaves sparks of ki, spaced by distance so a fast sweep draws an even trail
      const mx = pointer.x * w, my = (1 - pointer.y) * h
      if (pointer.on) {
        const dx = mx - px, dy = my - py, d = Math.hypot(dx, dy)
        if (d < w / 2) for (walked += d; walked > 7; walked -= 7) {
          const back = Math.random()
          bits.push({ x: mx - dx * back + (Math.random() - 0.5) * 5, y: my - dy * back + (Math.random() - 0.5) * 5, vx: (Math.random() - 0.5) * 9, vy: -5 - Math.random() * 13, r: 1.3 + Math.random() * 2.4, age: 0, life: 0.45 + Math.random() * 0.5, kind: 'ki' })
        }
      }
      px = mx; py = my
      owed += dt
      while (owed > 1 / 60) {
        owed -= 1 / 60
        if (Math.random() < power * 0.4) bits.push({ x: cx + (Math.random() - 0.5) * 330 * s, y: cy + (Math.random() * 0.9 - 0.4) * 260 * s, vx: 0, vy: -(30 + Math.random() * 60), r: 1.5 + Math.random() * 3, age: 0, life: 0.5 + Math.random() * 0.5, kind: 'ki' })
        if (speed > 0.34 && Math.random() < speed * 0.4) bits.push({ x: w + 5, y: Math.random() * h * 0.85, vx: -w * (1.6 + Math.random()), vy: 0, r: 14 + Math.random() * 40, age: 0, life: 1, kind: 'line' })
      }
      // the ribbon: he flies on and it stays where he was, thinner the older it gets
      const angle = (lean * Math.PI) / 180, tailX = cx + (-150 * Math.cos(angle) - 104 * Math.sin(angle)) * s, tailY = cy + (104 * Math.cos(angle) - 150 * Math.sin(angle)) * s
      const long = Math.round((120 + Math.min(1, speed) * 230) * s)
      for (drift += dt * (70 + speed * 420) * s; drift >= 1; drift -= 1) past.unshift(tailY)
      if (!past.length) past.push(tailY)
      past.length = Math.min(past.length, 400)
      for (const [size, tone] of ribbon) {
        ctx.fillStyle = tone
        for (let i = 0; i < long; i++) {
          const k = i / long, y = (past[Math.min(i, past.length - 1)] + (past[Math.min(i + 1, past.length - 1)] - past[Math.min(i, past.length - 1)]) * drift) + Math.sin(i * 0.09 - time * 5) * 2.4 * k
          const half = (1 - k) * 8.5 * s * size
          if (half > 0.35) ctx.fillRect((tailX - i) | 0, Math.round(y - half), 1, Math.max(1, Math.round(half * 2)))
        }
      }
      bits = bits.filter((b) => (b.age += dt) < b.life)
      for (const b of bits) {
        b.x += b.vx * dt; b.y += b.vy * dt
        const k = b.age / b.life
        if (b.kind === 'line') { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(b.x | 0, b.y | 0, b.r | 0, 1); continue }
        const r = b.r * (1 - k * k)
        // a four-pointed spark
        const arm = Math.round(r), x = b.x | 0, y = b.y | 0
        ctx.fillStyle = kiTones[Math.min(2, (k * 3 + 0.5) | 0)]
        ctx.fillRect(x - arm, y, arm * 2 + 1, 1); ctx.fillRect(x, y - arm, 1, arm * 2 + 1)
        if (r > 1.6) ctx.fillRect(x - 1, y - 1, 3, 3)
        if (arm > 1 && k < 0.6) { ctx.fillStyle = '#fff'; ctx.fillRect(x, y, 1, 1) }
      }
    })
    return () => { gone = true; stop() }
  }, [])

  return (
    <>
      <canvas aria-hidden="true" className="sky fx" ref={fx} />
      <button aria-label="Goku on the Flying Nimbus. Press to power up." className="rider" onClick={powerUp} ref={root} type="button">
        <canvas aria-hidden="true" className="rider-aura" height={FLAME} ref={flame} width={FLAME} />
        <img alt="" className="rider-body" ref={body} src={goku} />
        <img alt="" className="rider-cloud" ref={cloud} src={nimbus} />
        <i className="rider-hit" />
      </button>
    </>
  )
}

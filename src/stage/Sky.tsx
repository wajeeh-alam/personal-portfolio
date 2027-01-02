import { useEffect, useRef } from 'react'
import { ATLAS, bakeClouds, hash, type Sprite } from './clouds'
import { link, square } from './gl'
import { cloudFragment, skyFragment, vertex } from './shader'
import { onFrame, reduced, stage } from './stage'

/** Loose clouds, far to near: speed against the flight, gap between two (in window heights), haze, lanes (0..1 from the bottom), which shapes. */
const layers = [
  { par: 0.14, gap: 0.42, haze: 0.62, lanes: [0.44, 0.8, 0.58, 0.7], kinds: [5, 3, 5, 3] },
  { par: 0.34, gap: 0.74, haze: 0.3, lanes: [0.68, 0.34, 0.52], kinds: [1, 4, 3] },
  { par: 0.72, gap: 1.5, haze: 0, lanes: [0.3, 0.72], kinds: [0, 2] },
]
type Shove = { x: number; y: number; vx: number; vy: number }
const shoves = new Map<number, Shove>()
let lastShock = 9

/** The blast pushes each cloud away from him; a soft spring lets it drift back. */
function shoved(key: number, x: number, y: number, dt: number, hit: boolean) {
  let s = shoves.get(key)
  if (!s) shoves.set(key, (s = { x: 0, y: 0, vx: 0, vy: 0 }))
  if (hit) {
    const dx = x - stage.shock.x, dy = y - stage.shock.y, d = Math.hypot(dx, dy) || 1, force = 1150 * Math.exp(-d / (stage.height * 0.75))
    s.vx += (dx / d) * force; s.vy += (dy / d) * force * 0.6
  }
  s.vx += (-s.x * 7 - s.vx * 4.2) * dt; s.vy += (-s.y * 7 - s.vy * 4.2) * dt
  s.x += s.vx * dt; s.y += s.vy * dt
  return s
}

let baked: ReturnType<typeof bakeClouds> | null = null

function createLayer(canvas: HTMLCanvasElement, front: boolean) {
  const gl = canvas.getContext('webgl', { alpha: front, antialias: false, depth: false })
  if (!gl) return null
  const sky = link(gl, vertex, skyFragment), cloud = link(gl, vertex, cloudFragment)
  if (!sky || !cloud) return null
  baked ??= bakeClouds()
  const { data, clouds, strips } = baked
  square(gl)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ATLAS.w, ATLAS.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data)
  for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value)

  return (dt: number) => {
    const { width: W, height: H } = stage, tall = front ? Math.min(H, canvas.clientHeight) : H, dpr = Math.min(2, devicePixelRatio)
    const w = Math.round(W * dpr), h = Math.round(tall * dpr), texel = W < 900 ? 3 : 4
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h) }
    const p = stage.palette, { shock, pointer, travel } = stage
    const paint = (at: (name: string) => WebGLUniformLocation, program: WebGLProgram) => {
      gl.useProgram(program)
      gl.uniform2f(at('R'), W, H)
      gl.uniform1f(at('lift'), tall)
      gl.uniform3fv(at('C'), p.slice(0, 24))
      // on a phone the words own the top, so the light sits low
      if (stage.stacked) gl.uniform3f(at('sun'), 0.84, 0.2, p[26] * 0.7)
      else gl.uniform3f(at('sun'), p[24], p[25], p[26])
    }
    if (!front) {
      paint(sky.at, sky.program)
      gl.uniform4f(sky.at('box'), 0, 0, W, H)
      gl.uniform1f(sky.at('T'), stage.time)
      gl.uniform1f(sky.at('stars'), p[27])
      gl.uniform1f(sky.at('texel'), texel)
      gl.uniform4f(sky.at('calm'), stage.calm[0], stage.calm[1], stage.calm[2], stage.calm[3])
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    } else { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT) }

    paint(cloud.at, cloud.program)
    gl.uniform2f(cloud.at('atlas'), ATLAS.w, ATLAS.h)
    gl.uniform2f(cloud.at('M'), pointer.x * W, pointer.y * H)
    gl.uniform1f(cloud.at('push'), pointer.push)
    gl.uniform4f(cloud.at('K'), shock.x, shock.y, (0.08 + shock.age * 1.1) * H, Math.max(0, 1 - shock.age / 1.4) ** 1.5)
    const draw = (sprite: Sprite, x: number, y: number, haze: number) => {
      gl.uniform4f(cloud.at('src'), sprite.x, sprite.y, sprite.w, sprite.h)
      gl.uniform1f(cloud.at('foot'), sprite.y)
      gl.uniform1f(cloud.at('strip'), 0)
      gl.uniform3f(cloud.at('bands'), sprite.h * 0.2, sprite.h * 0.46, sprite.h * 0.8)
      gl.uniform4f(cloud.at('box'), x, y, sprite.w * texel, sprite.h * texel)
      gl.uniform1f(cloud.at('haze'), haze)
      gl.uniform4f(cloud.at('calm'), stage.calm[0], stage.calm[1], stage.calm[2], stage.calm[3])
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    /** A band of the cloud sea, its crests at `top` (0..1 of the window). It runs down past the edge. */
    const sea = (index: number, top: number, par: number, haze: number) => {
      const strip = strips[index], length = strip.w * texel, y = top * H - strip.h * texel + Math.sin(stage.time * 0.5 + index * 2) * 3
      const offset = ((travel * H * par + index * 311) % length + length) % length, under = Math.max(0, Math.ceil(y / texel) + 1)
      gl.uniform4f(cloud.at('src'), offset / texel, strip.y - under, W / texel, strip.h + under)
      gl.uniform4f(cloud.at('box'), 0, y - under * texel, W, (strip.h + under) * texel)
      gl.uniform1f(cloud.at('foot'), strip.y)
      gl.uniform1f(cloud.at('strip'), 1)
      gl.uniform3f(cloud.at('bands'), 5, 13, 26)
      gl.uniform1f(cloud.at('haze'), haze)
      gl.uniform4f(cloud.at('calm'), 0, 0, 1, 1)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    if (front) return sea(2, stage.sea * 0.55, 1.7, 0)

    const hit = shock.age < lastShock
    lastShock = shock.age
    const drawLayer = (n: number) => {
      const { par, gap, haze, lanes, kinds } = layers[n], step = gap * Math.max(H, 640), margin = 130 * texel, count = Math.ceil((W + margin * 2) / step), span = count * step
      for (let i = 0; i < count; i++) {
        const sprite = clouds[kinds[i % kinds.length]], key = n * 100 + i
        const x = ((((i + hash(key) * 0.45) * step - travel * H * par) % span) + span) % span - margin
        const y = lanes[i % lanes.length] * H + (hash(key + 7) - 0.5) * 0.08 * H + Math.sin(stage.time * 0.45 + key) * 4
        const s = shoved(key, x + sprite.w * texel / 2, y + sprite.h * texel / 2, dt, hit)
        draw(sprite, x + s.x, y + s.y, haze)
      }
    }
    drawLayer(0)
    sea(0, stage.sea + 0.13, 0.26, 0.5)
    drawLayer(1)
    sea(1, stage.sea + 0.06, 0.55, 0.22)
    drawLayer(2)
    sea(2, stage.sea - 0.03, 1, 0)
  }
}

export function Sky() {
  const back = useRef<HTMLCanvasElement>(null)
  const front = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvases = [createLayer(back.current!, false), createLayer(front.current!, true)]
    if (!canvases[0]) document.documentElement.dataset.sky = 'still'
    let key = ''
    return onFrame((dt) => {
      if (reduced()) {
        const next = stage.palette.map((v) => v.toFixed(3)).join() + stage.width + stage.height + stage.calm.join()
        if (next === key) return
        key = next
      }
      canvases.forEach((draw) => draw?.(dt))
    })
  }, [])
  return (
    <>
      <canvas aria-hidden="true" className="sky sky-back" ref={back} />
      <canvas aria-hidden="true" className="sky sky-front" ref={front} />
    </>
  )
}

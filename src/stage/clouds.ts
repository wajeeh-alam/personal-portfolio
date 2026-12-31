/**
 * The clouds are sprites, baked once at load: round puffs melted into one shape, stored as
 * surface normals. The shape never changes, so it stays clean; only the light on it moves.
 */
type Puff = { x: number; y: number; r: number; z: number }
export type Sprite = { x: number; y: number; w: number; h: number }

export const ATLAS = { w: 512, h: 512 }
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s) }

/** Undersides are pressed flat, tops stay round. */
const reach = (p: Puff, x: number, y: number, wrap: number) => {
  let dx = Math.abs(x - p.x)
  if (wrap) dx = Math.min(dx, wrap - dx)
  const dy = y < p.y && !wrap ? (y - p.y) * 1.9 : y - p.y, d = dx * dx + dy * dy, q = p.r * p.r - d
  return q > 0 ? Math.sqrt(q) : p.r - Math.sqrt(d)
}

function bake(data: Uint8Array, at: Sprite, puffs: Puff[], strip: boolean) {
  const { w, h } = at, stride = w + 2, field = new Float32Array(stride * (h + 2)), melt = 1.3
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    let sum = 0
    for (const p of puffs) {
      const v = reach(p, x + 0.5, y + 0.5, strip ? w : 0)
      if (v > -9) sum += Math.exp((v + (v > 0 ? p.z : 0)) / melt)
    }
    field[(y + 1) * stride + x + 1] = sum ? melt * Math.log(sum) : -9
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y + 1) * stride + x + 1
    if (field[i] <= 0.6) continue
    const gx = (field[i - 1] - field[i + 1]) / 2, gy = (field[i - stride] - field[i + stride]) / 2, l = Math.hypot(gx, gy, 1)
    const o = ((at.y + y) * ATLAS.w + at.x + x) * 4
    data[o] = (gx / l) * 127 + 128; data[o + 1] = (gy / l) * 127 + 128; data[o + 2] = (y / h) * 255; data[o + 3] = 255
  }
}

/** base: radii from left to right. tops: [place along the cloud 0..1, radius, how far up]. */
const shapes: Array<{ base: number[]; tops: Array<[number, number, number]> }> = [
  { base: [7, 11, 17, 20, 15, 10, 6], tops: [[0.4, 14, 23], [0.58, 12, 25]] },
  { base: [6, 10, 15, 12, 8], tops: [[0.46, 11, 15]] },
  { base: [5, 9, 13, 18, 16, 13, 9, 5], tops: [[0.36, 11, 16], [0.55, 14, 20]] },
  { base: [5, 8, 11, 8, 5], tops: [] },
  { base: [8, 13, 11, 15, 11, 7], tops: [[0.27, 9, 14], [0.6, 11, 15]] },
  { base: [4, 7, 9, 6], tops: [] },
]

export function bakeClouds() {
  const data = new Uint8Array(ATLAS.w * ATLAS.h * 4)
  const clouds: Sprite[] = [], strips: Sprite[] = []
  let x = 0, y = 0, row = 0
  for (const { base, tops } of shapes) {
    let cx = base[0] + 1
    const puffs: Puff[] = base.map((r, i) => { if (i) cx += (base[i - 1] + r) * 0.6; return { x: cx, y: r * 0.56 + 1, r, z: r * 0.12 } })
    const w = Math.ceil(cx + base[base.length - 1] + 1)
    for (const [t, r, up] of tops) puffs.push({ x: t * w, y: up, r, z: 0 })
    const h = Math.ceil(Math.max(...puffs.map((p) => p.y + p.r)) + 1)
    if (x + w > ATLAS.w) { x = 0; y += row; row = 0 }
    const at = { x, y, w, h }
    bake(data, at, puffs, false)
    clouds.push(at); x += w + 1; row = Math.max(row, h + 1)
  }
  y += row
  // the sea of clouds: rounded hills, each a big dome with smaller ones on its shoulders, seamless left to right
  for (let s = 0; s < 3; s++) {
    const w = ATLAS.w, h = 78, puffs: Puff[] = [], hills = 6 + s
    for (let i = 0; i < hills; i++) {
      const a = hash(i + s * 31), b = hash(i * 2.7 + s * 17 + 5), x = ((i + 0.5 + (b - 0.5) * 0.45) / hills) * w, r = 20 + a * 11, y = 34 + (b - 0.5) * 10
      puffs.push({ x, y, r, z: 0 })
      for (const side of [-1, 1]) {
        const q = r * (0.58 + hash(i + side * 3 + s * 9) * 0.2)
        puffs.push({ x: x + side * r * 0.95, y: y - r * 0.3, r: q, z: 4 }, { x: x + side * r * 1.62, y: y - r * 0.55, r: q * 0.78, z: 7 })
      }
      puffs.push({ x: x + (a - 0.5) * r, y: y - r * 0.75, r: r * 0.8, z: 9 })
    }
    for (let i = 0; i < 15; i++) puffs.push({ x: ((i + hash(i + s * 77) * 0.5) / 15) * w, y: 10, r: 21 + hash(i * 1.9 + s) * 12, z: 2 })
    const at = { x: 0, y, w, h }
    bake(data, at, puffs, true)
    // solid below the first row
    for (let py = 0; py < 16; py++) for (let px = 0; px < w; px++) { const o = ((y + py) * w + px) * 4; if (!data[o + 3]) { data[o] = 128; data[o + 1] = 90; data[o + 2] = (py / h) * 255; data[o + 3] = 255 } }
    strips.push(at); y += h
  }
  return { data, clouds, strips }
}
export { hash }

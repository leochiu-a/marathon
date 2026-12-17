import * as THREE from 'three'
import { AID, clearance, type Frame, frameAt, halfAt, place, taken } from '../course'
import { rng, type Rng } from '../rng'
import { at, Batch, solid } from './batch'
import { building, CELL, facades, STYLES, TILE } from './kit'
import { aidStation, barriers, car, CARS, kmBoards, lamp, slogan } from './props'
import { asphalt, grass, paint, paving, ribbon } from './road'
import { Grove } from './trees'

/** A spectator's spot: on the course (s, d) or, for grandstands, anywhere. */
export interface FanSpot { s: number; x: number; y: number; z: number; heading: number; d: number; keen: number; crew?: boolean }
type Rect = { x: number; z: number; hx: number; hz: number }

const WHITE = 0xf2efe8
/** Ribbon whose two edges sit at different heights: walls, slopes, deck sides. */
export function band(s0: number, s1: number, d0: number, y0: number, d1: number, y1: number, uv = 4, step = 2, absolute = false) {
  const g = ribbon(s0, s1, d0, d1 === d0 ? d0 + 0.0001 : d1, 0, uv, step), p = g.attributes.position, t = g.attributes.uv, h = Math.hypot(d1 - d0, y1 - y0)
  for (let i = 0; i < p.count; i += 2) { const b = absolute ? 0 : p.getY(i); p.setY(i, b + y0); p.setY(i + 1, b + y1); t.setXY(i, (i / 2 / (p.count / 2 - 1)) * (s1 - s0) / uv, 0); t.setXY(i + 1, t.getX(i), h / uv) }
  g.computeVertexNormals(); return g
}

/** Everything one stage of the course is built from. */
export class Site {
  readonly group = new THREE.Group(); readonly still = new Batch(); readonly casting = new Batch()
  readonly grove: Grove; readonly r: Rng; readonly fans: FanSpot[] = []; readonly moving: ((t: number) => void)[] = []
  private taken: Rect[] = []; private row_: Rect[] = []
  constructor(readonly from: number, readonly to: number, seed: number) { this.r = rng(seed); this.grove = new Grove(rng(seed + 1)) }

  /** Reserve ground so that buildings and trees keep off it. */
  reserve(x: number, z: number, hx: number, hz: number) { this.taken.push({ x, z, hx, hz }) }
  free(x: number, z: number, gap: number, reach = 130) {
    return !this.taken.some(q => Math.abs(q.x - x) < q.hx + gap * 0.3 && Math.abs(q.z - z) < q.hz + gap * 0.3) && clearance(x, z, this.from - reach, this.to + reach) >= gap
  }

  /** Asphalt, kerbs, pavements and lane paint. */
  street(s0: number, s1: number, o: { half?: number; walk?: number; left?: boolean; right?: boolean; lanes?: number[]; gaps?: number[] } = {}) {
    const half = o.half ?? 7.8, walk = o.walk ?? 5.6, b = this.still, gaps = o.gaps ?? []
    b.add(asphalt, ribbon(s0, s1, -half, half, 0.012), null)
    for (const k of [-1, 1]) {
      if ((k < 0 ? o.left : o.right) === false) continue
      let a = s0
      for (const e of [...gaps.map(q => [q - 7, q + 7]), [s1, s1]]) {
        if (e[0] - a > 2) {
          b.add(paving, ribbon(a, e[0], k > 0 ? half : -half - walk, k > 0 ? half + walk : -half, 0.17, 2.4), null)
          b.add(solid, band(a, e[0], k * half, 0, k * half, 0.175), null, 0xc6beb3); b.add(solid, band(a, e[0], k * half, 0.175, k * (half + 0.22), 0.175), null, 0xcfc8bd)
        }
        a = e[1]
      }
      b.add(paint, ribbon(s0, s1, k * (half - 0.42) - 0.06, k * (half - 0.42) + 0.06, 0.02), null, k < 0 ? 0xe9b03a : WHITE)
    }
    for (const d of o.lanes ?? [-2.6, 2.6]) for (let s = s0; s < s1 - 4; s += 10) if (!gaps.some(q => Math.abs(q - s - 2) < 8)) b.add(paint, ribbon(s, s + 4, d - 0.07, d + 0.07, 0.02), null, WHITE)
    for (const c of gaps) for (const e of [-7.5, 4.5]) for (let d = -half + 0.8; d < half - 1; d += 1.1) b.add(paint, ribbon(c + e, c + e + 3, d, d + 0.5, 0.02), null, WHITE)
  }
  /** The street the runners leave at a corner, carrying straight on. */
  stub(s: number, len: number, half = 7.8, back = false) {
    const f = frameAt(s), k = back ? -1 : 1, m = at(f.x + f.hx * k * len / 2, 0, f.z + f.hz * k * len / 2, f.heading)
    this.still.add(asphalt, new THREE.PlaneGeometry(half * 2, len).rotateX(-Math.PI / 2), m)
    this.reserve(f.x + f.hx * k * len / 2, f.z + f.hz * k * len / 2, Math.abs(f.hx) > 0.5 ? len / 2 : half + 3, Math.abs(f.hx) > 0.5 ? half + 3 : len / 2)
    for (let i = 0, u = 27; i < 5 && u < len - 3; i++, u += 9) { const q = at(f.x + f.hx * k * u + f.hz * (i % 2 ? 2.6 : -2.6), 0, f.z + f.hz * k * u + f.hx * (i % 2 ? 2.6 : -2.6), f.heading + (i % 2 ? 0 : Math.PI)); car(this.casting, q, this.r.pick(CARS)) }
  }
  /** A cross street at s. */
  cross(s: number, len = 150) { const f = frameAt(s); this.still.add(asphalt, new THREE.PlaneGeometry(12, len).rotateX(-Math.PI / 2), at(f.x, 0, f.z, f.heading + Math.PI / 2)); this.reserve(f.x, f.z, Math.abs(f.hx) > 0.5 ? 7 : len / 2, Math.abs(f.hx) > 0.5 ? len / 2 : 7) }

  row(s0: number, s1: number, k: number, d: number, o: { floors?: [number, number]; tall?: [number, number]; mix?: number; styles?: number[]; talls?: number[]; gaps?: number[]; w?: [number, number]; gap?: number } = {}) {
    const r = this.r, gap = o.gap ?? d - 0.8
    this.taken.push(...this.row_.splice(0))
    for (let s = s0; s < s1 - 6;) {
      const w = r.range(...(o.w ?? [11, 21])), c = s + w / 2, p = place(c, k * d), depth = r.range(13, 18), h = p.heading + (k > 0 ? 0 : Math.PI)
      // Local +X faces the road
      const ok = [[-0.5, -0.5], [-0.5, 0.5], [-0.5, 0], [0, 0.5], [0, -0.5], [-1, -0.5], [-1, 0.5]].every(([u, v]) => { const X = u * depth, Z = v * w; return this.free(p.x + Math.cos(h) * X + Math.sin(h) * Z, p.z - Math.sin(h) * X + Math.cos(h) * Z, gap) })
      if (!ok || (o.gaps ?? []).some(q => q > s - 6 && q < s + w + 6)) { s += 2.5; continue }
      const big = r.chance(o.mix ?? 0.35)
      building(this.still, at(p.x, 0, p.z, h), w - 0.3, depth, Math.round(big ? r.range(...(o.tall ?? [9, 14])) : r.range(...(o.floors ?? [4, 7]))), r.pick(big ? o.talls ?? [2, 3, 0] : o.styles ?? [0, 1]))
      const c0 = { x: p.x - Math.cos(h) * depth / 2, z: p.z + Math.sin(h) * depth / 2 }, along = Math.abs(Math.cos(h)) > 0.7; this.row_.push({ ...c0, hx: (along ? depth : w) / 2, hz: (along ? w : depth) / 2 })
      s += w
    }
  }
  /** City blocks filling the land around the course, on a loose grid. near/far: distance kept from the road between s = from and to. */
  blocks(o: { from: number; to: number; near?: number; far?: number; tall?: number; share?: number; only?: (x: number, z: number) => boolean }) {
    this.taken.push(...this.row_.splice(0))
    const r = this.r, { near = 30, far = 190, tall = 1, share = 0.82 } = o, pts: Frame[] = []
    for (let s = this.from - 40; s < this.to + 60; s += 6) pts.push(frameAt(s))
    const xs = pts.map(p => p.x), zs = pts.map(p => p.z), STEP = 25
    for (let gx = Math.min(...xs) - far; gx < Math.max(...xs) + far; gx += STEP) for (let gz = Math.min(...zs) - far; gz < Math.max(...zs) + far; gz += STEP) {
      const x = gx + r.range(-3, 3), z = gz + r.range(-3, 3), w = r.range(14, 21), d = r.range(14, 21), style = r.pick([0, 1, 2, 3, 3, 0])
      if (!r.chance(share) || (o.only && !o.only(x, z)) || this.taken.some(q => Math.abs(q.x - x) < q.hx + w / 2 + 0.5 && Math.abs(q.z - z) < q.hz + d / 2 + 0.5)) continue
      const c = clearance(x, z, o.from, o.to); if (c < near || c > far) continue
      const h = r.range(4, c < 60 ? 8 : 12) * CELL * tall * (r.chance(0.14) ? 1.8 : 1), m = at(x, 0, z)
      this.still.box(facades[style], m, w, h, d, 0, h / 2, 0, r.pick(STYLES[style].tints), TILE); this.still.box(solid, m, w + 0.5, 0.8, d + 0.5, 0, h + 0.2, 0, 0xcbbfb2); this.still.box(solid, m, w * 0.4, 3, d * 0.4, r.range(-3, 3), h + 1.8, 0, 0xb5aaa0)
      this.reserve(x, z, w / 2, d / 2)
    }
  }
  trees(kind: 'camphor' | 'palm', s0: number, s1: number, d: number, gap: number, size: [number, number] = [0.85, 1.1], sides = [-1, 1], avoid: number[] = []) {
    for (const k of sides) for (let s = s0 + this.r.range(0, 3); s < s1; s += gap) {
      const p = place(s, k * d); if (avoid.some(q => Math.abs(q - s) < 8) || taken(s, k * d) || !this.free(p.x, p.z, d - 0.6)) continue
      this.grove.add(kind, p, this.r.range(...size), 0.1); if (kind === 'camphor') this.still.box(solid, at(p.x, p.y, p.z), 1.5, 0.06, 1.5, 0, 0.2, 0, 0x6a5a48)
    }
  }
  lamps(s0: number, s1: number, d: number, gap = 26, sides = [-1, 1], pennant = true) { for (const k of sides) for (let s = s0; s < s1; s += gap) { const p = place(s, k * d); if (this.free(p.x, p.z, d - 0.6)) lamp(this.casting, s, k, d, pennant) } }
  fence(s0: number, s1: number, share = 0.5, skip: (s: number, k: number) => boolean = () => false, out = 0.55) {
    barriers(this.group, s0, s1, (s, k) => skip(s, k) ? null : { d: halfAt(s) + out, y: 0 })
    for (const k of [-1, 1]) for (let s = s0 + 3; s < s1; s += 7.26) if (!skip(s, k) && this.r.chance(share)) slogan(this.casting, s, k, halfAt(s) + out - 0.06)
  }
  fan(s: number, d: number, y: number, keen: number, crew = false) {
    const p = place(s, d); this.fans.push({ s, d, x: p.x, y: p.y + y, z: p.z, heading: p.heading + (d > 0 ? Math.PI / 2 : -Math.PI / 2) + this.r.range(-0.35, 0.35), keen, crew })
  }
  crowd(s0: number, s1: number, density: number, sides = [-1, 1], out = 1.05) {
    const r = this.r
    for (const k of sides) for (let s = s0; s < s1; s += r.range(0.5, 1.4)) {
      // Supporters bunch up rather than standing in an even line.
      const wave = 0.5 + 0.5 * Math.sin(s * 0.13 + k * 2) * Math.sin(s * 0.041 + 1)
      if (taken(s, k * (halfAt(s) + out))) continue
      if (!r.chance(density * (0.35 + wave)) || (k > 0 && AID.some(a => s > a.from - 2 && s < a.to + 2))) continue
      const d = halfAt(s) + out + r.range(0, 0.4); this.fan(s, k * d, d > 7.8 ? 0.17 : 0, r.next()); if (r.chance(density * 0.55)) this.fan(s + 0.3, k * (d + 0.85), d + 0.85 > 7.8 ? 0.17 : 0, r.next())
    }
  }
  finish() {
    kmBoards(this.casting, this.group, this.from, this.to)
    for (const a of AID) if (a.from >= this.from && a.from < this.to) { aidStation(this.casting, this.group, a, this.r); for (let s = a.from; s < a.to; s += 1.5) this.fan(s, a.d + 0.75, 0, 0.4, true) }
    this.group.add(this.still.build(), this.casting.build({ cast: true }), this.grove.build()); return this
  }
}
export { grass }

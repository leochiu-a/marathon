import * as THREE from 'three'
import { AID, AID_LEAD, clearance, edgeAt, type Frame, frameAt, halfAt, livelyAt, place, taken } from '../course'
import { rng, type Rng } from '../rng'
import { at, Batch, solid } from './batch'
import { block, building, CELL, facades, STYLES, TILE } from './kit'
import { timingMats } from './timing'
import { aidStation, toilets } from './aid'
import { barriers, car, CARS, kmBoards, lamp, type Lamp, slogan } from './props'
import { bus, busStop, Clutter, stamp } from './street'
import { asphalt, grass, type Offset, offsetAt, paint, paving, ribbon } from './road'
import { Grove, type Tree } from './trees'

/** A spectator's spot: on the course (s, d) or, for grandstands, anywhere. */
export interface FanSpot { s: number; x: number; y: number; z: number; heading: number; d: number; keen: number; crew?: boolean; /** someone running the stretch between these two marks, over and over */ runs?: [from: number, to: number] }
type Rect = { x: number; z: number; hx: number; hz: number }

const WHITE = 0xf2efe8
/** Ribbon whose two edges sit at different heights: walls, slopes, deck sides. */
export function band(s0: number, s1: number, d0: Offset, y0: number, d1: Offset, y1: number, uv = 4, step = 2, absolute = false) {
  const g = ribbon(s0, s1, d0, d1 === d0 ? s => offsetAt(d0, s) + 0.0001 : d1, 0, uv, step), p = g.attributes.position, t = g.attributes.uv, h = Math.hypot(offsetAt(d1, s0) - offsetAt(d0, s0), y1 - y0)
  for (let i = 0; i < p.count; i += 2) { const b = absolute ? 0 : p.getY(i); p.setY(i, b + y0); p.setY(i + 1, b + y1); t.setXY(i, (i / 2 / (p.count / 2 - 1)) * (s1 - s0) / uv, 0); t.setXY(i + 1, t.getX(i), h / uv) }
  g.computeVertexNormals(); return g
}

/** Everything one stage of the course is built from. */
export class Site {
  readonly group = new THREE.Group(); readonly still = new Batch(); readonly casting = new Batch(); readonly clutter = new Clutter()
  readonly grove: Grove; readonly r: Rng; readonly fans: FanSpot[] = []; readonly moving: ((t: number) => void)[] = []
  /** where the pavement starts, for the people standing beside the road */ kerb = 7.8
  private taken: Rect[] = []; private row_: Rect[] = []
  private open: [number, number, number][] = []; private beds: [number, number, number][] = []; private stops: [number, number, number][] = []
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
      b.add(paint, ribbon(s0, s1, k * (half - 0.42) - 0.06, k * (half - 0.42) + 0.06, 0.02), null, k < 0 ? 0xd9a43c : WHITE)
      if (k < 0) b.add(paint, ribbon(s0, s1, -half + 0.6, -half + 0.72, 0.02), null, 0xd9a43c)
    }
    this.wear(s0, s1, half, gaps)
    for (const d of o.lanes ?? [-2.6, 2.6]) for (let s = s0; s < s1 - 4; s += 10) if (!gaps.some(q => Math.abs(q - s - 2) < 8)) b.add(paint, ribbon(s, s + 4, d - 0.07, d + 0.07, 0.02), null, WHITE)
    for (const c of gaps) for (const e of [-7.5, 4.5]) for (let d = -half + 0.8; d < half - 1; d += 1.1) b.add(paint, ribbon(c + e, c + e + 3, d, d + 0.5, 0.02), null, WHITE)
  }
  /** The rest of a wide road on side k, closed off and empty: a planted strip (or just a line of cones), open lanes, the far pavement.
   *  street() leaves that side open. Returns how far out the houses stand. */
  across(s0: number, s1: number, k: number, o: { half?: number; strip?: number; lanes?: number; walk?: number; gaps?: number[] } = {}) {
    const { half = 7.8, strip = 0, lanes = 7.4, walk = 5.6, gaps = [] } = o, b = this.still, a = half + strip, e = a + lanes
    const lay = (mat: THREE.Material, u: number, v: number, d0: number, d1: number, y: number, uv?: number) => b.add(mat, ribbon(u, v, k > 0 ? d0 : -d1, k > 0 ? d1 : -d0, y, uv), null)
    this.open.push([s0, s1, k]); lay(asphalt, s0, s1, half - 0.1, e, 0.011); let from = s0
    for (const [g0, g1] of [...gaps.map(q => [q - 7, q + 7]), [s1, s1]]) {
      if (g0 - from > 3) {
        lay(paving, from, g0, e, e + walk, 0.17, 2.4); b.add(solid, band(from, g0, k * e, 0, k * e, 0.175), null, 0xc6beb3)
        if (strip) {
          lay(grass, from, g0, half + 0.25, a - 0.25, 0.2); for (const [d, u] of [[half, 0.26], [a, -0.26]]) { b.add(solid, band(from, g0, k * d, 0, k * d, 0.27), null, 0x8f8d88); b.add(solid, band(from, g0, k * d, 0.27, k * (d + u), 0.27), null, 0xa9a7a1) }
          for (const d of [half + 0.9, a - 0.9]) for (let s = from + 1.3; s < g0 - 1; s += 2.35) { const p = place(s, k * d); if (!taken(s, k * d) && !this.taken.some(q => Math.abs(q.x - p.x) < q.hx && Math.abs(q.z - p.z) < q.hz)) this.grove.add('hedge', p, this.r.range(0.95, 1.12), 0.14, p.heading) }
        } else for (const d of [half - 0.14, half + 0.14]) lay(paint, from, g0, d - 0.06, d + 0.06, 0.02)
      }
      from = g1
    }
    for (let d = a + lanes / Math.round(lanes / 3.5); d < e - 1; d += lanes / Math.round(lanes / 3.5)) for (let s = s0; s < s1 - 4; s += 10) if (!gaps.some(q => Math.abs(q - s - 2) < 8)) lay(paint, s, s + 4, d - 0.07, d + 0.07, 0.02)
    lay(paint, s0, s1, e - 0.5, e - 0.38, 0.02); return e + walk + 0.8
  }
  /** Arrows, painted words, manholes and patched asphalt. */
  private wear(s0: number, s1: number, half: number, gaps: number[]) {
    const r = this.r, b = this.still, busy = (s: number) => gaps.some(q => Math.abs(q - s) < 13) || s < s0 + 4 || s > s1 - 6
    for (let s = s0 + r.range(6, 20); s < s1; s += r.range(24, 38)) if (!busy(s)) { const k = r.pick(['ahead', 'nobike', 'slow', 'fifty', 'ahead', 'bus'] as const), d = k === 'nobike' ? 0 : r.pick([-5, 0, 5]); stamp(b, k, s, d, k === 'ahead' ? 1 : 1.5, k === 'nobike' || k === 'bus' ? 6.4 : 3.4) }
    for (let s = s0 + r.range(2, 9); s < s1; s += r.range(9, 22)) if (!busy(s)) r.chance(0.6) ? stamp(b, 'lid', s, r.range(-half + 1.5, half - 1.5), 0.8, 0.8, false, 0.019) : stamp(b, 'patch', s, r.range(-half + 2, half - 2), r.range(1, 2.4), r.range(2, 8), false, 0.017)
    for (const c of gaps) for (const d of [-5.1, 0, 5.1]) { stamp(b, 'box', c - 10.6, d, 2.4, 3.2); stamp(b, d < 0 ? 'left' : d > 0 ? 'right' : 'ahead', c - 18, d, 1.1, 3.6) }
  }
  /** A planted strip with a concrete kerb and a clipped hedge in place of the inner pavement. Supporters still stand on its grass edge. */
  bed(s0: number, s1: number, k: number, o: { gaps?: number[]; half?: number } = {}) {
    const half = o.half ?? 7.8, b = this.still; this.beds.push([s0, s1, k])
    let a = s0
    for (const e of [...(o.gaps ?? []).map(q => [q - 8, q + 8]), [s1, s1]]) {
      if (e[0] - a > 4) {
        b.add(grass, ribbon(a, e[0], k > 0 ? half + 0.25 : -half - 3.9, k > 0 ? half + 3.9 : -half - 0.25, 0.185), null)
        b.add(solid, band(a, e[0], k * half, 0, k * half, 0.27), null, 0x8f8d88); b.add(solid, band(a, e[0], k * half, 0.27, k * (half + 0.26), 0.27), null, 0xa9a7a1)
        for (let s = a + 1.3; s < e[0] - 1; s += 2.35) { const p = place(s, k * (half + 3.2)); if (!taken(s, k * 9)) this.grove.add('hedge', p, this.r.range(0.95, 1.12), 0.14, p.heading) }
      }
      a = e[1]
    }
  }
  /** Whether a spot d metres out on side k is raised pavement. */
  private kerbed(s: number, k: number, d: number) { return d > this.kerb && !this.open.some(q => q[2] === k && s > q[0] && s < q[1]) }
  /** A bus platform with a glazed screen; nobody stands or grows in front of it. */
  stop(s0: number, s1: number, k: number) { this.stops.push([s0, s1, k]); busStop(this.still, this.casting, s0, s1, k, halfAt(s0) + 1.25) }
  private blocked(s: number, k: number) { return this.stops.some(q => q[2] === k && s > q[0] - 1.5 && s < q[1] + 1.5) }
  /** Scooters parked side by side outside the shops. */
  scooters(s0: number, s1: number, k: number, d = 12.3, gaps: number[] = []) {
    const r = this.r
    for (let s = s0 + r.range(0, 6); s < s1; s += r.range(4, 16)) for (let n = Math.floor(r.range(3, 14)); n > 0 && s < s1; n--, s += r.range(0.68, 0.84)) {
      const p = place(s, k * (d + r.range(-0.12, 0.12))); if (gaps.some(q => Math.abs(q - s) < 9) || !this.free(p.x, p.z, d - 0.8)) continue
      this.clutter.add('scooter', at(p.x, p.y + 0.17, p.z, p.heading + (k > 0 ? Math.PI / 2 : -Math.PI / 2) + Math.PI + r.range(-0.12, 0.12)))
    }
  }
  cones(s0: number, s1: number, d: number, gap = 4) { for (let s = s0; s < s1; s += gap) { const p = place(s, d + this.r.range(-0.08, 0.08)); this.clutter.add('cone', at(p.x, p.y + 0.01, p.z, this.r.range(0, 6))) } }
  /** The street the runners leave at a corner, carrying straight on. */
  stub(s: number, len: number, half = 7.8, back = false) {
    const f = frameAt(s), k = back ? -1 : 1, m = at(f.x + f.hx * k * len / 2, 0, f.z + f.hz * k * len / 2, f.heading)
    this.still.add(asphalt, new THREE.PlaneGeometry(half * 2, len).rotateX(-Math.PI / 2), m)
    this.reserve(f.x + f.hx * k * len / 2, f.z + f.hz * k * len / 2, Math.abs(f.hx) > 0.5 ? len / 2 : half + 3, Math.abs(f.hx) > 0.5 ? half + 3 : len / 2)
    for (let i = 0, u = 27; i < 5 && u < len - 3; i++, u += 9) { const q = at(f.x + f.hx * k * u + f.hz * (i % 2 ? 2.6 : -2.6), 0, f.z + f.hz * k * u + f.hx * (i % 2 ? 2.6 : -2.6), f.heading + (i % 2 ? 0 : Math.PI)); if (i === 1 && this.r.chance(0.7)) bus(this.casting, q, this.r.pick([0x2f8a5c, 0xd9802c, 0x2f6fb0])); else if (i !== 2) car(this.casting, q, this.r.pick(CARS)) }
  }
  /** A cross street at s. */
  cross(s: number, len = 150) { const f = frameAt(s); this.still.add(asphalt, new THREE.PlaneGeometry(12, len).rotateX(-Math.PI / 2), at(f.x, 0, f.z, f.heading + Math.PI / 2)); this.reserve(f.x, f.z, Math.abs(f.hx) > 0.5 ? 7 : len / 2, Math.abs(f.hx) > 0.5 ? len / 2 : 7) }

  row(s0: number, s1: number, k: number, d: number, o: { floors?: [number, number]; tall?: [number, number]; mix?: number; styles?: number[]; talls?: number[]; gaps?: number[]; w?: [number, number]; depth?: [number, number]; gap?: number; busy?: number; shops?: boolean } = {}) {
    const r = this.r, gap = o.gap ?? d - 0.8
    this.taken.push(...this.row_.splice(0))
    for (let s = s0; s < s1 - 6;) {
      const w = r.range(...(o.w ?? [11, 21])), c = s + w / 2, p = place(c, k * d), depth = r.range(...(o.depth ?? [13, 18])), h = p.heading + (k > 0 ? 0 : Math.PI)
      // Local +X faces the road
      const ok = [[-0.5, -0.5], [-0.5, 0.5], [-0.5, 0], [0, 0.5], [0, -0.5], [-1, -0.5], [-1, 0.5]].every(([u, v]) => { const X = u * depth, Z = v * w; return this.free(p.x + Math.cos(h) * X + Math.sin(h) * Z, p.z - Math.sin(h) * X + Math.cos(h) * Z, gap) })
      if (!ok || (o.gaps ?? []).some(q => q > s - 6 && q < s + w + 6)) { s += 2.5; continue }
      const big = r.chance(o.mix ?? 0.35)
      building(this.still, at(p.x, 0, p.z, h), w - 0.3, depth, Math.round(big ? r.range(...(o.tall ?? [9, 14])) : r.range(...(o.floors ?? [4, 7]))), r.pick(big ? o.talls ?? [3, 4, 2, 0, 3] : o.styles ?? [0, 0, 1, 3]), o.busy, o.shops)
      const c0 = { x: p.x - Math.cos(h) * depth / 2, z: p.z + Math.sin(h) * depth / 2 }, along = Math.abs(Math.cos(h)) > 0.7; this.row_.push({ ...c0, hx: (along ? depth : w) / 2, hz: (along ? w : depth) / 2 })
      s += w
    }
  }
  /** City blocks filling the land around the course, on a loose grid. near/far: distance kept from the road between s = from and to. */
  blocks(o: { from: number; to: number; near?: number; far?: number; tall?: number; share?: number; /** how many are old low flats, not towers */ low?: number; only?: (x: number, z: number) => boolean }) {
    this.taken.push(...this.row_.splice(0))
    const r = this.r, { near = 30, far = 190, tall = 1, share = 0.82, low = 0.74 } = o, pts: Frame[] = []
    for (let s = this.from - 40; s < this.to + 60; s += 6) pts.push(frameAt(s))
    const xs = pts.map(p => p.x), zs = pts.map(p => p.z), STEP = 25
    for (let gx = Math.min(...xs) - far; gx < Math.max(...xs) + far; gx += STEP) for (let gz = Math.min(...zs) - far; gz < Math.max(...zs) + far; gz += STEP) {
      const x = gx + r.range(-3, 3), z = gz + r.range(-3, 3), w = r.range(14, 21), d = r.range(14, 21)
      if (!r.chance(share) || (o.only && !o.only(x, z)) || this.taken.some(q => Math.abs(q.x - x) < q.hx + w / 2 + 0.5 && Math.abs(q.z - z) < q.hz + d / 2 + 0.5)) continue
      const c = clearance(x, z, o.from, o.to); if (c < near || c > far || clearance(x, z, this.from - 260, this.to + 260) < 26) continue
      block(this.still, at(x, 0, z), w, d, Math.round((r.chance(low) ? r.range(3.6, 6.4) : r.range(8, c < 60 ? 11 : 14)) * tall * (low < 1 && r.chance(0.05) ? 1.7 : 1)), r)
      this.reserve(x, z, w / 2, d / 2)
    }
  }
  trees(kind: Tree, s0: number, s1: number, d: number, gap: number, size: [number, number] = [0.85, 1.1], sides = [-1, 1], avoid: number[] = []) {
    for (const k of sides) for (let s = s0 + this.r.range(0, 3); s < s1; s += gap) {
      const p = place(s, k * d); if (avoid.some(q => Math.abs(q - s) < 8) || this.blocked(s, k) || taken(s, k * d) || !this.free(p.x, p.z, d - 0.6)) continue
      this.grove.add(kind, p, this.r.range(...size), 0.1); if (kind !== 'palm' && !this.beds.some(q => q[2] === k && s > q[0] && s < q[1])) this.still.box(solid, at(p.x, p.y, p.z), 1.5, 0.06, 1.5, 0, 0.2, 0, 0x6a5a48)
    }
  }
  lamps(s0: number, s1: number, d: number, o: { gap?: number; sides?: number[] } & Lamp = {}) { for (const k of o.sides ?? [-1, 1]) for (let s = s0; s < s1; s += o.gap ?? 26) { const p = place(s, k * d); if (this.free(p.x, p.z, d - 0.6)) lamp(this.casting, s, k, d, o) } }
  fence(s0: number, s1: number, share = 0.5, skip: (s: number, k: number) => boolean = () => false, out = 0.55) {
    // Barriers stand where people gather; traffic cones mark the rest.
    const railed = (s: number, k: number) => Math.abs(Math.sin(Math.floor(s / 30) * 12.9898 + k * 4.1)) * 0.98 < share * (livelyAt(s) ? 1.3 : 0.12), skips = skip; skip = (s, k) => skips(s, k) || !railed(s, k) || taken(s, k * (halfAt(s) + out))
    barriers(this.group, s0, s1, (s, k) => skip(s, k) ? null : { d: halfAt(s) + out, y: 0 })
    for (const k of [-1, 1]) for (let s = s0 + 1; s < s1; s += 4.2) if (!railed(s, k) && !skips(s, k) && !AID.some(a => k * a.d > 0 && s > a.from - 3 && s < a.to + 3) && !taken(s, k * (halfAt(s) + out))) this.cones(s, s + 1, k * (halfAt(s) + out - 0.1))
    for (const k of [-1, 1]) for (let s = s0 + 3; s < s1; s += 7.26) if (!skip(s, k) && this.r.chance(0.6)) slogan(this.casting, s, k, halfAt(s) + out - 0.06)
  }
  fan(s: number, d: number, y: number, keen: number, crew = false) {
    const p = place(s, d); this.fans.push({ s, d, x: p.x, y: p.y + y, z: p.z, heading: p.heading + (d > 0 ? Math.PI / 2 : -Math.PI / 2) + this.r.range(-0.35, 0.35), keen, crew })
  }
  /** Runners of the other race, going the same way in the lanes across the road, between d0 and d1. */
  others(s0: number, s1: number, d0: number, d1: number, gap = 5) {
    for (let s = s0; s < s1; s += this.r.range(0.4, 1.6) * gap) { const d = this.r.range(d0, d1), p = place(s, d); this.fans.push({ s, d, x: p.x, y: p.y, z: p.z, heading: p.heading, keen: 1, runs: [s0, s1] }) }
  }
  crowd(s0: number, s1: number, density: number, sides = [-1, 1], out = 1.05) {
    const r = this.r
    for (const k of sides) for (let s = s0; s < s1; s += r.range(0.5, 1.4)) {
      // Supporters bunch up rather than standing in an even line.
      const wave = 0.5 + 0.5 * Math.sin(s * 0.13 + k * 2) * Math.sin(s * 0.041 + 1)
      if (taken(s, k * (halfAt(s) + out)) || this.blocked(s, k)) continue
      if (!r.chance(density * (0.35 + wave) * (livelyAt(s) ? 1 : 0.28)) || AID.some(a => k * a.d > 0 && s > a.from - 2 && s < a.to + 2)) continue
      const d = halfAt(s) + out + r.range(0, 0.4); this.fan(s, k * d, this.kerbed(s, k, d) ? 0.17 : 0, r.next()); if (r.chance(density * 0.55)) this.fan(s + 0.3, k * (d + 0.85), this.kerbed(s, k, d + 0.85) ? 0.17 : 0, r.next())
    }
  }
  finish() {
    kmBoards(this.casting, this.group, this.from, this.to); timingMats(this.casting, this.from, this.to)
    for (const q of toilets(this.casting, this.group, this.from, this.to)) this.fan(q.s, q.d, 0, 0)
    for (const a of AID) if (a.from >= this.from && a.from < this.to) { aidStation(this.casting, this.group, a, this.r); for (let s = a.from - AID_LEAD; s < a.from - 1; s += 2.2) this.cones(s, s + 1, Math.sign(a.d) * (edgeAt(s, a.d) + 0.45)); for (let s = a.from; s < a.to; s += 1.5) this.fan(s, a.d + Math.sign(a.d) * 0.75, 0, 0.4, true) }
    this.group.add(this.still.build(), this.casting.build({ cast: true }), this.grove.build(), this.clutter.build(this.r)); return this
  }
}
export { grass }

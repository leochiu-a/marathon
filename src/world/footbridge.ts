import { at, beam, metal, solid, V } from './batch'
import type { Site } from './site'
import { place } from '../course'

/** A footbridge over the road: a thin deck between open steel sides. With `rise` the sides are arched trusses. */
export function footbridge(q: Site, s: number, o: { y: number; w: number; len: number; color: number; rise?: number }) {
  const { y, w, len, color, rise = 0 } = o, p = place(s, 0), m = at(p.x, 0, p.z, p.heading), b = q.casting, N = Math.round(len / 2.6), L = len / 2
  const top = (u: number) => y + 1.25 + rise * (1 - u * u), spot = (u: number, h: number, z: number) => V(u * L, h, z).applyMatrix4(m)
  q.reserve(p.x, p.z, Math.abs(Math.cos(p.heading)) > 0.7 ? L : w / 2 + 1, Math.abs(Math.cos(p.heading)) > 0.7 ? w / 2 + 1 : L)
  b.box(solid, m, len, 0.3, w, 0, y, 0, color)
  for (const z of [-w / 2, w / 2]) for (let i = 0; i < N; i++) {
    const u = (i / N) * 2 - 1, v = ((i + 1) / N) * 2 - 1, r = rise ? 0.13 : 0.06
    beam(b, solid, spot(u, top(u), z), spot(v, top(v), z), r, color); beam(b, solid, spot(u, y + 0.1, z), spot(v, y + 0.1, z), r, color); beam(b, solid, spot(u, y, z), spot(u, top(u), z), r * 0.8, color)
    if (rise) beam(b, solid, spot(u, i % 2 ? top(u) : y, z), spot(v, i % 2 ? y : top(v), z), r * 0.7, color)
    else for (const h of [0.45, 0.85]) beam(b, metal, spot(u, y + h, z), spot(v, y + h, z), 0.035, color)
  }
  if (rise) for (let i = 1; i < N; i++) { const u = (i / N) * 2 - 1; if (top(u) > y + 2.6) beam(b, solid, spot(u, top(u), -w / 2), spot(u, top(u), w / 2), 0.09, color) }
  for (const k of [-1, 1]) b.box(solid, m, 0.9, y - 0.1, 1.2, k * (L - 1), (y - 0.1) / 2, 0, 0xa5a198)
}

/** A steel stair beside the road, from height y at s down to the ground `len` metres on. */
export function stair(q: Site, s: number, d: number, y: number, len: number, color: number) {
  const b = q.casting, n = Math.round(y / 0.3)
  for (let i = 0; i < n; i++) { const p = place(s + ((i + 0.5) / n) * len, d); b.box(solid, at(p.x, p.y, p.z, p.heading), 2, 0.12, Math.abs(len) / n + 0.06, 0, y * (1 - (i + 0.5) / n), 0, 0x8d908c) }
  for (const e of [-1, 1]) { const a = place(s, d + e), z = place(s + len, d + e); for (const h of [0, 1]) beam(b, solid, V(a.x, a.y + y + h, a.z), V(z.x, z.y + h, z.z), h ? 0.05 : 0.14, color); for (let i = 0; i <= 5; i++) { const p = place(s + (i / 5) * len, d + e), h = y * (1 - i / 5); b.box(metal, at(p.x, p.y, p.z), 0.07, 1, 0.07, 0, h + 0.5, 0, color) } }
  const p = place(s + len / 2, d); q.reserve(p.x, p.z, 2.5, 2.5)
}

/** A light ramp climbing beside the path to a bridge: deck on slim posts between open rails. */
export function approach(q: Site, s0: number, s1: number, d: number, y: number, rail: number, edge: number) {
  const b = q.casting, n = Math.round((s1 - s0) / 2), at_ = (i: number, e: number, h: number) => { const p = place(s0 + ((s1 - s0) * i) / n, d + e); return V(p.x, p.y + (y * i) / n + h, p.z) }
  for (let i = 0; i < n; i++) {
    const p = place(s0 + ((s1 - s0) * (i + 0.5)) / n, d); b.box(solid, at(p.x, p.y, p.z, p.heading), 2.2, 0.3, (s1 - s0) / n + 0.1, 0, (y * (i + 0.5)) / n, 0, 0xb9b6ad)
    if (i % 3 === 2) b.box(solid, at(p.x, p.y, p.z, p.heading), 0.5, (y * i) / n, 0.5, 0, (y * i) / n / 2, 0, 0xb9b6ad)
    for (const e of [-1.1, 1.1]) { beam(b, solid, at_(i, e, 0), at_(i + 1, e, 0), 0.16, edge); beam(b, metal, at_(i, e, 1.2), at_(i + 1, e, 1.2), 0.05, rail); beam(b, metal, at_(i, e, 0), at_(i + 1, e, 1.2), 0.035, rail); beam(b, metal, at_(i, e, 1.2), at_(i + 1, e, 0), 0.035, rail); beam(b, metal, at_(i, e, 0), at_(i, e, 1.2), 0.045, rail) }
  }
}

import * as THREE from 'three'
import { mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'

/** Material slots, resolved to per-runner colours in the shader. */
export const SLOT = { skin: 0, shirt: 1, shorts: 2, shoe: 3, hair: 4, white: 5, bib: 6, accent: 7, dark: 8, leg: 9, sleeve: 10 } as const
/** Rigid groups, posed in the shader. */
export const PART = { torso: 0, legL: 1, legR: 2, armL: 3, armR: 4, head: 5, hip: 6 } as const
/** Optional accessories; a vertex is dropped unless the runner's accessory mask has its bit. */
export const ACC = { none: 0, headband: 1, cap: 2, ponytail: 3, poncho: 4, umbrella: 5 } as const

interface Ring { y: number; rx: number; rz: number; cx?: number; cz?: number }
type P3 = [number, number, number]

/** high: up close. low: across the road. far: a figure a few pixels tall. */
export type Detail = 'high' | 'low' | 'far'

class Builder {
  constructor(private coarse: boolean) {}
  pos: number[] = []; info: number[] = []; uv: number[] = []
  tri(a: P3, b: P3, c: P3, part: number, slot: number, acc: number, bend: (p: P3) => [number, number], uvs = [0, 0, 0, 0, 0, 0]) {
    for (const p of [a, b, c]) {
      const [w1, w2] = bend(p)
      this.pos.push(...p); this.info.push(part, w1, w2, slot + acc * 16)
    }
    this.uv.push(...uvs)
  }
  loft(rings: Ring[], segs: number, part: number, slot: number | ((x: number, y: number, z: number) => number), o: { acc?: number; bend?: (p: P3) => [number, number]; capTop?: boolean; capBottom?: boolean; square?: number } = {}) {
    if (this.coarse) { segs = Math.min(segs, 4); if (rings.length > 3) rings = [rings[0], rings[rings.length >> 1], rings[rings.length - 1]] }
    const bend = o.bend ?? (() => [0, 0] as [number, number]), acc = o.acc ?? 0, e = o.square ?? 1
    const sp = (v: number) => Math.sign(v) * Math.abs(v) ** e
    const pt = (r: Ring, i: number): P3 => {
      const a = ((i + 0.5) / segs) * Math.PI * 2
      return [(r.cx ?? 0) + sp(Math.sin(a)) * r.rx, r.y, (r.cz ?? 0) + sp(Math.cos(a)) * r.rz]
    }
    const sl = (a: P3, b: P3, c: P3) => typeof slot === 'number' ? slot : slot((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3)
    for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < segs; i++) {
      const a = pt(rings[k], i), b = pt(rings[k], i + 1), c = pt(rings[k + 1], i + 1), d = pt(rings[k + 1], i)
      const up = rings[k + 1].y >= rings[k].y
      const q = sl(a, b, [(c[0] + d[0]) / 2, c[1], (c[2] + d[2]) / 2])
      if (up) { this.tri(a, b, c, part, q, acc, bend); this.tri(a, c, d, part, q, acc, bend) }
      else { this.tri(a, c, b, part, q, acc, bend); this.tri(a, d, c, part, q, acc, bend) }
    }
    const cap = (r: Ring, top: boolean) => {
      const m: P3 = [r.cx ?? 0, r.y, r.cz ?? 0]
      for (let i = 0; i < segs; i++) {
        const a = pt(r, i), b = pt(r, i + 1)
        top ? this.tri(a, b, m, part, sl(a, b, m), acc, bend) : this.tri(b, a, m, part, sl(a, b, m), acc, bend)
      }
    }
    const asc = rings[rings.length - 1].y >= rings[0].y
    if (o.capTop ?? true) cap(asc ? rings[rings.length - 1] : rings[0], true)
    if (o.capBottom ?? true) cap(asc ? rings[0] : rings[rings.length - 1], false)
  }
  build(crease: number) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('aInfo', new THREE.Float32BufferAttribute(this.info, 4))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2))
    return mergeVertices(toCreasedNormals(g, crease)) // corners shared by several triangles are then posed once, not once each
  }
}

const smooth = (a: number, b: number, x: number) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t) }

// Joint heights must match the pivots in shader.ts.
export const JOINT = { hipX: 0.088, hipY: 0.9, knee: 0.49, ankle: 0.09, shX: 0.198, shY: 1.385, elbow: 1.12, neck: 1.46 }

export function runnerGeometry(detail: Detail) {
  const hi = detail === 'high', far = detail === 'far', b = new Builder(far), S = SLOT, J = JOINT
  const n = hi ? 12 : far ? 4 : 6
  const thin = <T,>(l: T[]) => hi ? l : l.filter((_, i) => i === 0 || i === l.length - 1 || i % 2 === 1)

  // Pelvis and torso
  b.loft(thin([
    { y: 0.83, rx: 0.1, rz: 0.085 }, { y: 0.88, rx: 0.152, rz: 0.112, cz: -0.006 }, { y: 0.96, rx: 0.15, rz: 0.106 }, { y: 1.01, rx: 0.137, rz: 0.094 },
  ]), n, PART.hip, S.shorts, { square: 0.88 })
  b.loft([
    { y: 0.985, rx: 0.149, rz: 0.106 }, { y: 1.04, rx: 0.142, rz: 0.099 }, { y: 1.13, rx: 0.148, rz: 0.1, cz: 0.002 }, { y: 1.23, rx: 0.168, rz: 0.111, cz: 0.004 },
    { y: 1.32, rx: 0.18, rz: 0.11 }, { y: 1.385, rx: 0.172, rz: 0.094, cz: -0.006 }, { y: 1.425, rx: 0.135, rz: 0.075, cz: -0.01 }, { y: 1.452, rx: 0.078, rz: 0.06, cz: -0.008 },
  ], n, PART.torso, (x, y) => y > 1.435 ? S.skin : Math.abs(x) > 0.135 && y > 1.29 ? S.sleeve : S.shirt, { square: 0.86 })
  b.loft([{ y: 1.43, rx: 0.06, rz: 0.056, cz: -0.008 }, { y: 1.53, rx: 0.05, rz: 0.053, cz: 0.004 }], hi ? 8 : 5, PART.head, S.skin)

  // Head
  const H = (y: number, rx: number, rz: number, cz = 0): Ring => ({ y, rx, rz, cz })
  b.loft(thin([H(1.492, 0.03, 0.03, 0.05), H(1.505, 0.052, 0.06, 0.03), H(1.54, 0.069, 0.083, 0.012), H(1.59, 0.077, 0.093, 0.004), H(1.64, 0.078, 0.095, 0), H(1.685, 0.07, 0.085, -0.003), H(1.715, 0.048, 0.06, -0.005), H(1.728, 0.016, 0.02, -0.006)]), n, PART.head, S.skin)
  if (hi) {
    const none = () => [0, 0] as [number, number]
    b.tri([-0.011, 1.572, 0.094], [0.011, 1.572, 0.094], [0, 1.578, 0.117], PART.head, S.skin, 0, none)
    b.tri([0.011, 1.572, 0.094], [0, 1.618, 0.095], [0, 1.578, 0.117], PART.head, S.skin, 0, none)
    b.tri([0, 1.618, 0.095], [-0.011, 1.572, 0.094], [0, 1.578, 0.117], PART.head, S.skin, 0, none)
    for (const sx of [-1, 1]) {
      b.loft([{ y: 1.6, rx: 0.009, rz: 0.005, cx: sx * 0.03, cz: 0.09 }, { y: 1.621, rx: 0.009, rz: 0.005, cx: sx * 0.03, cz: 0.0895 }], 6, PART.head, S.dark)
      b.loft([{ y: 1.633, rx: 0.015, rz: 0.004, cx: sx * 0.031, cz: 0.09 }, { y: 1.639, rx: 0.014, rz: 0.004, cx: sx * 0.031, cz: 0.089 }], 4, PART.head, S.hair)
      b.loft([{ y: 1.575, rx: 0.007, rz: 0.014, cx: sx * 0.079, cz: -0.008 }, { y: 1.625, rx: 0.011, rz: 0.02, cx: sx * 0.081, cz: -0.012 }], 5, PART.head, S.skin)
    }
    b.loft([{ y: 1.545, rx: 0.02, rz: 0.004, cz: 0.0885 }, { y: 1.551, rx: 0.022, rz: 0.004, cz: 0.0905 }], 4, PART.head, S.accent + 0)
  }
  // Hair: a shell whose lower edge runs from forehead to nape
  {
    const rows = hi ? 5 : far ? 1 : 2
    const pt = (i: number, k: number): P3 => {
      const a = ((i + 0.5) / n) * Math.PI * 2, front = Math.cos(a)
      const y0 = front > 0.25 ? 1.672 : 1.535 + 0.137 * smooth(-0.5, 0.25, front)
      const y = y0 + (1.748 - y0) * (k / rows), u = Math.min(Math.max((y - 1.6) / 0.148, -0.6), 1)
      const r = Math.sqrt(Math.max(0, 1 - u * u * Math.sign(u))) * (hi && k % 2 ? 1.03 : 1)
      return [Math.sin(a) * 0.089 * Math.min(r, 1), y, Math.cos(a) * 0.107 * Math.min(r, 1) - 0.006]
    }
    for (let k = 0; k < rows; k++) for (let i = 0; i < n; i++) {
      const a = pt(i, k), c = pt(i + 1, k), d = pt(i + 1, k + 1), e = pt(i, k + 1), z = () => [0, 0] as [number, number]
      b.tri(a, c, d, PART.head, S.hair, 0, z); b.tri(a, d, e, PART.head, S.hair, 0, z)
    }
  }
  // Accessories
  b.loft([H(1.652, 0.088, 0.107, -0.004), H(1.684, 0.087, 0.105, -0.005)], n, PART.head, S.accent, { acc: ACC.headband, capTop: false, capBottom: false })
  b.loft([H(1.656, 0.094, 0.112, -0.004), H(1.7, 0.09, 0.106, -0.006), H(1.735, 0.066, 0.078, -0.008), H(1.755, 0.02, 0.025, -0.008)], n, PART.head, S.accent, { acc: ACC.cap, capBottom: false })
  b.loft([{ y: 1.652, rx: 0.07, rz: 0.06, cz: 0.135 }, { y: 1.662, rx: 0.072, rz: 0.062, cz: 0.13 }], hi ? 10 : 5, PART.head, S.accent, { acc: ACC.cap })
  b.loft([{ y: 1.665, rx: 0.018, rz: 0.02, cz: -0.118 }, { y: 1.62, rx: 0.034, rz: 0.03, cz: -0.15 }, { y: 1.53, rx: 0.033, rz: 0.028, cz: -0.16 }, { y: 1.42, rx: 0.006, rz: 0.008, cz: -0.15 }], hi ? 7 : 4, PART.head, S.hair, { acc: ACC.ponytail, bend: p => [smooth(1.66, 1.42, p[1]), 0] })

  b.loft([{ y: 0.74, rx: 0.262, rz: 0.222, cz: 0.012 }, { y: 0.95, rx: 0.242, rz: 0.19, cz: 0.008 }, { y: 1.2, rx: 0.238, rz: 0.152 }, { y: 1.37, rx: 0.226, rz: 0.124, cz: -0.006 }, { y: 1.43, rx: 0.158, rz: 0.096, cz: -0.01 }, { y: 1.485, rx: 0.076, rz: 0.076, cz: -0.004 }], n, PART.torso, S.accent, { acc: ACC.poncho, capBottom: false })
  b.loft([{ y: 1.02, rx: 0.011, rz: 0.011, cx: -0.2, cz: 0.2 }, { y: 2.1, rx: 0.011, rz: 0.011, cx: -0.2, cz: 0.2 }], 4, PART.torso, S.dark, { acc: ACC.umbrella })
  b.loft([{ y: 1.84, rx: 0.56, rz: 0.56, cx: -0.12, cz: 0.12 }, { y: 1.97, rx: 0.44, rz: 0.44, cx: -0.12, cz: 0.12 }, { y: 2.06, rx: 0.22, rz: 0.22, cx: -0.12, cz: 0.12 }, { y: 2.09, rx: 0.02, rz: 0.02, cx: -0.12, cz: 0.12 }], 8, PART.torso, S.accent, { acc: ACC.umbrella })
  for (const sx of [1, -1]) {
    const leg = sx > 0 ? PART.legL : PART.legR, arm = sx > 0 ? PART.armL : PART.armR
    const cx = sx * J.hipX
    const legBend = (p: P3): [number, number] => [smooth(J.knee + 0.05, J.knee - 0.05, p[1]), smooth(J.ankle + 0.03, J.ankle - 0.02, p[1])]
    const R = (y: number, r: number, cz = 0, dx = 0): Ring => ({ y, rx: r * 0.96, rz: r, cx: cx + sx * dx, cz })
    b.loft([R(0.1, 0.034, -0.008), R(0.15, 0.034, -0.008), R(0.25, 0.046, -0.014), R(0.36, 0.059, -0.016), R(0.44, 0.053, -0.006), R(0.49, 0.053, 0.003), R(0.54, 0.056, 0.003), R(0.65, 0.07, 0.004), R(0.8, 0.083, 0), R(0.9, 0.084, 0)].filter((_, i) => hi || i % 3 === 0), hi ? 10 : 5, leg, (_x, y) => y < 0.15 ? S.white : S.leg, { bend: legBend, capTop: false, capBottom: false })
    b.loft([R(0.665, 0.085, 0, 0.004), R(0.66, 0.103, 0, 0.007), R(0.78, 0.099, 0, 0.004), R(0.87, 0.089, -0.004), R(0.93, 0.07, -0.004, -0.006)].filter((_, i) => hi || i !== 2), hi ? 10 : 6, leg, S.shorts, { capBottom: false })
    const F = (y: number, rx: number, rz: number, cz: number): Ring => ({ y, rx, rz, cx, cz })
    const footBend = (): [number, number] => [1, 1]
    b.loft([F(0, 0.04, 0.125, 0.042), F(0.028, 0.047, 0.138, 0.045)], hi ? 12 : 6, leg, S.white, { bend: footBend, square: 0.85, capTop: false })
    b.loft([F(0.026, 0.046, 0.136, 0.045), F(0.055, 0.045, 0.122, 0.036), F(0.085, 0.038, 0.075, 0.006), F(0.112, 0.037, 0.045, -0.008)].filter((_, i) => hi || i !== 1), hi ? 12 : 6, leg, S.shoe, { bend: footBend, square: 0.85, capBottom: false })

    const ax = sx * J.shX
    const armBend = (p: P3): [number, number] => [smooth(J.elbow + 0.04, J.elbow - 0.04, p[1]), 0]
    const A = (y: number, r: number, dx = 0, cz = 0, flat = 1): Ring => ({ y, rx: r * flat, rz: r, cx: ax + sx * dx, cz: cz - 0.004 })
    b.loft([A(0.755, 0.014, 0, 0.012, 0.7), A(0.79, 0.034, 0, 0.01, 0.55), A(0.845, 0.036, 0, 0.004, 0.6), A(0.88, 0.024, 0, 0, 0.9), A(0.96, 0.03), A(1.06, 0.041), A(1.12, 0.037), A(1.18, 0.042), A(1.28, 0.049), A(1.35, 0.055, -0.004), A(1.4, 0.052, -0.014), A(1.43, 0.026, -0.03)].filter((_, i) => hi || i % 3 === 1 || i === 11), hi ? 9 : 5, arm, (_x, y) => y > 1.21 ? S.sleeve : S.skin, { bend: armBend })
    if (hi && sx > 0) b.loft([A(0.89, 0.03), A(0.922, 0.031)], 8, arm, S.dark, { bend: armBend })
  }

  // Race bibs, front and back, following the torso
  for (const side of [1, -1]) {
    const cols = hi ? 4 : 1, w = 0.105, y0 = 1.12, y1 = 1.27
    const q = (i: number, top: boolean): P3 => {
      const x = -w + (2 * w * i) / cols, y = top ? y1 : y0
      const rx = top ? 0.174 : 0.148, rz = top ? 0.112 : 0.1
      return [x, y, side * (rz * Math.sqrt(1 - (x / rx) ** 2) * 1.02 + 0.014)]
    }
    for (let i = 0; i < cols; i++) {
      const a = q(i, false), c = q(i + 1, false), d = q(i + 1, true), e = q(i, true), z = () => [0, 0] as [number, number]
      const u = (k: number) => side > 0 ? k / cols : 1 - k / cols, u0 = u(i), u1 = u(i + 1)
      if (side > 0) { b.tri(a, c, d, PART.torso, S.bib, 0, z, [u0, 0, u1, 0, u1, 1]); b.tri(a, d, e, PART.torso, S.bib, 0, z, [u0, 0, u1, 1, u0, 1]) }
      else { b.tri(a, d, c, PART.torso, S.bib, 0, z, [u0, 0, u1, 1, u1, 0]); b.tri(a, e, d, PART.torso, S.bib, 0, z, [u0, 0, u0, 1, u1, 1]) }
    }
  }
  return b.build(hi ? 0.62 : far ? 2 : 0.9)
}

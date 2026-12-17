import * as THREE from 'three'
import { MARK as M, place } from '../course'
import { at, canvasTexture, metal, solid } from './batch'
import { louvre, rod } from './east'
import { asphalt, paint, ribbon } from './road'
import { rng } from '../rng'
import { band, type Site } from './site'

// 麥帥一橋. The road climbs beside an expressway that slides across until it runs overhead: first on white concrete portals,
// then, over the river, between two rows of orange steel columns. It swings off to the left again as the road comes down.

const r = rng(719)
/** Paint over steel or concrete after years of rain: blotches, and streaks running down. */
const weathered = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide, map: canvasTexture(256, 256, g => {
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 3000; i++) { const v = r.chance(0.5) ? 255 : 40; g.fillStyle = `rgba(${v},${v},${v},${r.range(0.02, 0.07)})`; g.fillRect(r.range(0, 256), r.range(0, 256), r.range(1, 4), r.range(1, 3)) }
  for (let i = 0; i < 46; i++) { const x = r.range(0, 256), y = r.range(0, 130), h = r.range(40, 126), k = g.createLinearGradient(0, y, 0, y + h); k.addColorStop(0, `rgba(74,50,32,${r.range(0.05, 0.2)})`); k.addColorStop(1, 'rgba(74,50,32,0)'); g.fillStyle = k; g.fillRect(x, y, r.range(1, 9), h) }
}) })
const ORANGE = 0xe09a2c, CONCRETE = 0xd8d0c0, GRIME = 0x9a917f, SOFFIT = 0x6d655b, GREEN = 0x2f7a5c
const ease = (a: number, b: number, u: number) => THREE.MathUtils.smoothstep(u, a, b)
/** Metres along the bridge from its foot: where the steel starts and ends. */
const STEEL = { from: 66, to: 138 }
/** Half the road between the walls: they close in from the street to two lanes. */
const wide = (u: number) => 8 - 1.9 * (ease(0, 26, u) - ease(172, 196, u))
/** The expressway: how far it lies to the right of the road, and how high. */
const side = (u: number) => -18 * (1 - ease(34, 68, u)) - 30 * ease(144, 212, u), level = (u: number) => 8.8 + 4.9 * ease(-30, 62, u), HALF = 7.6

export function macarthur(q: Site) {
  const b = q.still, c = q.casting, s0 = M.maishuai - 4, s1 = M.nanjing + 2, o = place(M.maishuai + 1, 0)
  /** The bridge is dead straight and heads west. */
  const spot = (u: number, d: number, y: number) => new THREE.Vector3(o.x + 1 - u, y, o.z - d), road = (u: number) => place(M.maishuai + u, 0).y
  const sheet = (a: number, e: number, f: (u: number) => [d0: number, y0: number, d1: number, y1: number], color: number, mat: THREE.Material = weathered, scale = 6) => {
    const n = Math.ceil((e - a) / 3), pos: number[] = [], uv: number[] = [], index: number[] = []
    for (let i = 0; i <= n; i++) { const u = a + (e - a) * i / n, [d0, y0, d1, y1] = f(u); pos.push(...spot(u, d0, y0).toArray(), ...spot(u, d1, y1).toArray()); uv.push(u / scale, 0, u / scale, Math.hypot(d1 - d0, y1 - y0) / scale); if (i < n) { const k = i * 2; index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index); g.computeVertexNormals(); c.add(mat, g, null, color)
  }
  const block = (u: number, d: number, y0: number, y1: number, along: number, across: number, color: number) => { const p = spot(u, d, 0); c.box(weathered, at(p.x, 0, p.z), along, y1 - y0, across, 0, (y0 + y1) / 2, 0, color, 5) }

  // Two carriageways side by side; the race has the right-hand one
  const FAR = -19.4, a0 = -5, e0 = s1 - M.maishuai
  sheet(a0, e0, u => [FAR, road(u) + 0.012, wide(u), road(u) + 0.012], 0xffffff, asphalt)
  for (const d of [0, -13.2]) for (let s = s0; s < s1 - 4; s += 10) b.add(paint, ribbon(s, s + 4, d - 0.07, d + 0.07, 0.02), null, 0xf2efe8)
  for (const k of [-1, 1]) sheet(a0, e0, u => { const d = k * (wide(u) - 0.6), y = road(u) + 0.02; return k > 0 ? [d, y, d + 0.12, y] : [d - 0.12, y, d, y] }, k < 0 ? 0xe9b03a : 0xf2efe8, paint)
  for (const [f, out, foot] of [[(u: number) => -wide(u), -0.55, 0], [wide, 0.5, -1.8], [() => FAR, -0.5, -1.8]] as const) {
    sheet(a0, e0, u => [f(u), road(u), f(u), road(u) + 0.85], GRIME); sheet(a0, e0, u => [f(u), road(u) + 0.85, f(u) + out, road(u) + 0.85], 0xb9b09d); sheet(a0, e0, u => [f(u) + out, road(u) + foot, f(u) + out, road(u) + 0.85], GRIME)
  }
  sheet(a0, e0, u => [FAR - 0.5, road(u) - 1.8, wide(u) + 0.5, road(u) - 1.8], SOFFIT)
  for (let u = 26; u < 176; u += 25) { const h = road(u) - 1.8; if (h > 0.6) for (const d of [-14, 0]) { block(u, d, 0, h, 2.2, 6, 0xb3ada0) } }

  // Beside the road: rails over the river, green anti-glare posts between the carriageways, noise barriers at both ends
  for (const y of [1.12, 1.42]) b.add(weathered, band(s0 + STEEL.from, s0 + STEEL.to + 8, 6.35, y, 6.35, y + 0.16), null, 0xa8753c)
  for (let u = STEEL.from; u < STEEL.to + 8; u += 2.6) block(u, 6.4, road(u) + 0.85, road(u) + 1.6, 0.22, 0.22, 0xa8753c)
  for (let u = 50; u < 190; u += 1.5) if (u < STEEL.from - 2 || u > STEEL.to) block(u, -wide(u) - 0.3, road(u) + 0.85, road(u) + 1.8, 0.12, 0.34, GREEN)
  const barrier = (a: number, e: number, d: (u: number) => number) => { for (let u = a; u < e; u += 4) { sheet(u + 0.08, u + 3.92, v => [d(v), road(v) + 0.85, d(v), road(v) + 3.1], 0xd3ccbe, louvre, 4); block(u, d(u), road(u) + 0.85, road(u) + 3.2, 0.2, 0.26, 0x57534b) } }
  barrier(10, 46, u => -wide(u) - 0.3); barrier(146, 194, u => wide(u) + 0.25); barrier(158, 194, () => FAR - 0.25)

  // The expressway overhead: two box girders with daylight between them, opening into a steel grid over the river
  const A = -84, E = 212
  for (const [x0, x1] of [[-HALF, -1.1], [1.1, HALF]]) sheet(A, E, u => [side(u) + x0, level(u) - 1.5, side(u) + x1, level(u) - 1.5], SOFFIT)
  sheet(A, E, u => [side(u) - 1.1, level(u) - 0.1, side(u) + 1.1, level(u) - 0.1], 0x3c3833)
  for (const x of [-1.1, 1.1]) sheet(A, E, u => [side(u) + x, level(u) - 1.5, side(u) + x, level(u)], 0x58524a)
  for (const x of [-HALF, HALF]) sheet(A, E, u => [side(u) + x, level(u) - 1.5, side(u) + x, level(u) + 1.1], CONCRETE)
  for (let u = STEEL.from; u <= STEEL.to; u += 3) { const p = spot(u, 0, 0); c.box(solid, at(p.x, 0, p.z), 0.3, 0.7, 14.4, 0, level(u) - 1.9, 0, 0x8d7b62) }
  for (const d of [-5, -2.2, 2.2, 5]) sheet(STEEL.from, STEEL.to, u => [d, level(u) - 2.3, d, level(u) - 1.5], 0x7d6d57)
  for (let u = A + 6; u < 34; u += 23) { const d = side(u), y = level(u) - 1.5; for (const k of [-4, 4]) block(u, d + k, 0, y - 1.4, 2, 2, CONCRETE); block(u, d, y - 1.5, y, 2.2, 13.5, CONCRETE) }

  // White portals astride the road
  for (const u of [40, 58, 149, 167]) {
    const y = level(u) - 1.5, left = Math.min(side(u) - 6, -8.7); block(u, (left + 8.6) / 2, y - 1.9, y, 2.3, 8.6 - left + 2.4, CONCRETE)
    for (const d of [left, 8.6]) block(u, d, 0, y - 1.8, 2.3, 2.4, CONCRETE)
  }

  // Orange steel: columns close on both sides, and a slanting leg where each row begins and ends
  const top = level(STEEL.to) - 1.5
  for (const d of [-7.8, 7.8, FAR - 1.4]) {
    for (let u = STEEL.from + 8; u <= STEEL.to - 8; u += 7) block(u, d, road(u) - 2, top, 1.9, d < -12 ? 1.2 : 1.4, ORANGE)
    sheet(STEEL.from, STEEL.to, () => [d - 0.7, top - 0.9, d + 0.7, top - 0.9], ORANGE); for (const x of [-0.7, 0.7]) sheet(STEEL.from, STEEL.to, () => [d + x, top - 0.9, d + x, top + 0.9], ORANGE)
    for (const [foot, head] of [[STEEL.from - 2, STEEL.from + 7], [STEEL.to + 2, STEEL.to - 7]]) {
      const p = spot(foot, d, road(foot) - 1), e = spot(head, d, top), v = e.clone().sub(p), g = new THREE.BoxGeometry(2.7, v.length(), 1.6)
      c.add(weathered, g, new THREE.Matrix4().compose(p.add(e).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()), new THREE.Vector3(1, 1, 1)), ORANGE)
      block(foot, d, road(foot) - 4, road(foot) + 1.2, 3.2, 1.9, ORANGE)
    }
  }
  for (const u of [STEEL.from + 1, STEEL.to - 1]) { const p = spot(u, 0, 0); c.box(weathered, at(p.x, 0, p.z), 1.5, 1.4, 17, 0, top - 0.5, 0, ORANGE, 5) }

  // Power lines stride along the bank
  for (const [u, d] of [[34, 62], [176, 84]]) {
    const p = spot(u, d, 0), H = 46, w = (y: number) => 3.6 * (1 - y / H) + 0.5, V = (x: number, y: number, z: number) => new THREE.Vector3(p.x + x, y, p.z + z), grey = 0xaab0b2
    for (const x of [-1, 1]) for (const z of [-1, 1]) rod(b, V(x * w(0), 0, z * w(0)), V(x * w(H), H, z * w(H)), 0.16, grey)
    for (let y = 0; y < H - 5; y += 5) for (const k of [-1, 1]) { rod(b, V(-w(y), y, k * w(y)), V(w(y + 5), y + 5, k * w(y + 5)), 0.07, grey); rod(b, V(w(y), y, k * w(y)), V(-w(y + 5), y + 5, k * w(y + 5)), 0.07, grey); rod(b, V(k * w(y), y, -w(y)), V(k * w(y + 5), y + 5, w(y + 5)), 0.07, grey) }
    for (const y of [30, 36, 42]) for (const k of [-1, 1]) { rod(b, V(0, y, 0), V(0, y + 0.8, k * 6.5), 0.1, grey); rod(b, V(0, y + 2.2, 0), V(0, y + 0.8, k * 6.5), 0.08, grey) }
    q.reserve(p.x, p.z, 6, 6)
  }
  for (const [a, e] of [[10, 60], [150, 190]]) q.lamps(M.maishuai + a, M.maishuai + e, 8.6, { gap: 22, sides: [1] })
  for (let u = 8; u < 40; u += 6) { const p = spot(u, r.range(13, 19), 0); q.grove.add('camphor', { x: p.x, z: p.z }, r.range(1, 1.3)) } // trees on the bank, level with the ramp
  const near = spot(-34, -17, 0), far = spot(95, -6, 0); q.reserve(near.x, near.z, 52, 10); q.reserve(far.x, far.z, 100, 18)
}

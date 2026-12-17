import * as THREE from 'three'
import { MARK, place, ringCentre, RING_RADIUS, RING_S, S_MIN } from '../course'
import { at, Batch, canvasTexture, solid } from './batch'
import { rng } from '../rng'

const ROAD_HALF = 7
export const CROSSINGS = [66, 190, 352, 446]
export const ringGap = (s: number) => Math.abs(s - RING_S) < 52
/** Planted strips between the race road and the side lanes. */
export const inMedian = (s: number) => s > 8 && s < 590 && !ringGap(s) && !CROSSINGS.some(c => Math.abs(c - s) < 8)
export const MEDIAN = { from: 7.3, to: 12.6 }, SIDEWALK = { from: 18.6, to: 25 }

/** A distance from the centreline: fixed, or changing along the road. */
export type Offset = number | ((s: number) => number)
export const offsetAt = (d: Offset, s: number) => typeof d === 'number' ? d : d(s)
export function ribbon(s0: number, s1: number, d0: Offset, d1: Offset, y: number, uv = 6, step = 2) {
  const n = Math.max(1, Math.ceil((s1 - s0) / step)), pos: number[] = [], t: number[] = [], idx: number[] = []
  for (let i = 0; i <= n; i++) {
    const s = s0 + ((s1 - s0) * i) / n
    for (const q of [d0, d1]) { const d = offsetAt(q, s), p = place(s, d); pos.push(p.x, p.y + y, p.z); t.push(d / uv, s / uv) }
    if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(idx)
  g.computeVertexNormals()
  if (g.attributes.normal.getY(0) < 0) { g.setIndex(idx.flatMap((_, i) => i % 3 ? [] : [idx[i], idx[i + 2], idx[i + 1]])); g.computeVertexNormals() }
  return g
}

const r = rng(5)
const grain = (base: string, dots: number, spread: number) => canvasTexture(512, 512, g => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 70; i++) { const X = r.range(0, 512), Y = r.range(0, 512), q = r.range(30, 120), v = r.chance(0.5) ? 255 : 0; for (const x of [X - 512, X, X + 512]) for (const y of [Y - 512, Y, Y + 512]) { const k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, `rgba(${v},${v},${v},.05)`); k.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = k; g.fillRect(x - q, y - q, q * 2, q * 2) } }
  for (let i = 0; i < dots; i++) { const v = r.chance(0.5) ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${r.range(0.02, spread)})`; g.fillRect(r.range(0, 512), r.range(0, 512), r.range(1, 2.6), r.range(1, 2.6)) }
})
const asphaltTex = grain('#4e5157', 20000, 0.1)
export const asphalt = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.88, vertexColors: true })
export const paving = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, map: canvasTexture(256, 256, g => {
  g.fillStyle = '#8f8e8a'; g.fillRect(0, 0, 256, 256)
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = r.range(-14, 14); g.fillStyle = `rgb(${164 + v},${161 + v},${155 + v})`; g.fillRect(x * 32 + 1 + (y % 2) * 16, y * 32 + 1, 30, 30); g.fillRect(x * 32 + 1 + (y % 2) * 16 - 256, y * 32 + 1, 30, 30) }
}) })
/** Where water lies: shallow puddles among merely damp patches, read as roughness. */
const puddles = canvasTexture(512, 512, g => {
  g.fillStyle = 'rgb(0,132,0)'; g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 90; i++) { const X = r.range(0, 512), Y = r.range(0, 512), q = r.range(14, 74), v = r.chance(0.66) ? 8 : 170; for (const x of [X - 512, X, X + 512]) for (const y of [Y - 512, Y, Y + 512]) { const k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, `rgba(0,${v},0,.9)`); k.addColorStop(0.5, `rgba(0,${v},0,.7)`); k.addColorStop(1, `rgba(0,${v},0,0)`); g.fillStyle = k; g.fillRect(x - q, y - q, q * 2, q * 2) } }
}, false)
puddles.repeat.set(0.4, 0.23)
/** Wets every surface made of one of these, 0 = dry. */
export function soak(wet: number, ...roads: THREE.MeshStandardMaterial[]) {
  for (const m of [...roads, paving]) { m.userData.dry ??= m.roughness; m.roughnessMap = wet ? puddles : null; m.roughness = wet ? 1.7 - wet * 0.85 : m.userData.dry; m.needsUpdate = true }
  paint.roughness = 0.7 - wet * 0.4
}
export const grass = new THREE.MeshStandardMaterial({ map: grain('#5b7340', 30000, 0.16), roughness: 1, vertexColors: true })
export const paint = new THREE.MeshStandardMaterial({ roughness: 0.7, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })

/** Carriageway, planted strips and markings of 仁愛路 and the start plaza. */
export function renaiRoad() {
  const b = new Batch()
  const E0 = S_MIN, E1 = MARK.memorial + 2
  // One wide sheet of asphalt carries the race road and both side lanes; everything else sits on top of it.
  b.add(asphalt, ribbon(E0, E1, -SIDEWALK.from, SIDEWALK.from, 0), null)
  for (const s of CROSSINGS) { const f = place(s, 0); b.add(asphalt, new THREE.PlaneGeometry(13, 560).rotateX(-Math.PI / 2), at(f.x, -0.012, f.z, f.heading + Math.PI / 2)) }
  b.add(asphalt, new THREE.CircleGeometry(RING_RADIUS + 20, 72).rotateX(-Math.PI / 2), at(ringCentre.x, -0.008, ringCentre.z))
  b.add(asphalt, new THREE.PlaneGeometry(30, 620).rotateX(-Math.PI / 2), at(ringCentre.x, -0.014, ringCentre.z))
  b.add(asphalt, new THREE.CircleGeometry(95, 64).rotateX(-Math.PI / 2), at(place(MARK.memorial, 0).x - 46, -0.016, 0))
  // Roundabout island
  const isl = RING_RADIUS - ROAD_HALF - 2.2
  b.add(solid, new THREE.CylinderGeometry(isl, isl, 0.2, 72).translate(0, 0.1, 0), at(ringCentre.x, 0, ringCentre.z), 0xc9c2b8)
  b.add(grass, new THREE.CircleGeometry(isl - 0.4, 72).rotateX(-Math.PI / 2).translate(0, 0.21, 0), at(ringCentre.x, 0, ringCentre.z))
  b.add(solid, new THREE.CylinderGeometry(5.4, 5.8, 0.7, 40).translate(0, 0.35, 0), at(ringCentre.x, 0, ringCentre.z), 0xd8cfc3)
  b.add(new THREE.MeshStandardMaterial({ color: 0x8fc4d2, roughness: 0.08, vertexColors: true }), new THREE.CircleGeometry(4.9, 40).rotateX(-Math.PI / 2).translate(0, 0.72, 0), at(ringCentre.x, 0, ringCentre.z))

  const spans: [number, number][] = []
  for (let s = 0, open = -1; s <= 600; s += 1) { const m = inMedian(s); if (m && open < 0) open = s; if (!m && open >= 0) { spans.push([open, s - 1]); open = -1 } }
  const strip = (s0: number, s1: number, a: number, c: number, kerb: number, top: THREE.Material, tint = 0xffffff) => {
    const lo = Math.min(a, c), hi = Math.max(a, c)
    b.add(top, ribbon(s0, s1, lo, hi, kerb), null, tint)
    for (const d of [lo, hi]) { // kerbstones
      const n = Math.ceil((s1 - s0) / 2)
      for (let i = 0; i < n; i++) { const s = s0 + ((i + 0.5) * (s1 - s0)) / n, p = place(s, d); b.box(solid, at(p.x, 0, p.z, p.heading), 0.22, kerb + 0.03, (s1 - s0) / n - 0.03, 0, (kerb + 0.03) / 2, 0, i % 2 ? 0xbdb5ab : 0xc9c1b6) }
    }
    for (const s of [s0, s1]) { const p = place(s, (lo + hi) / 2); b.box(solid, at(p.x, 0, p.z, p.heading), hi - lo, kerb + 0.03, 0.22, 0, (kerb + 0.03) / 2, 0, 0xc4bcb1) }
  }
  for (const [s0, s1] of spans) for (const k of [-1, 1]) {
    strip(s0, s1, k * MEDIAN.from, k * MEDIAN.to, 0.16, grass)
    strip(s0, s1, k * SIDEWALK.from, k * SIDEWALK.to, 0.16, paving)
  }
  // Plaza at the start
  for (const k of [-1, 1]) strip(-230, 6, k * ROAD_HALF, k * 60, 0.1, paving, 0xf2e6da)

  // Lane markings
  const WHITE = 0xf2efe8, YELLOW = 0xe9b03a, RED = 0xc8402f, Y = 0.006
  const clear = (s: number) => !CROSSINGS.some(c => Math.abs(c - s) < 10)
  // Down to 建國 the road is split by a double white line right of its middle; past it a lane comes the other way on the left
  const WEST = CROSSINGS[2], double = (s0: number, s1: number, d: number, c: number) => { for (const e of [d - 0.14, d + 0.14]) b.add(paint, ribbon(s0, s1, e - 0.06, e + 0.06, Y), null, c) }
  for (const [s0, s1] of spans) if (s0 < WEST) double(s0, s1, 1, WHITE); else { double(s0, s1, -3.7, YELLOW); double(s0, s1, 3.7, WHITE) }
  for (let s = -200; s < 590; s += 10) if (clear(s + 2)) for (const d of s < WEST ? [-2.9, 4] : [0]) b.add(paint, ribbon(s, s + 4, d - 0.07, d + 0.07, Y), null, WHITE)
  for (const d of [-6.65, 6.65]) b.add(paint, ribbon(-200, 590, d - 0.07, d + 0.07, Y), null, d < 0 ? YELLOW : WHITE)
  for (const [s0, s1] of spans) for (const k of [-1, 1]) {
    b.add(paint, ribbon(s0, s1, k * 18.1 - 0.06, k * 18.1 + 0.06, Y), null, RED)
    for (let s = s0; s < s1 - 4; s += 10) b.add(paint, ribbon(s, s + 4, k * 15.6 - 0.06, k * 15.6 + 0.06, Y), null, WHITE)
  }
  for (const c of CROSSINGS) for (const e of [-8.5, 5.5]) for (let d = -6.2; d < 6.6; d += 1.1) b.add(paint, ribbon(c + e, c + e + 3, d, d + 0.5, Y), null, WHITE)
  // Start line and timing mats
  b.add(paint, ribbon(-0.35, 0.35, -6.9, 6.9, Y + 0.004), null, WHITE)
  for (const s of [-1.6, 1]) b.add(solid, ribbon(s, s + 0.6, -6.9, 6.9, 0.02), null, 0x1f6f8f)
  return b.build()
}

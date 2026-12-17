import * as THREE from 'three'
import { place } from '../course'
import { at, solid } from './batch'
import type { Site } from './site'

const both = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide })

/** An elevated slip road that bends as it crosses the course. Its line runs through points given as (s, d, height). */
export function flyover(q: Site, path: [s: number, d: number, y: number][], w: number, color: number) {
  // Straight on from the first point's frame, so that the bend is the same wherever the course turns
  const o = place(path[0][0], 0), hx = Math.sin(o.heading), hz = Math.cos(o.heading), away = path.map(([s, d, y]) => new THREE.Vector3(o.x + hx * (s - path[0][0]) - hz * d, y, o.z + hz * (s - path[0][0]) + hx * d))
  const curve = new THREE.CatmullRomCurve3(away, false, 'centripetal'), N = Math.ceil(curve.getLength() / 4), up = new THREE.Vector3(0, 1, 0)
  const rows = Array.from({ length: N + 1 }, (_, i) => { const t = curve.getTangentAt(i / N); t.y = 0; return { p: curve.getPointAt(i / N), t: t.normalize(), side: t.clone().cross(up) } })
  /** A strip along the curve between two lines, each set by its offset to the side and its height above the deck. */
  const strip = (a: [number, number], e: [number, number], c: number) => {
    const g = new THREE.BufferGeometry(), v: number[] = [], uv: number[] = [], ix: number[] = []
    rows.forEach(({ p, side }, i) => { for (const [x, y] of [a, e]) { v.push(p.x + side.x * x, p.y + y, p.z + side.z * x); uv.push(i, x) } if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2) })
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); q.casting.add(both, g, null, c)
  }
  const dark = new THREE.Color(color).multiplyScalar(0.78).getHex(), h = w / 2
  strip([-h, 0], [h, 0], 0x6f6f70); strip([-h, -0.35], [h, -0.35], dark)
  for (const k of [-1, 1]) { strip([k * h, -0.5], [k * h, 0.95], color); strip([k * h, 0.95], [k * (h - 0.25), 0.95], color); strip([k * h * 0.62, -1.5], [k * h * 0.62, -0.35], 0x77848a) } // parapets, and blue-grey girders below
  strip([-h * 0.62, -1.5], [h * 0.62, -1.5], 0x6d787d)
  for (let i = 5; i < N - 1; i += 6) {
    const { p, t } = rows[i]; if (!q.free(p.x, p.z, 12)) continue
    const m = at(p.x, 0, p.z, Math.atan2(t.x, t.z)); q.casting.box(solid, m, 2.2, p.y - 2.4, 1.8, 0, (p.y - 2.4) / 2, 0, 0xa5a198); q.casting.box(solid, m, w * 0.8, 1, 2, 0, p.y - 2, 0, 0xa5a198)
  }
}

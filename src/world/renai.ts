import * as THREE from 'three'
import { clearance, place, RING_S, ringCentre } from '../course'
import { rng } from '../rng'
import { at, Batch, canvasTexture, solid } from './batch'
import { building, CELL, facades, roof, STYLES, TILE } from './kit'
import { CROSSINGS, grass, ribbon, ringGap } from './road'

/** Buildings and landmarks along 仁愛路. */
export function renaiCity() {
  const r = rng(8), b = new Batch()
  // Blocks that stand out in the course video: brick towers by the start, the white stepped offices before the roundabout, blue glass near 建國
  const known: [number, number, number, number, number, number, number][] = [[14, -1, 22, 17, 1, 0xffb08c, 0], [38, -1, 18, 13, 1, 0xf0a07c, 0], [14, 1, 24, 15, 1, 0xffb490, 0], [42, 1, 14, 10, 1, 0xe9b49c, 0], [152, -1, 24, 15, 3, 0xffffff, 1], [364, 1, 18, 19, 2, 0xa8cdf0, 0], [364, -1, 20, 12, 3, 0xe9ecec, 2], [458, 1, 22, 13, 1, 0xe8a98c, 0], [500, -1, 22, 11, 3, 0xffffff, 1]]
  for (const [s, k, w, floors, style, tint, extra] of known) {
    const p = place(s + w / 2, k * 25.2), m = at(p.x, 0, p.z, p.heading + (k > 0 ? 0 : Math.PI)), h = 4.4 + floors * CELL; building(b, m, w - 0.4, 18, floors, style, 0.2, true, tint)
    if (extra === 1) for (let f = 1; f < floors; f++) b.box(solid, m, 1.3, 0.9, w - 0.6, 0.5, 4.4 + f * CELL, 0, 0xf2f2ee) // deep white sunshades on every floor
    if (extra === 2) b.box(solid, m, 0.5, h - 8, 5, 0.3, h / 2 + 2, 0, 0x2a6fb8)
  }
  // Street walls
  for (const k of [-1, 1]) for (let s = 14; s < 575;) {
    const w = r.range(12, 25), c = s + w / 2
    const blocked = CROSSINGS.some(q => q > s - 8 && q < s + w + 8) || ringGap(s - 12) || ringGap(s + w + 12) || (k > 0 && s + w > 84 && s < 176) || known.some(q => q[1] === k && s < q[0] + q[2] && s + w > q[0])
    if (blocked) { s += 3; continue }
    const p = place(c, k * 25.2), tall = r.next()
    building(b, at(p.x, 0, p.z, p.heading + (k > 0 ? 0 : Math.PI)), w - 0.4, r.range(15, 20), tall < 0.55 ? Math.round(r.range(5, 8)) : Math.round(r.range(9, 15)), tall < 0.6 ? r.pick([0, 1, 4]) : r.pick([2, 3, 4, 4]), 0.25)
    s += w
  }
  for (const [a, z] of [[-40, -9], [9, 40]]) b.add(grass, ribbon(RING_S + a, RING_S + z, 10, 17.5, 0.1), null) // planted islands on its outer side
  // Around the roundabout
  for (let a = 0; a < 360; a += 17) {
    if ([0, 90, 180, 270, 360].some(q => Math.abs(q - a) < 24)) continue
    const t = (a * Math.PI) / 180, R = 62; if (clearance(ringCentre.x + Math.cos(t) * R, ringCentre.z + Math.sin(t) * R, 0, 590) < 28) continue
    if (a === 136) { // the round bank tower with its stacked balconies
      const m = at(ringCentre.x + Math.cos(t) * 66, 0, ringCentre.z + Math.sin(t) * 66), disc = (R: number, h: number, y: number, c: number) => b.add(solid, new THREE.CylinderGeometry(R, R, h, 40).translate(0, y + h / 2, 0), m, c)
      disc(10, 46, 0, 0x4a5358); for (let i = 0; i < 12; i++) disc(12, 1.7, 4 + i * 3.6, 0xcdbfa8); b.box(solid, m, 5, 50, 12, 10, 25, 6, 0xc7b89f); continue
    }
    building(b, at(ringCentre.x + Math.cos(t) * R, 0, ringCentre.z + Math.sin(t) * R, Math.PI - t), 17, 16, Math.round(r.range(9, 15)), r.pick([0, 4, 3, 1]), 0.4)
  }
  // City behind, softened by haze
  for (let i = 0; i < 420; i++) {
    const s = r.range(-200, 760), k = r.chance(0.5) ? 1 : -1, d = k * r.range(58, 260), f = place(Math.min(s, 590), 0), x = s > 590 ? f.x - (s - 590) : f.x, z = -d
    if (Math.abs(x - ringCentre.x) < 20 || (k > 0 && s > 60 && s < 200 && d < 210) || (s > 560 && Math.abs(d) < 110) || CROSSINGS.some(c => Math.abs(c - s) < 16)) continue
    if (s < 10 && Math.abs(d) < 100) continue
    const style = r.pick([0, 1, 2, 3, 4, 0, 4]), w = r.range(14, 30), dp = r.range(14, 26), h = r.range(5, 12) * CELL * (r.chance(0.18) ? 2.1 : 1)
    b.box(facades[style], at(x, 0, z, 0), w, h, dp, 0, h / 2, 0, r.pick(STYLES[style].tints), TILE)
    b.box(solid, at(x, 0, z), w * 0.4, 3, dp * 0.4, r.range(-3, 3), h + 1.5, 0, 0x9b9890)
  }
  landmarks(b)
  return b.build()
}

/** Where it stands; the skyline uses this to know which way to look for it. */
export const TOWER = { x: 265, z: 300 }
/** 508 m tall at scale 1. */
export function taipei101(b: Batch, m: THREE.Matrix4, glass: THREE.Material, solid: THREE.Material) {
  const sq = (w0: number, w1: number, h: number, y: number, c: number, mat = glass) => {
      const g = new THREE.CylinderGeometry(w1 * 0.7071, w0 * 0.7071, h, 4, 1).toNonIndexed().rotateY(Math.PI / 4); g.computeVertexNormals()
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 14, (uv.getY(i) * h) / 12)
      g.translate(0, y + h / 2, 0); b.add(mat, g, m, c)
    }
    sq(66, 50, 112, 0, 0xffffff); b.box(solid, m, 53, 3, 53, 0, 113, 0, 0xa9c4bd)
    for (const [x, z] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const c = new THREE.CylinderGeometry(6.5, 6.5, 2, 24).rotateX(Math.PI / 2).rotateY(x ? Math.PI / 2 : 0).translate(x * 27, 106, z * 27); b.add(solid, c, m, 0xd8c88e) }
    for (let i = 0; i < 8; i++) {
      const y = 116 + i * 34
      sq(43, 54, 31, y, 0xffffff); sq(55, 46, 3, y + 31, 0xbcd8cf, solid)
      for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(solid, m, 5, 4, 5, x * 25, y + 29, z * 25, 0xd6e4dc)
    }
    sq(34, 34, 16, 388, 0xffffff); sq(26, 22, 22, 404, 0xe6f2ee); sq(14, 9, 18, 426, 0xd6e4dc, solid); sq(5, 1.2, 64, 444, 0xd9dfe0, solid)
    b.box(glass, m, 120, 26, 70, -70, 13, -20, 0xdfeae6)
}
function landmarks(b: Batch) {
  const glass = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.4, map: canvasTexture(256, 256, g => {
    g.fillStyle = '#5f9c97'; g.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(210,240,235,${i % 2 ? 0.2 : 0.1})`; g.fillRect(i * 32, 0, 30, 256); g.fillStyle = 'rgba(20,60,64,.5)'; g.fillRect(0, i * 32 + 24, 256, 8) }
  }) })
  taipei101(b, at(TOWER.x, 0, TOWER.z, 0.12, 0.64), glass, solid) // south of the plaza, so behind the runner's left shoulder at the start
  // City hall: broad stepped block just north-east of the start
  {
    const m = at(150, 0, -120)
    for (const [w, h, d, x, z] of [[150, 24, 60, 0, 0], [44, 42, 52, -50, 0], [44, 42, 52, 50, 0], [40, 54, 40, 0, 0]]) { b.box(facades[3], m, w, h, d, x, h / 2, z, 0xf2d9c6, TILE); b.box(solid, m, w + 1.5, 2, d + 1.5, x, h, z, 0xcbb3a2) }
  }
  // Sun Yat-sen Memorial Hall on the right: yellow swept roof over a ring of columns
  {
    const p = place(130, 92), m = at(p.x, 0, p.z, p.heading), Y = 0xe0a63a, C = 0xd9cbb8
    b.box(solid, m, 78, 2.4, 92, 0, 1.2, 0, 0xcfc5b6); b.box(solid, m, 70, 1.6, 84, 0, 3.2, 0, 0xdcd3c4); b.box(facades[3], m, 48, 17, 62, 0, 12, 0, 0xc98f74, TILE)
    for (let i = 0; i < 11; i++) for (const x of [-29, 29]) b.box(solid, m, 2, 17, 2, x, 12, -36 + i * 7.2, C)
    for (let i = 1; i < 8; i++) for (const z of [-36, 36]) b.box(solid, m, 2, 17, 2, -29 + i * 7.25, 12, z, C)
    b.box(solid, m, 62, 2.4, 78, 0, 21.4, 0, 0xc9b08e)
    const g = roof(82, 98, 15, 8, 0.3); g.translate(0, 22.4, 0); b.add(solid, g, m, Y)
    for (let i = 0; i < 9; i++) { b.box(solid, m, 0.14, 9, 0.14, 42, 4.5, -32 + i * 8, 0xe8e8e8); b.box(solid, m, 0.05, 1.5, 2.3, 42, 8, -30.8 + i * 8, [0xc8352b, 0x2f7fb8, 0xf2c230][i % 3]) }
    // Taipei Dome further back
    const q = place(150, 215), dome = new THREE.SphereGeometry(72, 48, 12, 0, 6.2832, 0, Math.PI / 2).scale(1, 0.48, 1); b.add(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.5, roughness: 0.35 }), dome, at(q.x, 8, q.z), 0xd9c7b4)
    b.add(solid, new THREE.CylinderGeometry(72, 70, 9, 48).translate(0, 4.5, 0), at(q.x, 0, q.z), 0xa9978a)
  }
}

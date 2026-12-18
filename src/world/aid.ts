import * as THREE from 'three'
import { type Aid, halfAt, place, TOILETS } from '../course'
import { FARE, fareAt, type Item } from '../fare'
import type { Rng } from '../rng'
import { at, Batch, canvasTexture, metal, solid } from './batch'
import { board, FONT } from './props'
import { paint, ribbon } from './road'

const TABLE = 2.1
const cup = new THREE.CylinderGeometry(0.042, 0.03, 0.1, 7), stood = new THREE.CylinderGeometry(0.042, 0.03, 0.1, 7, 1, true), fill = new THREE.CircleGeometry(0.037, 7).rotateX(-Math.PI / 2).translate(0, 0.052, 0), banana = new THREE.TorusGeometry(0.1, 0.022, 4, 4, 1.7).rotateX(Math.PI / 2)
const NAMES = Object.keys(FARE) as Item[], hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`
const names = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, map: canvasTexture(256 * NAMES.length, 128, g => NAMES.forEach((n, i) => {
  g.fillStyle = hex(FARE[n].cloth); g.fillRect(i * 256, 0, 256, 128); g.fillStyle = n === 'banana' ? '#3a2a08' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${FARE[n].name.length > 2 ? 58 : 80}px ${FONT}`; g.fillText(FARE[n].name, i * 256 + 128, 68)
})) })

/** One table laid with what it serves. Local +Z runs along the road; k is the side of the road. */
function lay(b: Batch, m: THREE.Matrix4, item: Item, k: number, r: Rng) {
  const { cloth, drink } = FARE[item], each = (nx: number, nz: number, dz: number, put: (x: number, z: number) => void) => { for (let i = 0; i < nz; i++) for (let j = 0; j < nx; j++) if (r.chance(0.87)) put(-k * (-0.18 + j * 0.17), (i - (nz - 1) / 2) * dz) }
  const round = (geo: THREE.BufferGeometry, x: number, y: number, z: number, color: number, mat: THREE.Material = solid) => b.add(mat, geo.translate(x, y, z), m, color)
  b.box(solid, m, 0.62, 0.05, 2, 0, 0.8, 0, 0xf4f1ea); b.box(solid, m, 0.58, 0.55, 1.96, 0, 0.52, 0, cloth)
  if (item === 'banana') {
    for (const z of [-0.55, 0.35]) { b.box(solid, m, 0.5, 0.03, 0.8, 0, 0.84, z, 0xb98f5a); for (const x of [-0.25, 0.25]) b.box(solid, m, 0.03, 0.12, 0.8, x, 0.88, z, 0xb98f5a); for (const q of [-0.4, 0.4]) b.box(solid, m, 0.5, 0.12, 0.03, 0, 0.88, z + q, 0xb98f5a) }
    each(2, 12, 0.14, (x, z) => b.add(solid, banana.clone().rotateY(r.range(-0.5, 0.5)).translate(x * 0.8, 0.9 + r.range(0, 0.06), z), m, r.chance(0.8) ? drink : 0xe3c23a))
  } else if (item === 'sponge') {
    for (const z of [-0.5, 0.5]) { round(new THREE.CylinderGeometry(0.28, 0.23, 0.2, 16, 1, true), 0, 0.92, z, 0x3f7fc0); round(new THREE.CircleGeometry(0.27, 16).rotateX(-Math.PI / 2), 0, 0.97, z, 0xb9dff0); for (let i = 0; i < 12; i++) { const a = r.range(0, 6.28), q = r.range(0, 0.18); b.add(solid, new THREE.BoxGeometry(0.11, 0.05, 0.075).rotateY(a).translate(Math.cos(a * 3) * q, 1 + r.range(0, 0.05), z + Math.sin(a * 3) * q), m, r.pick([0xffd94a, 0x8fd4ea, 0xf29ac0])) } }
  } else {
    each(item === 'soup' ? 2 : 3, 9, 0.21, (x, z) => { b.add(solid, stood.clone().translate(x, 0.875, z), m, 0xffffff); b.add(solid, fill.clone().translate(x, 0.875, z), m, drink) })
    const X = k * 0.2 // the crew's side of the table
    if (item === 'sport') { round(new THREE.CylinderGeometry(0.17, 0.15, 0.44, 14), X, 1.05, 0.5, 0xe8762c); round(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 14), X, 1.29, 0.5, 0xf4f4f0) }
    else if (item === 'soup') { round(new THREE.CylinderGeometry(0.21, 0.21, 0.36, 18), X * 0.8, 1, 0.45, 0xc3c8cc, metal); round(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 18), X * 0.8, 1.19, 0.45, 0xd9dde0, metal) }
    else for (let i = 0; i < 5; i++) { const z = -0.7 + i * 0.16, dark = item === 'cola'; round(new THREE.CylinderGeometry(0.05, 0.05, 0.26, 7, 1, true), X * 1.2, 0.95, z, dark ? 0x2a120c : 0xcfe9f5); round(new THREE.CylinderGeometry(0.018, 0.05, 0.06, 7, 1, true), X * 1.2, 1.11, z, dark ? 0x2a120c : 0xcfe9f5); round(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 6), X * 1.2, 1.15, z, dark ? 0xc8281f : 0x2f7fb8) }
  }
}

/** A row of portable toilets facing the road, if one stands between s0 and s1. Returns where the queue waits. */
export function toilets(b: Batch, group: THREE.Group, s0: number, s1: number) {
  return TOILETS.filter(t => t.s >= s0 && t.s < s1).flatMap(({ s, side: k }) => {
    const d = k * (halfAt(s) + 1.7)
    for (let i = 0; i < 5; i++) {
      const p = place(s + i * 1.3, d), m = at(p.x, p.y, p.z, p.heading + (k > 0 ? -Math.PI / 2 : Math.PI / 2))
      b.box(solid, m, 1.2, 2.25, 1.15, 0, 1.13, 0, 0x2f6fb0); b.box(solid, m, 1.26, 0.08, 1.21, 0, 2.29, 0, 0xf2f2ee)
      b.box(solid, m, 0.8, 1.85, 0.03, 0, 1.05, 0.59, i === 2 ? 0x3f8a4f : 0x24588f); b.box(solid, m, 0.1, 0.06, 0.03, 0.28, 1.15, 0.61, i === 2 ? 0x3fd06a : 0xd84a3a)
    }
    const p = place(s - 1.4, k * (halfAt(s) + 0.9)), sign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.5).rotateY(Math.PI), board(384, 136, '#2f6fb0', g => { g.fillStyle = '#fff'; g.font = `900 84px ${FONT}`; g.fillText('流動廁所', 192, 74) }))
    sign.position.set(p.x, p.y + 2.2, p.z); sign.rotation.y = p.heading; group.add(sign); b.add(metal, new THREE.CylinderGeometry(0.04, 0.04, 2, 6).translate(0, 1, 0), at(p.x, p.y, p.z), 0xb9bec4)
    return Array.from({ length: 7 }, (_, i) => ({ s: s - 1 - i * 0.62, d: k * (halfAt(s) + 1.5) }))
  })
}

/** A drink station: named tables in the order runners reach them, then bins, with what people dropped all around. */
export function aidStation(b: Batch, group: THREE.Group, aid: Aid, r: Rng) {
  const k = Math.sign(aid.d), wp = place(aid.from - 12, k * (halfAt(aid.from) - 0.25)), wm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.06), board(256, 352, '#1b8fc4', g => { g.fillStyle = '#fff'; g.font = `900 92px ${FONT}`; g.fillText('補給', 128, 92); g.fillText('站', 128, 190); g.font = '800 44px Arial'; g.fillText('AID', 128, 290) }))
  wm.applyMatrix4(at(wp.x, wp.y + 1.4, wp.z, wp.heading + Math.PI)); wm.castShadow = true; group.add(wm)
  let last: Item | null = null
  for (let s = aid.from; s <= aid.to; s += TABLE) {
    const p = place(s, aid.d), item = fareAt(aid, s); lay(b, at(p.x, p.y, p.z, p.heading), item, k, r)
    if (item === last) continue; last = item
    const q = place(s - 0.6, aid.d + k * 0.34), m = at(q.x, q.y, q.z, q.heading + Math.PI), face = new THREE.PlaneGeometry(1.24, 0.62), uv = face.attributes.uv, n = NAMES.indexOf(item)
    for (let j = 0; j < 4; j++) uv.setX(j, (n + uv.getX(j)) / NAMES.length)
    b.add(names, face.translate(0, 2.5, 0.03), m); b.box(solid, m, 1.28, 0.66, 0.04, 0, 2.5, 0, 0xf4f1ea); b.box(metal, m, 0.05, 2.2, 0.05, 0, 1.1, 0, 0xb9bec4)
  }
  for (let i = 0; i < 3; i++) { const p = place(aid.to + 2.6 + i * 1.1, aid.d + k * 0.1), m = at(p.x, p.y, p.z, p.heading); b.add(solid, new THREE.CylinderGeometry(0.3, 0.25, 0.8, 14, 1, true).translate(0, 0.42, 0), m, i % 2 ? 0x3a7d4f : 0x2f6fb0); b.add(solid, new THREE.SphereGeometry(0.29, 12, 6, 0, 6.3, 0, 1.5).scale(1, 0.5, 1).translate(0, 0.78, 0), m, 0xf2f2ee) }
  const eats = fareAt(aid, aid.to - 8)
  for (let i = 0; i < 130; i++) {
    const s = aid.from + 4 + Math.abs(r.range(-1, 1)) * 26, d = aid.d - k * (0.5 + r.next() ** 1.6 * (Math.abs(aid.d) - 0.6)), p = place(s, d), m = at(p.x, p.y + 0.04, p.z)
    if (i % 9 === 0 && eats === 'banana' && s > aid.to - 10) b.add(solid, banana.clone().rotateY(r.range(0, 6)), m, 0xc9a63a)
    else if (i % 7 === 0 && eats === 'sponge' && s > aid.to - 10) b.add(solid, new THREE.BoxGeometry(0.11, 0.05, 0.075).rotateY(r.range(0, 6)), m, r.pick([0xffd94a, 0x8fd4ea, 0xf29ac0]))
    else b.add(solid, cup.clone().rotateX(1.5).rotateY(r.range(0, 6)), m, 0xf6f6f2)
  }
  b.add(paint, ribbon(aid.from - 1, aid.to + 8, Math.min(aid.d, aid.d - k * 2.2), Math.max(aid.d, aid.d - k * 2.2), 0.012), null, 0x4b4a50)
}

import * as THREE from 'three'
import { edgeAt, place } from '../course'
import type { Rng } from '../rng'
import { at, type Batch, metal, solid } from './batch'
import { board, FONT } from './props'

/** Where each starting pen begins, fastest first; the player lines up in B. */
export const CORRALS = [['A', -3, '#d94a3a'], ['B', -16, '#f0a630'], ['C', -46, '#2b9a6b'], ['D', -84, '#2b6cb0']] as const

/** Lettered boards on poles at the front of each pen, on both sides of the road. */
export function corrals(group: THREE.Group, b: Batch) {
  for (const [name, s, color] of CORRALS) {
    const face = board(256, 320, color, g => { g.fillStyle = '#fff'; g.font = `900 200px ${FONT}`; g.fillText(name, 128, 150); g.font = `900 64px ${FONT}`; g.fillText('起跑區', 128, 272) })
    for (const k of [-1, 1]) {
      const p = place(s, k * (edgeAt(s) + 0.9)), m = at(p.x, p.y, p.z, p.heading)
      b.add(metal, new THREE.CylinderGeometry(0.04, 0.04, 3.2, 6).translate(0, 1.6, 0), m, 0xb9bec4)
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.12).rotateY(Math.PI), face); sign.position.set(p.x, p.y + 2.75, p.z); sign.rotation.y = p.heading; sign.translateZ(-0.03); group.add(sign)
      b.box(solid, m, 0.94, 1.16, 0.03, 0, 2.75, 0.01, 0xeeeeea)
    }
  }
}

/** Ponchos and bin bags worn against the morning chill, dropped at the kerb once the gun has gone. */
export function castoffs(b: Batch, r: Rng, from: number, to: number) {
  for (let i = 0; i < 140; i++) {
    const s = from + (to - from) * r.next() ** 2.2, k = r.chance(0.5) ? 1 : -1, d = k * (edgeAt(s) - r.next() ** 2 * 1.6), p = place(s, d)
    const g = new THREE.IcosahedronGeometry(0.34, 0).scale(r.range(0.8, 1.4), 0.12, r.range(0.6, 1.1)).rotateY(r.range(0, 6.3))
    b.add(solid, g, at(p.x, p.y + 0.03, p.z), r.pick([0xe9edf0, 0xe9edf0, 0xd7e4ea, 0xf3d64b, 0x6fa8dc, 0x2a2b2e, 0xe86a8f]))
  }
}

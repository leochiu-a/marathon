import * as THREE from 'three'
import { ACC } from './crowd/geometry'
import type { Look } from './crowd/mesh'
import { at, Batch, metal, solid } from './world/batch'

const TOWEL = 0x1f5fa8
/** Everyone past the finish is given a towel to wrap up in. */
export const wrapped = (l: Look): Look => ({ ...l, accent: TOWEL, acc: l.acc | 1 << ACC.poncho })

/** The finisher's medal on its ribbon, hung round a neck. Local +Z is the wearer's front. */
export function medal() {
  const b = new Batch(), I = at(0, 0, 0)
  for (const k of [-1, 1]) b.add(solid, new THREE.BoxGeometry(0.035, 0.34, 0.008).rotateZ(k * 0.3).rotateX(-0.2).translate(k * 0.05, 1.3, 0.165), I, 0xe8573a)
  b.add(metal, new THREE.CylinderGeometry(0.075, 0.075, 0.016, 28).rotateX(Math.PI / 2).translate(0, 1.1, 0.225), I, 0xf0b93a); b.add(metal, new THREE.TorusGeometry(0.073, 0.01, 8, 28).translate(0, 1.1, 0.232), I, 0xffdf8a)
  b.box(metal, I, 0.03, 0.085, 0.01, 0, 1.1, 0.236, 0xfff2c4); b.box(metal, I, 0.075, 0.018, 0.01, 0, 1.065, 0.236, 0xfff2c4) // a tower
  const g = b.build({ cast: true }); g.visible = false; return g
}

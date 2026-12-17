import * as THREE from 'three'
import type { Batch } from './batch'
import { solid } from './batch'
import { facades, roof, TILE } from './kit'

/** East Gate (景福門), on a round lawn. Local -Z is the side runners first see. */
export function eastGate(b: Batch, m: THREE.Matrix4, lawn = 24) {
  b.add(solid, new THREE.CylinderGeometry(lawn, lawn, 0.5, 48).translate(0, 0.25, 0), m, 0xc5bdb0); b.add(new THREE.MeshStandardMaterial({ color: 0x7c9a52, roughness: 1, vertexColors: true }), new THREE.CylinderGeometry(lawn - 1.5, lawn - 1.5, 0.1, 48).translate(0, 0.52, 0), m)
  // Local +Z is west; the side facing the runners is -Z.
  const S = 0x7f7d77, RED = 0x6e2f27, GREEN = 0x2c5a48
  b.box(solid, m, 6.4, 5.4, 11, -5.6, 3.2, 0, S); b.box(solid, m, 6.4, 5.4, 11, 5.6, 3.2, 0, S); b.box(solid, m, 17.6, 1.6, 11, 0, 6.7, 0, S); b.box(solid, m, 4.9, 5, 6, 0, 3, 1.5, 0x3a2c28)
  const arch = new THREE.TorusGeometry(2.45, 0.35, 8, 20, Math.PI).translate(0, 3.6, -5.5); b.add(solid, arch, m, 0xbfb19b)
  b.box(solid, m, 18.4, 0.9, 11.8, 0, 7.9, 0, 0xcfccc2)
  // Pale battlements, courses of stone and round clipped trees
  for (let i = 0; i < 12; i++) for (const z of [-5.6, 5.6]) b.box(solid, m, 1, 0.9, 0.5, -8.6 + i * 1.564, 8.8, z, 0xdedbd2)
  for (let i = 0; i < 7; i++) for (const x of [-8.9, 8.9]) b.box(solid, m, 0.5, 0.9, 1, x, 8.8, -5.1 + i * 1.7, 0xdedbd2)
  for (const y of [2, 3.5, 5]) for (const x of [-5.7, 5.7]) b.box(solid, m, 6.3, 0.1, 11.06, x, y, 0, 0x66645f)
  for (const x of [-12.5, 12.5]) for (const z of [-7, 7]) b.add(solid, new THREE.IcosahedronGeometry(2.7, 2).scale(1, 1.15, 1).translate(x, 3.5, z), m, 0x2c4424)
  b.box(solid, m, 14, 4, 7.6, 0, 10.2, 0, RED)
  for (let i = 0; i < 6; i++) b.box(solid, m, 0.5, 4, 0.5, -7.2 + i * 2.88, 10.2, -4.7, 0x8a3a2e)
  for (let i = 0; i < 5; i++) b.box(solid, m, 1.7, 2, 0.1, -5.76 + i * 2.88, 10.1, -3.86, 0x3f6f5c)
  const r1 = roof(20, 13.5, 3.2, 1.5, 0.62); r1.translate(0, 12, 0); b.add(solid, r1, m, GREEN)
  b.box(solid, m, 9.5, 2.4, 5.6, 0, 15.6, 0, RED)
  const r2 = roof(15, 9.6, 4, 1.7, 0.4); r2.translate(0, 16.6, 0); b.add(solid, r2, m, GREEN); b.box(solid, m, 6, 0.6, 0.6, 0, 20.6, 0, 0xb08a3c)
  b.box(solid, m, 3.4, 1.2, 0.2, 0, 13.6, -6.4, 0x1f3f78)
}

/** Presidential Office. Its front faces local -Z. */
export function presidentialOffice(b: Batch, o: THREE.Matrix4) {
  const brick = 0xd09c8c, wall = facades[1], pale = 0xe8dccb
  b.box(wall, o, 130, 22, 40, 0, 11, 0, brick, TILE); for (let i = 0; i < 4; i++) b.box(solid, o, 130.5, 1, 40.5, 0, 3 + i * 6, 0, pale)
  b.box(wall, o, 15, 56, 15, 0, 28, -14, brick, TILE); for (let i = 0; i < 9; i++) b.box(solid, o, 15.4, 1, 15.4, 0, 4 + i * 6, -14, pale); b.box(solid, o, 10, 5, 10, 0, 58, -14, pale)
  b.box(solid, o, 131, 1.4, 41, 0, 22.4, 0, pale); for (const x of [-1, 1]) { b.box(solid, o, 14, 2, 16, x * 60, 30.6, -14, pale) }
  for (let i = 0; i < 6; i++) b.box(solid, o, 1, 10, 1, -7.5 + i * 3, 5, -22.4, pale); b.box(solid, o, 18, 1.4, 4, 0, 10.6, -21.6, pale)
  for (const x of [-60, 60]) b.box(wall, o, 13, 30, 15, x, 15, -14, brick, TILE)
}

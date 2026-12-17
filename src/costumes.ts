import * as THREE from 'three'
import type { Look } from './crowd/mesh'
import { at, Batch, metal, solid } from './world/batch'
import { board, FONT } from './world/props'

/** Fancy dress worn over a standing supporter. Local +Z is the front; the wearer is about 1.75 tall. */
export interface Costume { look: Partial<Look>; model: THREE.Group }
const I = new THREE.Matrix4()
const ball = (r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 20, 14).scale(sx, sy, sz).translate(x, y, z)
const ring = (r: number, t: number, y: number) => new THREE.TorusGeometry(r, t, 8, 24).rotateX(Math.PI / 2).translate(0, y, 0)
const can = (r1: number, r0: number, h: number, y: number) => new THREE.CylinderGeometry(r1, r0, h, 24).translate(0, y, 0)
const tone = (c: number): Partial<Look> => ({ shirt: c, sleeve: c, shorts: c, leg: c })

/** Things to wave, held in both raised hands. */
function inHands(b: Batch, kind: 'fans' | 'sticks') {
  for (const k of [-1, 1]) {
    const m = at(k * 0.3, 1.98, 0.22).multiply(new THREE.Matrix4().makeRotationZ(-k * 0.35))
    if (kind === 'sticks') { b.add(solid, new THREE.CapsuleGeometry(0.05, 0.5, 6, 12).translate(0, 0.25, 0), m, k > 0 ? 0xff5fa2 : 0xffc45e); continue }
    for (let i = -4; i <= 4; i++) b.add(solid, new THREE.BoxGeometry(0.055, 0.34, 0.01).translate(0, 0.2, i % 2 ? 0.008 : -0.008), m.clone().multiply(new THREE.Matrix4().makeRotationZ(i * 0.19)), i % 2 ? 0xd8343f : 0xf5d9a8)
  }
}
function santa(b: Batch) {
  const RED = 0xc4202a, WHITE = 0xf7f5f0
  b.add(solid, can(0.24, 0.37, 0.72, 1.06), I, RED); b.add(solid, ring(0.36, 0.055, 0.72), I, WHITE); b.add(solid, can(0.325, 0.335, 0.08, 0.98), I, 0x1b1b1e); b.box(metal, I, 0.12, 0.1, 0.03, 0, 0.98, 0.335, 0xe8c34a)
  b.add(solid, ball(0.13, 0, 1.47, 0.09, 0.95, 1.25, 0.6), I, WHITE)
  b.add(solid, ring(0.13, 0.045, 1.71), I, WHITE); b.add(solid, new THREE.ConeGeometry(0.14, 0.34, 18).translate(0, 1.89, 0), I, RED); b.add(solid, ball(0.055, 0, 2.07, 0), I, WHITE)
  return { look: { ...tone(RED), shoe: 0x1b1b1e, hair: WHITE, acc: 0 } }
}
function dinosaur(b: Batch, c = 0x4fa85a, belly = 0xe9e2a0) {
  b.add(solid, ball(0.36, 0, 0.98, -0.02, 0.95, 1.35, 0.82), I, c); b.add(solid, ball(0.3, 0, 0.94, 0.09, 0.8, 1.35, 0.78), I, belly)
  b.add(solid, ball(0.2, 0, 1.8, -0.05, 1, 1, 1.1), I, c); b.add(solid, ball(0.15, 0, 1.78, 0.2, 1.05, 0.62, 1.25), I, c); b.add(solid, ball(0.19, 0, 1.6, -0.1, 1, 1.2, 0.8), I, c)
  for (const k of [-1, 1]) { b.add(solid, ball(0.055, k * 0.1, 1.94, 0.06), I, 0xffffff); b.add(solid, ball(0.028, k * 0.105, 1.945, 0.105), I, 0x141414); for (let i = 0; i < 3; i++) b.add(solid, new THREE.ConeGeometry(0.018, 0.05, 6).rotateX(Math.PI).translate(k * (0.12 - i * 0.03), 1.69, 0.22 + i * 0.07), I, 0xffffff) }
  for (let i = 0; i < 7; i++) b.add(solid, new THREE.ConeGeometry(0.075, 0.17, 4).rotateX(-0.9 - i * 0.12).translate(0, 1.98 - i * 0.2, -0.16 - Math.sin(i * 0.5) * 0.17), I, 0xf0a03a)
  b.add(solid, new THREE.ConeGeometry(0.2, 0.85, 14).rotateX(-1.95).translate(0, 0.62, -0.6), I, c)
  return { look: { ...tone(c), acc: 0 } }
}
function banana(b: Batch) {
  const Y = 0xffd93b, path = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.5, -0.06), new THREE.Vector3(0, 1.25, -0.3), new THREE.Vector3(0, 2.2, -0.02)), g = new THREE.TubeGeometry(path, 24, 1, 12), a = g.attributes.position, v = new THREE.Vector3()
  for (let i = 0; i < a.count; i++) { const u = Math.floor(i / 13) / 24, q = path.getPointAt(u); v.fromBufferAttribute(a, i).sub(q).multiplyScalar(0.07 + 0.25 * Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.88)) ** 0.7).add(q); a.setXYZ(i, v.x, v.y, v.z) }
  g.computeVertexNormals(); b.add(solid, g, I, Y); b.add(solid, new THREE.CylinderGeometry(0.05, 0.08, 0.2, 10).translate(0, 2.27, -0.01), I, 0x7a5a22); b.add(solid, ball(0.09, 0, 0.5, -0.06), I, 0x5a4420)
  return { look: { ...tone(Y), acc: 0 } }
}
function bubbleTea(b: Batch) {
  b.add(solid, can(0.36, 0.29, 0.9, 0.95), I, 0xd9a877); b.add(solid, can(0.345, 0.3, 0.02, 1.41), I, 0xf1dcc0); b.add(solid, ring(0.365, 0.03, 1.4), I, 0xffffff)
  for (let i = 0; i < 44; i++) { const t = i * 2.4, y = 0.55 + (i % 4) * 0.085; b.add(solid, ball(0.042, Math.cos(t) * (0.298 + y * 0.02), y, Math.sin(t) * (0.298 + y * 0.02)), I, 0x2a1810) }
  b.box(solid, I, 0.3, 0.3, 0.02, 0, 1.12, 0.335, 0xffffff); b.add(solid, new THREE.TorusGeometry(0.07, 0.016, 6, 16, Math.PI).rotateZ(Math.PI).translate(0, 1.11, 0.35), I, 0x2a1810); for (const k of [-1, 1]) b.add(solid, ball(0.022, k * 0.07, 1.18, 0.35), I, 0x2a1810)
  b.add(solid, new THREE.CylinderGeometry(0.04, 0.04, 0.85, 12).rotateZ(-0.12).translate(0.2, 1.78, -0.16), I, 0xe86a9a)
  return { look: { ...tone(0xf1dcc0), shorts: 0x3a3d45, leg: 0x3a3d45, acc: 4 } }
}
function pineapple(b: Batch) {
  b.add(solid, ball(0.36, 0, 1, 0, 1, 1.36, 0.95), I, 0xe8a42c)
  for (let y = 0; y < 8; y++) for (let i = 0; i < 12; i++) { const h = -0.4 + y * 0.115, r = 0.365 * Math.sqrt(1 - (h / 0.49) ** 2), t = ((i + (y % 2) / 2) / 12) * 6.2832; b.add(solid, new THREE.ConeGeometry(0.05, 0.07, 4).rotateX(Math.PI / 2).rotateY(t).translate(Math.sin(t) * r, 1 + h, Math.cos(t) * r * 0.95), I, y % 2 ? 0xb9741c : 0xc98422) }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 8 - j * 2; i++) { const t = (i / (8 - j * 2)) * 6.2832 + j * 0.4; b.add(solid, new THREE.ConeGeometry(0.05, 0.42, 5).translate(0, 0.21, 0).rotateX(0.75 - j * 0.3).rotateY(t).translate(Math.sin(t) * 0.07, 1.73 + j * 0.04, Math.cos(t) * 0.07), I, [0x3f8a45, 0x55a352, 0x6dbb5e][j]) }
  return { look: { ...tone(0xe8a42c), shorts: 0x3f8a45, leg: 0x3f8a45, acc: 0 } }
}

/** A line-up of everyday fancy dress; no characters from films or games. */
export function troupe(): Costume[] {
  const makers: ((b: Batch) => { look: Partial<Look> })[] = [santa, dinosaur, banana, bubbleTea, pineapple, b => dinosaur(b, 0xe07a9a, 0xffe6d6)]
  return Array.from({ length: 10 }, (_, i) => { const b = new Batch(), { look } = makers[i % makers.length](b); inHands(b, i % 3 === 1 ? 'fans' : 'sticks'); return { look, model: b.build({ cast: true }) } })
}

/** A hand-painted sign on a pole. Local +Z is its front. */
export function placard(...lines: string[]) {
  const size = Math.min(108, 690 / Math.max(...lines.map(t => t.length)))
  const g = new THREE.Group(), face = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.14), board(760, 456, '#fff6dc', c => {
    c.strokeStyle = '#d8343f'; c.lineWidth = 16; c.strokeRect(16, 16, 728, 424); c.fillStyle = '#2a1c12'; c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach((t, i) => c.fillText(t, 380, 152 + i * 156))
  })), b = new Batch()
  face.position.set(0, 2.55, 0.035); b.box(solid, I, 1.94, 1.18, 0.04, 0, 2.55, 0, 0xc9a06a); b.add(solid, new THREE.CylinderGeometry(0.022, 0.022, 1.5, 8).translate(0, 1.45, -0.02), I, 0xa9784a)
  g.add(b.build({ cast: true }), face); return g
}

/** Cardboard train: each runner wears one carriage at the waist. The first is the engine, the last carries a sign. */
export function cardboardTrain(cars: number): Costume[] {
  const PAINT = [0x1f5f5b, 0xe0532f, 0xf2b12c, 0x2f7fb8, 0x6a9c3a, 0xd9487a, 0x7b5aa6], CARD = 0xb98a56
  return Array.from({ length: cars }, (_, i) => {
    const b = new Batch(), c = PAINT[i % PAINT.length], w = 0.78, l = 1.04, y = 1.04, h = 0.42
    for (const k of [-1, 1]) {
      b.box(solid, I, 0.03, h, l, k * w / 2, y, 0, c); b.box(solid, I, w, h, 0.03, 0, y, k * l / 2, c); b.box(solid, I, 0.034, 0.035, l, k * w / 2, y + h / 2, 0, CARD); b.box(solid, I, 0.036, 0.04, l, k * w / 2, y - 0.1, 0, 0xfff1d0)
      for (const z of i ? [-0.3, 0, 0.3] : [-0.3]) b.box(solid, I, 0.04, 0.15, 0.19, k * w / 2, y + 0.06, z, 0xcfeaf0)
      for (const z of [-0.3, 0.3]) { b.add(solid, new THREE.CylinderGeometry(0.13, 0.13, 0.03, 18).rotateZ(Math.PI / 2).translate(k * (w / 2 + 0.03), y - h / 2, z), I, 0x2b2420); b.add(solid, new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12).rotateZ(Math.PI / 2).translate(k * (w / 2 + 0.035), y - h / 2, z), I, 0xf2c230) }
      b.box(solid, I, 0.035, 0.2, 0.012, k * 0.13, 1.3, 0.125, CARD); b.box(solid, I, 0.035, 0.2, 0.012, k * 0.13, 1.3, -0.125, CARD)
    }
    if (!i) { // boiler, chimney and lamp
      b.add(solid, new THREE.CylinderGeometry(0.27, 0.27, 0.5, 24).rotateX(Math.PI / 2).translate(0, y + 0.02, l / 2 + 0.25), I, c); b.add(metal, new THREE.CylinderGeometry(0.28, 0.28, 0.04, 24).rotateX(Math.PI / 2).translate(0, y + 0.02, l / 2 + 0.5), I, 0xf2c230)
      b.add(solid, new THREE.CylinderGeometry(0.1, 0.065, 0.3, 14).translate(0, y + 0.4, l / 2 + 0.32), I, 0x2b2420); b.add(metal, ball(0.07, 0, y + 0.06, l / 2 + 0.54), I, 0xfff3c4)
    }
    const model = b.build({ cast: true })
    if (i === cars - 1) { const s = placard('破三列車', '3:00 準時進站'); s.scale.setScalar(0.72); s.position.set(0, 0.62, -l / 2); s.rotation.y = Math.PI; model.add(s) }
    return { look: { shirt: i ? c : 0x22304a, sleeve: i ? c : 0x22304a, acc: i ? (i % 2 ? 0 : 1 << 1) : 1 << 2, accent: i ? 0xfff1d0 : 0x22304a }, model }
  })
}

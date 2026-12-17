import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { place } from '../course'
import type { Rng } from '../rng'
import { at, Batch, canvasTexture, glow, metal, solid } from './batch'

/** Small things a Taipei street is full of: scooters, traffic cones, painted words, bus stops. */

const tinted = (g: THREE.BufferGeometry, color: number) => { const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); q.deleteAttribute('uv'); return q }
const block = (w: number, h: number, d: number, x: number, y: number, z: number, color: number, tilt = 0) => tinted(new THREE.BoxGeometry(w, h, d).rotateX(tilt).translate(x, y, z), color)
const W = 0xffffff, K = 0x17181a // white parts take the colour of each scooter
const scooterShape = () => mergeGeometries([
  ...[-0.6, 0.62].map(z => tinted(new THREE.CylinderGeometry(0.25, 0.25, 0.13, 12).rotateZ(Math.PI / 2).translate(0, 0.25, z), K)),
  block(0.3, 0.1, 0.5, 0, 0.3, 0.14, K), block(0.34, 0.34, 0.62, 0, 0.56, -0.42, W), block(0.3, 0.1, 0.68, 0, 0.79, -0.36, K), block(0.16, 0.14, 0.3, 0, 0.5, -0.82, K, 0.4),
  block(0.4, 0.62, 0.1, 0, 0.62, 0.46, W, -0.28), block(0.3, 0.2, 0.2, 0, 0.99, 0.36, W), block(0.62, 0.05, 0.05, 0, 1.06, 0.3, K), block(0.16, 0.1, 0.03, 0, 1, 0.475, 0xfff6dc), block(0.2, 0.08, 0.03, 0, 0.66, -0.74, 0x9c1a14),
  ...[-0.33, 0.33].map(x => block(0.12, 0.08, 0.02, x, 1.2, 0.3, 0x9aa3a8)), block(0.2, 0.12, 0.02, 0, 0.42, -0.95, 0xf2f2ee),
])
const coneShape = () => mergeGeometries([
  tinted(new THREE.BoxGeometry(0.42, 0.04, 0.42).translate(0, 0.02, 0), 0x1e1e20), tinted(new THREE.CylinderGeometry(0.115, 0.17, 0.26, 12, 1, true).translate(0, 0.17, 0), 0xe8481c),
  tinted(new THREE.CylinderGeometry(0.08, 0.115, 0.16, 12, 1, true).translate(0, 0.38, 0), 0xf4f4f0), tinted(new THREE.CylinderGeometry(0.025, 0.08, 0.26, 12).translate(0, 0.59, 0), 0xe8481c),
])
const shapes: { scooter?: THREE.BufferGeometry; cone?: THREE.BufferGeometry } = {}
const SCOOTERS = [0xf1f1ee, 0x26282c, 0x9aa1a6, 0x7c1f1c, 0x24406a, 0xd9d3c4, 0x3a6a5c, 0xc2c6c8, 0x26282c, 0xe2b23c]

/** Positions gathered while a stage is built, drawn as instances. */
export class Clutter {
  private spots = { scooter: [] as THREE.Matrix4[], cone: [] as THREE.Matrix4[] }
  add(kind: 'scooter' | 'cone', m: THREE.Matrix4) { this.spots[kind].push(m) }
  build(r: Rng) {
    const group = new THREE.Group(), c = new THREE.Color()
    shapes.scooter = scooterShape(); shapes.cone = coneShape()
    for (const kind of ['scooter', 'cone'] as const) for (let i = 0; i < this.spots[kind].length; i += 60) {
      const l = this.spots[kind].slice(i, i + 60), mesh = new THREE.InstancedMesh(shapes[kind]!, plain, l.length)
      l.forEach((m, j) => { mesh.setMatrixAt(j, m); mesh.setColorAt(j, c.set(kind === 'scooter' ? r.pick(SCOOTERS) : 0xffffff)) }); mesh.computeBoundingSphere(); mesh.castShadow = mesh.receiveShadow = true; group.add(mesh)
    }
    return group
  }
}
const plain = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 })

const KINDS = ['ahead', 'left', 'right', 'slow', 'fifty', 'nobike', 'bus', 'box', 'lid', 'patch'] as const
export type Mark = typeof KINDS[number]
/** Painted arrows and words, manhole covers and repair patches: one sheet, five across. */
const marks = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, map: canvasTexture(1280, 1024, g => {
  const cell = (i: number, f: () => void) => { g.save(); g.beginPath(); g.rect((i % 5) * 256, Math.floor(i / 5) * 512, 256, 512); g.clip(); g.translate((i % 5) * 256, Math.floor(i / 5) * 512); f(); g.restore() }
  const WHITE = 'rgba(238,238,232,.92)', YELLOW = 'rgba(226,176,62,.92)'
  const shaft = () => { g.fillStyle = WHITE; g.fillRect(108, 150, 40, 350) }, head = (pts: number[][]) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill() }
  cell(0, () => { shaft(); head([[128, 10], [214, 190], [42, 190]]) })
  cell(1, () => { g.fillStyle = WHITE; g.fillRect(128, 190, 40, 310); g.fillRect(90, 170, 78, 46); head([[10, 194], [100, 80], [100, 306]]) })
  cell(2, () => { g.fillStyle = WHITE; g.fillRect(88, 190, 40, 310); g.fillRect(88, 170, 78, 46); head([[246, 194], [156, 80], [156, 306]]) })
  const tall = (t: string, color: string) => { const n = t.length; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${n > 1 ? 150 : 230}px "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif`; [...t].forEach((c, i) => { g.save(); g.translate(128, (512 / n) * (i + 0.5)); g.scale(1.5, n > 1 ? 0.82 : 1.9); g.fillText(c, 0, 0, 160); g.restore() }) }
  cell(3, () => tall('慢', WHITE))
  cell(4, () => { g.fillStyle = YELLOW; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 220px Arial'; g.translate(128, 266); g.scale(0.95, 2); g.fillText('50', 0, 0, 250) })
  cell(5, () => tall('禁行機車', YELLOW)); cell(6, () => tall('公車專用', YELLOW))
  cell(7, () => { g.strokeStyle = WHITE; g.lineWidth = 12; g.strokeRect(10, 10, 236, 492); g.fillStyle = WHITE; g.beginPath(); g.ellipse(84, 320, 30, 60, 0, 0, 7); g.ellipse(176, 320, 30, 60, 0, 0, 7); g.fill(); g.fillRect(84, 250, 92, 50); g.fillRect(60, 180, 60, 40); g.fillRect(150, 130, 14, 150) })
  cell(8, () => { g.fillStyle = 'rgba(52,54,56,.95)'; g.beginPath(); g.ellipse(128, 256, 118, 236, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(112,114,114,.9)'; g.lineWidth = 7; for (const k of [0.92, 0.6, 0.3]) { g.beginPath(); g.ellipse(128, 256, 118 * k, 236 * k, 0, 0, 7); g.stroke() } g.fillStyle = 'rgba(112,114,114,.9)'; for (let i = 0; i < 12; i++) { const a = i * 0.5236; g.fillRect(124 + Math.cos(a) * 84, 250 + Math.sin(a) * 168, 9, 14) } })
  cell(9, () => { g.fillStyle = 'rgba(48,49,52,.5)'; g.fillRect(6, 6, 244, 500); g.strokeStyle = 'rgba(28,28,30,.6)'; g.lineWidth = 5; g.strokeRect(6, 6, 244, 500) })
}) })
/** Lays a marking on a level road, reading the right way up for someone running along it (or against, if back). */
export function stamp(b: Batch, kind: Mark, s: number, d: number, w: number, len: number, back = false, y = 0.024) {
  const i = KINDS.indexOf(kind), g = new THREE.PlaneGeometry(w, len).rotateX(-Math.PI / 2).rotateY(back ? 0 : Math.PI), u = g.attributes.uv, p = place(s, d)
  for (let j = 0; j < 4; j++) u.setXY(j, ((i % 5) + u.getX(j)) / 5, 1 - (Math.floor(i / 5) + 1 - u.getY(j)) / 2)
  b.add(marks, g, at(p.x, p.y + y, p.z, p.heading))
}

const pane = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xffffff, roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
/** Bus platform beside the road: a raised strip with a long glazed screen and a thin roof. */
export function busStop(still: Batch, casting: Batch, s0: number, s1: number, k: number, near: number) {
  for (let s = s0; s < s1 - 2; s += 2.6) {
    const p = place(s + 1.3, k * near), m = at(p.x, p.y, p.z, p.heading + (k > 0 ? 0 : Math.PI)) // local +X points away from the road
    still.box(solid, m, 2.6, 0.24, 2.62, 1.3, 0.12, 0, 0x8f8e8a); still.box(solid, m, 0.14, 0.26, 2.62, 0.05, 0.13, 0, 0xc9a23a)
    still.box(pane, m, 0.05, 1.9, 2.4, 0.35, 1.5, 0, 0x6f9a8c); casting.box(metal, m, 0.1, 2.9, 0.1, 0.35, 1.6, 1.3, 0xb9c0bf); casting.box(metal, m, 0.08, 0.1, 2.6, 0.35, 0.52, 0, 0xb9c0bf); casting.box(metal, m, 0.08, 0.1, 2.6, 0.35, 2.48, 0, 0xb9c0bf)
    casting.add(metal, new THREE.BoxGeometry(2.5, 0.09, 2.6).rotateZ(0.08).translate(1.3, 3.05, 0), m, 0x9fb5aa); if (Math.round(s) % 3 === 0) still.box(glow, m, 0.06, 1.3, 0.9, 1.9, 1.5, 0, 0xc9d6da)
  }
}
/** Metro entrance: a pale rounded shelter with a lit stairwell. */
export function metro(still: Batch, casting: Batch, s: number, d: number) {
  const p = place(s, d), m = at(p.x, p.y + 0.17, p.z, p.heading), FRAME = 0xdcdad2, L = 8.4
  /** The cross-section: upright sides whose tops curve over into the roof. */
  const hood = (w: number, h: number, r: number, depth: number, wall: number) => { const line = (o: THREE.Path, x: number, y: number, c: number) => { o.moveTo(-x, 0); o.lineTo(-x, y - c); o.absarc(-x + c, y - c, c, Math.PI, Math.PI / 2, true); o.lineTo(x - c, y); o.absarc(x - c, y - c, c, Math.PI / 2, 0, true); o.lineTo(x, 0); o.closePath(); return o }, shape = line(new THREE.Shape(), w, h, r) as THREE.Shape; shape.holes.push(line(new THREE.Path(), w - wall, h - wall, r - wall)); return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 10 }) }
  still.add(pane, hood(1.72, 3.82, 1.1, L, 0.05).translate(0, 0, -L / 2), m, 0xcfe0dc); for (let i = 0; i <= 5; i++) casting.add(solid, hood(1.8, 3.9, 1.16, i % 5 ? 0.14 : 0.42, 0.22).translate(0, 0, -L / 2 + i * (L - 0.42) / 5), m, FRAME)
  casting.box(solid, m, 2.3, 0.16, L, 0, 3.86, 0, FRAME); for (const x of [-1.76, 1.76]) { casting.box(solid, m, 0.3, 1.1, L, x, 0.55, 0, 0x55595c); casting.box(solid, m, 0.2, 0.1, L, x, 2.5, 0, FRAME) }
  still.box(glow, m, 3, 2.5, 0.05, 0, 1.35, L / 2 - 0.5, 0xe6d9a8); for (const x of [-0.7, 0.7]) still.box(glow, m, 0.16, 0.06, L - 1, x, 3.5, 0, 0xffe9b8); still.box(glow, m, 0.9, 0.9, 0.06, -0.95, 2.95, -L / 2 - 0.05, 0xe08a2c); still.box(glow, m, 0.9, 0.9, 0.06, 0.15, 2.95, -L / 2 - 0.05, 0x2f6fb0)
}
/** The green and red pair of mailboxes. */
export function mailboxes(b: Batch, s: number, d: number) {
  const p = place(s, d), m = at(p.x, p.y + 0.17, p.z, p.heading + (d > 0 ? 0 : Math.PI)); for (const [z, c] of [[-0.36, 0x1f6a45], [0.36, 0xb3221c]]) { b.box(solid, m, 0.46, 0.8, 0.52, 0, 1.1, z, c); b.box(solid, m, 0.14, 0.75, 0.14, 0, 0.36, z, c); b.box(solid, m, 0.02, 0.06, 0.34, -0.24, 1.36, z, 0x161616) }
}
export function bus(b: Batch, m: THREE.Matrix4, stripe: number) {
  b.box(metal, m, 2.45, 2.5, 11, 0, 1.75, 0, 0xeceeec); b.box(solid, m, 2.48, 0.55, 11.03, 0, 0.95, 0, stripe); b.box(metal, m, 2.49, 1, 10.2, 0, 2.1, -0.1, 0x1f2a30); b.box(metal, m, 2.2, 1.3, 11.06, 0, 2, 0, 0x222d33); b.box(glow, m, 1.5, 0.28, 11.1, 0, 2.82, 0, 0xe08a2c); b.box(metal, m, 1.8, 0.3, 4, 0, 3.1, -1, 0xd5d8d6)
  for (const x of [-1.1, 1.1]) for (const z of [-3.4, 3.3]) b.add(solid, new THREE.CylinderGeometry(0.48, 0.48, 0.3, 14).rotateZ(Math.PI / 2).translate(x, 0.48, z), m, 0x1b1c1f)
}

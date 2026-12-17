import * as THREE from 'three'
import { halfAt, place, RACE } from './course'
import { ACC } from './crowd/geometry'
import type { Look, PeopleMesh, Pose } from './crowd/mesh'
import { at, Batch, canvasTexture, metal, solid } from './world/batch'
import { board, FONT } from './world/props'

const SEEN = 160, REACH = 2.4, MEDICS = 3, GAP = 2.2
const CREW: Look = { shirt: 0x2c3a52, shorts: 0x3a3f4a, skin: 0xe8b48c, hair: 0x17130f, shoe: 0x22262e, leg: 0x3a3f4a, sleeve: 0x2c3a52, accent: 0x22262e, bib: 0, acc: 1 << ACC.cap, scale: 1, seed: 0.2 }
const MEDIC: Look = { ...CREW, shirt: 0xf4f4f0, sleeve: 0xf4f4f0, accent: 0x1f8f5f, shorts: 0x1f6f50, leg: 0x1f6f50 }
const pose: Pose = { x: 0, y: 0, z: 0, heading: 0, phase: 0, run: 0, cheer: 0, fade: 1, lean: 0 }

/** A camera on a one-legged stand. Local +Z looks along the lens. */
function rig(s: number, d: number, turn: number) {
  const b = new Batch(), p = place(s, d), m = at(p.x, p.y, p.z, p.heading + turn)
  b.box(solid, m, 0.17, 0.13, 0.1, 0, 1.6, 0.3, 0x17181b); b.add(solid, new THREE.CylinderGeometry(0.055, 0.045, 0.24, 14).rotateX(Math.PI / 2).translate(0, 1.6, 0.46), m, 0xe9e9e4); b.box(solid, m, 0.07, 0.06, 0.06, 0, 1.7, 0.3, 0x17181b)
  b.box(metal, m, 0.025, 1.54, 0.025, 0, 0.77, 0.36, 0x2b2d33); return b.build({ cast: true })
}
function firstAid(s: number, side: number) {
  const b = new Batch(), group = new THREE.Group(), d = side * (halfAt(s) + 0.75)
  for (let i = 0; i < MEDICS; i++) {
    const p = place(s + (i - 1) * GAP, d), m = at(p.x, p.y, p.z, p.heading); b.box(solid, m, 0.6, 0.05, 1.9, 0, 0.78, 0, 0xf4f1ea); b.box(solid, m, 0.56, 0.55, 1.86, 0, 0.5, 0, 0x1f8f5f)
    for (let k = 0; k < 6; k++) b.add(metal, new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8).translate((k % 2 - 0.5) * 0.2, 0.9, -0.7 + k * 0.27), m, k % 3 ? 0xf4f4f0 : 0x3aa5c9)
  }
  const face = board(256, 352, '#ffffff', g => { g.fillStyle = '#1f8f5f'; g.fillRect(96, 26, 64, 160); g.fillRect(48, 74, 160, 64); g.font = `900 78px ${FONT}`; g.fillText('醫護站', 128, 246); g.font = `800 40px ${FONT}`; g.fillText('痠痛噴霧', 128, 314) })
  const q = place(s - 9, side * (halfAt(s) + 0.2)), sign = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.06), face); sign.applyMatrix4(at(q.x, q.y + 1.4, q.z, q.heading + Math.PI)); sign.castShadow = true; b.box(metal, at(q.x, q.y, q.z), 0.06, 0.7, 0.06, 0, 0.35, 0, 0x888888)
  group.add(b.build({ cast: true }), sign); return group
}

/** People working the race: photographers, and medics with spray for sore legs. */
export class Staff {
  readonly group = new THREE.Group()
  private shots = RACE.photos.map(([s, side]) => { const d = side * (halfAt(s) + 0.2), turn = Math.PI + side * 0.35, g = rig(s, d, turn); this.group.add(g); return { s, d, turn, g } })
  private posts = RACE.medics.map(([s, side]) => { const g = firstAid(s, side); this.group.add(g); return { s, side, g } })
  private flash = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 9, 9) })); private lit = -9
  private mist = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, map: canvasTexture(64, 64, g => { const k = g.createRadialGradient(32, 32, 0, 32, 32, 32); k.addColorStop(0, 'rgba(244,251,255,.9)'); k.addColorStop(1, 'rgba(244,251,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 64, 64) }) })); private puff = -9
  constructor() { this.flash.visible = this.mist.visible = false; this.group.add(this.flash, this.mist) }
  reset() { this.lit = this.puff = -9 }
  /** The photographer who takes the runner's picture on the way from s0 to s. Returns which side they are on. */
  shoot(s0: number, s: number, time: number) {
    const q = this.shots.find(q => s0 < q.s - 6 && s >= q.s - 6); if (!q) return 0
    const p = place(q.s, q.d), a = p.heading + q.turn; this.flash.position.set(p.x + Math.sin(a) * 0.42, p.y + 1.76, p.z + Math.cos(a) * 0.42); this.lit = time; return Math.sign(q.d)
  }
  /** Medics whose table starts within reach ahead: -1 left, 1 right, 0 none. */
  medicsAhead(s0: number, s: number) { return this.posts.find(q => s0 < q.s - 40 && s >= q.s - 40)?.side ?? 0 }
  /** Is a runner at (s, d) close enough to be sprayed? */
  reaches(s: number, d: number) { return this.posts.some(q => Math.abs(q.s - s) < MEDICS * GAP / 2 && halfAt(q.s) + 0.75 - q.side * d < REACH) }
  spray(time: number) { this.puff = time }
  draw(mesh: PeopleMesh, s: number, d: number, time: number) {
    const stand = (look: Look, s: number, d: number, turn: number, cheer = 0) => { const p = place(s, d); mesh.add(look, Object.assign(pose, { x: p.x, y: p.y, z: p.z, heading: p.heading + turn, cheer })) }
    for (const q of this.shots) if (q.g.visible = Math.abs(q.s - s) < SEEN) stand(CREW, q.s, q.d, q.turn)
    for (const q of this.posts) if (q.g.visible = Math.abs(q.s - s) < SEEN) for (let i = 0; i < MEDICS; i++) stand({ ...MEDIC, seed: 0.15 + i * 0.29, acc: i === 1 ? 1 << ACC.ponytail : MEDIC.acc }, q.s + (i - 1) * GAP, q.side * (halfAt(q.s) + 1.4), q.side * Math.PI / 2, i === 0 ? 0.6 + 0.4 * Math.sin(time * 5) : 0)
    this.flash.visible = time - this.lit < 0.13
    const t = (time - this.puff) / 0.7; this.mist.visible = t < 1; if (t < 1) { const p = place(s, d); this.mist.position.set(p.x, p.y + 0.5, p.z); this.mist.scale.setScalar(1 + t * 1.4); this.mist.material.opacity = 0.75 * (1 - t) }
  }
}

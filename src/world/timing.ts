import * as THREE from 'three'
import { FINISH_S, halfAt, place, RACE, sAtKm } from '../course'
import { hms } from '../hud'
import { at, type Batch, solid } from './batch'

/** Where chips are read along the way: every five kilometres. */
export const mats = () => Array.from({ length: Math.ceil(RACE.km / 5) - 1 }, (_, i) => sAtKm((i + 1) * 5))

/** Rubber mats across the road, with the reader's boxes at either end. */
export function timingMats(b: Batch, from: number, to: number) {
  for (const s of mats()) if (s >= from && s < to) for (const ds of [0, 1.5]) {
    const p = place(s + ds, 0), m = at(p.x, p.y, p.z, p.heading), h = halfAt(s)
    b.box(solid, m, h * 2, 0.035, 0.62, 0, 0.03, 0, 0x1a2b4d); for (const z of [-0.35, 0.35]) b.box(solid, m, h * 2, 0.02, 0.1, 0, 0.025, z, 0xe9a21f)
    if (!ds) for (const k of [-1, 1]) b.box(solid, m, 0.42, 0.34, 0.55, k * (h + 0.25), 0.2, 0.7, 0xe9a21f)
  }
}

/** The race clock: one stands by the next timing mat, another hangs in the finish gantry. Both count from the gun. */
export class RaceClock {
  readonly group = new THREE.Group()
  private g = Object.assign(document.createElement('canvas'), { width: 512, height: 150 }).getContext('2d')!
  private face = new THREE.CanvasTexture(this.g.canvas); private stand = new THREE.Group(); private hung: THREE.Mesh; private shown = -1
  constructor() {
    this.face.colorSpace = THREE.SRGBColorSpace
    const lit = new THREE.MeshBasicMaterial({ map: this.face }), dark = new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.6 }), leg = (x: number) => { const q = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.9, 0.06), dark); q.position.set(x, 0.95, 0); return q }
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.6, 0.16), dark), plate = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 0.48).rotateY(Math.PI), lit); box.position.y = 2.15; plate.position.set(0, 2.15, -0.085); box.castShadow = true
    this.stand.add(box, plate, leg(-0.7), leg(0.7)); this.hung = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1).rotateY(Math.PI), lit); this.group.add(this.stand, this.hung)
  }
  /** Seconds since the gun, as seen from s. */
  update(seconds: number, s: number) {
    const next = mats().find(q => q > s - 6); this.stand.visible = next !== undefined
    if (next !== undefined) { const p = place(next + 1, -(halfAt(next) + 0.45)); this.stand.position.set(p.x, p.y, p.z); this.stand.rotation.y = p.heading }
    const f = place(FINISH_S, 0), half = halfAt(FINISH_S), m = at(f.x, f.y, f.z, f.heading); this.hung.position.set(half * 0.35, 4.35, -0.87).applyMatrix4(m); this.hung.rotation.y = f.heading; this.hung.visible = FINISH_S - s < 260
    const now = Math.max(0, Math.floor(seconds)); if (now === this.shown) return; this.shown = now
    const g = this.g; g.fillStyle = '#0a0b0c'; g.fillRect(0, 0, 512, 150); g.fillStyle = '#ffb52e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 112px "Courier New",monospace'; g.fillText(hms(now), 256, 80, 480); this.face.needsUpdate = true
  }
}

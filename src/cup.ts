import * as THREE from 'three'
import { place } from './course'
import { FARE, type Item } from './fare'

const DRINK = 1.3, FLIGHT = 0.7, LIE = 5 // seconds at the mouth, in the air, on the ground
const hand = new THREE.Vector3(), from = new THREE.Vector3(), to = new THREE.Vector3()

const paper = new THREE.CylinderGeometry(0.045, 0.032, 0.11, 10), SHAPES: Partial<Record<Item, THREE.BufferGeometry>> = { banana: new THREE.TorusGeometry(0.09, 0.024, 6, 8, 1.8), sponge: new THREE.BoxGeometry(0.14, 0.07, 0.1) }
/** What a runner takes from the tables: up to the mouth, then thrown to the side of the road. */
export class Cup {
  readonly mesh = new THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>(paper, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }))
  private age = Infinity; private side = 1; private thrown = false
  constructor() { this.mesh.visible = false; this.mesh.castShadow = true }
  reset() { this.age = Infinity; this.mesh.visible = false }
  take(side: number, item: Item) { this.mesh.geometry = SHAPES[item] ?? paper; this.mesh.material.color.set(SHAPES[item] ? FARE[item].drink : 0xffffff); this.age = 0; this.side = side; this.thrown = false }
  step(dt: number) { this.age += dt }
  /** How far the drinking arm is up, 0..1. */
  get lift() { return this.age > DRINK ? 0 : Math.min(1, this.age / 0.2, (DRINK - this.age) / 0.15) }
  draw(s: number, d: number) {
    const m = this.mesh, t = (this.age - DRINK) / FLIGHT; m.visible = this.age < DRINK + FLIGHT + LIE; if (!m.visible) return
    if (t < 0) { const p = place(s, d), c = Math.cos(p.heading), n = Math.sin(p.heading); hand.set(p.x + c * 0.17 + n * 0.3, p.y + 1.2 + 0.36 * this.lift, p.z - n * 0.17 + c * 0.3); m.position.copy(hand); m.rotation.set(-0.7 * this.lift, p.heading, 0); return }
    if (!this.thrown) { this.thrown = true; from.copy(hand); const p = place(s + 4.5, d + this.side * 1.5); to.set(p.x, p.y + 0.06, p.z) }
    const k = Math.min(1, t); m.position.lerpVectors(from, to, k); m.position.y += 1.6 * k * (1 - k); m.rotation.set(k * 7.85, 0, k * 3)
  }
}

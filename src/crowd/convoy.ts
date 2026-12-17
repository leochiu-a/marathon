import { edgeAt, heightAt, speedForPace } from '../course'
import type { Runner } from './sim'

export const CARS = 7
const SPACING = 1.6, FLAT = speedForPace(255), CLIMB = speedForPace(265) // 4:15/km finishes in just under three hours

/** A single file of runners on a three-hour schedule. Everyone else makes way for it. */
export class Convoy {
  readonly cars: Runner[]
  constructor(s: number, private lane: number, readonly speeds: number[]) {
    this.cars = speeds.map((_, i) => ({ s: s - i * SPACING, d: lane, v: FLAT, vd: 0, target: FLAT, phase: i * 2.1, run: 1, started: true, side: 1, water: false, pacer: false, walk: 0 }))
  }
  static readonly speed = FLAT
  get head() { return this.cars[0] }
  get tail() { return this.cars[this.cars.length - 1] }
  step(dt: number, player: Runner) {
    const h = this.head, edge = edgeAt(h.s + 4, this.lane) - 0.2, gap = player.s - h.s
    // Pull out early to pass the player, not through them.
    if (gap > -CARS * SPACING && gap < 14 && Math.abs(player.d - this.lane) < 1.35) this.lane = player.d > 0 ? player.d - 1.5 : player.d + 1.5
    this.lane = Math.max(-edge, Math.min(edge, this.lane))
    h.v += ((heightAt(h.s + 2) > heightAt(h.s) + 0.02 ? CLIMB : FLAT) - h.v) * Math.min(1, dt)
    this.cars.forEach((a, i) => {
      const to = i ? this.cars[i - 1].d : this.lane, vd = Math.max(-1.6, Math.min(1.6, (to - a.d) * (i ? 3.5 : 1.6)))
      a.vd = vd; a.d += vd * dt; a.v = h.v; a.s = i ? h.s - i * SPACING : h.s + h.v * dt; a.phase += dt * 2 * Math.PI * (0.95 + a.v * 0.11)
    })
  }
  /** Is a runner at (s, d) tucked in behind or alongside? */
  shelters(s: number, d: number) { return s > this.tail.s - 4.5 && s < this.head.s + 0.5 && Math.abs(d - (s < this.tail.s ? this.tail : this.head).d) < 1.9 }
}

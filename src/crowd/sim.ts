import { aidNear, edgeAt, FINISH_S, kmAt, paceForSpeed, RACE, QUEUE_LENGTH, speedForPace, stageAt } from '../course'
import type { Rng } from '../rng'
import { CARS, Convoy } from './convoy'

export interface Runner {
  s: number; d: number; v: number; /** lateral velocity */ vd: number
  /** speed this runner wants to hold, world m/s */ target: number
  phase: number; run: number; started: boolean
  /** preferred side when overtaking, -1 or 1 */ side: number
  water: boolean; pacer: boolean; /** seconds left of a walking break */ walk: number
}
export const BODY = 0.5 // shoulder width
const GAP = 0.85 // closest following distance while running
const CELL = 2
const WALK = speedForPace(760) // tired legs, and everyone past the finish
/** Share of the field walking at s: none for the first two thirds, then more and more, until the finish pulls everyone along. */
const walking = (s: number) => { const km = kmAt(s); return km > RACE.km - 0.8 ? 0 : Math.min(0.2, Math.max(0, km - RACE.km * 0.66) * 0.02) }
const AHEAD = 250, BEHIND = 130 // runners further away than this are only counted


/** Everyone on the road, the player included (index 0). */
export class Crowd {
  readonly runners: Runner[] = []
  /** Speeds of the runners out of sight. Everyone keeps their own speed, so places stay honest. */
  readonly unseenAhead: number[] = []; readonly unseenBehind: number[] = []
  convoy: Convoy | null = null
  private cells = new Map<number, Runner[]>()
  constructor(readonly count: number, playerStart: number, private r: Rng) {
    this.runners.push(this.make(playerStart, 0.4, speedForPace(340), r))
    if (playerStart > 0) { this.midRace(playerStart); return }
    const EDGE = edgeAt(-10), perRow = 11, rows = Math.ceil(count / perRow), gap = (QUEUE_LENGTH - 6) / rows
    for (let i = 0; i < count - 1; i++) {
      const row = Math.floor(i / perRow), back = row / rows
      let s = -1.2 - row * gap - r.range(0, gap * 0.45), d = ((i % perRow) + 0.5) / perRow * 2 * EDGE - EDGE + r.range(-0.22, 0.22)
      if (Math.abs(s - playerStart) < 0.85 && Math.abs(d - 0.4) < 0.75) d += d > 0.4 ? 0.7 : -0.7
      if (s > playerStart - 4.2 && s < playerStart && Math.abs(d - 0.4) < 0.5) s -= 4
      // Faster runners line up further forward, with plenty of optimists mixed in.
      const pace = 225 + 200 * back ** 0.75 + (r.next() - 0.5) * 70
      this.runners.push(this.make(s, d, speedForPace(Math.max(195, pace)), r))
    }
    for (const want of [300, 340, 390]) {
      const p = this.runners.filter(q => q !== this.player && !q.pacer && Math.abs(q.d) < 3).reduce((a, b) => Math.abs(paceForSpeed(a.target) - want) < Math.abs(paceForSpeed(b.target) - want) ? a : b)
      p.pacer = true; p.target = speedForPace(want)
    }
  }
  private make(s: number, d: number, target: number, r: Rng): Runner {
    return { s, d, v: 0, vd: 0, target, phase: r.range(0, 6.28), run: 0, started: false, side: r.chance(0.5) ? 1 : -1, water: r.chance(0.4), pacer: false, walk: 0 }
  }
  /** Joins the race part-way: everyone already running, spread out around the player. */
  private midRace(s: number) {
    const r = this.r, near = stageAt(s).field - 1
    for (let i = 0; i < near; i++) {
      const a = this.make(s + (r.next() ** 1.2) * (r.chance(0.66) ? AHEAD - 10 : -BEHIND + 10), 0, speedForPace(r.range(300, 400)), r), e = edgeAt(a.s)
      if (Math.abs(a.s - s) < 1.2) a.s += 2.4
      if (a.s > FINISH_S + 20) a.s = s - r.range(2, 80)
      a.d = r.range(-e, e); this.runners.push(a)
    }
    for (const a of this.runners) { a.started = true; a.v = a.target; a.run = 1 }
    const front = Math.round((this.count - near) * 0.35)
    for (let i = 0; i < this.count - near - 1; i++) i < front ? this.unseenAhead.push(speedForPace(r.range(230, 335))) : this.unseenBehind.push(speedForPace(r.range(345, 450)))
    for (const [i, want] of [320, 340, 365].entries()) { const p = this.runners[20 + i * 30]; p.pacer = true; p.target = speedForPace(want); p.s = s + 12 + i * 16 }
  }
  /** Keeps the visible pack at the size the stage asks for by swapping runners between sight and the counters. */
  private recycle() {
    const p = this.player, r = this.r
    for (let i = this.runners.length - 1; i > 0; i--) {
      const a = this.runners[i], ds = a.s - p.s
      if (ds > AHEAD || a.s > FINISH_S + 52) { this.unseenAhead.push(a.target); this.runners.splice(i, 1); this.onRemove(i) }
      else if (ds < -BEHIND && p.s > 60) { this.unseenBehind.push(a.target); this.runners.splice(i, 1); this.onRemove(i) }
    }
    if (p.s < 60 || this.runners.length >= stageAt(p.s).field) return
    for (let n = 0; n < 3; n++) {
      const front = r.chance(0.66), pool = front ? this.unseenAhead : this.unseenBehind
      if (!pool.length || (front && p.s + AHEAD > FINISH_S)) continue
      // Bring back whoever is most likely to meet the player again: the slow ones ahead, the fast ones behind.
      let pick = 0; for (let k = 0; k < 8; k++) { const i = Math.floor(r.range(0, pool.length)); if (front ? pool[i] < pool[pick] : pool[i] > pool[pick]) pick = i }
      const target = pool.splice(pick, 1)[0], s = front ? p.s + AHEAD - r.range(4, 70) : p.s - BEHIND + r.range(4, 60), e = edgeAt(s)
      const a = this.make(s, r.range(-e, e), target, r)
      a.started = true; a.v = target; a.run = 1; this.runners.push(a); this.onAdd()
    }
  }
  /** Sends the three-hour convoy off from s. Its members come from the runners out of sight. */
  dispatch(s: number, d: number) {
    const pool = s < this.player.s ? this.unseenBehind : this.unseenAhead; if (this.convoy || pool.length < CARS) return
    this.convoy = new Convoy(s, d, pool.splice(0, CARS))
  }
  private moveConvoy(dt: number) {
    const c = this.convoy; if (!c) return; c.step(dt, this.player)
    const gap = c.head.s - this.player.s
    if (gap > AHEAD || gap < -BEHIND || c.tail.s > FINISH_S + 40) { (gap > 0 ? this.unseenAhead : this.unseenBehind).push(...c.speeds.map(() => Convoy.speed)); this.convoy = null }
  }
  onRemove: (index: number) => void = () => {}
  onAdd: () => void = () => {}
  get player() { return this.runners[0] }

  /** @param sinceGun seconds since the gun, negative before it. @param steer player's lateral wish, -1..1 */
  step(dt: number, sinceGun: number, steer: number) {
    this.cells.clear()
    for (const a of [...this.runners, ...this.convoy?.cars ?? []]) {
      const k = Math.floor(a.s / CELL), c = this.cells.get(k)
      c ? c.push(a) : this.cells.set(k, [a])
    }
    const head = this.convoy?.head
    const bumped = { ahead: null as Runner | null }
    for (const a of this.runners) {
      const isPlayer = a === this.player
      // The start ripples back through the field.
      if (!a.started && sinceGun > 0.25 - a.s / 9 + (a.phase % 1) * 0.5) a.started = true
      if (!a.started) continue // still standing in the queue
      if (!isPlayer && !a.pacer) {
        const share = walking(a.s); if (a.walk > 0) a.walk = share ? a.walk - dt : 0; else if (share && this.r.chance(share * dt / 10)) a.walk = this.r.range(6, 18)
      }
      const ambling = a.walk > 0 || (!isPlayer && a.s > FINISH_S + 8)
      let limit = ambling ? Math.min(WALK, a.target) : a.target, push = 0, blockedBy: Runner | null = null
      const k = Math.floor(a.s / CELL)
      for (let c = k - 1; c <= k + 2; c++) for (const b of this.cells.get(c) ?? []) {
        if (b === a) continue
        const ds = b.s - a.s, dd = b.d - a.d, side = Math.abs(dd)
        if (ds > 0 && ds < 3.6 && side < BODY * 0.95) {
          const allowed = Math.max(0, b.v + (ds - GAP) * 1.6)
          if (allowed < limit) { limit = allowed; blockedBy = b }
        }
        if (Math.abs(ds) < 1 && side < 0.8) push -= (Math.sign(dd) || a.side) * (0.8 - side) * (1 - Math.abs(ds)) * 3.2
      }
      let want = push
      if (isPlayer) { want = push * 0.45 + steer * Math.min(3.1, 0.9 + a.v * 0.5); bumped.ahead = blockedBy }
      else {
        if (blockedBy && blockedBy.v < a.target * 0.97) {
          const dir = blockedBy.d > a.d + 0.06 ? -1 : blockedBy.d < a.d - 0.06 ? 1 : a.side
          want += dir * 1.15
        }
        if (a.walk > 0 && Math.abs(a.d) < edgeAt(a.s, a.d) - 1.2) want += (Math.sign(a.d) || a.side) * 0.7 // out of the way
        if (head && a.s > head.s - 1 && a.s < head.s + 12 && Math.abs(a.d - head.d) < 1.2) want += (Math.sign(a.d - head.d) || a.side) * 2
        const aid = a.water && aidNear(a.s, a.d, 45), e = edgeAt(a.s, a.d)
        if (aid) { const k = Math.sign(aid.d); want += k * Math.max(0, Math.abs(aid.d) - 1.6 - k * a.d) * 0.22 }
        else if (Math.abs(a.d) > e - 0.85) want -= Math.sign(a.d) * 0.25
      }
      const EDGE = edgeAt(a.s, a.d)
      if (Math.abs(a.d) > EDGE - 0.35 && Math.sign(want) === Math.sign(a.d)) { want *= Math.max(0, (EDGE - Math.abs(a.d)) / 0.35); a.side = -Math.sign(a.d) }
      a.vd += (want - a.vd) * Math.min(1, dt * (isPlayer ? 9 : 4))
      const rate = limit > a.v ? 2.4 : 7
      a.v += Math.max(-rate * dt * 2, Math.min(rate * dt, limit - a.v))
      a.v = Math.max(0, a.v)
    }
    for (const a of this.runners) {
      a.s += a.v * dt
      const EDGE = edgeAt(a.s, a.d), next = a.d + a.vd * dt * Math.min(1, 0.25 + a.v / 3)
      // Ease in, rather than snap, where the road narrows.
      a.d = Math.abs(next) > EDGE ? next - Math.sign(next) * Math.min(Math.abs(next) - EDGE, 2.4 * dt) : next
      const run = a.walk > 0 || (a !== this.player && a.s > FINISH_S + 8) ? Math.min(0.5, a.v / 3) : Math.min(1, a.v / 2.6)
      a.run += (run - a.run) * Math.min(1, dt * 6)
      a.phase += dt * 2 * Math.PI * (0.95 + a.v * 0.11) * Math.min(1, a.v * 1.2)
    }
    this.moveConvoy(dt); this.recycle()
    return bumped
  }
  rank() { let n = 1 + this.unseenAhead.length; const p = this.player; for (const r of this.runners) if (r !== p && r.s > p.s) n++; for (const r of this.convoy?.cars ?? []) if (r.s > p.s) n++; return n }
  /** 0..1, how much shelter the player gets from someone just ahead. */
  draft() {
    const p = this.player; let best = 0
    const k = Math.floor(p.s / CELL)
    for (let c = k; c <= k + 3; c++) for (const b of this.cells.get(c) ?? []) {
      const ds = b.s - p.s, dd = Math.abs(b.d - p.d)
      if (b !== p && ds > 0.5 && ds < 4.2 && dd < 0.75) best = Math.max(best, (1 - dd / 0.75) ** 0.5 * (1 - Math.max(0, ds - 2.4) / 1.8))
    }
    return best
  }
}

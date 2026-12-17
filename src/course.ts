/**
 * Course geometry for the race being run. World axes: +X east, +Y up, -Z north, metres.
 * Everything on the road is addressed as (s, d): s = metres along the course centreline,
 * measured from the start line; d = metres to the right of it.
 *
 * The real distance is folded into a few km of world. The path may pass over ground used by a
 * far-away stage, which is never drawn at the same time.
 *
 * setRace() swaps the whole course; the exported lets follow it, so read them when needed rather than at import.
 */
import { BEFORE, type Keys, type Post, type Race, RACES, RING_RADIUS, sOn, type Stage } from './races'

export { RACES, RING_RADIUS, TRACK, VIADUCT_Y, type Race, type Stage } from './races'
export const QUEUE_LENGTH = 130
export const S_MIN = -BEFORE
const deg = Math.PI / 180, STEP = 0.5

export let RACE!: Race, MARK!: Race['marks'], STAGES!: Stage[], FINISH_S!: number, S_MAX!: number, RING_S!: number, ringCentre!: { x: number; z: number }
export interface Aid { from: number; to: number; d: number }
/** Drink tables on the right-hand side. */
export let AID!: Aid[]
/** Where the roadside surprises stand. */
export let EGG!: Race['eggs']
let samples: { x: number; z: number; hx: number; hz: number; s: number }[] = []

const smooth = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t) }
function along(keys: Keys, s: number) {
  if (s <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++) if (s < keys[i][0]) { const [a, u] = keys[i - 1], [b, v] = keys[i]; return u + (v - u) * smooth((s - a) / (b - a)) }
  return keys[keys.length - 1][1]
}
/** Road surface height. */
export const heightAt = (s: number) => along(RACE.height, s)
/** Half the width runners may use. */
export const halfAt = (s: number) => along(RACE.width, s)

export function setRace(race: Race) {
  RACE = race; MARK = race.marks; STAGES = race.stages; FINISH_S = MARK.finish; EGG = race.eggs
  samples = []; let x = BEFORE, z = 0, a = Math.PI, s = S_MIN // a = direction angle in the XZ plane; PI = west
  for (const p of race.pieces) {
    const n = Math.max(1, Math.round(p.len / STEP)), ds = p.len / n, da = p.turn / n
    for (let i = 0; i < n; i++) {
      samples.push({ x, z, hx: Math.cos(a), hz: Math.sin(a), s })
      x += Math.cos(a + da / 2) * ds; z += Math.sin(a + da / 2) * ds; a += da; s += ds
    }
  }
  S_MAX = samples[samples.length - 1].s
  RING_S = MARK.ring + (RING_RADIUS * 96 * deg) / 2; ringCentre = place(RING_S, -RING_RADIUS)
  AID = race.aid.map(km => { const from = sAtKm(km); return { from, to: from + 22, d: halfAt(from + 10) - 0.05 } })
}

export const stageAt = (s: number) => STAGES.findLast(q => s >= q.from) ?? STAGES[0]
/** Distance the race has covered at s. */
export function kmAt(s: number) {
  if (s <= 0) return 0
  const q = stageAt(Math.min(s, FINISH_S)); return Math.min(RACE.km, q.km0 + ((s - q.from) / (q.to - q.from)) * (q.km1 - q.km0))
}
/** How far the morning has come, 0..1. */
export const dayAt = (s: number) => along(RACE.day, kmAt(s))
export const sAtKm = (km: number) => sOn(STAGES, km)

export interface Frame { x: number; y: number; z: number; hx: number; hz: number; heading: number }
export function frameAt(s: number, out: Frame = { x: 0, y: 0, z: 0, hx: 0, hz: 0, heading: 0 }): Frame {
  s = Math.min(Math.max(s, S_MIN), S_MAX - 0.01)
  let i = Math.min(samples.length - 2, Math.max(0, Math.floor((s - S_MIN) / STEP)))
  while (i > 0 && samples[i].s > s) i--
  while (i < samples.length - 2 && samples[i + 1].s <= s) i++
  const a = samples[i], b = samples[i + 1], f = (s - a.s) / (b.s - a.s)
  let hx = a.hx + (b.hx - a.hx) * f, hz = a.hz + (b.hz - a.hz) * f
  const l = Math.hypot(hx, hz); hx /= l; hz /= l
  out.x = a.x + (b.x - a.x) * f; out.z = a.z + (b.z - a.z) * f; out.y = heightAt(s)
  out.hx = hx; out.hz = hz; out.heading = Math.atan2(hx, hz)
  return out
}

/** World position of (s, d). */
export function place(s: number, d: number) {
  const f = frameAt(s)
  return { x: f.x - f.hz * d, y: f.y, z: f.z + f.hx * d, heading: f.heading }
}
/** Distance from a ground point to the centreline, looking only at part of the course. */
export function clearance(x: number, z: number, from: number, to: number) {
  let best = Infinity
  for (let s = from; s <= to; s += 5) { const f = frameAt(s), q = (f.x - x) ** 2 + (f.z - z) ** 2; if (q < best) best = q }
  return Math.sqrt(best)
}

/** Runners cover ground faster than life so the run feels lively. */
export const VISUAL_SPEED = 1.75
export const speedForPace = (secPerKm: number) => (1000 / secPerKm) * VISUAL_SPEED
export const paceForSpeed = (v: number) => (1000 * VISUAL_SPEED) / Math.max(v, 0.01)
/** Furthest a runner's centre may stray from the centreline. */
export const edgeAt = (s: number) => halfAt(s) - 0.55
/** Race seconds per real second at s. Keeps clock, pace and distance consistent with each other. */
export const clockRate = (s: number) => { const q = stageAt(Math.max(0, s)); return (VISUAL_SPEED * (q.km1 - q.km0) * 1000) / (q.to - q.from) }

export const aidNear = (s: number, before = 0) => AID.find(a => s > a.from - before && s < a.to)

/** Is (s, d) needed by one of them? */
export const taken = (s: number, d: number) => Object.values(EGG).some((e: Post) => d * e.d > 0 && Math.abs(e.s - s) < e.half && Math.abs(Math.abs(d) - Math.abs(e.d)) < 2)

export const streetAt = (s: number) => s < 8 ? '市民廣場' : RACE.streets.findLast(q => s >= q[0])?.[1] ?? '仁愛路四段'

setRace(RACES[0])

import { beforeEach, describe, expect, it } from 'vitest'
import { Body } from './body'
import { fare, fareAt } from './fare'
import { AID, clockRate, edgeAt, EGG, FINISH_S, frameAt, kmAt, paceForSpeed, place, RACE, RACES, S_MAX, setRace, speedForPace, STAGES, sAtKm, streetAt } from './course'
import { Crowd } from './crowd/sim'
import { rng } from './rng'

const runFor = (c: Crowd, from: number, to: number, steer = 0) => { for (let t = from; t < to; t += 1 / 60) c.step(1 / 60, t, steer) }

beforeEach(() => setRace(RACES[0]))
describe.each(RACES)('$name course', race => {
  beforeEach(() => setRace(race))
  it('is continuous and keeps a unit heading', () => {
    for (let s = -200; s < S_MAX - 1; s++) {
      const a = frameAt(s), b = frameAt(s + 1)
      expect(Math.hypot(b.x - a.x, b.z - a.z)).toBeCloseTo(1, 1); expect(Math.abs(b.y - a.y)).toBeLessThan(0.25)
    }
  })
  it('puts positive d on the runner\'s right (north when heading west)', () => expect(place(0, 5).z).toBeLessThan(0))
  it('keeps clock, distance and pace consistent', () => {
    const v = speedForPace(340); let t = 0
    for (const q of STAGES) t += ((q.to - q.from) / v) * clockRate((q.from + q.to) / 2)
    expect(t / RACE.km).toBeCloseTo(340, 3); expect(kmAt(FINISH_S)).toBeCloseTo(RACE.km, 6)
    for (let km = 1; km < RACE.km; km++) expect(kmAt(sAtKm(km))).toBeCloseTo(km, 6)
  })
  it('has no gaps between stages and keeps everything placed on it finite', () => {
    STAGES.slice(1).forEach((q, i) => { expect(q.from).toBe(STAGES[i].to); expect(q.km0).toBe(STAGES[i].km1) })
    for (const l of [race.height, race.width, race.streets]) for (const [i, [s]] of l.entries()) { expect(Number.isFinite(s)).toBe(true); if (i) expect(s).toBeGreaterThan(l[i - 1][0]) }
    for (const e of Object.values(EGG)) expect(Number.isNaN(e.s)).toBe(false); for (const s of [...race.search, ...[...race.squads, ...race.photos, ...race.medics].map(q => q[0])]) expect(s).toBeLessThan(FINISH_S); for (const [km] of race.moments) expect(km).toBeLessThan(race.km)
  })
  it('keeps a full field accounted for over the whole race, with company all the way', () => {
    const c = new Crowd(1000, -24, rng(3)); let t = 0, least = 999
    for (; c.player.s < FINISH_S && t < 1200; t += 1 / 30) { c.step(1 / 30, t, 0); if (c.player.s > 100 && c.player.s < FINISH_S - 300) least = Math.min(least, c.runners.length) }
    expect(c.player.s).toBeGreaterThanOrEqual(FINISH_S); expect(c.runners.length + c.unseenAhead.length + c.unseenBehind.length).toBe(1000); expect(least).toBeGreaterThan(120)
  }, 60000)
  it('can be joined part-way', () => { for (const q of STAGES.slice(1)) { const c = new Crowd(1000, q.from + 5, rng(4)); runFor(c, 1, 8); expect(c.player.s).toBeGreaterThan(q.from + 15); expect(c.runners.length + c.unseenAhead.length + c.unseenBehind.length).toBe(1000) } })
  it('names where the runner is', () => { expect(streetAt(0)).toBe('市民廣場'); expect(streetAt(FINISH_S)).toBe(race.finish) })
})
describe.each(RACES)('$name drink stations', race => {
  it('always have sports drink and water, and lay out more later on', () => {
    setRace(race); for (const a of AID) { expect(fare(a).slice(0, 2)).toEqual(['sport', 'water']); expect(fareAt(a, a.from)).toBe('sport'); expect(fareAt(a, a.to)).toBe(fare(a).at(-1)) }
    expect(fare(AID[0])).toHaveLength(2); expect(fare(AID.at(-1)!)).toContain('sponge')
  })
})
describe('the wall and cramp', () => {
  it('an empty tank late in a full marathon hits the wall, once, and food staves it off', () => {
    const b = new Body(); b.stamina = 30
    expect(b.kilometre(20, speedForPace(340), 42.195, 1)).toBeNull()
    expect(b.kilometre(29, speedForPace(340), 42.195, 1)).toBe('wall'); expect(b.topSpeed).toBeLessThan(speedForPace(400))
    b.ease(0, 3); expect(b.wall).toBe(0); expect(b.kilometre(31, speedForPace(340), 42.195, 1)).toBeNull()
    const fed = new Body(); fed.stamina = 30; fed.fuel = 5; expect(fed.kilometre(29, speedForPace(340), 42.195, 1)).toBeNull()
    const half = new Body(); half.stamina = 10; expect(half.kilometre(20, speedForPace(340), 21.0975, 1)).toBeNull()
  })
  it('a cramp stops the runner, then leaves a limp', () => {
    const b = new Body(); b.stamina = 15; b.kilometre(29, speedForPace(340), 42.195, 1)
    expect(b.kilometre(30, speedForPace(340), 42.195, 0)).toBe('cramp'); expect(b.topSpeed).toBe(0)
    b.ease(5, 0); expect(b.topSpeed).toBeGreaterThan(0); expect(b.topSpeed).toBeLessThanOrEqual(speedForPace(390))
    b.ease(0, 2); expect(b.sore).toBe(0)
  })
})
describe('body', () => {
  const run = (b: Body, pace: number, km: number) => { for (let k = 0; k < km && b.stamina > 0; k += 0.1) b.step({ v: speedForPace(pace), draft: 0, km: 0.1, raceSeconds: pace / 10 }); return b.stamina }
  it('lasts a full marathon at 5:40 but not at 5:00', () => { expect(run(new Body(), 340, 42.2)).toBeGreaterThan(5); expect(run(new Body(), 300, 26)).toBeGreaterThan(5); expect(run(new Body(), 300, 42.2)).toBe(0) })
  it('lasts a half at 4:50 but not at 4:20', () => { expect(run(new Body(), 290, 21.1)).toBeGreaterThan(10); expect(run(new Body(), 260, 21.1)).toBe(0) })
  it('recovers at an easy jog, up to full', () => { const b = new Body(); run(b, 280, 18); const tired = b.stamina; run(b, 450, 3); expect(b.stamina).toBeGreaterThan(tired + 12); run(b, 450, 40); expect(b.stamina).toBe(100) })
  it('suggests a pace that really reaches the finish, and forecasts the rest', () => {
    const b = new Body(); run(b, 290, 10); const left = 32.2, o = b.outlook(speedForPace(290), left)
    expect(o.lasts).toBeLessThan(left); expect(o.even).toBeGreaterThan(340)
    const s = b.stamina; run(b, 290, o.lasts - 0.5); expect(b.stamina).toBeGreaterThan(0); expect(b.stamina).toBeLessThan(5)
    const c = new Body(); c.stamina = s; run(c, o.even + 1, left); expect(c.stamina).toBeGreaterThanOrEqual(0); expect(c.stamina).toBeLessThan(4)
  })
})
describe('crowd', () => {
  it('waits for the gun, then the front leaves before the back', () => {
    const c = new Crowd(1000, -24, rng(1))
    runFor(c, -2, 0); expect(c.runners.every(r => r.v === 0)).toBe(true)
    runFor(c, 0, 4)
    const front = c.runners.filter(r => r.s > -5), back = c.runners.filter(r => r.s < -70)
    expect(front.length).toBeGreaterThan(0); expect(front.every(r => r.started)).toBe(true); expect(back.every(r => !r.started)).toBe(true)
  })
  it('stays on the road, does not pile up, and lets the player through', () => {
    const c = new Crowd(1000, -24, rng(2)); runFor(c, 0, 60)
    let overlaps = 0
    const l = c.runners
    for (let i = 0; i < l.length; i++) { expect(Math.abs(l[i].d)).toBeLessThanOrEqual(edgeAt(l[i].s) + 0.4); for (let j = i + 1; j < l.length; j++) if (Math.hypot(l[i].s - l[j].s, l[i].d - l[j].d) < 0.3) overlaps++ }
    expect(overlaps).toBeLessThan(15)
    expect(c.player.s).toBeGreaterThan(130)
    expect(paceForSpeed(c.player.v)).toBeLessThan(480)
  })
  it('sends nobody through the drink tables', () => {
    for (const race of RACES) { setRace(race); for (const aid of AID.filter((_, i) => i % 3 === 0)) {
      const c = new Crowd(1000, aid.from - 30, rng(4)); runFor(c, 1, 8)
      for (let t = 9; t < 14; t++) { runFor(c, t, 1); for (const a of c.runners) if (a.s > aid.from && a.s < aid.to && a.d * aid.d > 0) expect(Math.abs(a.d)).toBeLessThan(Math.abs(aid.d) - 0.3) }
    } }
    setRace(RACES[0])
  })
  it('has tired runners walking late in the race but not early, and nobody walking up to the line', () => {
    const at = (km: number) => { const c = new Crowd(1000, sAtKm(km), rng(6)); runFor(c, 1, 25); return c.runners.filter(a => a.walk > 0 && kmAt(a.s) < RACE.km - 0.8).length / c.runners.length }
    expect(at(15)).toBe(0); expect(at(36)).toBeGreaterThan(0.04); expect(at(36)).toBeLessThan(0.3)
    const c = new Crowd(1000, sAtKm(41.6), rng(6)); runFor(c, 1, 10); expect(c.runners.some(a => a.walk > 0 && a.s < FINISH_S && kmAt(a.s) > RACE.km - 0.8)).toBe(false)
  })
  it('lets the three-hour convoy through without running anyone over, and keeps the count', () => {
    const c = new Crowd(1000, RACE.convoy, rng(5)); runFor(c, 1, 3); c.dispatch(c.player.s - 52, c.player.d + 1.5)
    let touching = 0, frames = 0, least = 9
    for (let t = 3; t < 50; t += 1 / 60) {
      c.step(1 / 60, t, 0); if (!c.convoy) break; frames++
      for (const a of c.convoy.cars) { for (const b of c.runners) if (Math.hypot(a.s - b.s, a.d - b.d) < 0.45) touching++; const g = Math.hypot(a.s - c.player.s, a.d - c.player.d); least = Math.min(least, g) }
    }
    console.log('convoy lead', (c.convoy!.head.s - c.player.s).toFixed(0), 'touching per frame', (touching / frames).toFixed(2), 'closest to player', least.toFixed(2))
    expect(c.convoy!.head.s).toBeGreaterThan(c.player.s); expect(least).toBeGreaterThan(0.5); expect(touching / frames).toBeLessThan(0.3)
    expect(c.runners.length + c.unseenAhead.length + c.unseenBehind.length + c.convoy!.cars.length).toBe(1000)
  })
})

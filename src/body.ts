import { paceForSpeed, speedForPace } from './course'

/** Pace the player could hold for about an hour; heart rate is scaled to it. */
const THRESHOLD = speedForPace(290)
export const FASTEST = speedForPace(215)
export const SLOWEST = speedForPace(540)
/** A full marathon at this pace uses up nearly everything. */
const EVEN = speedForPace(340), EVEN_COST = 2.1
/** Slower than the first of these (sec/km) the runner gets stamina back, fully so by the second. */
const EASY = [380, 450], REST = 6

/** draft: 0..1 behind one runner, 2 inside a convoy. climb: road slope, positive uphill. wind: 0..1 headwind, which makes shelter matter more. */
export interface Effort { v: number; draft: number; climb?: number; wind?: number; km: number; raceSeconds: number }

/** Stamina and heart rate. 5:40/km lasts a full marathon, 5:00/km about 28K, and jogging slower than 6:20/km recovers. */
export class Body {
  stamina = 100
  heart = 92
  /** 0..1, how heavy the legs are since hitting the wall; wears off over about 3 km */
  wall = 0
  /** seconds left standing still with a cramp, then km left limping */
  cramp = 0; sore = 0
  /** carbohydrate taken on the way: the more, the less likely the wall */
  fuel = 0
  private walled = false
  drainPerKm(v: number, draft = 0, climb = 0, wind = 0) {
    const hill = climb > 0 ? 1 + climb * 9 : 1 + climb * 2
    const rest = REST * Math.min(1, Math.max(0, (paceForSpeed(v) - EASY[0]) / (EASY[1] - EASY[0])))
    return (1 + 0.4 * this.wall) * EVEN_COST * (v / EVEN) ** 4 * hill * (1 + 0.3 * wind) * (1 - (0.25 + 0.3 * wind) * draft) - rest
  }
  step({ v, draft, km, raceSeconds, climb = 0, wind = 0 }: Effort) {
    this.stamina = Math.min(100, Math.max(0, this.stamina - this.drainPerKm(v, draft, climb, wind) * km))
    const goal = v < 0.3 ? 96 : Math.min(192, 62 + 112 * (v / THRESHOLD) * (1 - 0.04 * draft) + (100 - this.stamina) * 0.1 + Math.max(0, climb) * 110)
    this.heart += (goal - this.heart) * (1 - Math.exp(-raceSeconds / 45))
  }
  /** Called at each kilometre passed. Late in a full marathon, an empty tank hits the wall; legs pushed hard on little left cramp. chance: 0..1 */
  kilometre(km: number, v: number, total: number, chance: number): 'wall' | 'cramp' | null {
    if (!this.walled && total > 30 && km >= 29 && this.stamina < 40 - this.fuel * 2.5) { this.walled = true; this.wall = 1; return 'wall' }
    if (km >= 25 && this.cramp <= 0 && this.sore <= 0 && this.stamina < 22 && paceForSpeed(v) < 360 && chance < 0.2) { this.cramp = 4; this.sore = 1.5; return 'cramp' }
    return null
  }
  /** dt seconds and km kilometres later. */
  ease(dt: number, km: number) { this.wall = Math.max(0, this.wall - km / 3); if (this.cramp > 0) this.cramp -= dt; else this.sore = Math.max(0, this.sore - km) }
  reset() { this.wall = this.cramp = this.sore = this.fuel = 0; this.walled = false }
  recover(amount: number) { this.stamina = Math.min(100, this.stamina + amount) }
  /** How the rest of the race looks at speed v on the flat: km the stamina lasts, and the pace (sec/km) that would just make it. */
  outlook(v: number, left: number) {
    const cost = this.drainPerKm(v), even = paceForSpeed(EVEN * (this.stamina / Math.max(left, 0.1) / EVEN_COST) ** 0.25)
    return { lasts: cost > 0 ? this.stamina / cost : Infinity, resting: cost < 0, even: Math.min(EASY[0], Math.max(paceForSpeed(FASTEST), even)) }
  }
  /** Tired legs cap the top speed. */
  get topSpeed() {
    const tired = this.stamina > 25 ? FASTEST : SLOWEST + (FASTEST - SLOWEST) * (0.15 + 0.85 * (this.stamina / 25))
    return Math.min(tired, this.cramp > 0 ? 0 : this.sore > 0 ? speedForPace(390) : this.wall > 0 ? speedForPace(330 + 120 * this.wall) : FASTEST)
  }
}

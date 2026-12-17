import { speedForPace } from './course'

/** Pace the player could hold for about an hour. Harder than this costs dearly. */
const THRESHOLD = speedForPace(290)
export const FASTEST = speedForPace(215)
export const SLOWEST = speedForPace(540)

/** draft: 0..1 behind one runner, 2 inside a convoy. climb: road slope, positive uphill. wind: 0..1 headwind, which makes shelter matter more. */
export interface Effort { v: number; draft: number; climb?: number; wind?: number; km: number; raceSeconds: number }

/** Stamina and heart rate. Tuned so that 5:40/km lasts a full marathon and 5:00/km hits the wall near 20K. */
export class Body {
  stamina = 100
  heart = 92
  drainPerKm(v: number, draft = 0, climb = 0, wind = 0) {
    const hill = climb > 0 ? 1 + climb * 9 : 1 + climb * 2
    return 2.1 * (v / THRESHOLD / 0.853) ** 6 * hill * (1 + 0.3 * wind) * (1 - (0.25 + 0.3 * wind) * draft)
  }
  step({ v, draft, km, raceSeconds, climb = 0, wind = 0 }: Effort) {
    this.stamina = Math.max(0, this.stamina - this.drainPerKm(v, draft, climb, wind) * km)
    const goal = v < 0.3 ? 96 : Math.min(192, 62 + 112 * (v / THRESHOLD) * (1 - 0.04 * draft) + (100 - this.stamina) * 0.1 + Math.max(0, climb) * 110)
    this.heart += (goal - this.heart) * (1 - Math.exp(-raceSeconds / 45))
  }
  recover(amount: number) { this.stamina = Math.min(100, this.stamina + amount) }
  /** Tired legs cap the top speed. */
  get topSpeed() { return this.stamina > 25 ? FASTEST : SLOWEST + (FASTEST - SLOWEST) * (0.15 + 0.85 * (this.stamina / 25)) }
}

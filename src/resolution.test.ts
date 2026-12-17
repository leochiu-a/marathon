import { describe, expect, it } from 'vitest'
import { Resolution } from './resolution'

/** Runs 3,000 pictures on a machine that needs cost(resolution) ms for each, and returns the resolution it ends at. */
const settle = (cost: (dpr: number) => number) => { const r = new Resolution(2, 1.5, () => {}); for (let i = 0; i < 3000; i++) r.frame(cost(r.now)); return r.now }

describe('resolution', () => {
  it('stays sharp when there is time to spare', () => expect(settle(() => 16.7)).toBe(2))
  it('stays sharp when the phone caps itself at 30 pictures a second', () => expect(settle(() => 33.3)).toBe(2))
  it('stays sharp when the processor is what takes the time', () => expect(settle(dpr => 26 + dpr)).toBe(2))
  it('drops as far as it needs to when the pixels take the time', () => {
    expect(settle(dpr => 5.5 * dpr ** 2)).toBeCloseTo(2 * 0.85, 5)
    expect(settle(dpr => 12 * dpr ** 2)).toBe(1.5)
  })
})

import { ACC } from './crowd/geometry'
import type { Look } from './crowd/mesh'

/** What the December morning is like. Taipei's race is more often damp and cold, or under a drizzle, than sunny. */
export interface Weather {
  id: 'rain' | 'damp' | 'clear'; name: string; degrees: number
  /** cloud cover, water on the road and falling rain, each 0..1 */
  cloud: number; wet: number; rain: number
  /** share of runners in a plastic poncho */ ponchos: number; /** share of supporters under an umbrella */ umbrellas: number
}
export const WEATHERS: Weather[] = [
  { id: 'rain', name: '毛毛雨', degrees: 15, cloud: 1, wet: 1, rain: 1, ponchos: 0.34, umbrellas: 0.45 },
  { id: 'damp', name: '濕冷', degrees: 14, cloud: 0.85, wet: 0.45, rain: 0, ponchos: 0.07, umbrellas: 0 },
  { id: 'clear', name: '放晴', degrees: 19, cloud: 0, wet: 0, rain: 0, ponchos: 0, umbrellas: 0 },
]

const PONCHOS = [0xe9eef0, 0xe9eef0, 0xf4d63a, 0x8fc7e8, 0xf0a9c4, 0x9fd6b0], UMBRELLAS = [0x23262d, 0x2f4f8a, 0xb8323a, 0x5a6a72, 0xd98a2b, 0x2f7a66, 0xe7e4da, 0x7a4f8f]
const among = <T>(l: T[], seed: number) => l[Math.floor(seed * 997) % l.length]
/** The same person dressed for the weather; seed decides who minds it. */
export function forRunner(l: Look, w: Weather): Look {
  const coat = among(PONCHOS, l.seed); return l.seed < w.ponchos ? { ...l, accent: coat, sleeve: coat, acc: l.acc | (1 << ACC.poncho) } : l
}
export const forSupporter = (l: Look, w: Weather): Look => l.seed < w.umbrellas ? { ...l, accent: among(UMBRELLAS, l.seed), acc: l.acc | (1 << ACC.umbrella) } : l

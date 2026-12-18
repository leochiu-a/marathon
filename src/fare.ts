import { type Aid, kmAt, RACE } from './course'

export type Item = 'sport' | 'water' | 'banana' | 'cola' | 'sponge' | 'soup'
/** stamina: what it gives back. heart: how many beats it takes off. */
export const FARE: Record<Item, { name: string; cloth: number; drink: number; stamina: number; heart: number; /** carbohydrate */ fuel?: number; said: string; calls: string[] }> = {
  sport: { name: '運動飲料', cloth: 0x3f9e5a, drink: 0xe6ee9a, stamina: 2, fuel: 0.5, heart: 0, said: '運動飲料', calls: ['這邊運動飲料，水在後面！', '運動飲料！一次拿一杯！'] },
  water: { name: '水', cloth: 0x2f9fd0, drink: 0xbfe2f2, stamina: 2, heart: 0, said: '喝到水了', calls: ['水！水在這邊！', '慢慢喝，不要急！'] },
  banana: { name: '香蕉', cloth: 0xf0c030, drink: 0xf7d743, stamina: 3, fuel: 1, heart: 0, said: '吃了半根香蕉', calls: ['香蕉！香蕉要不要？', '吃一口才有力氣！'] },
  cola: { name: '可樂', cloth: 0x8f2a2a, drink: 0x3a1a12, stamina: 2, fuel: 0.5, heart: 0, said: '可樂下肚', calls: ['可樂！快樂水喔！', '來一杯可樂提神！'] },
  sponge: { name: '海綿', cloth: 0xe28ab0, drink: 0xffd94a, stamina: 1, heart: 10, said: '海綿擦過，整個人醒了', calls: ['海綿很冰喔！', '海綿拿去擦一擦！'] },
  soup: { name: '熱湯', cloth: 0xd9772c, drink: 0xe0a04a, stamina: 2, heart: 0, said: '熱湯暖起來了', calls: ['熱湯！小心燙！', '喝口熱湯再走！'] },
}
/** What a station lays out, in the order runners reach it: drinks first, more to eat and to cool down with as the race wears on. */
export function fare(aid: Aid): Item[] {
  const f = kmAt(aid.from) / RACE.km
  return ['sport', 'water', ...f < 0.3 ? [] : f < 0.55 ? ['banana'] as const : f < 0.7 ? ['banana', 'cola'] as const : f < 0.9 ? ['sponge', 'cola'] as const : ['sponge', 'soup'] as const]
}
/** Which of them stands at s. */
export function fareAt(aid: Aid, s: number) { const l = fare(aid); return l[Math.min(l.length - 1, Math.max(0, Math.floor((s - aid.from) / (aid.to - aid.from) * l.length)))] }

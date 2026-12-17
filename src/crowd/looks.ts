import type { Rng } from '../rng'
import { ACC } from './geometry'
import type { Look } from './mesh'

const SHIRTS = [0xe8643c, 0x2f7fb8, 0xd8343f, 0xf2c230, 0xf1f1ee, 0x7b4bb0, 0x1f3f78, 0x35a079, 0xf08a2e, 0x59b7d6, 0xe86a9a, 0x2c2f38, 0xb8d94a, 0xf6f3ea]
const SHORTS = [0x22252c, 0x1d2c4d, 0x2b2d33, 0x3a3f4a, 0x4c2a66, 0x16181d, 0x274a63]
const SKINS = [0xf0c29c, 0xe8b48c, 0xdda27a, 0xf3cdaa, 0xe2ad86, 0xc98a60, 0x8a5636, 0x5d3924]
const HAIRS = [0x17130f, 0x1f1812, 0x2b1d14, 0x3c2818, 0x14110f, 0x5a3a20, 0x8d8a86]
const SHOES = [0xf26a3d, 0x37b6e0, 0xe84a8a, 0x8fd14f, 0xf5f5f5, 0xf7d038, 0x8a5bd6, 0x22262e]
const COATS = [0x3e5a7a, 0x8a4a3c, 0x6b7f5a, 0xd9c7a0, 0x2d3440, 0xb5533f, 0x4d8a8a, 0xe3a94b, 0x9a6f9c, 0xcfd4d8, 0x7a2f3a]
const TROUSERS = [0x2a3346, 0x3f3a35, 0x1f2228, 0x5c5a52, 0x39506b, 0x6d6252]

const skin = (r: Rng) => r.chance(0.86) ? r.pick(SKINS.slice(0, 5)) : r.pick(SKINS)

export function runnerLook(r: Rng, bib: number): Look {
  const female = r.chance(0.38), s = skin(r), shirt = r.pick(SHIRTS), shorts = r.pick(SHORTS)
  const tee = r.chance(0.35), head = r.next()
  let acc = head < 0.22 ? 1 << ACC.headband : head < 0.46 ? 1 << ACC.cap : 0
  if (female) acc |= 1 << ACC.ponytail
  return {
    shirt, shorts, skin: s, hair: r.pick(HAIRS), shoe: r.pick(SHOES), leg: r.chance(0.14) ? shorts : s, sleeve: tee ? shirt : s,
    accent: r.pick(SHIRTS), bib, acc, scale: (female ? 0.94 : 1.01) * r.range(0.95, 1.05), seed: r.next(),
  }
}
export function spectatorLook(r: Rng): Look {
  const coat = r.pick(COATS), trousers = r.pick(TROUSERS), cap = r.chance(0.16)
  return {
    shirt: coat, shorts: trousers, skin: skin(r), hair: r.pick(HAIRS), shoe: 0x2a2c31, leg: trousers, sleeve: coat, accent: r.pick(COATS),
    bib: 0, acc: (cap ? 1 << ACC.cap : 0) | (r.chance(0.4) ? 1 << ACC.ponytail : 0), scale: r.chance(0.12) ? r.range(0.62, 0.8) : r.range(0.92, 1.04), seed: r.next(),
  }
}
export const PLAYER_LOOK: Look = { shirt: 0x139a96, shorts: 0x14284a, skin: 0xe8b48c, hair: 0x1a1410, shoe: 0xff7a2f, leg: 0xe8b48c, sleeve: 0xe8b48c, accent: 0xffffff, bib: 101, acc: 0, scale: 1.02, seed: 0.1 }
export const PACER_LOOK = (r: Rng): Look => ({ ...runnerLook(r, 0), shirt: 0xff5fa2, sleeve: 0xff5fa2, accent: 0xffffff, acc: 1 << ACC.cap })

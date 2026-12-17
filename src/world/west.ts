import * as THREE from 'three'
import { clearance, MARK as M, place, RACE } from '../course'
import { at, type Batch, canvasTexture, solid } from './batch'
import { building, CELL, facades, roof, TILE } from './kit'
import { FONT } from './props'
import type { Lot } from './shopfronts'
import { band, type Site } from './site'
import { bus } from './street'

// The first half of the course, house by house in the order the course video passes them. Shop names are made up.
const RED = '#b5221c', BLUE = '#17498f', GREEN = '#176043', WHITE = '#f3f1ea', YELLOW = '#eebb22', NAVY = '#142a5c', BLACK = '#1c1d20', TEAL = '#1f8a8c', PINK = '#d4558f'

/** 仁愛路四段, from the start to 光復南路 and on towards the roundabout. */
export const RENAI_EAST: { left: Lot[]; right: Lot[] } = {
  left: [
    { w: 17, floors: 12, style: 2, tint: 0xc9cdd0, ribs: 0xb9bcbc },
    { w: 13, floors: 12, style: 4, tint: 0xd6dcd6 },
    { w: 12, floors: 14, style: 1, tint: 0xecc4b4, ribs: 0xb48a78 },
    // beyond 光復南路
    { w: 18, floors: 12, style: 0, tint: 0xf2dcc4, ribs: 0xd6c4ae, name: ['健康藥局', NAVY, WHITE], up: [['藥局', GREEN, WHITE]] },
    { w: 14, floors: 11, style: 4, tint: 0xe6ddd0, name: ['麵包坊', WHITE, RED], up: [['咖啡', BLACK, WHITE]] },
    { w: 13, floors: 18, style: 4, tint: 0xf4ccb8 },
    { w: 16, floors: 9, style: 0, tint: 0xe2d9c8 },
    { w: 15, floors: 12, style: 3, tint: 0xe6e2d8, name: ['牙醫診所', TEAL, WHITE], up: [['牙醫', TEAL, WHITE]] },
    { w: 13, floors: 7, style: 1, tint: 0xd9c4b4 },
    { w: 17, floors: 13, style: 4, tint: 0xd8d4cc, ribs: 0xc6c2ba },
  ],
  right: [
    { w: 24, floors: 13, style: 4, tint: 0xf4c8b0, ribs: 0xd2a48c },
    { w: 16, floors: 11, style: 4, tint: 0xf2d0bc },
  ],
}

/** 仁愛路三段 down to 中山南路. 建國 and 新生 expressways cross between them. */
export const RENAI_WEST: { left: Lot[]; right: Lot[] } = {
  left: [
    { w: 17, floors: 14, style: 3, tint: 0xf4f2ec, ribs: 0xe4e1d8 },
    // 建國
    { w: 14, floors: 12, style: 4, tint: 0xf2c6ac },
    { w: 16, floors: 8, style: 0, tint: 0xe0d6c4 },
    { w: 15, floors: 7, style: 1, tint: 0xd4b8a8 },
    { w: 17, floors: 11, style: 4, tint: 0xd4cec4 },
    { w: 13, floors: 6, style: 0, tint: 0xd8d2c4 },
    // 新生
    { w: 15, floors: 4, style: 1, tint: 0x8a7468, front: [0x3a302c, 1], name: ['婚宴會館', RED, WHITE], up: [['診所', WHITE, RED], ['麵館', RED, YELLOW]] },
    { w: 13, floors: 15, style: 4, tint: 0xeccabe },
    { w: 15, floors: 11, style: 4, tint: 0x8e8c8c, name: ['商務會館', BLACK, WHITE] },
    { w: 13, floors: 12, style: 2, tint: 0x9cc4d4, name: ['銀行', BLUE, WHITE], up: [['銀行', BLUE, WHITE]] },
  ],
  right: [
    { w: 18, floors: 10, style: 0, tint: 0xeadcc8 },
    // 建國
    { w: 15, floors: 16, style: 2, tint: 0xaebcd0, ribs: 0xc4c8cc },
    { w: 15, floors: 12, style: 3, tint: 0xc4c2bc },
    { w: 16, floors: 7, style: 0, tint: 0xded6c8 },
    { w: 15, floors: 9, style: 1, tint: 0xd0b8a8 },
    { w: 14, floors: 12, style: 4, tint: 0xd4cabc },
    // 新生
    { w: 15, floors: 13, style: 2, tint: 0x9cd8c4, name: ['證券', WHITE, GREEN] },
    { w: 14, floors: 16, style: 0, tint: 0xeadcc8, up: [['眼科', WHITE, BLUE], ['美語', BLUE, WHITE]], name: ['眼鏡', WHITE, BLACK] },
    { w: 13, floors: 12, style: 4, tint: 0xbab0a2 },
    { w: 25, floors: 13, style: 1, tint: 0xe4bcae, ribs: 0x9c7264 },
    { w: 14, floors: 17, style: 4, tint: 0xf6dac2, ribs: 0xdcbca0 },
    { w: 15, floors: 14, style: 4, tint: 0xf2dac8 },
  ],
}

/** 信義路, left: office towers and flats standing over the trees. */
export const XINYI: Lot[] = [
  { w: 16, floors: 9, style: 3, tint: 0xd2d0ca },
  { w: 15, floors: 17, style: 2, tint: 0x8c98a4, ribs: 0xa4acb2 },
  { w: 13, floors: 12, style: 0, tint: 0xe2dccf, name: ['早餐店', YELLOW, RED], up: [['早餐', YELLOW, RED]] },
  { w: 15, floors: 14, style: 4, tint: 0xdcdcda },
  { w: 13, floors: 11, style: 0, tint: 0xd8d0c2, name: ['補習班', TEAL, WHITE], up: [['升學補習', GREEN, WHITE], ['美語', BLUE, WHITE]] },
  { w: 15, floors: 13, style: 4, tint: 0xcfcac2 },
]

/** 杭州南路, left, after the school wall with its banners. */
export const HANGZHOU: Lot[] = [
  { w: 12, floors: 5, style: 0, tint: 0xb8b6ae, name: ['牛肉麵', RED, YELLOW], up: [['牛肉麵', WHITE, RED], ['便當', YELLOW, RED]] },
  { w: 14, floors: 6, style: 3, tint: 0xd8c4ae, front: [0x3c3836, 1], columns: 0x55504c, ribs: 0x4a4442, name: ['金融分行', NAVY, WHITE] },
  { w: 12, floors: 8, style: 2, tint: 0xb4c4d8, name: ['影印', WHITE, BLUE], up: [['影印', WHITE, BLUE]] },
  { w: 16, floors: 11, style: 0, tint: 0xe8d2c2, name: ['家常小館', RED, WHITE] },
  { w: 14, floors: 5, style: 0, tint: 0xd2cdc0, name: ['水電行', YELLOW, RED], up: [['水電', BLUE, WHITE]] },
  { w: 13, floors: 8, style: 4, tint: 0xd8d0c8 },
]

/** 愛國東路, left, after the school: flats with a red hoarding on the roof of the last one. */
export const AIGUO: Lot[] = [
  { w: 14, floors: 13, style: 4, tint: 0xe4c8b8, ribs: 0xc4a898, name: ['便利超商', GREEN, WHITE] },
  { w: 13, floors: 8, style: 0, tint: 0xe6dccb, name: ['影印輸出', BLUE, WHITE], up: [['影印', BLUE, WHITE]] },
  { w: 14, floors: 7, style: 0, tint: 0xdcd4c6, name: ['鎖匙刻印', YELLOW, RED], up: [['診所', WHITE, GREEN]] },
]

/** 愛國西路, right, where the wood ends: a granite block on heavy square piers, then pale offices. */
export const AIGUO_WEST: Lot[] = [
  { w: 12, floors: 8, style: 3, tint: 0xeceae4, front: [0xdcdad2, 2] },
  { w: 15, floors: 7, style: 3, tint: 0xc8b0a4, ribs: 0x8a7064, columns: 0x6a5048 },
]

/** 中山南路, left, up to the railway viaduct: a long tan block hung with air conditioners, then old shophouses. */
export const ZHONGSHAN_SOUTH: Lot[] = [
  { w: 12, floors: 4, style: 0, tint: 0x9a958c, name: ['羽毛寢具', WHITE, NAVY], up: [['寢具', WHITE, NAVY], ['棉被', PINK, WHITE]] },
]

/** Stands a building at s on side k and keeps the ground under it clear. Returns its frame: +X faces the road, Z runs along it. */
export function house(q: Site, s: number, k: number, d: number, w: number, depth: number, floors: number, style: number, tint: number, shops = false) {
  const p = place(s + w / 2, k * d), m = at(p.x, 0, p.z, p.heading + (k > 0 ? 0 : Math.PI)), c = place(s + w / 2, k * (d + depth / 2)), ns = Math.abs(Math.cos(p.heading)) > 0.7
  building(q.still, m, w - 0.3, depth, floors, style, 0.15, shops, tint); q.reserve(c.x, c.z, (ns ? depth : w) / 2, (ns ? w : depth) / 2); return m
}

/** Deep pale sunshades running the width of every floor. */
export function sunshades(b: Batch, m: THREE.Matrix4, w: number, floors: number, color = 0xe6dfce) { for (let f = 1; f <= floors; f++) b.box(solid, m, 1.5, 1.15, w - 0.4, 0.7, 4.2 + f * CELL, 0, color) }

/** A plain tower seen from a distance, with a smaller top storey. */
export function tower(q: Site, x: number, z: number, w: number, h: number, d: number, style: number, tint: number) {
  const m = at(x, 0, z); q.still.box(facades[style], m, w, h, d, 0, h / 2, 0, tint, TILE); q.still.box(solid, m, w * 0.6, 5, d * 0.6, 0, h + 2.5, 0, 0x8d8a84); q.reserve(x, z, w / 2, d / 2); return m
}

/** The school at the corner of 信義路 and 杭州南路, its boundary wall hung with banners for pupils who passed their exams. */
export function bannerSchool(q: Site, s: number) {
  const w = 23, m = house(q, s, -1, 17.5, w, 13, 6, 3, 0xe6e2d8), b = q.still
  for (let z = -w / 2 + 1; z < w / 2; z += 3.3) b.box(solid, m, 0.9, 6 * CELL, 0.7, 0.4, 4.4 + 3 * CELL, z, 0xd6d2c6)
  b.box(solid, m, 0.4, 6.4, w, 3.3, 3.2, 0, 0xc9c6bc)
  const inks = ['#8e2a7c', '#b3243a', '#7a2f8c', '#c22f6a'], words = ['金榜題名', '前程似錦', '逐夢踏實', '再創佳績', '實至名歸', '鵬程萬里', '學業有成', '百尺竿頭']
  const g = new THREE.PlaneGeometry(w - 3, 4.6).rotateY(Math.PI / 2).translate(3.54, 4, 0)
  b.add(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, map: canvasTexture(2048, 512, c => {
    c.fillStyle = '#c9c6bc'; c.fillRect(0, 0, 2048, 512); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 92px ${FONT}`
    for (let i = 0; i < 16; i++) { c.fillStyle = inks[i % 4]; c.fillRect(i * 128 + 5, 0, 118, 512); c.fillStyle = i % 4 === 1 ? '#f6d95a' : '#fff'; [...words[i % 8]].forEach((t, j) => c.fillText(t, i * 128 + 64, 72 + j * 122)) }
  }) }), g, m)
  for (let z = -8; z < 9; z += 4) { b.box(solid, m, 0.14, 1.1, 2.4, 3.55, 1, z, [0x7fb0b8, 0xc98aa0, 0xc9b25a][Math.abs(z / 4) % 3]); b.box(solid, m, 0.16, 0.85, 2.1, 3.56, 1, z, 0x3e4a4c) }
}

/** The school across 愛國東路: four long floors behind brown piers and a row of royal palms. */
export function palmSchool(q: Site, s: number) {
  const w = 38, m = house(q, s, -1, 20, w, 12, 4, 3, 0xd2d4d4), b = q.still
  for (let z = -w / 2 + 2; z < w / 2; z += 6.8) b.box(solid, m, 1.6, 4 * CELL + 5.4, 0.9, 0.7, 2 * CELL + 2.7, z, 0x77695f)
  for (let f = 0; f < 4; f++) b.box(solid, m, 0.9, 0.9, w - 0.6, 0.4, 4.6 + f * CELL, 0, 0xc3c5c4)
  for (let u = 0; u < w; u += 1) { const p = place(s + u + 0.5, -14.6); b.box(solid, at(p.x, 0, p.z, p.heading), 0.1, 1.7, 0.42, 0, 0.95, 0, 0xeceae2) } // white railings
  for (let u = 2; u < w; u += 6) q.grove.add('palm', place(s + u, -17), q.r.range(0.95, 1.12))
  const c = place(s + w / 2, -17); q.reserve(c.x, c.z, w / 2, 3)
}

/** White hall of tall fins beside 愛國西路, behind a pierced white wall. */
export function finnedHall(q: Site, s: number) {
  const w = 22, m = house(q, s, 1, 18, w, 6, 6, 3, 0xffffff), b = q.still
  b.box(solid, m, 1, 21, w, -0.2, 14.5, 0, 0xf1f0ec); for (let z = -w / 2 + 0.6; z < w / 2; z += 2.4) b.box(solid, m, 1.6, 21, 0.6, 0.7, 14.5, z, 0xfafaf6)
  for (let u = 0; u < w; u += 1.6) { const p = place(s + u + 0.8, 14.4), o = at(p.x, 0, p.z, p.heading); b.box(solid, o, 0.2, 0.5, 1.6, 0, 0.3, 0, 0xe8e6de); b.box(solid, o, 0.2, 0.22, 1.6, 0, 2.2, 0, 0xf4f3ee); for (const a of [-0.8, 0.8]) b.add(solid, new THREE.BoxGeometry(0.16, 2.3, 0.2).rotateX(a * 0.75), o.clone().multiply(new THREE.Matrix4().makeTranslation(0, 1.3, 0)), 0xf4f3ee) }
}

/** A hoarding on posts over a rooftop, facing back along the road. */
export function hoarding(q: Site, s: number, d: number, y: number, words: [string, string], ground: string) {
  const p = place(s, d), m = at(p.x, 0, p.z, p.heading)
  q.still.add(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, map: canvasTexture(512, 512, g => { g.fillStyle = ground; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 118px ${FONT}`; g.fillText(words[0], 256, 180); g.font = `800 66px ${FONT}`; g.fillText(words[1], 256, 350) }) }), new THREE.PlaneGeometry(9, 9).rotateY(Math.PI).translate(0, y + 5.5, -0.3), m)
  q.still.box(solid, m, 9.2, 9.2, 0.4, 0, y + 5.5, 0, 0x6f7072); for (const x of [-3.5, 3.5]) q.still.box(solid, m, 0.3, 3, 0.3, x, y - 0.4, 0.3, 0x55565a)
}

/** A corner pavilion of the memorial park: white walls under two tiers of blue tile. */
export function pavilion(q: Site, s: number, d: number) {
  const p = place(s, d), m = at(p.x, 0, p.z, p.heading), b = q.casting, W = 0xf1eee6, B = 0x35457e; q.reserve(p.x, p.z, 4.5, 4.5)
  b.box(solid, m, 7, 5, 7, 0, 2.5, 0, W); b.box(solid, m, 4.6, 3.4, 4.6, 0, 7.6, 0, W); for (const x of [-1.2, 1.2]) b.box(solid, m, 0.9, 1.5, 4.7, x, 7.6, 0, 0x7d3a30)
  for (const [w, y, h] of [[9.6, 5, 1.7], [7.6, 9.3, 2.8]]) { const t = roof(w, w, h, 0.9, w > 8 ? 0.55 : 0.2); t.translate(0, y, 0); b.add(solid, t, m, B) }
}

/** Wall of the memorial park with clipped bushes standing in front of it. */
export function clippedBushes(q: Site, s0: number, s1: number, d: number) { for (let s = s0; s < s1; s += 2.1) { const p = place(s, d); if (q.free(p.x, p.z, d - 0.8)) q.grove.add('shrub', p, q.r.range(1.75, 2), 0.15) } }

/** Tour buses drawn up along the park. */
export function coaches(q: Site, s0: number, s1: number, d: number) {
  const stripes = [0x3f8f8a, 0xd9502e, 0x6a5f9c, 0xe0832a, 0x2f5fa0]
  for (let s = s0 + 6, i = 0; s < s1 - 5; s += 12.6, i++) { const p = place(s, d); bus(q.casting, at(p.x, 0.17, p.z, p.heading + Math.PI), stripes[i % 5]) }
}

/** Cloth banners tied along the barriers. */
const cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide, map: canvasTexture(1024, 128, g => { g.fillStyle = '#17181b'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#eceae4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 74px ${FONT}`; for (const [x, w] of [[180, '跑・台北'], [512, 'RUN TAIPEI'], [850, '封路中']] as const) g.fillText(w, x, 68) }) })
export function banners(b: Batch, s0: number, s1: number, d: number, h = 1.05) { b.add(cloth, band(s0, s1, d, 0.1, d, h, 8.4), null) }

/** Where 仁愛路 meets 中山南路: the theatre's green roof on the corner, old trees on every side and barriers across the far lanes. */
export function eastGateCorner(q: Site) {
  const half = RACE.id === 'half', x0 = place(M.memorial, 0).x, b = q.casting, r = q.r
  { // Theatre: a pale base, red columns, and a deep green roof with a yellow and blue eave
    const m = at(x0 + 15, 0, 27, 0); q.reserve(x0 + 15, 27, 13, 9)
    b.box(solid, m, 22, 6.4, 13, 0, 3.2, 0, 0xd9d4c8); b.box(solid, m, 23, 0.7, 14, 0, 6.6, 0, 0xefece4); b.box(solid, m, 18, 3.4, 10, 0, 8.6, 0, 0x8f3a2c); for (let i = 0; i < 7; i++) for (const z of [-5.6, 5.6]) b.box(solid, m, 0.6, 3.6, 0.6, -9 + i * 3, 8.6, z, 0xa8412f)
    b.box(solid, m, 21, 0.5, 13, 0, 10.5, 0, 0xd9a83a); b.box(solid, m, 20.4, 0.5, 12.4, 0, 10.05, 0, 0x2f5a9a); const t = roof(27, 18, 5.6, 2.2, 0.55); t.translate(0, 10.8, 0); b.add(solid, t, m, 0x2f6a54); b.box(solid, m, 14, 0.6, 0.7, 0, 16.4, 0, 0xc9a24a)
  }
  const tree = (x: number, z: number, size = 1.2) => { x += r.range(-1.2, 1.2); z += r.range(-1.2, 1.2); if (clearance(x, z, M.memorial - 60, half ? M.bridge : M.xinyi + 40) > 13) q.grove.add('camphor', { x, z }, size * r.range(0.9, 1.2)) }
  for (let x = x0 - 13; x < x0 - 2; x += 5.6) for (let z = 17; z < 46; z += 6) tree(x, z)
  for (let z = 26; z < 64; z += 5.8) for (const x of [x0 - 40, x0 - 47]) tree(x, z)
  for (let x = x0 + 4; x > x0 - 30; x -= 6) for (const z of [-25, -32, -39]) tree(x, z, 1.3)
  for (let i = 0; i < 6; i++) { const p = place(M.memorial - 12 + i * 3.4, -14.8); q.grove.add('shrub', p, r.range(2.1, 2.5), 0.5) } // clipped bushes under the theatre wall
  q.bed(M.memorial + 34, M.xinyi - 24, -1); banners(b, M.memorial + 2, M.memorial + 40, 9.2)
  if (half) for (let s = M.south + 36; s < M.zhongshan - 12; s += 6) for (const d of [-13, -20, 14]) q.grove.add('camphor', place(s, d), r.range(1.05, 1.35)) // the way back is shaded too
  else { q.bed(M.memorial + 46, M.xinyi - 24, 1); for (let s = M.memorial + 47; s < M.xinyi - 24; s += 1.5) q.grove.add('flower', place(s, 9), r.range(0.7, 0.95), 0.12) }
}

import * as THREE from 'three'
import { clearance, halfAt, MARK as M, place, RACE, STAGES } from '../course'
import { at, Batch, beam, canvasTexture, flat, glow, metal, solid, V } from './batch'
import { building, CELL, facades, roof, scaffold, TILE } from './kit'
import { bleach, creeper, deck, louvre, NEIHU, ovalTower, ramp, riverBridge, sunned, TIDING, towers as offices, wall, wallStair, worn } from './east'
import { macarthur } from './macarthur'
import { flyover } from './flyover'
import { approach, footbridge, stair } from './footbridge'
import { eastGate, presidentialOffice } from './monuments'
import { board, busyRenai, car, CARS, FONT, renaiProps, signals, tent } from './props'
import { asphalt, CROSSINGS, grass, inMedian, paint, paving, renaiRoad, ribbon, ringGap } from './road'
import { renaiCity } from './renai'
import { rng } from '../rng'
import { shopfronts } from './shopfronts'
import { band, Site } from './site'
import { bus, mailboxes, metro } from './street'
import { chute, finishLine, hoardings } from './finish'
import { stadium } from './stadium'
import { CHONGQING, MINGSHUI, NANJING, TAYOU, TAYOU_END, ZHONGHUA, ZHONGSHAN, ZHONGXIAO } from './streets'
import { renaiTrees } from './trees'
import { AIGUO, AIGUO_WEST, bannerSchool, clippedBushes, coaches, eastGateCorner, finnedHall, HANGZHOU, hoarding, house, palmSchool, pavilion, sunshades, tower, XINYI, ZHONGSHAN_SOUTH } from './west'

const two = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide })
const water = new THREE.MeshStandardMaterial({ color: 0x5f93a0, roughness: 0.12, metalness: 0.25, vertexColors: true, normalMap: null })
{
  // Small ripples so the river picks up the sky
  const r = rng(77), waves = Array.from({ length: 26 }, () => { const u = Math.round(r.range(-9, 9)), v = Math.round(r.range(2, 13)); return { u, v, p: r.range(0, 6.28), a: 1 / Math.hypot(u, v) ** 0.8 } })
  const n = canvasTexture(256, 256, g => { const d = g.createImageData(256, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { let a = 0, b = 0; for (const w of waves) { const c = Math.cos((w.u * x + w.v * y) * 0.024544 + w.p) * w.a; a += c * w.u; b += c * w.v } const i = (y * 256 + x) * 4; d.data[i] = 128 + a * 6; d.data[i + 1] = 128 + b * 6; d.data[i + 2] = 255; d.data[i + 3] = 255 } g.putImageData(d, 0, 0) }, false)
  water.normalMap = n; water.normalScale.set(0.3, 0.3)
}
const glass = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xffffff, roughness: 0.12, metalness: 0.5 })
const span = (id: string) => STAGES.find(q => q.id === id)!

/** An elevated road passing over the course at s. */
function overpass(q: Site, s: number, o: { y?: number; w?: number; len?: number; color?: number; girder?: boolean; /** where the first pier stands */ pier?: number; /** colours of the noise screens along both edges */ screen?: number[]; /** a row of blue lane signs */ signs?: boolean } = {}) {
  const { y = 8.2, w = 15, len = 130, color = 0xa19f99, girder = false, pier = 13.4, screen, signs } = o, p = place(s, 0), m = at(p.x, 0, p.z, p.heading), b = q.casting, along = Math.abs(p.heading % Math.PI) < 0.7 || Math.abs(p.heading % Math.PI) > 2.4
  q.reserve(p.x, p.z, along ? len / 2 : w / 2 + 1, along ? w / 2 + 1 : len / 2)
  b.box(solid, m, len, 0.5, w, 0, y, 0, color); for (const z of [-w * 0.34, -w * 0.11, w * 0.11, w * 0.34]) b.box(solid, m, len, 1.1, 0.7, 0, y - 0.75, z, girder ? color : 0x8d8b86)
  for (const z of [-w / 2, w / 2]) { b.box(solid, m, len, girder ? 1.9 : 1.1, 0.3, 0, y + (girder ? 0.1 : 0.55), z, color); if (girder) for (let x = -len / 2 + 1; x < len / 2; x += 2.2) b.box(solid, m, 0.14, 1.9, 0.5, x, y + 0.1, z, color) }
  for (let x = pier; x < len / 2; x += 24) for (const k of [-1, 1]) { b.box(solid, m, 1.6, y - 1.2, 1.8, k * x, (y - 1.2) / 2, 0, 0x96948e); b.box(solid, m, 2, 1, w * 0.8, k * x, y - 1.7, 0, 0x96948e) }
  for (const k of [-1, 1]) for (let i = 0; i < (pier < 13 ? 12 : 6); i++) b.box(solid, m, 1.66, 0.28, 1.86, k * pier, 0.3 + i * 0.28, 0, i % 2 ? 0xd9a021 : 0x1d1d1d)
  if (screen) for (const z of [-w / 2, w / 2]) for (let x = -len / 2 + 2, i = 0; x < len / 2; x += 4, i++) { b.box(solid, m, 3.85, 2.2, 0.12, x, y + 2.15, z, screen[Math.floor(i / 4) % screen.length]); b.box(metal, m, 0.16, 2.4, 0.22, x - 2, y + 2.15, z, 0x8d9492) }
  if (signs) for (let x = -8; x < 9; x += 4) { b.box(solid, m, 2.6, 1.5, 0.1, x, y + 0.6, -w / 2 - 0.25, 0x1f5fa8); b.box(solid, m, 0.18, 0.75, 0.04, x, y + 0.5, -w / 2 - 0.32, 0xf4f6f8); for (const k of [-1, 1]) b.add(solid, new THREE.BoxGeometry(0.5, 0.16, 0.04).rotateZ(-k * 0.8).translate(x + k * 0.16, y + 0.88, -w / 2 - 0.32), m, 0xf4f6f8) }
}

function renai() {
  const q = new Site(-240, M.memorial, 55), r = q.r
  q.group.add(renaiRoad(), renaiTrees(), renaiProps()); renaiCity(q)
  overpass(q, CROSSINGS[2], { color: 0x6fb3ad, girder: true, w: 13, screen: [0xb59a8c, 0xe4e1da] }); overpass(q, CROSSINGS[3], { color: 0xb9b7b0, w: 13, screen: [0xa9c2c6], signs: true }) // 建國 and 新生 expressways
  for (const k of [-1, 1]) for (let s = -125; s < 598; s += r.range(0.45, 1.5)) {
    if (CROSSINGS.some(c => Math.abs(c - s) < 8) || (s > 0 && !inMedian(s) && !(ringGap(s) && k > 0))) continue
    const busy = busyRenai(s)
    if ((!busy && r.chance(0.86)) || (k > 0 && s > 366 && s < 392)) continue
    const y = s > 0 && !ringGap(s) ? 0.175 : 0.1
    q.fan(s, k * r.range(7.85, 8.3), y, r.next()); if (busy && r.chance(0.6)) q.fan(s + 0.3, k * r.range(8.7, 9.2), y, r.next())
  }
  return q.finish()
}

/** Where 景福門 stands: left of the line of 仁愛路, so that the avenue beyond it stays open. */
const eastGateAt = () => ({ x: place(M.memorial, 0).x - (RACE.id === 'half' ? 72 : 62), z: RACE.id === 'half' ? 18 : 22 })
/** 景福門 in its roundabout, with the Presidential Office at the far end of 凱達格蘭大道. Seen from all along 仁愛路. */
function jingfu() {
  const q = new Site(M.memorial, M.memorial, 59), x = place(M.memorial, 0).x, half = RACE.id === 'half', e = eastGateAt()
  eastGate(q.still, at(e.x, 0, e.z, -Math.PI / 2), half ? 17 : 24); presidentialOffice(q.still, at(x - 235, 0, 0, -Math.PI / 2))
  if (half) { // 中山南路 passes right beside it
    q.still.add(asphalt, new THREE.CircleGeometry(70, 64).rotateX(-Math.PI / 2), at(x - 62, -0.018, 0)); q.still.add(asphalt, flat(210, 24, 6), at(x - 205, -0.02, 0))
    for (const k of [-1, 1]) { q.still.add(paving, flat(170, 8, 2.4), at(x - 220, 0.02, k * 16)); for (let i = 0; i < 18; i++) q.grove.add('palm', { x: x - 142 - i * 9, z: k * 15 }, q.r.range(0.85, 1)) }
  }
  for (let z = -90; z < 91; z += 13) if (Math.abs(z) > 13) { const u = x - (half ? 112 : 94) - q.r.range(-4, 6); if (Math.hypot(u - e.x, z - e.z) > 27 && clearance(u, z, M.memorial - 60, half ? M.bridge : M.xinyi) > 14) q.grove.add('camphor', { x: u, z }, q.r.range(0.9, 1.25)) } // scattered trees at the back of the junction
  // The avenue beyond the gate is lined with dark trees
  for (let i = 0; i < 9; i++) for (const [k, d] of [[-1, 27], [1, 27]]) { const u = x - (half ? 150 : 96) - i * 17 - d * 0.2; if (Math.hypot(u - e.x, k * d - e.z) > 27 && clearance(u, k * d, M.memorial - 60, half ? M.bridge : M.xinyi) > 15) q.grove.add('camphor', { x: u, z: k * d }, q.r.range(1.2, 1.5)) }
  return q.finish()
}

function memorial() {
  const g = span('memorial'), q = new Site(g.from, g.to, 61), b = q.still, c = { x: -551, z: 126 }, half = RACE.id === 'half', gaps = half ? [M.hangzhou + 66] : [], open = half ? M.south + 48 : g.to // keep the view of 景福門 clear
  if (half) {
    // Out and back share a planted strip, so the kerb on that side is left off.
    q.street(g.from + 20, M.xinyi - 8, { right: false }); q.street(M.xinyi - 8, M.hangzhou + 50); q.street(M.hangzhou + 50, M.back + 30, { right: false, gaps }); q.street(M.back + 30, M.south + 70); q.street(M.south + 70, g.to + 2, { right: false })
    q.cross(gaps[0], 150); q.stub(M.south - 25, 60)
    b.add(grass, flat(3, 34), at(-506.8, 0.1, 190)); b.add(grass, flat(2.6, 44), at(-628.7, 0.1, 44)); for (let z = 178; z < 206; z += 7) q.grove.add('shrub', { x: -506.8, z }, 1.1); for (let z = 26; z < 66; z += 6) q.grove.add('shrub', { x: -628.7, z }, 1.1)
  } else { q.street(g.from + 20, g.to + 2); q.stub(M.hangzhou - 25, 70); q.stub(M.aiguo - 25, 60) }
  q.stub(M.xinyi - 25, 60); q.reserve(c.x, c.z, 46, 22)
  // 信義路 and 杭州南路 house by house, then the school across 愛國東路
  shopfronts(q, XINYI, [], M.xinyi + 2, { to: M.hangzhou - 22, d: 14.4, depth: 13, check: true })
  bannerSchool(q, M.hangzhou + 1); shopfronts(q, HANGZHOU, [], M.hangzhou + 24, { to: half ? M.uturn - 12 : M.aiguo - 18, d: 14.2, depth: 13, gaps, check: true })
  palmSchool(q, M.aiguo + 2); shopfronts(q, AIGUO, [], M.aiguo + 41, { to: open + 4, d: 14.2, depth: 13, check: true })
  if (!half) { // seen straight ahead down 杭州南路
    const n = place(M.xinyi - 25, 0), Z = n.z + 66; b.box(solid, at(n.x, 0, Z), 84, 2.6, 0.6, 0, 1.3, 0, 0xf3efe6); b.box(solid, at(n.x, 0, Z), 84, 0.5, 1.3, 0, 2.8, 0, 0x3f4f8c); q.reserve(n.x, Z + 6, 42, 10) // trees behind a white wall close the view down 中山南路
    for (let u = -38; u <= 40; u += 13) q.grove.add('camphor', { x: n.x + u + q.r.range(-3, 3), z: Z + 6 }, q.r.range(1, 1.3))
    const f = place(M.aiguo - 25, 0), z = f.z + 76; tower(q, f.x + 8, z, 13, 34, 12, 4, 0xf0bc98); tower(q, f.x - 6, z + 4, 13, 27, 12, 3, 0xffffff); tower(q, f.x + 4, z + 44, 26, 58, 14, 4, 0xead0b6)
  }
  eastGateCorner(q); hoarding(q, M.aiguo + 72, -20, 27.6, ['廣告招租', '看見臺北'], '#c9533c')
  q.row(M.xinyi - 20, open, -1, 14.2, { mix: 0.3, gaps, busy: 0.3, styles: [0, 0, 4, 1] })
  // Wall around the memorial park: white with a blue tiled cap
  const park = half ? [[M.xinyi + 4, M.hangzhou + 44], [M.aiguo + 6, M.south + 36]] : [[M.xinyi + 4, g.to]]
  for (const [a, e] of park) { b.add(two, band(a, e, 14.4, 0, 14.4, 2.5), null, 0xf3efe6); b.add(two, band(a, e, 14.9, 2.5, 14.4, 3), null, 0x3f4f8c); b.add(two, band(a, e, 13.9, 2.5, 14.4, 3), null, 0x3f4f8c) }
  q.still.add(grass, flat(82, 42), at(c.x - 3, 0.06, c.z), 0xffffff)
  // Old trees lean over the wall with wide gaps between them, so the halls and the sky show through
  const wood = (a: number, e: number, d: number, gap = 6.5, size = 1) => { for (let s = a; s < e; s += gap) { const p = place(s + q.r.range(-1, 1), d + q.r.range(-1, 1)); if (clearance(p.x, p.z, g.from, g.to + 40) > 12.5) q.grove.add('camphor', p, size * q.r.range(0.95, 1.25)) } }
  wood(M.xinyi + 8, M.hangzhou - 14, 18.5, 15, 1.1); wood(M.hangzhou + 6, M.hangzhou + 44, 17.5, 13, 1.05)
  const a0 = M.aiguo + 8, a1 = half ? M.south - 18 : g.to - 2; pavilion(q, a0 + 18, 20); pavilion(q, a1 - 12, 20); wood(a0 + 34, a1 - 14, 18.5, 30); clippedBushes(q, a0, a1, 12.6)
  if (!half) { coaches(q, M.hangzhou + 2, M.hangzhou + 44, 11.2); wood(g.from + 64, M.xinyi - 24, 16, 13); wood(g.from + 60, M.xinyi - 26, -16, 13) }
  // Liberty Square gate: five arches under blue roofs, facing 中山南路. Only the half marathon runs past it
  if (half) {
    const p = place(M.south + 23, 26), m = at(p.x, 0, p.z, p.heading + Math.PI / 2), W = 0xf6f3ec; q.reserve(p.x, p.z, 5, 20)
    for (const [x, w, h] of [[0, 8.4, 12], [-8.2, 7, 9.6], [8.2, 7, 9.6], [-15, 5.6, 7.6], [15, 5.6, 7.6]]) {
      for (const e of [-1, 1]) q.casting.box(solid, m, 1.3, h, 2, x + e * (w / 2), h / 2, 0, W)
      q.casting.box(solid, m, w + 1.2, h * 0.24, 1.5, x, h * 0.86, 0, W); const t = roof(w + 3, 5, 2.2, 0.8, 0.7); t.translate(x, h, 0); q.casting.add(solid, t, m, 0x3a5a98); q.casting.box(solid, m, w + 1, 0.5, 2.4, x, h - 0.1, 0, 0x3f8f8a)
    }
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.7), board(512, 144, '#f6f3ec', g => { g.fillStyle = '#1d4f9c'; g.font = `900 104px ${FONT}`; g.fillText('自由廣場', 256, 78) })); sign.applyMatrix4(m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 10.3, -0.8)).multiply(new THREE.Matrix4().makeRotationY(Math.PI))); q.group.add(sign)
  }
  // The memorial hall itself: white, octagonal blue roof
  {
    const m = at(c.x + 9, 0, c.z, Math.PI / 2, 0.62), W = 0xf7f4ee, B = 0x3a5a98
    b.box(solid, m, 44, 3, 40, 0, 1.5, 0, 0xe9e4da); b.box(solid, m, 36, 4, 33, 0, 5, 0, 0xf1ede4); b.box(solid, m, 26, 17, 24, 0, 15.5, 0, W); b.box(solid, m, 7, 11, 0.6, 0, 13, -12.1, 0x6a4a35)
    const oct = (r0: number, r1: number, h: number, y: number, col: number) => { const g = new THREE.CylinderGeometry(r1, r0, h, 8, 1).rotateY(Math.PI / 8).toNonIndexed(); g.computeVertexNormals(); b.add(solid, g.translate(0, y + h / 2, 0), m, col) }
    oct(20, 19.6, 1, 24, W); oct(20.5, 13, 5, 25, B); oct(12, 12, 3.4, 30, W); oct(15, 0.6, 9, 33.4, B); b.add(metal, new THREE.SphereGeometry(1.1, 14, 10).translate(0, 43.4, 0), m, 0xe8c34a)
    for (let i = 0; i < 12; i++) b.box(solid, m, 8, 0.28, 0.6, 0, 0.3 + i * 0.5, -23 + i * 0.6, 0xffffff)
    // The concert hall and the theatre, a pair facing each other across the west end
    for (const [z, face] of [[c.z - 20, 1], [c.z + 6, -1]]) {
      const n = at(c.x - 29, 0, z, face * Math.PI / 2, 0.68); b.box(solid, n, 20, 3, 34, 0, 1.5, 0, 0xe9e4da); b.box(solid, n, 14, 10, 26, 0, 8, 0, 0x8a4234); for (let i = 0; i < 8; i++) for (const x of [-8.5, 8.5]) b.box(solid, n, 0.9, 10, 0.9, x, 8, -13.5 + i * 3.85, 0x944a3a)
      for (const [w, d, y, h] of [[25, 38, 13, 3.4], [18, 30, 17.5, 5.5]]) { const t = roof(w, d, h, 2, 0.45); t.translate(0, y, 0); b.add(solid, t, n, 0xcc8650) } b.box(solid, n, 12, 2.4, 22, 0, 17, 0, 0x8a4234)
    }
  }
  for (const z of [-12, -4, 4, 12]) for (const x of [27, 34]) q.grove.add('camphor', { x: c.x + x, z: c.z + z }, q.r.range(0.9, 1.1)) // between the hall and 杭州南路
  for (let i = 0; i < 26; i++) { const x = c.x + q.r.range(-45, 45), z = c.z + (i % 2 ? 1 : -1) * q.r.range(16, 19.5); if (x > c.x - 8) q.grove.add('camphor', { x, z }, q.r.range(0.7, 0.95)) }
  q.stop(M.xinyi + 40, M.xinyi + 52, -1); for (const k of [-1, 1]) q.bed(M.xinyi + 4, M.hangzhou - 14, k)
  q.scooters(M.hangzhou + 12, open, -1, 12.3, gaps)
  q.trees('palm', g.from + 60, M.xinyi - 26, 10.4, 7, [0.9, 1.05]); q.trees('camphor', M.xinyi, M.hangzhou - 14, 10.4, 5.6, [0.95, 1.15], [-1]); q.trees('camphor', M.xinyi + 2, M.hangzhou - 14, 10.8, 18, [1.15, 1.35], [1])
  if (half) q.trees('camphor', M.hangzhou - 6, M.aiguo - 4, 10.4, 15, [0.85, 1.08]) // 杭州南路 has shops and coaches at the kerb, not trees
  q.trees('camphor', M.aiguo + 4, half ? M.south - 26 : open, 10.4, 8.4, [0.82, 1.02], [-1])
  if (half) { // 中山南路: tall palms both ways, red flowers below the white wall
    q.trees('palm', M.south + 2, M.zhongshan - 14, 10.6, 7, [1, 1.15], [-1]); q.trees('palm', M.south + 2, M.south + 60, 10.6, 7, [1, 1.15], [1]); for (let z = 30; z < 66; z += 9) q.grove.add('palm', { x: -628.7, z }, q.r.range(1, 1.1))
    for (let s = M.south + 26; s < M.south + 46; s += 1.3) q.grove.add('flower', place(s, 12.4), q.r.range(0.8, 1.1), 0.15)
  }
  q.lamps(g.from + 66, M.xinyi - 22, 9, { gap: 30, kind: 'twin' }); q.lamps(M.xinyi + 4, M.aiguo - 20, 9, { gap: 30, kind: 'pale' }); q.lamps(M.aiguo + 10, open, 9, { gap: 30, sides: [-1], kind: 'pale', flag: true }); q.lamps(M.aiguo + 24, open, 9, { gap: 30, sides: [1], kind: 'twin' })
  q.fence(g.from + 2, g.to + 2, 0.5, s => gaps.some(c => Math.abs(c - s) < 1)); q.crowd(g.from + 8, g.to, 0.55)
  signals(q.casting, q.group, M.hangzhou - 30, 8.3, '信義路一段', "Sec. 1, Xinyi Rd."); signals(q.casting, q.group, half ? gaps[0] + 8 : M.aiguo - 28, 8.3, '杭州南路', 'Hangzhou S. Rd.')
  if (half) signals(q.casting, q.group, M.south - 30, 8.3, '愛國東路', 'Aiguo E. Rd.')
  { const e = eastGateAt(); q.reserve(e.x, e.z, 28, 30) } q.reserve(-820, 0, 160, 20)
  q.reserve(-765, 158, 34, 26); q.blocks({ from: M.memorial - 130, to: M.zhongshan, only: (_x, z) => z > 20 }); return q.finish()
}

/** 中華路: a wooded strip and the opposite lanes on the left, a footbridge near the end, and the roads either side of it. */
function zhonghua(q: Site) {
  const b = q.still, s0 = M.zhonghua + 2, s1 = M.zhongxiao - 27
  { // 小南門, in the trees of 愛國西路
    const p = place(M.palace + 84, -21.5); eastGate(q.casting, at(p.x, 0, p.z, p.heading + Math.PI / 5, 0.68), 18); q.reserve(p.x, p.z, 13, 12); const e = place(M.palace + 54, -17); q.reserve(e.x, e.z, 20, 9)
  }
  { // Pink flats with a tall hoarding close the view along 愛國西路
    const m = at(-779, 0, 158); q.reserve(-786, 158, 9, 18); building(b, m, 34, 14, 11, 4, 0.2, true, 0xdda596)
    const t = new THREE.Mesh(new THREE.PlaneGeometry(10, 17), board(600, 1020, '#2aa7cf', g => { g.fillStyle = '#fff'; g.font = `900 190px ${FONT}`; g.fillText('臺北', 300, 300); g.fillText('起跑', 300, 520); g.font = `700 64px ${FONT}`; g.fillText('一步一步跑', 300, 760) })); t.position.set(-777.8, 25, 163); t.rotation.y = Math.PI / 2; q.group.add(t)
  }
  b.add(asphalt, ribbon(s0, s1, -27.5, -15.5, 0.014), null); b.add(paving, ribbon(s0, s1, -31, -27.5, 0.1), null); b.add(grass, ribbon(s0, s1, -15.5, -11.5, 0.12), null)
  for (const [s, c] of [[18, 0xd9a021], [52, 0x2f8a5c], [84, 0x2f6fb0]]) { const p = place(s0 + s, -20), z = place(s0 + s, -21.5); bus(q.casting, at(p.x, 0, p.z, p.heading + Math.PI), c); q.reserve(z.x, z.z, 1, 1) }
  { const p = place((s0 + s1) / 2, -21.5); q.reserve(p.x, p.z, 6, (s1 - s0) / 2) }
  // The wood on the left breaks where the underpass comes up and again at the crossings, where palms take over
  for (const [a, e] of [[s0 + 4, s0 + 42], [s0 + 68, s0 + 88]]) for (const [d, gap] of [[10.6, 5.6], [14.6, 5.2]]) q.trees('slender', a, e, d, gap, [1.15, 1.4], [-1])
  for (const [a, e] of [[s0 + 10, s0 + 42], [s0 + 68, s0 + 88]]) for (let s = a; s < e; s += 1.7) q.grove.add('shrub', place(s, -12.4), q.r.range(1.5, 2.1), 0.15)
  q.trees('palm', s0 + 44, s0 + 66, 14.6, 6, [0.6, 0.75], [-1]); q.trees('palm', s0 + 90, s1 - 4, 12.4, 6, [0.6, 0.8], [-1])
  b.add(two, band(s0 + 43, s0 + 67, -11.2, 0.1, -11.2, 1.7), null, 0xa29c92); for (let s = s0 + 43; s <= s0 + 67; s += 2.4) { const p = place(s, -11.2); b.box(solid, at(p.x, p.y, p.z, p.heading), 0.35, 1.9, 0.35, 0, 0.95, 0, 0xb4aea4) } b.add(two, band(s0 + 43, s0 + 67, -11.35, 1.75, -11.05, 1.75), null, 0xb9b3a8)
  // A slim grey-green footbridge with a steel stair down to the pavement
  const c = M.zhongxiao - 48; footbridge(q, c, { y: 6.4, w: 3.4, len: 46, color: 0x9fb0a4 }); stair(q, c + 2, 11.6, 6.4, 11, 0x9fb0a4)
  // Straight on past the corner: old flats beyond the parked buses
  q.stub(M.zhongxiao - 25, 74); for (const [x, w, n, style] of [[-732, 15, 5, 0], [-717, 14, 6, 1], [-703, 13, 5, 0]]) { building(b, at(x, 0, -76, -Math.PI / 2), w, 12, n, style); q.reserve(x, -82, w / 2, 8) }
  scaffold(b, at(-690, 0, -104), 17, 58, 18); q.reserve(-690, -96, 11, 20)
  shopfronts(q, [], ZHONGHUA, s0 + 8, { to: M.zhongxiao - 37, d: 14.2, depth: 12, check: true })
  shopfronts(q, [], ZHONGXIAO, M.zhongxiao + 22, { to: M.chongqing - 8, d: 13.6, depth: 11 })
}

/** North Gate (承恩門): a small brick fort under a swallowtail roof. */
function northGate(q: Site, m: THREE.Matrix4) {
  const b = q.casting
  b.add(solid, new THREE.CylinderGeometry(15, 15, 0.4, 40).translate(0, 0.2, 0), m, 0xc5bdb0); b.add(grass, new THREE.CircleGeometry(14, 40).rotateX(-Math.PI / 2).translate(0, 0.42, 0), m)
  b.box(solid, m, 15, 5.2, 9, 0, 3, 0, 0xc9b795); b.box(solid, m, 3.4, 3.4, 9.2, 0, 2, 0, 0x33261f); b.box(solid, m, 16, 0.6, 10, 0, 5.8, 0, 0xb7a484)
  b.box(solid, m, 13.4, 4, 7.6, 0, 8, 0, 0xa05a48); for (const x of [-4, 4]) b.add(solid, new THREE.CylinderGeometry(0.8, 0.8, 7.8, 14).rotateX(Math.PI / 2).translate(x, 8.2, 0), m, 0x3c2a22)
  b.box(solid, m, 3, 2.2, 7.8, 0, 8, 0, 0x3f6f5c); const t = roof(18, 11.5, 4, 2, 0.62); t.translate(0, 10, 0); b.add(solid, t, m, 0xa8674a); b.box(solid, m, 9.5, 0.5, 0.6, 0, 14, 0, 0x8f4126)
}

/** Taipei Main Station: long and low, so it stays under the skyline of 忠孝西路. */
const STATION = { x: -578, z: -40 }
const keepStation = (q: Site) => { q.reserve(STATION.x, STATION.z, 24, 20); q.reserve(STATION.x - 46, STATION.z - 6, 24, 28) } // and the open bus forecourt before it
/** Open ground where 重慶南路 ends at 凱達格蘭大道: nothing tall stands in the wide sky there. */
const keepSky = (q: Site) => q.reserve(-606, 186, 66, 62)

function palace() {
  const g = { from: M.palace, to: M.chongqing }, q = new Site(g.from, g.to, 67), b = q.still
  q.street(g.from - 2, g.to + 2, { gaps: [g.from + 6] }); q.cross(g.from + 6, 120); q.stub(M.zhonghua - 25, 60);
  // The far corner of the wide junction with 中山南路: red and white flowers round a white pavilion
  for (let s = g.from + 16; s < g.from + 25; s += 1.2) for (const d of [10, 11.2, 12.4]) q.grove.add(d === 11.2 ? 'hedge' : 'flower', place(s, d), q.r.range(0.7, 0.9), 0.15)
  pavilion(q, g.from + 22, 20)
  house(q, g.from + 34, -1, 17, 24, 12, 7, 3, 0x8a847b); { const p = place(M.zhonghua - 30, 36); tower(q, p.x, p.z, 16, 44, 14, 3, 0xf4f3ee) } // dark stone on the left, a tall white block by the crossing q.stub(M.chongqing - 25, 46)
  // Presidential Office between 中華路 and 重慶南路
  presidentialOffice(b, at(-665, 0, 99, -Math.PI / 2, 0.6)); q.reserve(-664, 99, 15, 42); b.add(grass, flat(8, 78), at(-647, 0.2, 99))
  northGate(q, at(-683, 0, 16, 0, 0.74)); q.reserve(-683, 16, 13, 13) // inside the corner, south of 忠孝西路
  // Taipei Main Station, ahead along 忠孝西路
  {
    const { x, z } = STATION, m = at(x, 0, z), BRICK = 0x9c6a4e; keepStation(q); b.box(facades[3], m, 38, 8.6, 32, 0, 4.3, 0, 0xc99b7c, TILE); b.box(solid, m, 41, 0.9, 35, 0, 9, 0, 0x8a4a35)
    const t = roof(42, 36, 4.6, 1.2, 0.5); t.translate(0, 9.4, 0); b.add(solid, t, m, BRICK); b.box(solid, m, 12, 1.4, 14, 0, 13.6, 0, 0x8a4a35)
    b.box(solid, m, 7, 0.5, 30, -22.5, 4.2, 0, BRICK); for (let i = -3; i <= 3; i++) b.box(solid, m, 0.5, 4, 0.5, -25.4, 2, i * 4.7, 0x8c857b) // the covered way along the front
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.7), board(768, 144, '#f3ede2', g => { g.fillStyle = '#21407a'; g.font = `900 92px ${FONT}`; g.fillText('臺北車站', 384, 76) })); sign.position.set(x - 19.3, 6.8, z); sign.rotation.y = -Math.PI / 2; q.group.add(sign)
  }
  keepSky(q); zhonghua(q)
  finnedHall(q, M.palace + 30); shopfronts(q, [], AIGUO_WEST, M.zhonghua - 52, { to: M.zhonghua - 22, d: 14.4, depth: 9, check: true })
  for (const d of [-16, -22, -33]) for (let s = g.from + 3; s < M.zhonghua - 24; s += 6.2) if ((d < -30 || Math.abs(s - M.palace - 82) > 19) && s > g.from + 14 && Math.abs(s - g.from - 46) > 15) q.grove.add('slender', place(s + q.r.range(-1, 1), d), q.r.range(1.1, 1.4))
  for (const d of [16, 21.5]) q.trees('slender', g.from + 28, M.zhonghua - 22, d, 6.5, [1.05, 1.35], [1]) // 愛國西路 runs through a small wood
  q.row(M.zhonghua + 24, M.zhongxiao - 20, -1, 31, { mix: 0.5, tall: [11, 16], styles: [1, 4, 0], talls: [4, 1], busy: 0.3 }); q.row(M.zhonghua, M.zhongxiao, 1, 14.2, { mix: 0.6, talls: [4, 3, 1], busy: 0.75 }); q.row(M.zhongxiao, M.chongqing, 1, 14.2, { busy: 1 }); q.reserve(-585, 99, 22, 46)
  for (const k of [-1, 1]) q.bed(g.from + 15, M.zhonghua - 14, k); q.bed(M.zhonghua + 14, M.zhongxiao - 14, -1)
  mailboxes(q.casting, M.zhonghua + 34, 9.6); for (const s of [M.zhonghua - 60, M.zhonghua + 52, M.zhonghua + 76]) { const p = place(s, 11.6); metro(q.still, q.casting, s, 11.6); q.reserve(p.x, p.z, 4, 4) } q.scooters(M.zhonghua + 12, M.chongqing - 14, 1); q.scooters(M.zhongxiao + 14, M.chongqing - 12, -1)
  { // 忠孝西路 is open on the left: trees, then the bus lanes in front of the station
    const a = M.zhongxiao + 2, e = M.zhongxiao + 42; b.add(grass, ribbon(a, e, -19, -13.4, 0.14), null); b.add(asphalt, ribbon(a, e + 6, -34, -19, 0.015), null); q.trees('camphor', a + 8, e, 16.4, 8, [0.8, 1.05], [-1])
    for (const [s, c] of [[6, 0xd9a021], [20, 0x2f8a5c], [34, 0xc23b2e]]) { const p = place(a + s, -23.5); bus(q.casting, at(p.x, 0, p.z, p.heading + Math.PI), c) } const p = place((a + e) / 2, -26); q.reserve(p.x, p.z, 22, 9)
  }
  q.trees('slender', g.from + 16, M.zhonghua - 22, 10.4, 6.4, [1, 1.25], [-1]); q.trees('slender', g.from + 26, M.zhonghua - 22, 10.4, 6.4, [1, 1.25], [1]); q.trees('slender', M.zhonghua + 6, M.zhongxiao - 18, 10.4, 11, [0.62, 0.8], [1])
  q.lamps(g.from + 16, M.zhonghua - 16, 9, { gap: 28, kind: 'pale' }); q.lamps(M.zhonghua + 8, M.zhongxiao - 16, 9, { gap: 32 }); q.lamps(M.zhongxiao + 4, g.to, 9, { gap: 24, kind: 'twin' })
  q.fence(g.from, g.to); q.crowd(g.from, g.to, 0.6)
  signals(q.casting, q.group, M.zhonghua - 30, 8.3, '愛國西路', 'Aiguo W. Rd.'); signals(q.casting, q.group, M.zhongxiao - 30, 8.3, '中華路一段', 'Sec. 1, Zhonghua Rd.');
  q.blocks({ from: M.memorial, to: M.zhongshan, only: x => x < -580 }); return q.finish()
}

/** 重慶南路 and 凱達格蘭大道, from the Presidential Office to the East Gate. */
function kaidao() {
  const g = { from: M.chongqing, to: M.zhongshan }, q = new Site(g.from, g.to, 69), b = q.still, r = (a: number, e: number) => q.r.range(a, e)
  const WIDE = 15, w0 = M.kaidao + 2, w1 = g.to - 14 // the avenue is twice as wide as the streets around it
  q.street(g.from - 2, w0); q.street(w0, w1, { half: WIDE, lanes: [-12, -8.6, -5.2, -1.8, 1.8, 5.2, 8.6, 12] }); q.street(w1, g.to + 2); q.stub(M.kaidao - 25, 50); keepSky(q); q.reserve(-664, 99, 15, 42)
  const e = place(M.kaidao + 64, 0); eastGate(b, at(e.x + 72, 0, e.z, Math.PI / 2)); q.reserve(e.x + 72, e.z, 26, 26)
  shopfronts(q, CHONGQING.left, CHONGQING.right, M.chongqing + 2, { to: M.kaidao - 34, d: 13.6, depth: 9 }); for (const k of [-1, 1]) q.row(M.chongqing - 4, M.kaidao - 36, k, 13.6, { busy: 1, styles: [0, 0, 1, 3], floors: [5, 8], tall: [8, 12], talls: [0, 3, 1, 4], w: [6, 10], depth: [7, 9] }) // a canyon of bookshop signs
  for (const k of [-1, 1]) q.scooters(g.from + 10, M.kaidao - 14, k, 11.6)
  for (let s = M.chongqing + 11; s < M.chongqing + 21; s += 2.4) { const p = place(s, 9.3); b.box(solid, at(p.x, 0.17, p.z, p.heading), 1, 0.55, 2, 0, 0.27, 0, 0xc9c5ba); q.grove.add('shrub', p, r(1.1, 1.5), 0.7) }
  // Clipped banyans in front of the Presidential Office; marquees and a wide sky where the street ends
  for (let s = M.kaidao - 62; s < M.kaidao - 28; s += 4.6) { const p = place(s, 11.6); q.grove.add('shrub', p, r(2.7, 3.1), 2); b.box(solid, at(p.x, 0.1, p.z), 0.4, 2.6, 0.4, 0, 1.3, 0, 0x40362e) }
  for (let i = 0; i < 4; i++) tent(q.casting, place(M.kaidao - 29 + i * 6.5, -12.6 + i), -1, 0xf6f6f3)
  for (let i = 0; i < 4; i++) q.grove.add('umbrella', place(M.kaidao - 27 + i * 3.2, 14 + (i % 2) * 4), r(0.9, 1.1)); for (let s = M.kaidao - 12; s < M.kaidao + 5; s += 9) q.grove.add('camphor', place(s, 29), r(0.7, 0.85)) // one clump at the corner, then only low trees far back
  q.cones(M.chongqing + 16, M.kaidao - 34, -5.4, 4)
  for (const k of [-1, 1]) q.bed(w0 + 4, w1, k, { half: WIDE })
  for (const [s, c] of [[42, 0x2f8a8c], [54.5, 0x2f6fb0]]) { const p = place(M.kaidao + s, -10.7); bus(q.casting, at(p.x, 0, p.z, p.heading), c) }
  for (let i = 0; i < 9; i++) { const p = place(M.kaidao + 22 + i * 1.45, -13.4), m = at(p.x, 0, p.z, p.heading); q.casting.box(solid, m, 1.3, 2.3, 1.3, 0, 1.15, 0, 0x2a6fb8); q.casting.box(solid, m, 0.06, 1.9, 1, 0.66, 1.05, 0, 0x3f86cc); q.casting.box(solid, m, 1.35, 0.2, 1.35, 0, 2.4, 0, 0xdfe6ea) } // blue cabins for the runners
  { // The wide ceremonial end: dark trees, white marquees, a grey pylon, and office towers beyond the gate
    for (const d of [22, 28]) { q.trees('camphor', M.kaidao + 6, M.zhongshan - 12, d, 8, [1, 1.3], [-1]); } for (let s = M.kaidao + 2; s < M.kaidao + 60; s += 8) for (const d of [32, 40]) q.grove.add('camphor', place(s + r(-2, 2), d), r(0.75, 1))
    for (let x = -668; x < -612; x += 9) q.grove.add('camphor', { x: x + r(-2, 2), z: 152 + r(-4, 4) }, r(0.75, 0.95)); b.add(grass, flat(130, 70), at(-606, 0.03, 166))
    const p = place(M.kaidao + 34, 23), o = at(p.x, 0, p.z, p.heading); q.casting.box(solid, o, 3.4, 13, 1.1, 0, 6.5, 0, 0x6d7072); q.casting.box(solid, o, 3.4, 6, 1.1, 0, 16, 0, 0x6fa39a)
    const end = place(M.kaidao + 64, 0), far = (x: number, z: number, w: number, h: number, d: number, c: number, style: number) => { const m = at(end.x + x, 0, end.z + z); b.box(facades[style], m, w, h, d, 0, h / 2, 0, c, TILE); b.box(solid, m, w * 0.6, 5, d * 0.6, 0, h + 2.5, 0, 0x6d6c68); q.reserve(end.x + x, end.z + z, w / 2, d / 2); return m }
    const t = far(128, -2, 26, 62, 34, 0x6f767c, 4), g0 = far(130, -2, 22, 46, 52, 0x767c80, 4); b.box(solid, g0, 1, 5, 53, -11.2, 46, 0, 0x5a5f62)
    b.box(facades[2], t, 1, 30, 16, -13.2, 26, 0, 0x6fc4a4, TILE); b.box(solid, t, 1.4, 1, 35, -13, 60, 0, 0x4d5256); b.box(solid, t, 1.2, 3.4, 20, -13.4, 51, 0, 0xc9c4b4); far(120, -62, 20, 46, 16, 0xd9c19c, 3); far(136, -88, 20, 52, 16, 0xd9c19c, 3)
  }
  q.trees('camphor', M.kaidao + 8, w1, 17.4, 7, [0.9, 1.1], [-1]); q.lamps(M.chongqing + 14, M.kaidao - 10, 9, { gap: 22, kind: 'twin' }); q.lamps(M.kaidao + 10, g.to - 12, WIDE + 1, { gap: 17, flag: true })
  { const lane = (s: number) => s > M.chongqing + 14 && s < M.kaidao - 34; q.fence(g.from, g.to, 0.5, (s, k) => k < 0 && lane(s)) } // a row of cones inside the left lane takes the place of the barriers
  q.crowd(g.from, w0, 0.7, [1]); q.crowd(g.from, M.chongqing + 14, 0.7, [-1]); q.crowd(M.chongqing + 14, M.kaidao - 34, 0.7, [-1], 3.2); q.crowd(M.kaidao - 34, w0, 0.7, [-1]); q.kerb = WIDE; q.crowd(w0, w1, 0.7); signals(q.casting, q.group, M.zhongshan - 26, 8.3, '凱達格蘭大道', 'Ketagalan Blvd.')
  keepStation(q); q.blocks({ from: M.palace, to: M.bridge, far: 120, only: x => x > -640 }); return q.finish()
}

/** How far the bridge, and everything north of it, has moved from where the full course puts it. */
const shift = () => { const p = place(M.bridge, 0); return { x: p.x + 531.8, z: p.z + 148 } }

function zhongshan() {
  const g = span('zhongshan'), q = new Site(g.from, g.to, 71), b = q.still, o = shift(), half = RACE.id === 'half', gaps = [M.zhongshan + 62, M.zhongshan + 140]
  // Past 市民大道 the race has one half of a broad avenue; the empty lanes of the other lie on side K. The two races run on opposite halves.
  const K = half ? -1 : 1, w0 = gaps[0] + 7, w1 = M.bridge - 21, near = half ? ZHONGSHAN.right : ZHONGSHAN.left, far = half ? ZHONGSHAN.left : ZHONGSHAN.right
  for (const s of gaps) q.cross(s, 170)
  if (half) { q.reserve(-660, 10, 60, 44); q.reserve(-820, 0, 160, 24); q.reserve(-560, 0, 60, 26); b.add(asphalt, flat(90, 26, 6), at(-586, -0.016, 0)) }
  q.street(g.from + (half ? -2 : 1), w0, { gaps: [gaps[0]] }); q.street(w0, w1, { gaps: [gaps[1]], [half ? 'left' : 'right']: false }); const out = q.across(w0, w1, K, { gaps: [gaps[1]] })
  for (const k of [-1, 1]) { q.bed(M.zhongshan + 16, k === K ? w0 - 14 : M.bridge - 24, k, { gaps: k === K ? [] : gaps }); q.scooters(k === K ? w0 + 8 : M.zhongshan + 16, M.bridge - 80, k, k === K ? out - 1.4 : 12.9, gaps) }
  if (!half) { // 景福門 and the dark office block behind it stay in sight from 凱達格蘭大道
    const e = place(M.kaidao + 64, 0); q.reserve(e.x + 72, e.z, 28, 27); q.reserve(e.x + 128, e.z - 2, 20, 30); for (const z of [-62, -88]) q.reserve(e.x + 128, e.z + z, 20, 10)
  }
  { // Before the viaduct: a long tan block on the left studded with air conditioners, trees and palms on the right
    const s = M.zhongshan + 14, m = house(q, s, -1, 14.6, 28, 14, 10, 3, 0xe2cfb4); sunshades(b, m, 28, 9, 0xcbb698)
    for (let i = 0; i < 46; i++) b.box(solid, m, 0.7, 0.75, 1, 1.5, 5.4 + CELL * Math.floor(q.r.range(0, 10)), q.r.range(-13, 13), 0xd9d6cc)
    shopfronts(q, ZHONGSHAN_SOUTH, [], s + 28.5, { to: gaps[0] - 6, d: 14.2, depth: 12 })
    for (const d of [15.5, 23]) q.trees('camphor', M.zhongshan + 6, gaps[0] - 10, d, 7, [1, 1.3], [1]); const p = place(M.zhongshan + 30, 22); q.reserve(p.x, p.z, 9, 26)
    q.trees('palm', M.zhongshan + 6, gaps[0] - 8, 10, 6.5, [0.95, 1.1])
  }
  // Trees close over the near lanes as far as the red footbridge; after it the road lies open to the sky
  q.trees('camphor', gaps[0] + 8, M.bridge - 84, 9.6, 4.9, [1.15, 1.42], [-K], gaps); q.trees('camphor', gaps[0] + 8, M.bridge - 84, out - 4, 5.4, [1.15, 1.4], [K], gaps); q.trees('slender', M.bridge - 78, w1, 18.6, 9, [0.5, 0.65], [-1, 1])
  for (const k of [-K]) for (let s = gaps[0] + 12; s < gaps[1] - 10; s += 1.7) if (Math.sin(s * 0.35 + k) > -0.1) q.grove.add('flower', place(s, k * 8.9), q.r.range(0.6, 0.85), 0.12)
  overpass(q, gaps[0], { w: 12 }); footbridge(q, M.bridge - 84, { y: 6.2, w: 3.2, len: 38, color: 0xa8392c, rise: 2.6 }) // 市民大道, then the red footbridge
  { const p = place(M.bridge - 52, -27); q.reserve(p.x, p.z, 11, 23) }
  shopfronts(q, half ? [] : near, half ? near : [], gaps[0] + 9, { to: M.bridge - 78, d: 14.2, depth: 13, gaps, check: true }); shopfronts(q, half ? far : [], half ? [] : far, gaps[0] + 9, { to: M.bridge - 78, d: out, depth: 13, gaps, check: true })
  q.row(g.from + 20, gaps[0] - 6, K, 14.2, { mix: 0.55, busy: 0.6 }); q.row(gaps[0] + 8, M.bridge - 78, K, out, { gaps, mix: 0.55, busy: 0.6 }); q.row(g.from + 20, M.bridge - 78, -K, 14.2, { gaps, mix: 0.55, busy: 0.6 }); q.lamps(M.zhongshan + 12, gaps[0] - 8, 8.9, { gap: 26, kind: 'twin' }); q.lamps(gaps[0] + 12, M.bridge - 20, 8.35, { gap: 36, sides: [-K], kind: 'column' }); q.lamps(gaps[0] + 30, M.bridge - 24, out - 5, { gap: 36, sides: [K], kind: 'column' })
  for (let s = M.bridge - 96; s < M.bridge - 26; s += 1.5) { const p = place(s, -8.3); q.casting.add(solid, new THREE.CylinderGeometry(0.13, 0.13, 1, 8).translate(0, 0.7, 0), at(p.x, p.y, p.z), 0x1d6b4c) } // green lane posts
  { // The old palace-style hall: white walls, red windows, orange roofs
    const p = place(M.bridge - 52, -27), m = at(p.x, 0, p.z, p.heading); for (const [w, l, y, h] of [[16, 40, 0, 6], [13, 34, 6, 12]]) { q.casting.box(solid, m, w, h, l, 0, y + h / 2, 0, 0xe9e4d8); for (let f = 0; f < h / 4; f++) for (let z = -l / 2 + 2.5; z < l / 2 - 1; z += 3.2) q.casting.box(solid, m, w + 0.2, 2, 1.5, 0, y + 2.4 + f * 4, z, 0x8f2f24) }
    for (const [w, l, y, h] of [[19, 44, 6, 1.8], [17, 39, 18, 5]]) { const t = roof(l, w, h, 1.4, 0.6).rotateY(Math.PI / 2); t.translate(0, y, 0); q.casting.add(solid, t, m, 0xc47a34) }
  }
  // Fine Arts Museum: white tubes stacked crosswise
  {
    const p = place(M.bridge - 50, 46), m = at(p.x, 0, p.z, p.heading), W = 0xf4f3ef, D = 0x52656f; q.reserve(p.x, p.z, 30, 26); b.add(grass, flat(64, 52), at(p.x - 2, 0.05, p.z))
    for (const [y, rot] of [[4, 0], [10, 1], [16, 0]]) for (const o of [-11, 11]) { const w = rot ? 44 : 9, d = rot ? 9 : 40; b.box(solid, m, w, 5.4, d, rot ? 0 : o, y, rot ? o : 0, W); b.box(glass, m, w + (rot ? 0.2 : -1.6), 3.6, d + (rot ? -1.6 : 0.2), rot ? 0 : o, y, rot ? o : 0, D) }
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.2, 7), solidSign('臺北市立美術館')); const t = place(M.bridge - 50, 17); sign.position.set(t.x, 1.1, t.z); sign.rotation.y = t.heading; q.group.add(sign)
  }
  // 中山橋: deck, railings and arches over the river
  const s0 = M.bridge - 22, s1 = M.dazhi + 18, land = M.dazhi - 10 // from here the road runs on its own bank
  for (const [from, to, light] of [[s0, M.dazhi - 30, 1.25], [M.dazhi - 30, M.dazhi - 14, 1.4], [M.dazhi - 14, M.dazhi + 2, 1.55], [M.dazhi + 2, s1 - 2, 1.7]]) bleach(b, from, to, 7.4, 0.014, light)
  b.add(asphalt, ribbon(s0, s1, -8, 8, 0.012), null); for (const d of [-2.6, 2.6]) for (let s = s0; s < s1 - 4; s += 10) b.add(paint, ribbon(s, s + 4, d - 0.07, d + 0.07, 0.02), null, 0xf2efe8)
  for (const k of [-1, 1]) {
    b.add(two, band(s0, land, k * 8, -1.5, k * 8, 0.75), null, 0xaaa69b); b.add(two, band(s0, land, k * 8.35, -1.5, k * 8.35, 0.75), null, 0x98948a); b.add(two, band(s0, land, k * 8.4, 0.75, k * 7.95, 0.75), null, 0xbdb9ae)
    { const g = band(land - 12, s1 + 4, k * 7.9, 0, k * 15, 0), y = g.attributes.position; for (let i = 1; i < y.count; i += 2) y.setY(i, 0.12); g.computeVertexNormals(); b.add(two, g, null, 0x6f7f4a) } // grass bank where the road comes down to the ground
    // Green posts on the parapet on one side, a black railing on the other
    for (let s = s0; s < land - 3; s += k < 0 ? 1.7 : 1.3) { const p = place(s, k * 8.2), m = at(p.x, p.y, p.z, p.heading); if (k < 0) q.casting.box(solid, m, 0.1, 1.5, 0.5, 0, 1.5, 0, 0x1f7a56); else q.casting.box(solid, m, 0.08, 1.1, 0.08, 0, 1.3, 0, 0x22262a) }
    if (k > 0) for (const h of [1.1, 1.45, 1.82]) b.add(two, band(s0, land - 3, 8.2, h, 8.2, h + 0.07), null, 0x22262a)
  }
  q.lamps(M.bridge + 2, M.dazhi - 66, 9, { gap: 17, sides: [1], flag: true }); q.lamps(M.bridge - 8, M.dazhi - 30, 9, { gap: 44, sides: [-1], kind: 'twin' })
  // The slip roads of the interchange cross over the bridge
  flyover(q, [[M.bridge - 34, -96, 12.6], [M.bridge - 2, -46, 13.4], [M.bridge + 12, 0, 13.8], [M.bridge + 16, 44, 14.2], [M.bridge + 6, 96, 14.6]], 11, 0xaaa79f)
  flyover(q, [[M.bridge + 66, -96, 17], [M.bridge + 46, -44, 17.6], [M.bridge + 38, 0, 18], [M.bridge + 44, 46, 18], [M.bridge + 70, 96, 17.4]], 9, 0xb4b0a6)
  flyover(q, [[M.bridge - 24, 96, 15.4], [M.bridge + 12, 58, 14.6], [M.bridge + 42, 24, 13.2], [M.dazhi - 64, 12, 11.2], [M.dazhi - 62, 11.9, 11.1]], 5.4, 0xa39f96); ramp(q, M.dazhi - 64, M.dazhi - 34, 9.2, 14.6, 6) // a third comes down to the road on the right behind a solid wall
  b.add(two, band(M.bridge - 10, M.dazhi - 20, -8, -1.4, 8, -1.4), null, 0xa79c8d)
  for (const s of [M.bridge + 26, M.bridge + 50, M.bridge + 74]) { const p = place(s, 0); b.box(solid, at(p.x, 0, p.z, p.heading), 15, p.y - 1.2, 2.2, 0, (p.y - 1.2) / 2, 0, 0xbab09f) }
  // Grand Hotel on its hill across the water
  {
    const X = -520 + o.x, Z = -395 + o.z, hill = new THREE.SphereGeometry(95, 40, 12, 0, 6.2832, 0, 1.2).scale(1.5, 0.34, 0.8); b.add(grass, hill, at(X - 10, -12, Z - 10), 0x8aa268)
    const m = at(X, 15, Z), R = 0xb23a2a; b.box(solid, m, 86, 4, 34, 0, 2, 0, 0xd9cfc0); b.box(facades[3], m, 70, 34, 24, 0, 21, 0, 0xe8b49a, TILE)
    for (let i = 0; i < 13; i++) b.box(solid, m, 1.5, 34, 1.5, -36 + i * 6, 21, 14.5, R); for (let i = 1; i < 8; i++) b.box(solid, m, 74, 0.6, 3, 0, 4 + i * 4.3, 13.6, 0xd9683f)
    for (const [w, d, y, h] of [[86, 40, 38, 6], [66, 28, 47, 10]]) { const t = roof(w, d, h, 4, 0.5); t.translate(0, y, 0); b.add(solid, t, m, 0xe3a23a) } b.box(solid, m, 56, 6, 20, 0, 45, 0, R)
    for (let i = 0; i < 70; i++) { const a = q.r.range(0, 3.14), k = q.r.range(0.45, 0.95), x = Math.cos(a) * 140 * k, z = Math.sin(a) * 62 * k; if (Math.abs(x) < 48 && z < 26) continue; q.grove.add('camphor', { x: X + x, z: Z + z + 4 }, q.r.range(1.1, 1.6), Math.max(0, 20 * (1 - k * k) - 5)) }
  }
  q.fence(g.from + 2, M.bridge - 22, 0.6, s => gaps.some(c => Math.abs(c - s) < 1)); q.crowd(g.from + 6, M.bridge - 26, 0.8)
  for (const s of gaps) signals(q.casting, q.group, s + 7, 8.3, '中山北路', 'Zhongshan N. Rd.')
  if (!half) keepStation(q)
  q.blocks({ from: half ? M.south : M.palace, to: M.dazhi, far: 170, only: (_x, z) => z > -138 + o.z && (!half || z < 20) }); return q.finish()
}
const solidSign = (t: string) => board(640, 110, '#f4f3ef', g => { g.fillStyle = '#28323a'; g.font = `800 68px ${FONT}`; g.fillText(t, 320, 58, 600) })

function dazhi() {
  const g = span('dazhi'), q = new Site(g.from, g.to, 73), b = q.still, a = M.dazhi + 16, gaps = [M.dazhi + 150], o = shift(), half = RACE.id === 'half', next = half ? M.tiding : M.viaduct
  q.street(a, g.to + 4, { gaps }); overpass(q, M.dazhi + 104); overpass(q, M.lequn + 66, { color: 0x77756f, len: 60, w: 10, y: 5.9, pier: 9.6 })
  { // Supporters hang a banner from the low bridge on 樂群一路; beyond it stand the glass towers of 大直
    const p = place(M.lequn + 60.7, 0), t = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.2), board(1000, 120, '#b3231f', c => { c.fillStyle = '#fff'; c.font = `900 84px ${FONT}`; c.fillText('全臺北　為你加油', 500, 64) })); t.applyMatrix4(at(p.x, 6.2, p.z, p.heading + Math.PI)); q.group.add(t)
    const [A, B, C] = GLASS(), c = place(A[0], A[1]), m = at(c.x, 0, c.z); towers(q); b.add(glass, new THREE.CylinderGeometry(14, 11, 56, 40, 1).translate(0, 28, 0), m, 0x46525e); for (let i = 1; i < 16; i++) b.add(solid, new THREE.CylinderGeometry(11.1 + i * 0.19, 11.1 + i * 0.19, 0.3, 40).translate(0, i * 3.5, 0), m, 0xb4bcc4)
    const d = place(B[0], B[1]), n = at(d.x, 0, d.z, d.heading); b.box(facades[2], n, 26, 66, 22, 0, 33, 0, 0x6d747c, TILE); b.box(solid, n, 27, 1.4, 23, 0, 66.5, 0, 0x55595e); for (let x = -12.5; x <= 12.6; x += 2.5) for (const z of [-11.2, 11.2]) b.box(solid, n, 0.6, 66, 0.6, x, 33, z, 0xc3c7ca)
    const e = place(C[0], C[1]), u = at(e.x, 0, e.z); if (half) { b.add(glass, new THREE.SphereGeometry(1, 40, 20, 0, 6.2832, 0, Math.PI / 2).scale(18, 40, 18), u, 0x4a7f90); for (let i = 1; i < 11; i++) { const y = i * 3.5, R = 18 * Math.sqrt(1 - (y / 40) ** 2) + 0.12; b.add(solid, new THREE.CylinderGeometry(R, R, 0.35, 40).translate(0, y, 0), u, 0xa8cdd4) } } else { b.add(solid, new THREE.CylinderGeometry(12, 12, 34, 36).translate(0, 17, 0), u, 0xdaa521); for (let i = 1; i < 9; i++) b.add(glass, new THREE.CylinderGeometry(12.15, 12.15, 1.5, 36).translate(0, i * 3.8, 0), u, 0x3f4d57) } // the blue glass dome on 堤頂大道, or the yellow office where the ramp begins
  }
  offices(q, [{ s: M.lequn + 77, d: -42, front: 'grid', w: 24, depth: 21, h: 58 }]); bleach(b, a, M.lequn, 7.4); bleach(b, M.lequn, g.to + 2, 7.4, 0.014, 2.25)
  for (let s = M.dazhi + 172; s < M.dazhi + 212; s += 1.3) for (const d of [10.6, 12]) q.grove.add('flower', place(s, d), q.r.range(1.5, 2), 0.2) // bougainvillea in full colour
  for (let s = a; s < M.dazhi + 60; s += 1.8) q.grove.add('shrub', place(s, -14.2), q.r.range(1.3, 2), 0.1)
  for (const k of [-1, 1]) q.bed(a + 24, g.to, k, { gaps })
  { // The long white works shed with its lean-to, just short of the bridge
    const p = place(M.dazhi + 78, -19), m = at(p.x, 0, p.z, p.heading + Math.PI); q.reserve(p.x, p.z, 18, 6); b.box(solid, m, 8, 7, 34, 0, 3.5, 0, 0xd5d7d5); b.box(solid, m, 9, 0.3, 35, 0, 7.2, 0, 0x8f9594); b.box(solid, m, 3.4, 0.2, 34, 5.2, 3.3, 0, 0xb9bdbb); for (let z = -15; z < 16; z += 5) { b.box(solid, m, 0.12, 3.2, 0.12, 6.7, 1.6, z, 0x9a9e9c); b.box(glass, m, 0.2, 1.2, 3, 4, 5.6, z, 0x56656d); b.box(solid, m, 0.2, 2.3, 2.6, 4, 1.2, z, 0x9fa6a5) }
  }
  { const p = place(M.dazhi + 92, 13.4); q.reserve(p.x, p.z, 7, 3) }
  // Keelung River on the right with a grassy bank
  // (on the half course it bends south just past the end of this stage)
  const sheet = (mat: THREE.Material, w: number, e: number, d: number, z: number, y: number) => b.add(mat, flat(e - w, d, mat === water ? 14 : 8), at((w + e) / 2, y, z + o.z))
  sheet(water, -1050 + o.x, half ? BEND.east : 450, 54, -190, 0.045); b.add(grass, band(M.dazhi + 4, g.to, 13.4, 0.16, 22, 0.05), null); sheet(grass, -1050 + o.x, half ? BEND.west : 450, 9, -160, 0.05); sheet(grass, -1050 + o.x, half ? BEND.east : 450, 9, -221, 0.05)
  { // The slip road coming down from the bridge, then the flood wall that hides the river
    const s0 = M.dazhi + 112, n = 12; for (let i = 0; i < n; i++) { const p = place(s0 + i * 4 + 2, 20); q.reserve(p.x, p.z, 3, 3); if (i < 8) b.box(solid, at(p.x, 0, p.z, p.heading), 5.2, 6.6 - i * 0.65, 0.5, 0, (6.6 - i * 0.65) / 2, 0, 0x77756e) }
    const sloped = (d0: number, d1: number, low: number, high: number, color: number) => { const g = band(s0, s0 + n * 4, d0, 0, d1, 0), y = g.attributes.position; for (let i = 0; i < y.count; i++) { const h = 7.6 * (1 - Math.floor(i / 2) / (y.count / 2 - 1)); y.setY(i, i % 2 || d1 - d0 > 1 ? h + high : Math.max(0, h + low)) } g.computeVertexNormals(); b.add(two, g, null, color) }
    sloped(17.5, 22.5, 0, 0, 0x6f6f70); for (const d of [17.5, 22.5]) { sloped(d, d, -9, 0, 0x85837b); sloped(d - 0.06, d - 0.06, -0.5, 1, 0xa9a69c) }
    wall(b, 'concrete', M.dazhi + 4, M.dazhi + 166, 25, 0, 4.2); const w0 = M.dazhi + 166, w1 = half ? g.to + 2 : M.lequn + 58; wall(b, 'concrete', w0, w1, 19.5, 0, 7, { tint: 0xc9c7c0 }); for (let s = w0 + 6; s < w1 - 14; s += 34) creeper(b, s, s + 22, 19.5, 7, q.r.range(3.5, 6.4)); if (!half) wall(b, 'concrete', w1, g.to, 25, 0, 4.2)
    q.trees('screen', a + 4, M.dazhi + 160, 21.5, 9, [0.95, 1.1], [1])
  }
  const shade = M.lequn + 54 // beyond the footbridge the road opens out: low hedges, young trees and a wide sky
  // 北安路: an unbroken wall of tall trees on the right, single spreading ones on the left
  q.trees('screen', a, M.dazhi + 110, 10.8, 4.4, [0.98, 1.14], [1]); q.trees('screen', a + 2, M.dazhi + 110, 15.2, 5.2, [1, 1.18], [1]); q.trees('umbrella', a, M.dazhi + 110, 10.4, 10.5, [1.1, 1.35], [-1])
  // 明水路: open, half-bare crowns on the right with the wall of trees behind them; small street trees before the flats
  q.trees('umbrella', M.dazhi + 118, M.lequn - 6, 10.4, 11, [0.95, 1.2], [1]); q.trees('screen', M.dazhi + 162, M.lequn - 2, 16, 5.4, [0.82, 0.98], [1]); q.trees('slender', M.dazhi + 118, M.lequn - 4, 10.4, 12, [0.48, 0.62], [-1])
  // 樂群一路: the wall again on the right; on the left a park planted several rows deep
  q.trees('screen', M.lequn, shade, 10.8, 4.6, [0.9, 1.06], [1]); q.trees('screen', M.lequn - 2, shade, 15.4, 5.4, [0.92, 1.1], [1]); for (const d of [10.4, 14.6, 19, 24]) q.trees('slender', M.lequn - (d > 11 ? 6 : 0), shade, d, 5.4, [0.82, 1.04], [-1])
  q.trees('umbrella', shade + 10, M.lequn + 92, 10.4, 13, [0.6, 0.8])
  if (!half) { // 堤頂大道: flat-topped trees, red flowers, and a pale bridge across
    q.trees('umbrella', M.tiding, g.to - 6, 10.6, 8.5, [1, 1.25]); for (const k of [-1, 1]) for (let s = M.tiding + 2; s < g.to - 6; s += 1.4) if (Math.sin(s * 0.3 + k) > -0.3) q.grove.add('flower', place(s, k * 9), q.r.range(0.7, 0.95), 0.12)
    overpass(q, M.tiding + 66, { color: 0x9fb3a8, girder: true, len: 62, w: 11 })
  }
  stair(q, M.dazhi + 98, 13.4, 7.4, -12, 0xb9b6ad) // up to the walkway of 大直橋
  q.lamps(a, M.dazhi + 110, 9, { gap: 36, sides: [-1], kind: 'column' }); q.lamps(a + 26, M.dazhi + 110, 9, { gap: 72, sides: [1], kind: 'column' }); q.lamps(M.dazhi + 118, g.to, 9, { gap: 32, sides: [1], kind: 'twin' }); q.lamps(M.dazhi + 126, M.lequn, 9, { gap: 32, sides: [-1] }); q.lamps(M.lequn + 30, M.lequn + 40, 9, { sides: [-1], kind: 'pale' })
  shopfronts(q, MINGSHUI, [], M.dazhi + 115, { to: M.lequn - 4, d: 15.5, depth: 14, gaps, check: true })
  q.row(M.dazhi + 118, M.lequn - 8, -1, 15.5, { mix: 0.8, tall: [9, 15], styles: [4, 1], talls: [4, 1, 4], gaps, shops: false }) // 明水路 flats; before and after them only trees
  q.trees('umbrella', a + 30, M.dazhi + 100, 17, 13, [0.9, 1.2], [-1])
  b.add(grass, flat(620, 230), at(-860 + o.x, -0.02, -336 + o.z)); for (let i = 0; i < 120; i++) { const x = q.r.range(-720, -552) + o.x, z = q.r.range(-330, -226) + o.z; if (clearance(x, z, M.bridge, M.dazhi + 30) > 16) q.grove.add('camphor', { x, z }, q.r.range(0.9, 1.4)) }
  { // Wooded slope on the left at first
    const p = place(M.dazhi + 34, -44); q.reserve(p.x, p.z, 50, 20); b.add(grass, new THREE.SphereGeometry(40, 30, 10, 0, 6.2832, 0, 1.4).scale(1.3, 0.4, 0.62), at(p.x, -1, p.z), 0x86a060)
    for (let i = 0; i < 60; i++) { const t = q.r.range(0, 6.28), k = Math.sqrt(q.r.next()) * 0.9; q.grove.add('camphor', { x: p.x + Math.cos(t) * 50 * k, z: p.z + Math.sin(t) * 23 * k }, q.r.range(0.9, 1.4), 16 * Math.sqrt(1 - k * k) - 2.2) }
  }
  { // Ferris wheel on the mall roof
    const p = place(M.lequn + 24, -44), m = at(p.x, 0, p.z, p.heading); q.reserve(p.x, p.z, 34, 22); b.box(facades[2], m, 30, 19, 58, 0, 9.5, 0, 0xf2d3c4, TILE); b.box(solid, m, 31, 1, 59, 0, 19.4, 0, 0xe8e0d4)
    const wheel = new THREE.Group(), w = new Batch(), R = 24; wheel.position.set(p.x, 19 + R + 3, p.z); wheel.rotation.y = p.heading + Math.PI / 2
    for (const z of [-1.2, 1.2]) w.add(metal, new THREE.TorusGeometry(R, 0.3, 8, 64).translate(0, 0, z), null, 0xf3f1ec)
    for (let i = 0; i < 24; i++) { const t = (i / 24) * 6.2832; for (const z of [-1.2, 1.2]) beam(w, metal, V(0, 0, z * 1.6), V(Math.cos(t) * R, Math.sin(t) * R, z), 0.09, 0xe6e4df); w.add(metal, new THREE.SphereGeometry(1.15, 12, 9).translate(Math.cos(t) * (R + 1.4), Math.sin(t) * (R + 1.4), 0), null, [0xe8573a, 0xf2b134, 0x1f9aa0, 0xe86a9a, 0x5fb3e0, 0x8fd14f][i % 6]) }
    wheel.add(w.build()); q.group.add(wheel); q.moving.push(t => { wheel.children[0].rotation.z = t * 0.06 })
    for (const s of [-1, 1]) for (const e of [-9, 9]) { const u = at(p.x, 0, p.z, p.heading + Math.PI / 2); const f = (v: THREE.Vector3) => v.applyMatrix4(u); beam(b, metal, f(V(e, 19, s * 5)), f(V(0, 19 + R + 3, s * 2)), 0.5, 0xf3f1ec) }
  }
  { // 大直橋: white arch and stays across the river
    const X = place(M.dazhi + 104, 0).x, Z = -190 + o.z, W = 0xf6f5f1; for (const x of [-7, 7]) b.box(solid, at(X + x * 0.9, 9, Z), 1.2, 1.4, 92, 0, 0, 0, 0xd6d0c6); b.box(solid, at(X, 9, Z), 14, 0.8, 92, 0, 0, 0, 0xbab4aa)
    const curve = new THREE.CatmullRomCurve3([V(-9, 0, 0), V(-7, 16, 0), V(0, 34, 0), V(7, 16, 0), V(9, 0, 0)]); b.add(solid, new THREE.TubeGeometry(curve, 40, 1, 10), at(X, 0, Z), W)
    for (let i = 1; i <= 8; i++) for (const s of [-1, 1]) beam(b, metal, V(X, 34 - i * 0.6, Z), V(X, 9.4, Z + s * i * 7), 0.1, 0xffffff)
  }
  q.fence(g.from + 26, g.to + 4, 0.25, s => gaps.some(c => Math.abs(c - s) < 1)); q.crowd(a, g.to, 0.22); q.reserve(-530 + o.x, -395 + o.z, 165, 90); q.blocks({ from: M.zhongshan, to: next + 120, only: (x, z) => z < (x < -440 + o.x ? -490 : -282) + o.z || (!half && z > -142) })
  signals(q.casting, q.group, gaps[0] + 7, 8.3, '明水路', 'Mingshui Rd.'); return q.finish()
}

/** Ground taken by the glass towers at the end of 樂群一路. */
const GLASS = (): [s: number, d: number, reach: number][] => RACE.id === 'half' ? [[M.lequn + 106, -48, 14], [M.lequn + 100, -82, 15], [M.lequn + 140, -50, 19]] : [[M.lequn + 100, -70, 14], [M.lequn + 72, -82, 15], [M.viaduct - 4, -42, 13]]
function towers(q: Site) { for (const [s, d, h] of GLASS()) { const p = place(s, d); q.reserve(p.x, p.z, h, h) } }

/** A sign on a frame over the road; without words it is the grey back of one that faces the other way. */
function gantry(q: Site, s: number, words?: [text: string, english: string], half = 7.7) {
  const p = place(s, 0), m = at(p.x, p.y, p.z, p.heading); for (const x of [-half, half]) q.casting.box(metal, m, 0.3, 7, 0.3, x, 3.5, 0, 0x7d858a); for (const y of [6.2, 7]) q.casting.box(metal, m, half * 2 + 0.2, 0.16, 0.16, 0, y, 0, 0x7d858a)
  if (!words) { for (const x of [-2.9, 2.6]) { q.casting.box(solid, m, 4.6, 2, 0.1, x, 6.6, 0.2, 0x9da3a4); for (const y of [6, 6.6, 7.2]) q.casting.box(metal, m, 4.6, 0.08, 0.1, x, y, 0.1, 0x7d858a) } return }
  const [text, english] = words
  const t = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.9), board(512, 188, '#0f6a43', g => { g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(8, 8, 496, 172); g.fillStyle = '#fff'; g.font = `800 66px ${FONT}`; g.fillText(text, 256, 66, 460); g.font = '600 34px Arial'; g.fillText(english, 256, 138) })); t.applyMatrix4(m.clone().multiply(new THREE.Matrix4().makeTranslation(2.6, 6.6, -0.2)).multiply(new THREE.Matrix4().makeRotationY(Math.PI))); q.group.add(t)
}
/** How far the part of the course east of 堤頂大道 lies from where its scenery was first measured. */
const east = () => place(M.nangang, 0).x - 217

function viaduct() {
  const g = span('viaduct'), q = new Site(g.from, g.to, 79), b = q.still, s0 = g.from, s1 = M.nangang - 2; towers(q)
  /** Half the deck: one lane and a shoulder on the ramp, two lanes once it is up. */
  const H = (s: number) => halfAt(s) + 1.2, side = (k: number, e: number) => (s: number) => k * (H(s) + e)
  b.add(asphalt, ribbon(s0 - 2, s1 + 6, side(-1, 0), side(1, 0), 0.012), null); bleach(b, s0 + 2, s0 + 90, 5); bleach(b, s0 + 90, s1 + 6, 6.2)
  for (const k of [-1, 1]) b.add(paint, ribbon(s0, s1, side(k, -0.78), side(k, -0.62), 0.02), null, k < 0 ? 0xe9b03a : 0xf2efe8); for (let s = s0 + 100; s < s1 - 4; s += 10) b.add(paint, ribbon(s, s + 4, -0.08, 0.08, 0.02), null, 0xf2efe8)
  for (const k of [-1, 1]) {
    b.add(two, band(s0, s1, side(k, -0.35), 0, side(k, -0.15), 0.95), null, 0x77756c); b.add(two, band(s0, s1, side(k, -0.15), 0.95, side(k, 0.2), 0.95), null, 0x8d8b82); b.add(two, band(s0 - 2, s1 + 2, side(k, 0.2), -1.1, side(k, 0.2), 0.95), null, 0x85837d)
    for (let s = s0 + 4; s < s1 - 2; s += 2.6) { const p = place(s, k * (H(s) - 0.3)), m = at(p.x, p.y, p.z, p.heading); b.box(solid, m, 0.08, 0.4, 1.5, 0, 0.5, 0, 0x55534f); if (Math.round((s - s0) / 2.6) % 3 === 0) b.add(glow, new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14).rotateX(Math.PI / 2).translate(-k * 0.02, 1.12, 0), m, 0xa8231c) }
    // Tall ribbed noise barrier: on the left up to the arch, on the right before it and all the way down after it
    for (const [from, to] of k < 0 ? [[s0 + 128, s0 + 222]] : [[s0 + 196, s0 + 224], [s0 + 296, s1 - 24]]) for (let s = from; s < to; s += 3) {
      b.add(louvre, band(s + 0.05, s + 2.95, side(k, 0.02), 0.95, side(k, 0.02), 4.5, 3, 3), null, k < 0 ? 0xf2f0ea : 0xe2eaec); const p = place(s, k * H(s)), m = at(p.x, p.y, p.z, p.heading)
      b.box(metal, m, 0.2, 3.7, 0.18, 0, 2.8, 0, 0x9aa09f); for (const y of [2.2, 3.4]) b.box(metal, m, 0.12, 0.06, 2.9, 0, y, 1.5, 0xb9beba)
    }
    for (let s = s0 + 10; k > 0 && s < s0 + 130; s += 1.9) { const p = place(s, H(s)); q.casting.box(solid, at(p.x, p.y, p.z, p.heading + 0.5), 0.5, 1.9, 0.12, 0, 1.9, 0, 0x1d8a68) } // green glare fins
    for (let s = s0 + 90; s < s1 - 10; s += 2.6) { const p = place(s, k * (H(s) - 0.33)); b.box(solid, at(p.x, p.y, p.z, p.heading), 0.06, 0.16, 0.5, 0, 0.82, 0, 0xe0962a) }
  }
  b.add(two, band(s0, s1, side(-1, 0.2), -1.1, side(1, 0.2), -1.1), null, 0x8f8a83)
  for (let s = s0 + 30; s < s1 - 20; s += 26) { const p = place(s, 0), h = p.y - 1.1; if (h < 2) continue; const m = at(p.x, 0, p.z, p.heading); b.box(solid, m, 2.6, h - 1, 2, 0, (h - 1) / 2, 0, 0xa8a299); b.box(solid, m, H(s) * 1.75, 1.2, 2.2, 0, h - 0.6, 0, 0xa8a299) }
  for (const s of [s0 + 120, s0 + 220, s0 + 320]) gantry(q, s, undefined, 6.8) // the race runs against the traffic
  q.lamps(s0 + 10, s0 + 70, 5.5, { gap: 30 }); q.lamps(s0 + 114, s1 - 10, 6.9, { gap: 30 })
  // Tech-park offices on both sides; none past the arch on the left, where the riverside path comes back underneath
  offices(q, NEIHU.map(o => ({ ...o, s: s0 + o.s }))); ovalTower(q, s0 + 345, 92)
  { const u = place(s0 + 300, 80); scaffold(b, at(u.x, 0, u.z, u.heading), 18, 44, 18); q.reserve(u.x, u.z, 12, 12) } // one tower still in its blue netting
  { // White arch with pale yellow crossbeams leaning in over the road
    const c = s0 + 262, L = 34; for (const k of [-1, 1]) { const pts = Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1, p = place(c + u * L, k * (7.6 - 2.6 * (1 - u * u))); return V(p.x, p.y - 0.5 + 19 * (1 - u * u), p.z) }); q.casting.add(solid, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.6, 8), null, 0xf3f2ec); for (let i = 2; i < 11; i++) { const p = place(c + (i / 6 - 1) * L, k * 6.9); beam(q.casting, metal, V(p.x, p.y, p.z), pts[i], 0.07, 0xe8e6dc) } }
    for (const u of [-0.5, -0.25, 0, 0.25, 0.5]) { const a = place(c + u * L, -(7.6 - 2.6 * (1 - u * u))), e = place(c + u * L, 7.6 - 2.6 * (1 - u * u)), y = a.y - 0.5 + 19 * (1 - u * u); beam(q.casting, solid, V(a.x, y, a.z), V(e.x, y, e.z), 0.42, 0xd9cf94) }
  }
  { // Brown Line metro running alongside
    const D = 18.5, y = 15, a = s0 + 20, e = s0 + 150; b.add(two, band(a, e, D - 2, y, D + 2, y, 4, 2, true), null, 0xb9b4ab); for (const d of [D - 2, D + 2]) b.add(two, band(a, e, d, y - 1.3, d, y + 0.9, 4, 2, true), null, 0xd2cdc4); for (let s = a + 6; s < e; s += 24) { const p = place(s, D); b.box(solid, at(p.x, 0, p.z, p.heading), 1.7, y - 1, 1.7, 0, (y - 1) / 2, 0, 0xb0aaa0) }
    const cars = [0, 1, 2, 3].map(() => { const t = new Batch(); t.box(metal, new THREE.Matrix4(), 2.6, 2.9, 12.4, 0, 2, 0, 0xf1f2f0); t.box(glass, new THREE.Matrix4(), 2.66, 1.1, 11, 0, 2.4, 0, 0x2c3a44); t.box(solid, new THREE.Matrix4(), 2.68, 0.3, 12.4, 0, 1.2, 0, 0xb5793a); const m = t.build(); q.group.add(m); return m })
    q.moving.push(t => cars.forEach((c, i) => { const s = a + 8 + ((t * 13) % (e - a + 260)) - i * 13, on = s > a + 4 && s < e - 6; c.visible = on; if (on) { const p = place(s, D); c.position.set(p.x, y, p.z); c.rotation.y = p.heading } }))
  }
  // Ground level: 經貿一路, the turnaround, the exhibition centre
  b.add(worn, flat(120, 78, 6), at(225 + east(), 0.004, -252), sunned(3.1)); b.add(worn, ribbon(s1, g.to + 2, -5.6, 5.6, 0.016), null, sunned(3.1))
  for (let i = 0; i < 24; i++) { const s = M.nangang + 4 + i * 1.4, p = place(s, -5); if (i < 22) q.casting.add(solid, new THREE.ConeGeometry(0.19, 0.72, 10).translate(0, 0.36, 0), at(p.x, p.y, p.z), 0xf0642d) }
  {
    const m = at(303 + east(), 0, -246); q.reserve(303 + east(), -246, 30, 50); b.box(glass, m, 44, 17, 92, 0, 8.5, 0, 0x6fa898); for (let i = 0; i < 24; i++) b.box(solid, m, 0.4, 17, 0.3, -22.2, 8.5, -45 + i * 3.9, 0xeef1f0)
    const w = new THREE.CylinderGeometry(46, 46, 104, 40, 1, true, Math.PI * 0.82, Math.PI * 0.36).rotateX(Math.PI / 2).rotateZ(Math.PI).translate(0, -24, 0); b.add(two, w, m, 0xe9edec)
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(30, 4), board(1024, 136, '#1d3f5f', g => { g.fillStyle = '#fff'; g.font = `800 84px ${FONT}`; g.fillText('南港展覽館　全馬折返', 512, 70, 980) })); sign.position.set(280.6 + east(), 11, -246); sign.rotation.y = -Math.PI / 2; q.group.add(sign)
  }
  jingmao(q)
  q.fence(M.nangang + 2, g.to - 2, 0.7, (s, k) => k < 0 && s > M.nangang + 20 && s < M.back + 22); q.crowd(M.nangang + 4, M.back, 0.9, [1]); q.crowd(M.back + 4, g.to - 4, 0.6)
  b.add(grass, flat(1060, 210), at(60 + east(), -0.02, -372)); for (let i = 0; i < 40; i++) { const x = q.r.range(-330, 200 + east()), z = q.r.range(-280, -262); if (clearance(x, z, M.river - 40, M.tayou) > 21 && clearance(x, z, M.lequn, M.nangang) > 13 && q.free(x, z, 11)) q.grove.add('camphor', { x, z }, q.r.range(0.8, 1.3)) }
  q.blocks({ from: M.lequn, to: M.river + 60, near: 44, tall: 1.15, only: (x, z) => z > (x < -190 ? -150 : -262) && !(x > 262 + east() && z < -190) && !(x > 30 + east() && x < 200 + east() && z < -226) }); return q.finish()
}

function river() {
  const g = span('river'), q = new Site(g.from, g.to, 83), b = q.still, r = q.r, west = M.uturn2 - 46 - 28.3, e = place(west, 0), LX = -242 + east()
  b.add(grass, flat(760, 240), at(140 + east(), -0.045, -385), 0xffe2c4); b.add(grass, flat(100, 160), at(-192 + east(), -0.04, -345), 0xffe2c4)
  const track = (a: number, z: number, y = 0.012) => { b.add(asphalt, ribbon(a, z, -3.1, 3.1, y), null, 0xf6ead2); for (const k of [-1, 1]) b.add(grass, ribbon(a, z, k > 0 ? 3 : -4, k > 0 ? 4 : -3, y - 0.006), null, 0xd8b088); for (const d of [-2.85, 2.85]) b.add(paint, ribbon(a, z, d - 0.05, d + 0.05, y + 0.008), null, 0xf2efe8); for (let s = a; s < z - 2; s += 6) b.add(paint, ribbon(s, s + 2.4, -0.06, 0.06, y + 0.008), null, 0xe9b03a) }
  track(g.from - 2, g.to + 2)
  bleach(b, g.from, M.guanshan + 40, 2.8, 0.015, 1.15); bleach(b, M.guanshan + 40, M.tayou, 2.8, 0.015, 1.4)
  // Banks: a flat verge of dry summer grass, then a slope down to the water
  const DRY = 0xffe2c4
  b.add(grass, ribbon(g.from, west, -8.4, 12, -0.03), null, DRY); b.add(grass, band(g.from, west, 12, -0.03, 19, -0.95), null, 0xe8dcb8); b.add(grass, ribbon(west - 2, M.floodgate, -6.6, 6.6, -0.05), null, DRY)
  b.add(water, band(g.from - 70, west + 2, 18.5, 0.07, 82, 0.07, 14, 4, true), null); b.add(water, flat(64, 420, 14), at(e.x + 29, 0.06, e.z - 224)); b.add(water, flat(260, 64, 14), at(290 + east(), 0.066, -352))
  // The flood wall, in the order the course runs along it: creeper, bare stained concrete with stairs, murals, trees behind a low wall, block wall, whitewash
  const L = -8.4, H = 6.4, lot = [M.guanshan + 78, M.guanshan + 110] // 觀山: the wall steps back for a car park, then gives way to a low grass levee under an open sky
  const runs: [end: number, kind: 'concrete' | 'mural' | 'atlas' | 'limewash', creeper: number, tint: number][] = [
    [g.from + 14, 'concrete', 0, 0xd8d6d0], [g.from + 26, 'concrete', 6.2, 0xb0aea8], [g.from + 30, 'concrete', 2.6, 0xffffff], [g.from + 46, 'concrete', 6, 0xb0aea8],
    [g.from + 96, 'concrete', 0, 0xd0cec8], [g.from + 112, 'mural', 0, 0xffffff], [g.from + 132, 'concrete', 5.6, 0xa8a6a0], [g.from + 164, 'concrete', 3.4, 0xe6e2da],
    [g.from + 176, 'concrete', 4.6, 0xc4c2bc], [g.from + 192, 'concrete', 1.4, 0xffffff], [g.from + 208, 'concrete', 2.2, 0xa6a49e], [g.from + 228, 'atlas', 0, 0xffffff],
    [M.guanshan + 10, 'concrete', 5.8, 0xa8a6a0], [M.guanshan + 34, 'concrete', 1.2, 0xc9c6be], [M.guanshan + 58, 'limewash', 0, 0xffffff], [lot[0], 'concrete', 2.4, 0xffffff],
  ]
  let from = g.from + 2; for (const [end, kind, hang, tint] of runs) { const to = Math.min(end, lot[0]); wall(b, kind, from, to, L, -1, H, { tint, along: kind === 'mural' || kind === 'atlas' ? 26 : kind === 'limewash' ? 24 : 40 }); if (hang) creeper(b, from, to, L, H, hang); from = to }
  for (const s of [g.from + 60, g.from + 84, g.from + 166, M.guanshan + 2]) wallStair(b, s, L, H)
  b.add(grass, band(g.from + 2, lot[0], -8.9, H, -15, -1), null, DRY)
  for (let s = g.from + 6; s < lot[0]; s += r.range(2, 5)) { const p = place(s, r.range(-9.6, -9)); if (Math.sin(s * 0.07) > -0.2) q.grove.add('shrub', { x: p.x, z: p.z }, r.range(0.9, 1.7), p.y + H - 0.2) } // scrub along the top
  for (const [d0, y0, d1, y1] of [[-6.6, -0.03, -11, -0.03], [-11, -0.03, -17, 2.1], [-17, 2.1, -20, 2.1], [-20, 2.1, -27, -0.6]]) b.add(grass, band(lot[1], west + 2, d0, y0, d1, y1), null, DRY)
  {
    const [a, z] = lot; b.add(asphalt, ribbon(a, z, -16.6, -5.6, 0.004), null); wall(b, 'limewash', a, z, -17, -0.5, 3.4, { tint: 0xe6e6e2 })
    const end = place(a, -12.7); b.box(solid, at(end.x, end.y, end.z, end.heading), 8.8, 6.4, 0.5, 0, 3.2, 0, 0xa09d95)
    for (let s = a + 2; s < z - 1.5; s += 2.7) { const p = place(s, -10.2); b.box(paint, at(p.x, p.y, p.z, p.heading), 5, 0.02, 0.1, 0, 0.03, 1.35, 0xffffff); if (r.chance(0.9)) car(q.casting, at(p.x, p.y, p.z, p.heading + (r.chance(0.5) ? 1 : -1) * Math.PI / 2), r.pick(CARS.slice(2))) }
    q.row(a - 6, z + 6, -1, 24, { gap: 15, floors: [4, 6], styles: [1, 0, 1], mix: 0, shops: false, busy: 0.7 })
  }
  deck(q, g.from + 4, M.guanshan + 34, -20.4, -9.4, 10.5, 0xaba69a, { gap: 27, pier: 0xa09c92 }) // 環東大道 overhead on the levee side
  // Black railings by 南湖, stout yellow ones by 成美; 觀山 is open grass
  for (const [a, z, c, w] of [[g.from + 32, g.from + 106, 0x1d1f20, 0.11], [g.from + 122, g.from + 164, 0xe0a21c, 0.16], [g.from + 190, g.from + 206, 0x1d1f20, 0.11]]) { for (const h of [0.5, 0.82, 1.12]) b.add(two, band(a, z, 6.3, h, 6.3, h + w), null, c); for (let s = a; s <= z; s += 2) { const p = place(s, 6.3); b.box(solid, at(p.x, p.y, p.z, p.heading), w * 1.3, 1.25, w * 1.3, 0, 0.6, 0, c) } }
  for (let s = g.from + 124; s < g.from + 164; s += 5) { const p = place(s, -7.3); q.grove.add(s > g.from + 138 && s < g.from + 152 ? 'palm' : 'camphor', p, r.range(0.5, 0.66), -0.05) } // the row of trees below the wall
  { // Tall ball-park netting on the left as the path swings north
    const net = new THREE.MeshStandardMaterial({ color: 0x2f7f70, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }), a = west - 30, z = west + 2, sheet = new THREE.Mesh(band(a, z, -7.4, 0.1, -7.4, 9.5), net); q.group.add(sheet)
    for (let s = a; s <= z; s += 8) { const p = place(s, -7.4); q.casting.add(metal, new THREE.CylinderGeometry(0.11, 0.14, 10, 8).translate(0, 5, 0), at(p.x, p.y, p.z), 0xaeb8b6) }
  }
  for (let s = M.guanshan - 18; s < M.guanshan; s += 4.5) { const p = place(s, 7.2); q.casting.add(solid, new THREE.CylinderGeometry(0.12, 0.17, 8.5, 10).translate(0, 4.2, 0), at(p.x, p.y, p.z), 0xe9ebea) } // white poles
  { // The levee carries on west to a wall running north, with a floodgate in it
    const w = place(west, -18.5), f = place(M.floodgate, 0), wall = (x: number, z: number, hx: number, hz: number) => b.box(solid, at(x, 0, z), hx * 2, 5.6, hz * 2, 0, 2.8, 0, 0x9b968c)
    b.add(grass, new THREE.ExtrudeGeometry(new THREE.Shape([[-8.5, -0.6], [-1.5, 2.1], [1.5, 2.1], [8.5, -0.6]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: w.x - LX, bevelEnabled: false }).rotateY(Math.PI / 2), at(LX, 0, w.z)); wall(LX, (w.z + f.z + 6) / 2, 0.4, (w.z - f.z - 6) / 2); wall(LX, f.z - 6 - 60, 0.4, 60)
    for (let z = f.z - 60; z < w.z - 2; z += 4) if (Math.abs(z + 2 - f.z) > 9) for (let i = 0; i < 2; i++) b.box(solid, at(LX + 0.42, 0, z + 2), 0.06, 2.7, 4, 0, 1.4 + i * 2.75, 0, (Math.round((z - f.z) / 4) + i) % 2 ? 0xb9685a : 0xd9d4ca) // red and white blocks
    for (const z of [-6.4, 6.4]) q.casting.box(solid, at(LX, 0, f.z + z), 2.2, 8, 1.6, 0, 4, 0, 0xd2cfc6); q.casting.box(solid, at(LX, 0, f.z), 2.6, 1.9, 14.6, 0, 7.7, 0, 0xd9c9a4)
    for (const z of [-6, 6]) q.casting.box(solid, at(LX + 3.4, 0, f.z + z), 5, 5.4, 0.3, 0, 2.7, 0, 0x3f7a58); q.casting.box(solid, at(LX + 1.4, 0, f.z), 0.06, 0.6, 12, 0, 6.5, 0, 0xc8342a); for (let z = -5; z < 6; z += 2) q.casting.box(solid, at(LX + 1.45, 0, f.z + z), 0.06, 0.36, 1, 0, 6.5, 0, 0xf0c534) // green steel leaves swung open, a red and yellow banner over the way
    const t = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.2), board(800, 96, '#d9c9a4', c => { c.fillStyle = '#3a3630'; c.font = `800 60px ${FONT}`; c.fillText('基六號　塔悠疏散門', 400, 50) })); t.position.set(LX + 1.35, 7.9, f.z); t.rotation.y = Math.PI / 2; q.group.add(t)
  }
  // Bridges in course order: green girders, the white 成美 arch, a purple footbridge, the red 彩虹橋, two broad road bridges with 麥帥二橋's pale arch between them
  riverBridge(q, g.from + 44, { y: 8.4, w: 11, color: 0x4d5f55 }); riverBridge(q, g.from + 130, { y: 8.8, w: 9, color: 0xc9cbc6, arch: { height: 17, color: 0xf1f2ef, ribs: true } }); riverBridge(q, g.from + 180, { y: 8.4, w: 4.6, color: 0x7a5fb0, rail: 0x8f78c2 })
  riverBridge(q, g.from + 206, { y: 8.6, w: 4.6, color: 0xc9c6bf, rail: 0xdadad6, arch: { height: 15, color: 0xd9472f } }); riverBridge(q, M.guanshan - 2, { y: 8.2, w: 20, color: 0x7f7c74, piers: 4 }); riverBridge(q, M.guanshan + 62, { y: 10, w: 12, color: 0x9fb9b8, arch: { height: 24, color: 0xf2f5f5, ribs: true } })
  approach(q, g.from + 160, g.from + 178, 8.6, 7, 0xb9c23c, 0x9aa05a); approach(q, M.guanshan + 12, M.guanshan + 34, 8.8, 6, 0xf2f3f1, 0x2f6fb0) // ramps up to the purple bridge and to the next road bridge
  { // The yellow arch of the expressway, far off on the right
    const p = place(M.guanshan + 18, 96), m = at(p.x, 0, p.z, p.heading + 0.5); b.box(solid, m, 4, 1.4, 92, 0, 11, 0, 0xc9c5ba); b.add(solid, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 11 }, (_, i) => { const u = i / 5 - 1; return V(0, 11 + 20 * (1 - u * u), u * 34) })), 40, 0.8, 8), m, 0xe3c95e); for (let i = 1; i < 12; i++) { const u = i / 6 - 1; b.box(metal, m, 0.14, 20 * (1 - u * u), 0.14, 0, 11 + 10 * (1 - u * u), u * 34, 0xe8e6dc) } for (const z of [-42, -20, 20, 42]) b.box(solid, m, 3, 10.4, 2.4, 0, 5.2, z, 0xb3aea3)
  }
  riverBridge(q, M.guanshan + 148, { y: 8.6, w: 17, color: 0x9d978b, piers: 5, left: 160 })
  for (let i = 0; i < 70; i++) { const s = r.range(g.from + 8, west - 6), p = place(s, r.chance(0.8) ? r.range(13, 18.4) : r.range(-7.8, -6.8)); if (s > lot[0] && s < lot[1] && clearance(p.x, p.z, s - 5, s + 5) < 9) continue; q.grove.add('shrub', p, r.range(0.5, 1), p.y > 0.9 ? -0.35 : -0.1) }
  for (const s of [g.from + 22, g.from + 30, M.guanshan + 124]) { const p = place(s, 10.4); q.grove.add('camphor', p, r.range(0.5, 0.75), -0.05) }
  for (let i = 0; i < 6; i++) { const z = e.z - r.range(6, 150), x = r.chance(0.5) ? r.range(LX + 4, LX + 10) : r.range(e.x - 12, e.x - 5); if (clearance(x, z, west, M.floodgate + 10) > 9) q.grove.add('camphor', { x, z }, r.range(0.7, 1)) }
  // Opposite bank
  b.add(grass, band(g.from - 60, west, 82, 0, 90, 2.6, 8, 4, true), null, 0xb9b287); for (let i = 0; i < 60; i++) { const p = place(r.range(g.from - 50, west), r.range(84, 92)); q.grove.add('shrub', { x: p.x, z: p.z }, r.range(1.4, 2.6), 0.8) }
  q.blocks({ from: g.from - 60, to: g.to, near: 106, far: 190, share: 0.6, tall: 0.5, only: (_x, z) => z < -400 })
  // White egrets standing in the shallows
  for (let i = 0; i < 16; i++) { const p = place(r.range(g.from + 10, west), r.range(19, 24)), m = at(p.x, 0.05, p.z, r.range(0, 6)); b.add(solid, new THREE.SphereGeometry(0.2, 8, 6).scale(0.8, 0.8, 1.7).translate(0, 0.62, 0), m, 0xffffff); b.add(solid, new THREE.CylinderGeometry(0.03, 0.05, 0.5, 5).rotateX(0.35).translate(0, 0.95, 0.35), m, 0xffffff); b.add(solid, new THREE.CylinderGeometry(0.015, 0.015, 0.5, 4).translate(0, 0.25, 0), m, 0x33322e); b.add(solid, new THREE.ConeGeometry(0.025, 0.22, 5).rotateX(1.57).translate(0, 1.18, 0.55), m, 0xe0a830) }
  { // Walls on both sides where the way back dips, one topped with green and red panels
    const a = M.uturn2 + 30, z = M.uturn2 + 44; for (const d of [-5.7, 5.7]) b.add(two, band(a, z, d, -0.1, d, 1.5), null, 0xb3aea3); for (let s = a, i = 0; s < z - 0.5; s += 1.4, i++) { const p = place(s + 0.7, -5.7); b.box(solid, at(p.x, p.y, p.z, p.heading), 0.08, 1.5, 1.34, 0, 2.3, 0, i % 3 === 2 ? 0xb9402f : 0x3f8a58) }
  }
  for (let s = M.uturn2 + 48; s < M.floodgate - 8; s += 5.6) { const p = place(s, -7.2); car(q.casting, at(p.x, p.y, p.z, p.heading + Math.PI), r.pick(CARS.slice(2))) } // cars parked along the way back to the gate
  q.lamps(g.from + 14, g.from + 120, 5.4, { gap: 20, sides: [1], kind: 'path' }); q.lamps(g.from + 134, M.guanshan + 78, 6.2, { gap: 34, sides: [-1] }); q.lamps(M.guanshan + 90, west, 6.2, { gap: 34, sides: [1], kind: 'twin' }); q.crowd(g.from + 10, west, 0.1, [-1, 1], 0.9); q.crowd(M.uturn2 - 30, M.uturn2 + 26, 0.7, [1], 0.9)
  q.fence(M.uturn2 - 34, M.floodgate - 6, 0.6, (s, k) => k < 0 && s > M.uturn2 - 24)
  { // Airliner on approach to Songshan
    const plane = new THREE.Group(), p = new Batch(), I = new THREE.Matrix4(), W = 0xf4f5f6
    p.add(metal, new THREE.CapsuleGeometry(1.9, 30, 6, 16).rotateX(Math.PI / 2), I, W); p.add(solid, new THREE.BoxGeometry(34, 0.35, 4).translate(0, -0.6, 0), I, 0xdadfe2); p.box(solid, I, 11, 0.25, 2.2, 0, 1, -15.5, 0xdadfe2); p.box(solid, I, 0.3, 6, 3.4, 0, 4, -15, 0x1f7fa8); for (const x of [-6, 6]) p.add(metal, new THREE.CylinderGeometry(1, 0.8, 3.6, 14).rotateX(Math.PI / 2).translate(x, -1.7, 1.2), I, 0x9aa4ab); p.box(glass, I, 3.84, 0.4, 26, 0, 0.5, 0, 0x2b3a46)
    plane.add(p.build({ receive: false })); plane.scale.setScalar(0.9); q.group.add(plane)
    q.moving.push(t => { const k = (t % 38) / 38; plane.position.set(420 + east() - k * 1000, 92 - k * 52, -300 + k * 20); plane.rotation.set(0.03, -Math.PI / 2, 0, 'YXZ') })
  }
  return q.finish()
}

/** A box lorry parked nose along local +Z. */
function lorry(b: Batch, m: THREE.Matrix4, cab: number, box: number) {
  b.box(solid, m, 2.4, 2.7, 5.6, 0, 2.3, -1, box); b.box(solid, m, 2.2, 1.9, 1.7, 0, 1.6, 2.8, cab); b.box(glass, m, 2.24, 0.8, 1.1, 0, 2, 3.15, 0x27333b); b.box(solid, m, 2, 0.4, 7.2, 0, 0.75, 0, 0x2c2d2f)
  for (const x of [-1, 1]) for (const z of [-2.6, 2.5]) b.add(solid, new THREE.CylinderGeometry(0.48, 0.48, 0.34, 14).rotateZ(Math.PI / 2).translate(x, 0.48, z), m, 0x1b1b1c)
}

/** 經貿一路 and 港東街: the tree-lined turnaround, then the lane below the expressway. */
function jingmao(q: Site) {
  const b = q.still, c = q.casting, r = q.r, out = place(M.nangang, 0).z, back = place(M.back, 0).z, mid = (out + back) / 2, E = east()
  // Planted median between the two carriageways
  b.box(solid, at(234 + E, 0, mid), 30, 0.28, 6.4, 0, 0.14, 0, 0x9a9892); b.add(grass, flat(29.4, 5.8), at(234 + E, 0.29, mid))
  for (let x = 221; x < 248; x += 2.35) for (const z of [-2.4, 2.4]) q.grove.add('hedge', { x: x + E, z: mid + z }, 1, 0.2, Math.PI / 2)
  for (let x = 222; x < 249; x += 6.4) q.grove.add('slender', { x: x + E, z: mid }, r.range(0.88, 1.05), 0.2)
  // South kerb: coaches and lorries at the side, trees, then the office towers of 南港
  b.add(paving, flat(96, 8, 2.4), at(240 + E, 0.06, out + 14)); for (let x = 198; x < 286; x += 7) q.grove.add('camphor', { x: x + E, z: out + 13 }, r.range(1, 1.3), 0.1)
  for (let x = 224, i = 0; x < 276; x += 12.5, i++) { const m = at(x + E, 0.02, out + 7.6, Math.PI / 2); i % 3 === 1 ? lorry(c, m, 0xe8e8e4, 0xdfe0dd) : bus(c, m, [0xd9702c, 0x2f8a5c, 0x2f6fb0][i % 3]) }
  for (const [x, z, w, h, d, tint, style] of [[226, 36, 24, 74, 22, 0xb4bec5, 2], [258, 38, 22, 86, 22, 0xc3ccd1, 3], [290, 34, 22, 56, 20, 0x8d979e, 2]]) {
    const m = at(x + E, 0, out + z); q.reserve(x + E, out + z, w / 2, d / 2); b.box(facades[style], m, w, h, d, 0, h / 2, 0, tint, TILE); b.box(solid, m, w * 0.6, 5, d * 0.6, 0, h + 2.5, 0, 0x7a8086); b.box(solid, m, w + 0.4, 5, d + 0.4, 0, 2.5, 0, 0x5c6368)
    if (style === 2) for (let y = 14; y < h - 6; y += 13) b.box(solid, m, w + 0.3, 2.6, d + 0.3, 0, y, 0, x < 240 ? 0x2c67a8 : 0x6d777d)
  }
  // North kerb
  for (let x = 236, i = 0; x < 278; x += 10, i++) i % 2 ? bus(c, at(x + E, 0.02, back - 7.4, -Math.PI / 2), 0x3f86b8) : lorry(c, at(x + E, 0.02, back - 7.4, -Math.PI / 2), 0x2f6f9c, 0xe9e9e6)
  // White skybridge into the exhibition hall
  c.box(solid, at(270 + E, 0, mid), 5, 0.6, 84, 0, 7.4, 0, 0xe9ecec); c.box(solid, at(270 + E, 0, mid), 5.4, 0.5, 84, 0, 11, 0, 0xe9ecec); b.box(glass, at(270 + E, 0, mid), 4.6, 3.2, 84, 0, 9.2, 0, 0x8fbcb4)
  for (let z = -40; z < 41; z += 5) for (const k of [-1, 1]) beam(c, solid, V(267.5 + E, 7.6, mid + z - 2.5 * k), V(267.5 + E, 10.9, mid + z + 2.5 * k), 0.12, 0xf3f5f5); for (const z of [-38, 0, 38]) c.box(solid, at(270 + E, 0, mid + z), 1.4, 7.2, 1.4, 0, 3.6, 0, 0xd9dbd9)
  // The expressway deck on its round-shouldered piers, over the lane to the floodgate
  const z0 = back - 17; b.box(solid, at(236 + E, 0, z0), 88, 1.5, 12, 0, 10.6, 0, 0xb9b8b3); for (const k of [-1, 1]) { b.box(solid, at(236 + E, 0, z0), 88, 1.1, 0.3, 0, 11.8, k * 6, 0xc9c8c3); b.box(solid, at(236 + E, 0, z0), 88, 0.9, 1.2, 0, 9.5, k * 2.6, 0x9d9c97) }
  for (const x of [228, 250, 272]) { b.box(solid, at(x + E, 0, z0), 2.6, 9, 2.6, 0, 4.5, 0, 0xc6c5c0); b.box(solid, at(x + E, 0, z0), 3, 1.6, 9.6, 0, 9.4, 0, 0xc6c5c0) }
  // 港東街: a concrete wall topped with teal sheeting on the right, trees behind it; old flood wall on the left
  const a = M.back + 46, e = M.river + 8
  wall(b, 'concrete', a, e, 7.4, 0, 2.6, { along: 20 }); for (let s = a; s < e; s += 1) b.add(two, band(s, s + 1, 7.5, 2.6, 7.5, 3.9, 4, 1), null, Math.round(s) % 2 ? 0x3f8f95 : 0x377f86); q.trees('slender', a, e, 11, 5.4, [0.75, 0.95], [1]); q.lamps(a + 4, e, 8.4, { gap: 22, sides: [1], kind: 'pale' })
  wall(b, 'concrete', M.back + 30, M.river + 3, -8.4, 0, 5.4, { tint: 0xd0cec6 }); creeper(b, M.back + 48, M.river + 3, -8.4, 5.4, 3.4)
  { const p = place(M.river + 4, 0), m = at(p.x, p.y, p.z, p.heading); for (const k of [-1, 1]) { c.box(solid, m, 1.6, 6.4, 2, k * 6.6, 3.2, 0, 0xc9c4b8); c.box(solid, m, 0.3, 5, 4.6, k * 5.9, 2.5, -3.3, 0x3f7a58) } c.box(solid, m, 15, 1.3, 2.2, 0, 6.6, 0, 0xd9c9a4) } // the floodgate in front of the riverside path
}

/** Taipei Arena. */
function arena(q: Site, x: number, z: number, scale = 1) {
  const b = q.still, m = at(x, 0, z, 0, scale), ring = (r0: number, r1: number, y0: number, y1: number) => new THREE.CylinderGeometry(r1, r0, y1 - y0, 72, 1).translate(0, (y0 + y1) / 2, 0); q.reserve(x, z, 24 * scale, 24 * scale)
  // A dark saucer of a roof reaches well out over glass walls and slanting legs
  b.add(glass, ring(18.4, 20.6, 0, 10.4), m, 0x4c5d66); for (const y of [3.4, 6.8]) b.add(solid, ring(18.4 + y * 0.21, 18.5 + y * 0.21, y, y + 0.4), m, 0xb9bdbb)
  for (let i = 0; i < 36; i++) { const a = (i / 36) * 6.2832, u = Math.cos(a), v = Math.sin(a); beam(b, solid, V(u * 19.4, 0, v * 19.4).applyMatrix4(m), V(u * 24, 10.6, v * 24).applyMatrix4(m), 0.24 * scale, 0xc3c7c6) }
  b.add(metal, ring(22.4, 27, 10.2, 12.2), m, 0x5d646a); b.add(metal, ring(27, 26.2, 12.2, 13.5), m, 0x3b4147); b.add(metal, ring(26.2, 14, 13.5, 15.9), m, 0x454c52); b.add(metal, ring(14, 1, 15.9, 16.9), m, 0x4c5359)
  const s = new THREE.Mesh(new THREE.CylinderGeometry(27.1, 27.1, 2, 20, 1, true, Math.PI - 0.28, 0.56), board(800, 106, '#3b4147', g => { g.fillStyle = '#fff'; g.font = `900 80px ${FONT}`; g.fillText('臺北小巨蛋', 400, 56) })); s.position.set(x, 12.2 * scale, z); s.scale.setScalar(scale); q.group.add(s) // round the rim, facing 南京東路
}

/** Where the river turns south beside 堤頂大道 on the half course. */
const BEND = { west: -330, east: -215 }
/** 堤頂大道 beside the river, then over it on 麥帥一橋. */
function tiding() {
  const g = span('tiding'), q = new Site(g.from, g.to, 97), b = q.still, o = shift(), s0 = M.maishuai - 4, s1 = M.nanjing + 2, top = -217 + o.z, road = place(s1, 0).z
  towers(q); q.street(g.from + 2, s0 + 2); overpass(q, g.from + 64, { color: 0x9fb3a8, girder: true, len: 62, w: 12 }); for (const k of [-1, 1]) q.bed(g.from + 4, M.maishuai - 24, k)
  // River, with a grassy foreshore up to the road
  b.add(water, flat(BEND.east - BEND.west, 420, 14), at((BEND.east + BEND.west) / 2, 0.045, top + 54 + 210)); b.add(grass, flat(9, 400), at(BEND.west, 0.05, top + 63 + 200)); b.add(grass, flat(44, 116), at(BEND.east + 18, 0.03, top + 54 + 67))
  b.add(grass, flat(BEND.east - BEND.west + 24, 11), at((BEND.east + BEND.west) / 2 + 12, 0.06, top - 5)); for (let i = 0; i < 12; i++) { const x = q.r.range(BEND.east + 6, BEND.east + 30), z = q.r.range(top + 60, road - 24); q.grove.add('camphor', { x, z }, q.r.range(0.7, 1.05)) }
  { // The flood wall stands behind the trees on the right all the way down, black with damp and hung with creeper
    const a = g.from, e = M.maishuai - 40; wall(b, 'concrete', a, e, 19.5, 0, 7.4, { tint: 0xb9b7b0 }); for (let s = a + 2; s < e - 20; s += 37) creeper(b, s, s + q.r.range(20, 33), 19.5, 7.4, q.r.range(4.5, 7)); q.trees('umbrella', a, e, 10.6, 9.5, [1, 1.3], [1]); q.trees('slender', a + 3, e, 15.6, 8, [0.8, 1], [1])
  }
  offices(q, TIDING.map(o => ({ ...o, s: g.from + o.s }))); deck(q, g.from + 112, M.maishuai - 44, -22, -13.4, 9, 0xaba89f, { round: true }); q.trees('umbrella', g.from, M.maishuai - 40, 10.4, 12, [0.7, 0.95], [-1])
  q.lamps(g.from + 4, M.maishuai - 16, 9, { gap: 32, sides: [1], kind: 'twin' }); q.lamps(g.from + 120, M.maishuai - 16, 9, { gap: 30, sides: [-1] }); bleach(b, g.from + 2, s1, 7.4); q.stub(M.maishuai - 36, 120)
  macarthur(q); gantry(q, M.maishuai - 66, ['麥帥一橋　松山', 'MacArthur Bridge 1'])
  q.fence(g.from + 4, M.maishuai - 4, 0.25); q.crowd(g.from, M.maishuai - 6, 0.3); signals(q.casting, q.group, M.maishuai - 44, 8.3, '南京東路六段', 'Sec. 6, Nanjing E. Rd.')
  q.reserve((BEND.east + BEND.west) / 2, top + 264, (BEND.east - BEND.west) / 2 + 8, 270); q.reserve(BEND.east + 20, top + 100, 26, 110)
  q.blocks({ from: M.lequn, to: M.nanjing, tall: 1.15, only: (x, z) => x > -262 && (z < top - 34 || x > BEND.east + 4) }); return q.finish()
}

/** 南京東路 carries on west between its houses beyond s, starting `gap` metres on. */
function onward(q: Site, s: number, gap: number, sides: number[], d = 14.2, len = 126) {
  const f = place(s, 0), x = (u: number) => f.x - u
  for (const k of sides) {
    q.still.add(paving, flat(130, 6, 2.4), at(x(gap + 64), 0.1, f.z - k * (d - 3.2)))
    if (d > 20) q.still.add(asphalt, flat(130, d - 14, 6), at(x(gap + 64), 0.009, f.z - k * (d / 2 + 1)))
    for (let u = gap, i = 0; u < gap + len; i++) { const w = q.r.range(12, 18), m = at(x(u + w / 2), 0, f.z - k * d, -k * Math.PI / 2); building(q.still, m, w - 0.2, 13, Math.round(q.r.range(7, 12)), [0, 3, 1, 4][(i + (k > 0 ? 2 : 0)) % 4], 0.6, true); q.reserve(x(u + w / 2), f.z - k * (d + 6.8), w / 2, 7); u += w }
    for (let u = gap + 6; u < gap + 120; u += 15) q.grove.add('camphor', { x: x(u), z: f.z - k * (d - 4.2) }, q.r.range(0.65, 0.85), 0.1)
  }
}

/** 南京東路: the half marathon finishes on the street, short of 健康路口. */
function nanjing() {
  const g = span('finish'), q = new Site(g.from, M.finish + 60, 101), b = q.still, gaps = [M.nanjing + 92], end = M.finish + 78, road = place(M.finish, 0)
  q.kerb = 9.8; q.street(g.from, end, { gaps, half: q.kerb, lanes: [-3.3, 3.3], left: false })
  // On the left a planted strip with a metro exit, then the lanes coming the other way
  { const s = M.nanjing + 66, p = place(s, -11.6); q.reserve(p.x, p.z, 5, 2.4); metro(q.still, q.casting, s, -11.6) } const out = q.across(g.from + 2, end, -1, { half: q.kerb, strip: 3.6, lanes: 10.2, gaps }); q.cross(gaps[0], 170); q.stub(end - 1, 150, q.kerb); q.cross(end + 10, 170)
  onward(q, end, 20, [1]); onward(q, end, 20, [-1], out, 50)
  arena(q, road.x - 170, road.z + 62); bleach(b, g.from, end, 7.4); flyover(q, [[g.from - 26, -70, 12], [g.from + 4, -34, 11.4], [g.from + 12, 0, 11], [g.from + 8, 40, 10.6], [g.from - 24, 84, 10]], 9, 0xb0ada4); flyover(q, [[g.from + 48, -90, 15.6], [g.from + 26, -40, 15.2], [g.from + 2, 0, 15], [g.from - 30, 34, 14.6], [g.from - 70, 52, 14]], 8, 0xbab6ac) // curved ramps off the bridge, one over the other
  shopfronts(q, [], NANJING.right, g.from + 24, { to: end, d: 16.4, depth: 14, gaps, check: true }); shopfronts(q, NANJING.left, [], g.from + 24, { to: end, d: out, depth: 14, gaps, check: true })
  for (const k of [-1, 1]) q.row(g.from - 34, g.from + 22, k, k < 0 ? out : 22, { mix: 0.8, tall: [8, 13], talls: [0, 3, 1], shops: false })
  for (const k of [-1, 1]) q.row(g.from + 24, end, k, k < 0 ? out : 16.4, { mix: 0.6, tall: [8, 12], talls: [0, 0, 3, 1, 2], busy: 0.5, gaps })
  for (const k of [-1, 1]) q.scooters(g.from + 12, M.finish - 80, k, k < 0 ? out - 1.6 : 14.4, gaps)
  q.trees('slender', g.from + 6, M.finish - 24, 11.6, 11, [0.6, 0.78], [-1], gaps); q.trees('camphor', g.from + 10, end, out - 4.4, 17, [0.7, 0.9], [-1], gaps); q.trees('camphor', g.from + 30, M.finish - 24, 12.4, 26, [0.65, 0.8], [1], gaps); q.lamps(g.from + 10, end, 11, { gap: 30, sides: [1], kind: 'twin' })
  q.fence(g.from + 2, M.finish - 62, 0.75, s => gaps.some(c => Math.abs(c - s) < 1)); q.crowd(g.from + 6, M.finish - 70, 0.85, [1]); q.crowd(g.from + 6, M.finish - 70, 0.3, [-1]); q.crowd(M.finish - 70, M.finish + 24, 1, [1]); q.crowd(M.finish - 70, M.finish + 24, 0.2, [-1])
  signals(q.casting, q.group, gaps[0] + 7, 10.3, '南京東路五段', 'Sec. 5, Nanjing E. Rd.'); signals(q.casting, q.group, end + 2, 10.3, '健康路', 'Jiankang Rd.')
  // The last stretch: cloth on both sides right up to the gantry, marquees behind it
  for (const k of [-1, 1]) hoardings(q.casting, M.finish - 62, M.finish + 24, k, halfAt(M.finish) + 0.5)
  finishLine(q.group, q.casting, halfAt(M.finish), 0.06); chute(q.group, q.casting, -1, halfAt(M.finish) + 0.6, 26)
  for (let i = 0; i < 5; i++) tent(q.casting, place(M.finish + 16 + i * 8, 12.9), 1, 0xf6f6f3); for (let i = 0; i < 6; i++) tent(q.casting, place(M.finish - 52 + i * 7, -12.2), -1, 0xe9eef2) // awnings behind the cloth on the left
  q.blocks({ from: g.from - 30, to: end, tall: 1.1, only: (x, z) => x < BEND.west - 14 && z > -138 + shift().z }); return q.finish()
}

function finale() {
  const g = span('finish'), q = new Site(g.from, M.finish, 89), b = q.still, r = q.r, gaps = [M.nanjing + 62]
  const w0 = M.nanjing + 56, w1 = M.stadium - 22 // the lanes coming the other way, past the ramp on the right
  q.street(g.from - 2, w0, { gaps }); q.street(w0, w1, { gaps, right: false }); q.street(w1, M.stadium - 8); const out = q.across(w0, w1, 1, { strip: 2.8, lanes: 10.2, gaps }); q.others(w0 + 2, w1 - 4, 12, 19.5, 2.6); q.cross(gaps[0], 100)
  overpass(q, M.tayou + 14, { w: 12 }); overpass(q, M.nanjing - 34, { color: 0x8fb8b4, girder: true, w: 11 }); overpass(q, M.nanjing + 30, { w: 12, y: 11.4 }); bleach(b, g.from, M.stadium - 8, 7.4)
  // Old shophouses stand across the end of 塔悠路; round the corner a ramp comes down beside the road
  for (const [u, floors, style, tint] of [[-22, 5, 0, 0xd2ccc0], [-13, 6, 0, 0xc2bdb4], [-4, 5, 3, 0xd8d2c4]]) house(q, M.nanjing + u - 7.5, -1, 15, 15, 12, floors, style, tint, true)
  q.row(M.nanjing - 66, M.nanjing - 26, -1, 25, { mix: 0.8, tall: [8, 12], busy: 0.6 })
  deck(q, M.nanjing + 4, M.nanjing + 24, 10.6, 18.6, 8.4, 0x8f8c84, { round: true, gap: 8 }); ramp(q, M.nanjing + 24, M.nanjing + 54, 10.6, 18.6, 8.4); q.bed(M.nanjing + 4, M.nanjing + 24, 1); for (let s = M.nanjing + 6; s < M.nanjing + 24; s += 1.6) for (const d of [12.5, 15]) q.grove.add('shrub', place(s, d), r.range(1.2, 1.9), 0.2)
  { // The turquoise flyover comes in on the left for the last of 塔悠路
    const a = M.nanjing - 62, e = M.nanjing - 34, y = 8.4; b.add(two, band(a, e, -20, y, -11.4, y, 4, 2, true), null, 0x86aca8)
    for (const d of [-11.4, -20]) b.add(two, band(a, e, d, y - 0.8, d, y + 1.3, 4, 2, true), null, 0x9cc2be); for (const d of [-13.4, -15.7, -18]) b.add(two, band(a, e, d, y - 1.2, d, y, 4, 2, true), null, 0x86aca8)
    for (let s = a + 4; s < e; s += 15) { const p = place(s, -15.7), m = at(p.x, 0, p.z, p.heading); q.casting.box(solid, m, 2.2, y - 1.8, 2.2, 0, (y - 1.8) / 2, 0, 0xcfcdc5); q.casting.box(solid, m, 8, 1, 2.4, 0, y - 1.7, 0, 0xcfcdc5); q.reserve(p.x, p.z, 8, 8) }
  }
  q.stub(M.stadium - 25, 150); onward(q, M.stadium - 25, 4, [1], out)
  stadium(q); const lane = place(M.stadium, 0); arena(q, lane.x - 47, lane.z + 36, 1.35)
  shopfronts(q, NANJING.left, [], M.nanjing + 1, { to: M.stadium - 68, d: 14.2, depth: 12, gaps, check: true }); shopfronts(q, [], NANJING.right, w0, { to: w1, d: out, depth: 12, gaps, check: true })
  // 塔悠路: shaded on both sides. Parked cars and low houses on the left; on the right a planted strip with palms keeps the houses well back
  shopfronts(q, TAYOU.left, [], g.from + 24, { to: M.nanjing - 30, d: 15.2, depth: 11, check: true }); shopfronts(q, [], TAYOU.right, g.from + 24, { to: M.nanjing - 60, d: 24, depth: 11, check: true }); shopfronts(q, [], TAYOU_END, M.nanjing - 58, { to: M.nanjing - 20, d: 20, depth: 10 }); q.bed(g.from + 14, M.nanjing - 62, 1)
  for (let s = g.from + 22; s < M.nanjing - 64; s += 5.8) { const p = place(s, -8.9); car(q.casting, at(p.x, p.y + 0.1, p.z, p.heading + Math.PI), r.pick(CARS.slice(2))) }
  q.trees('palm', g.from + 18, g.from + 34, 13.2, 4, [0.8, 0.95], [1]); q.trees('palm', g.from + 34, M.nanjing - 64, 13.2, 3.4, [0.36, 0.46], [1]) // royal palms, then low fan palms under the trees
  // Lawns and trees where the road comes in through the floodgate
  for (const k of [-1, 1]) b.add(grass, ribbon(M.floodgate + 6, g.from + 6, Math.min(k * 6.2, k * 15), Math.max(k * 6.2, k * 15), 0.02), null); q.trees('camphor', M.floodgate + 7, g.from + 8, 10.2, 6, [0.85, 1.1])
  { // A long white building behind the last row of trees
    const p = place(M.stadium - 46, -20), m = at(p.x, 0, p.z, p.heading + Math.PI); q.reserve(p.x, p.z, 21, 7); b.box(solid, m, 11, 9, 40, 0, 4.5, 0, 0xeeeeea); b.box(solid, m, 12, 0.6, 41, 0, 9.2, 0, 0xd2d4d2); for (const y of [2.4, 6]) b.box(glass, m, 11.1, 1.5, 38, 0, y, 0, 0x5d6b73)
  }
  q.row(g.from + 14, M.nanjing - 6, 1, 24, { mix: 0.4, busy: 0.4 }); q.row(M.nanjing + 2, M.nanjing + 56, 1, 24, { mix: 1, tall: [10, 14], talls: [0, 3, 1] }); q.row(w0, w1, 1, out, { mix: 0.75, tall: [9, 15], talls: [0, 0, 3, 1, 2], busy: 0.85, gaps }); q.row(M.nanjing + 2, M.stadium - 68, -1, 14.2, { mix: 0.6, busy: 0.85, depth: [8, 12], gaps })
  q.scooters(w0, w1, 1, out - 1.6, gaps)
  q.trees('camphor', g.from + 10, M.nanjing - 62, 10.7, 6, [0.95, 1.15], [-1]); for (const [d, gap] of [[10.7, 4.6], [15.8, 5.4]]) q.trees('slender', g.from + 8, M.nanjing - 62, d, gap, [1.1, 1.35], [1])
  q.trees('slender', M.nanjing + 20, M.nanjing + 50, 10.4, 17, [0.58, 0.72], [-1]); q.trees('camphor', w0, w1, out - 4.4, 13, [0.65, 0.8], [1], gaps)
  for (let s = M.nanjing + 76; s < M.stadium - 24; s += 3.6) q.grove.add('slender', place(s, -10.6), r.range(0.84, 0.92), 0.15) // a close, even row before the stadium
  for (let i = 0; i < 4; i++) tent(q.casting, place(M.nanjing + 76 + i * 9, 23.4), 1, 0xf4f4f1) // white tents on the far pavement
  // Purple cloth and balloons along the last of the street
  hoardings(q.casting, M.stadium - 66, M.stadium - 24, -1, 6.95, 1.05, 0.08, 3); for (let s = M.stadium - 64; s < M.stadium - 24; s += 5.5) for (let i = 0; i < 5; i++) { const p = place(s + i * 0.36, -8.2); q.casting.add(solid, new THREE.SphereGeometry(0.2, 10, 8).scale(1, 1.2, 1).translate(0, 2.5 + (i % 3) * 0.34, 0), at(p.x, 0, p.z), i % 2 ? 0x7a3fa0 : 0xa56cc8); q.casting.add(metal, new THREE.CylinderGeometry(0.012, 0.012, 1.4, 4).translate(0, 1.7, 0), at(p.x, 0, p.z), 0xd8d8d8) }
  q.lamps(g.from + 8, M.nanjing - 20, 9, { gap: 28 }); q.lamps(w0 + 4, w1, 9.2, { gap: 28, sides: [1], kind: 'twin' })
  q.fence(g.from + 4, M.stadium - 20, 0.75, s => gaps.some(c => Math.abs(c - s) < 1)); q.crowd(g.from + 4, M.stadium - 8, 0.95, [-1]); q.crowd(g.from + 4, w0, 0.95, [1]); q.crowd(w0, M.stadium - 8, 0.3, [1]); signals(q.casting, q.group, gaps[0] + 7, 8.3, '南京東路四段', 'Sec. 4, Nanjing E. Rd.')
  q.blocks({ from: M.floodgate - 20, to: M.finish, low: 1, only: (x, z) => x < -262 + east() || z > -250 })
  return q.finish()
}

export interface Scene { build: () => Site; /** the stretch of road from which it can be seen */ show: [number, number] }
/** Scenery for the race being run, in course order. */
export function scenes(): Scene[] {
  const m = M, opening = { build: renai, show: [-999, m.memorial + 80] as [number, number] }
  return RACE.id === 'half' ? [
    opening,
    { build: jingfu, show: [-999, m.zhongshan + 140] },
    { build: memorial, show: [m.memorial - 260, m.zhongshan + 120] },
    { build: zhongshan, show: [m.xinyi, m.dazhi + 160] },
    { build: dazhi, show: [m.zhongshan + 70, m.tiding + 260] },
    { build: tiding, show: [m.dazhi + 60, m.nanjing + 200] },
    { build: nanjing, show: [m.dazhi + 160, 99999] },
  ] : [
    opening,
    { build: jingfu, show: [-999, m.memorial + 80] },
    { build: memorial, show: [m.memorial - 260, m.palace + 110] },
    { build: palace, show: [m.aiguo - 4, m.zhongshan + 110] },
    { build: kaidao, show: [m.palace + 112, m.zhongshan + 110] },
    { build: zhongshan, show: [m.kaidao - 30, m.dazhi + 160] },
    { build: dazhi, show: [m.zhongshan + 70, m.viaduct + 130] },
    { build: viaduct, show: [m.dazhi + 60, m.river + 330] },
    { build: river, show: [m.viaduct + 180, m.nanjing - 10] },
    { build: finale, show: [m.uturn2 + 20, 99999] },
  ]
}

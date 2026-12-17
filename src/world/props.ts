import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { AID, type Aid, RACE, halfAt, place, sAtKm } from '../course'
import { rng, type Rng } from '../rng'
import { at, Batch, canvasTexture, glow, metal, solid } from './batch'
import { CROSSINGS, inMedian, paint, ribbon, ringGap } from './road'

export const FONT = '"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif'
export const board = (w: number, h: number, bg: string, draw: (g: CanvasRenderingContext2D) => void) =>
  new THREE.MeshStandardMaterial({ map: canvasTexture(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g) }), roughness: 0.6, emissiveIntensity: 0.15 })

/** Inflatable arch over the road. */
export function arch(s: number, title: string, sub: string, palette: number[], half = 7) {
  const group = new THREE.Group(), p = place(s, 0)
  group.applyMatrix4(at(p.x, p.y, p.z, p.heading))
  const W = half + 1.3, H = 6.6, R = 0.95
  const path = new THREE.CatmullRomCurve3([[-W, 0], [-W, 2], [-W, 4], [-W + 0.9, H - 0.8], [-W + 3, H], [0, H + 0.15], [W - 3, H], [W - 0.9, H - 0.8], [W, 4], [W, 2], [W, 0]].map(([x, y]) => new THREE.Vector3(x, y, 0)))
  const g = new THREE.TubeGeometry(path, 96, R, 20).toNonIndexed(), pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color()
  const per = 6 * 20
  for (let i = 0; i < pos.count; i++) { c.set(palette[Math.floor(Math.floor(i / per) / 8) % palette.length]); col.set([c.r, c.g, c.b], i * 3) }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const tube = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 })); tube.castShadow = tube.receiveShadow = true; group.add(tube)
  const mat = board(1536, 224, '#0d4f63', g => {
    const k = g.createLinearGradient(0, 0, 1536, 0); k.addColorStop(0, '#0b6e7c'); k.addColorStop(0.5, '#123f66'); k.addColorStop(1, '#0b6e7c'); g.fillStyle = k; g.fillRect(0, 0, 1536, 224)
    g.fillStyle = '#ffd166'; g.fillRect(0, 0, 1536, 10); g.fillRect(0, 214, 1536, 10)
    g.fillStyle = '#fff'; g.font = `900 118px ${FONT}`; g.fillText(title, 768, 92); g.fillStyle = '#ffd166'; g.font = `800 48px ${FONT}`; g.fillText(sub, 768, 180)
  })
  for (const k of [1, -1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.4, 1.7), mat); b.position.set(0, H + 0.05, k * 1.02); if (k < 0) b.rotation.y = Math.PI; group.add(b) }
  const panel = new THREE.Mesh(new THREE.BoxGeometry(W * 1.4, 1.72, 2), new THREE.MeshStandardMaterial({ color: 0x0d4f63, roughness: 0.6 })); panel.position.y = H + 0.05; panel.castShadow = true; group.add(panel)
  return group
}


const steel = new THREE.MeshStandardMaterial({ color: 0xb9bec4, metalness: 0.75, roughness: 0.36 })
let barrierShape: THREE.BufferGeometry | null = null
function barrierGeometry() {
  const bar: THREE.BufferGeometry[] = [], rod = (len: number, rad: number, open = false) => new THREE.CylinderGeometry(rad, rad, len, 5, 1, open)
  for (const y of [0.22, 1.06]) bar.push(rod(2.3, 0.022).rotateX(Math.PI / 2).translate(0, y, 0))
  for (const z of [-1.15, 1.15]) { bar.push(rod(1.06, 0.022).translate(0, 0.55, z)); bar.push(rod(0.7, 0.018).rotateZ(Math.PI / 2).translate(0, 0.03, z * 0.8)) }
  for (let i = -7; i <= 7; i++) bar.push(rod(0.84, 0.009, true).translate(0, 0.64, i * 0.143))
  return mergeGeometries(bar)
}
/** Crowd barriers at distance d(s) on both sides; return null to leave a gap. */
export function barriers(group: THREE.Group, from: number, to: number, at_: (s: number, k: number) => { d: number; y: number } | null) {
  barrierShape ??= barrierGeometry(); const spots: THREE.Matrix4[] = []
  for (const k of [-1, 1]) for (let s = from; s < to; s += 2.42) { const q = at_(s, k); if (!q) continue; const p = place(s, k * q.d); spots.push(at(p.x, p.y + q.y, p.z, p.heading)) }
  for (let i = 0; i < spots.length; i += 70) {
    const l = spots.slice(i, i + 70), m = new THREE.InstancedMesh(barrierShape, steel, l.length)
    l.forEach((q, j) => m.setMatrixAt(j, q)); m.computeBoundingSphere(); m.castShadow = true; group.add(m)
  }
}
const slogans = ['加油！', '跑起來', '跑・台北', '你可以的', 'GO GO GO', '堅持到底']
const fabric = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, map: canvasTexture(1536, 128, g => slogans.forEach((t, i) => { g.fillStyle = ['#0e7c86', '#e8573a', '#1f3f78', '#f2b134', '#0e7c86', '#d8343f'][i]; g.fillRect(i * 256, 0, 256, 128); g.fillStyle = i === 3 ? '#3a2410' : '#fff'; g.font = `900 64px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, i * 256 + 128, 68, 236) })) })
export function slogan(b: Batch, s: number, k: number, d: number, y = 0.64, n = Math.abs(Math.round(s * 1.7)) % 6) {
  const p = place(s, k * d), g = new THREE.PlaneGeometry(2.1, 0.76), uv = g.attributes.uv
  for (let j = 0; j < 4; j++) uv.setX(j, (n + uv.getX(j)) / 6)
  b.add(fabric, g, at(p.x, p.y + y, p.z, p.heading + (k > 0 ? Math.PI / 2 : -Math.PI / 2)))
}
/** The national flag, hung from lamp posts along the ceremonial streets. */
const flag = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide, map: canvasTexture(384, 256, g => {
  g.fillStyle = '#c8202c'; g.fillRect(0, 0, 384, 256); g.fillStyle = '#1b2f7a'; g.fillRect(0, 0, 192, 128); g.translate(96, 64); g.fillStyle = '#fff'
  for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, -50); g.lineTo(10, -28); g.lineTo(-10, -28); g.fill() } g.beginPath(); g.arc(0, 0, 25, 0, 7); g.fill()
}) })
export interface Lamp {
  /** single: a grey arm over the road. twin: an arm each way. column: the white slotted post with a blue foot and two arms. pale: a thin pale blue pole. path: a short white post on a blue foot. */
  kind?: 'single' | 'twin' | 'column' | 'pale' | 'path'
  flag?: boolean
}
export function lamp(b: Batch, s: number, k: number, d: number, { kind = 'single', flag: flies = false }: Lamp = {}) {
  const p = place(s, k * d), m = at(p.x, p.y + 0.1, p.z, p.heading + (k > 0 ? 0 : Math.PI)), V = (x: number, y: number) => new THREE.Vector3(x, y, 0), tint = { single: 0xb4babc, twin: 0xa9b0b2, column: 0xe6e8e6, pale: 0x9cc3d2, path: 0xeceeec }[kind]
  const arm = (from: number, bend: [number, number], to: [number, number], r = 0.055) => { b.add(metal, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0, from), V(...bend), V(...to)), 10, r, 6), m, tint); const x = to[0] + Math.sign(to[0]) * 0.2; b.box(metal, m, 0.95, 0.11, 0.26, x, to[1], 0, 0x9aa1a4); b.box(glow, m, 0.7, 0.03, 0.2, x, to[1] - 0.07, 0, 0xffe2b0) }
  if (kind === 'path') { b.add(metal, new THREE.CylinderGeometry(0.08, 0.1, 4.6, 8).translate(0, 2.3, 0), m, tint); b.add(solid, new THREE.CylinderGeometry(0.17, 0.2, 0.9, 10).translate(0, 0.45, 0), m, 0x2f6fb0); b.add(solid, new THREE.CylinderGeometry(0.34, 0.2, 0.26, 12).translate(0, 4.7, 0), m, tint); b.add(glow, new THREE.CylinderGeometry(0.19, 0.19, 0.05, 10).translate(0, 4.56, 0), m, 0xffe2b0) }
  else if (kind === 'column') {
    for (const z of [-0.17, 0.17]) b.box(metal, m, 0.16, 7.2, 0.12, 0, 3.6, z, tint); for (let y = 2.4; y < 7.3; y += 0.95) b.box(metal, m, 0.15, 0.24, 0.24, 0, y, 0, tint); b.box(solid, m, 0.42, 2, 0.52, 0, 1, 0, 0x2f78b4)
    for (const x of [-1, 1]) arm(7.1, [x * 0.5, 8.1], [x * 2.2, 8.3], 0.06)
  } else {
    const thin = kind === 'pale' ? 0.8 : 1, H = kind === 'twin' ? 8.9 : 8.4
    b.add(metal, new THREE.CylinderGeometry(0.07 * thin, 0.13 * thin, H, 8).translate(0, H / 2, 0), m, tint)
    if (kind === 'pale') arm(7.6, [0.6, 7.9], [1.5, 7.9], 0.045); else arm(8.3, [0.2, 9.5], [2.8, 9.7]); if (kind === 'twin') arm(8.3, [-0.2, 9.5], [-2.8, 9.7])
  }
  if (flies) { const g = new THREE.PlaneGeometry(2.1, 1.4, 6, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) / 2.1 + 0.5; q.setZ(i, Math.sin(u * 5 + s) * 0.12 * u); q.setY(i, q.getY(i) - u * u * 0.35) } if (k < 0) g.rotateY(Math.PI).translate(0, 0, 0); g.computeVertexNormals(); b.add(flag, g.translate(1.15, 6.3, 0), m) }
}
/** Street name plates of the race being laid out. */
export const plates = new Map<string, THREE.Material>()
/** Round and blue traffic signs, four on one sheet: no left turn, 40, straight on, scooters keep out. */
const roadSigns = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, transparent: true, alphaTest: 0.5, map: canvasTexture(1024, 256, g => {
  g.textAlign = 'center'; g.textBaseline = 'middle'; const disc = (x: number) => { g.fillStyle = '#c8202c'; g.beginPath(); g.arc(x, 128, 122, 0, 7); g.fill(); g.fillStyle = '#f7f7f4'; g.beginPath(); g.arc(x, 128, 94, 0, 7); g.fill() }
  const slash = (x: number) => { g.strokeStyle = '#c8202c'; g.lineWidth = 22; g.beginPath(); g.moveTo(x - 68, 60); g.lineTo(x + 68, 196); g.stroke() }
  disc(128); g.strokeStyle = '#1a1a1a'; g.lineWidth = 24; g.beginPath(); g.moveTo(160, 190); g.lineTo(160, 112); g.lineTo(92, 112); g.stroke(); g.fillStyle = '#1a1a1a'; g.beginPath(); g.moveTo(52, 112); g.lineTo(100, 74); g.lineTo(100, 150); g.fill(); slash(128)
  disc(384); g.fillStyle = '#1a1a1a'; g.font = '900 120px Arial'; g.fillText('40', 384, 134)
  g.fillStyle = '#1c5fb0'; g.fillRect(524, 12, 232, 232); g.fillStyle = '#fff'; g.fillRect(622, 110, 36, 110); g.beginPath(); g.moveTo(640, 34); g.lineTo(696, 122); g.lineTo(584, 122); g.fill()
  disc(896); g.fillStyle = '#1a1a1a'; g.font = `900 72px ${FONT}`; g.fillText('機車', 896, 130); slash(896)
}) })
/** Signals on pale masts whose arms curve out over the road, with street names and signs hung beside the lights. */
export function signals(b: Batch, group: THREE.Group, s: number, d: number, zh: string, en: string) {
  if (!plates.has(zh)) plates.set(zh, board(512, 128, '#1a7350', g => { g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(8, 8, 496, 112); g.fillStyle = '#fff'; g.font = `800 58px ${FONT}`; g.fillText(zh, 256, 50, 470); g.font = '600 28px Arial'; g.fillText(en, 256, 98, 470) }))
  if (!plates.has(zh + '|')) plates.set(zh + '|', board(128, 512, '#1a7350', g => { g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(6, 6, 116, 500); g.fillStyle = '#fff'; const h = Math.min(100, 460 / zh.length); g.font = `800 ${h * 0.86}px ${FONT}`; [...zh].forEach((c, i) => g.fillText(c, 64, 256 + (i - (zh.length - 1) / 2) * h)) }))
  const POLE = 0xb7bfbb, V = (x: number, y: number) => new THREE.Vector3(x, y, 0)
  for (const k of [-1, 1]) {
    const p = place(s, k * d), m = at(p.x, p.y, p.z, p.heading + (k > 0 ? 0 : Math.PI)), face = k > 0 ? -1 : 1
    const plate = (mat: THREE.Material, w: number, h: number, x: number, y: number, u?: number) => { const g = new THREE.PlaneGeometry(w, h); if (u !== undefined) { const q = g.attributes.uv; for (let i = 0; i < 4; i++) q.setX(i, (u + q.getX(i)) / 4) } g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(12).fill(1), 3)); const sign = new THREE.Mesh(g, mat); sign.applyMatrix4(m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, face * 0.12)).multiply(new THREE.Matrix4().makeRotationY(face < 0 ? Math.PI : 0))); group.add(sign) }
    b.add(metal, new THREE.CylinderGeometry(0.1, 0.14, 7, 10).translate(0, 3.5, 0), m, POLE)
    for (const [y0, reach] of [[5, 5.4], [5, -2.2]]) b.add(metal, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, y0), V(Math.sign(reach) * 0.35, 6), V(Math.sign(reach) * 1.2, 6.45), V(reach, 6.5)]), 14, 0.065, 7), m, POLE)
    for (const x of [4.8, -1.6]) { // lamp housings
      b.box(solid, m, 1.36, 0.46, 0.24, x, 6.45, 0, 0x1f5a44)
      ;[0x3a1210, 0x4a3a14, 0x46ffb0].forEach((col, i) => b.add(glow, new THREE.CylinderGeometry(0.16, 0.16, 0.04, 16).rotateX(Math.PI / 2).translate(x + (i - 1) * 0.43 * -face, 6.45, face * 0.14), m, col))
    }
    plate(plates.get(zh)!, 1.9, 0.48, 1.7, 6.1); plate(roadSigns, 0.8, 0.8, 3.1, 6.05, k > 0 ? 1 : 0); plate(roadSigns, 0.8, 0.8, 3.95, 6.05, k > 0 ? 2 : 3); plate(plates.get(zh + '|')!, 0.42, 1.68, 0, 4.1)
    for (let i = 0; i < 6; i++) b.add(solid, new THREE.CylinderGeometry(0.15, 0.15, 0.24, 10).translate(0, 0.3 + i * 0.24, 0), m, i % 2 ? 0xe0a21b : 0x1c1c1c)
  }
}
export function kmBoards(b: Batch, group: THREE.Group, from: number, to: number) {
  for (let km = 1; km < RACE.km; km++) {
    const s = sAtKm(km); if (s < from || s >= to) continue
    const side = AID.some(a => a.d > 0 && s > a.from - 14 && s < a.to + 2) ? -1 : 1 // not among the drink tables
    const p = place(s, side * (halfAt(s) - 0.25)), mat = board(256, 384, '#f7f3ea', g => { g.fillStyle = '#e8573a'; g.fillRect(0, 0, 256, 80); g.fillStyle = '#fff'; g.font = `900 44px ${FONT}`; g.fillText(`台北 ${RACE.label}`, 128, 42); g.fillStyle = '#12324a'; g.font = '900 170px Arial'; g.fillText(String(km), 128, 208, 230); g.font = '900 60px Arial'; g.fillText('KM', 128, 332) })
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.45, 0.06), mat); m.applyMatrix4(at(p.x, p.y + 1.35, p.z, p.heading + Math.PI)); m.castShadow = true; group.add(m)
    b.box(metal, at(p.x, p.y, p.z, p.heading), 0.06, 0.7, 0.06, 0, 0.35, 0, 0x888888)
  }
}
const cup = new THREE.CylinderGeometry(0.042, 0.03, 0.1, 7)
export function aidStation(b: Batch, group: THREE.Group, aid: Aid, r: Rng) {
  const k = Math.sign(aid.d), wp = place(aid.from - 12, k * (halfAt(aid.from) - 0.25)), wm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.06), board(256, 352, '#1b8fc4', g => { g.fillStyle = '#fff'; g.font = `900 92px ${FONT}`; g.fillText('補給', 128, 92); g.fillText('站', 128, 190); g.font = '800 44px Arial'; g.fillText('WATER', 128, 290) }))
  wm.applyMatrix4(at(wp.x, wp.y + 1.4, wp.z, wp.heading + Math.PI)); wm.castShadow = true; group.add(wm)
  for (let s = aid.from; s <= aid.to; s += 2.1) {
    const p = place(s, aid.d), m = at(p.x, p.y, p.z, p.heading)
    b.box(solid, m, 0.62, 0.05, 2, 0, 0.8, 0, 0xf4f1ea); b.box(solid, m, 0.58, 0.55, 1.96, 0, 0.52, 0, 0x2f9fd0)
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) if (r.chance(0.85)) b.add(solid, cup.clone().translate(-0.18 + j * 0.17, 0.875, -0.85 + i * 0.21), m, r.chance(0.5) ? 0xffffff : 0xd8eef8)
  }
  for (let i = 0; i < 130; i++) { // dropped cups
    const s = aid.from + 4 + Math.abs(r.range(-1, 1)) * 26, d = aid.d - k * (0.5 + r.next() ** 1.6 * (Math.abs(aid.d) - 0.6)), p = place(s, d)
    b.add(solid, cup.clone().rotateX(1.5).rotateY(r.range(0, 6)), at(p.x, p.y + 0.04, p.z), 0xf6f6f2)
  }
  b.add(paint, ribbon(aid.from - 1, aid.to + 8, Math.min(aid.d, aid.d - k * 2.2), Math.max(aid.d, aid.d - k * 2.2), 0.012), null, 0x4b4a50)
}
export function car(b: Batch, m: THREE.Matrix4, color: number) {
  b.box(metal, m, 1.75, 0.62, 4.4, 0, 0.62, 0, color); b.box(metal, m, 1.55, 0.58, 2.3, 0, 1.2, -0.15, 0x27333c); b.box(metal, m, 1.5, 0.06, 2, 0, 1.5, -0.15, color)
  for (const x of [-0.8, 0.8]) for (const z of [-1.35, 1.35]) b.add(solid, new THREE.CylinderGeometry(0.33, 0.33, 0.22, 14).rotateZ(Math.PI / 2).translate(x, 0.33, z), m, 0x1b1c1f)
  if (color === TAXI) b.box(glow, m, 0.5, 0.16, 0.2, 0, 1.62, -0.1, 0xfff2c8)
  for (const x of [-0.6, 0.6]) { b.box(glow, m, 0.35, 0.14, 0.04, x, 0.7, 2.21, 0xfff4d8); b.box(glow, m, 0.35, 0.14, 0.04, x, 0.75, -2.21, 0xb02018) }
}
export const TAXI = 0xf2b417
export const CARS = [TAXI, TAXI, 0xe9e9e6, 0x2a2e33, 0xe9e9e6, 0xa7b0b6, 0x6d7479]

/** Marquee with a table inside, on side k of the road. */
export function tent(b: Batch, p: { x: number; z: number; heading: number }, k: number, c: number) {
  const m = at(p.x, 0.1, p.z, p.heading)
  const cone = new THREE.ConeGeometry(3.5, 1.5, 4, 1, true).rotateY(Math.PI / 4).toNonIndexed(); cone.computeVertexNormals(); cone.translate(0, 3.2, 0); b.add(solid, cone, m, c)
  for (const x of [-2.4, 2.4]) for (const z of [-2.4, 2.4]) b.add(metal, new THREE.CylinderGeometry(0.04, 0.04, 2.5, 6).translate(x, 1.25, z), m, 0xbfc4c8)
  b.box(solid, m, 4.9, 0.35, 0.03, 0, 2.35, -2.45, c); b.box(solid, m, 4.9, 0.35, 0.03, 0, 2.35, 2.45, c); b.box(solid, m, 0.03, 0.35, 4.9, -2.45, 2.35, 0, c); b.box(solid, m, 0.03, 0.35, 4.9, 2.45, 2.35, 0, c)
  b.box(solid, m, 0.8, 0.8, 3.6, -k * -1.2, 0.4, 0, 0x2b6cb0)
}

/** Where people gather along 仁愛路. */
export const busyRenai = (s: number) => s < 70 || s > 545 || ringGap(s) || CROSSINGS.some(c => Math.abs(c - s) < 20)
/** Everything standing on 仁愛路 and the start plaza. */
export function renaiProps() {
  const group = new THREE.Group(), b = new Batch(), r = rng(31)
  group.add(arch(0, `跑・台北 ${RACE.label}`, 'START　市民廣場', [0xe8573a, 0xf2b134, 0x1f9aa0, 0xf5f1e6, 0x2b6cb0]))
  const median = (s: number) => s > 0 && inMedian(s)
  // Railings and supporters gather at the start, the roundabout, the crossings and the last corner
  barriers(group, -150, 600, s => !busyRenai(s) || CROSSINGS.some(c => Math.abs(c - s) < 1) ? null : { d: median(s) ? 7.46 : 7.1, y: median(s) ? 0.16 : 0 })
  for (const k of [-1, 1]) for (let s = -90; s < 595; s += 2.42 * 3) if (busyRenai(s) && !CROSSINGS.some(c => Math.abs(c - s) < 10) && r.chance(0.65)) slogan(b, s, k, median(s) ? 7.4 : 7.04, median(s) ? 0.8 : 0.64)
  for (let s = -140; s < 590; s += 26) for (const k of [-1, 1]) if (!ringGap(s) && !CROSSINGS.some(c => Math.abs(c - s) < 9)) lamp(b, s + 6, k, 9.5, { kind: CROSSINGS.some(c => Math.abs(c - s - 6) < 20) ? 'twin' : 'single', flag: s < 60 || s > 380 })
  for (const c of CROSSINGS) signals(b, group, c + 7.6, 8.4, c < 240 ? '仁愛路四段' : '仁愛路三段', `Sec. ${c < 240 ? 4 : 3}, Ren'ai Rd.`)
  // Marquees on the plaza
  for (let i = 0; i < 9; i++) for (const k of [-1, 1]) {
    tent(b, place(-14 - i * 12, k * 20.5), k, [0xfaf6ee, 0xfaf6ee, 0xe8573a, 0xfaf6ee, 0x1f9aa0][i % 5])
  }
  for (let i = 0; i < 46; i++) { // waiting in the side lanes
    const s = r.range(12, 580), k = r.chance(0.5) ? 1 : -1; if (!inMedian(s - 4) || !inMedian(s + 4)) continue
    const p = place(s, k * 17.2); car(b, at(p.x, 0, p.z, p.heading + (r.chance(0.5) ? Math.PI : 0)), r.pick(CARS))
  }
  group.add(b.build({ cast: true }))
  return group
}

/** Paper confetti fired when the gun goes. */
export class Confetti {
  readonly mesh: THREE.InstancedMesh
  private p: { x: number; y: number; z: number; vx: number; vy: number; vz: number; a: number; w: number }[] = []
  private left = 0
  constructor(private n = 900) {
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.09, 0.14), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5 }), n)
    const r = rng(3), c = new THREE.Color(); for (let i = 0; i < n; i++) this.mesh.setColorAt(i, c.set(r.pick([0xe8573a, 0xf2b134, 0x1f9aa0, 0xf5f1e6, 0xe86a9a, 0x5fb3e0])))
    this.mesh.visible = false; this.mesh.frustumCulled = false
  }
  fire(s: number) {
    const half = halfAt(s)
    const r = rng(4); this.p = []
    for (let i = 0; i < this.n; i++) { const k = i % 2 ? 1 : -1, o = place(s, k * (half + 0.6)), f = place(s, 0), dx = f.x - o.x, dz = f.z - o.z, l = Math.hypot(dx, dz), q = r.range(1, 9); this.p.push({ x: o.x, y: o.y + 4, z: o.z, vx: (dx / l) * q + r.range(1, 7), vy: r.range(7, 15), vz: (dz / l) * q + r.range(-3, 3), a: r.range(0, 6), w: r.range(3, 11) }) }
    this.left = 14; this.mesh.visible = true
  }
  step(dt: number) {
    if (!this.mesh.visible) return
    if ((this.left -= dt) < 0) { this.mesh.visible = false; return }
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3()
    this.p.forEach((c, i) => {
      const drag = Math.exp(-dt * 1.5); c.vx *= drag; c.vz *= drag; c.vy = Math.max(c.vy - 9 * dt, -1.1 - (c.w % 1)); c.a += c.w * dt
      if (c.y > 0.02) { c.x += (c.vx + Math.sin(c.a) * 0.5) * dt; c.y += c.vy * dt; c.z += c.vz * dt } else { c.y = 0.02; c.w = 0; c.a = 0 }
      this.mesh.setMatrixAt(i, m.compose(v.set(c.x, c.y, c.z), q.setFromEuler(e.set(c.y > 0.02 ? c.a : Math.PI / 2, c.a * 0.6, 0)), one))
    })
    this.mesh.instanceMatrix.needsUpdate = true
  }
}

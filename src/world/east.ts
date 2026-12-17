import * as THREE from 'three'
import { place } from '../course'
import { rng } from '../rng'
import { at, type Batch, canvasTexture, metal, solid } from './batch'
import { TILE } from './kit'
import { asphalt, ribbon } from './road'
import { band, type Site } from './site'

// What the eastern half of the course is made of: the flood wall and its creepers, the river bridges, the offices of 內湖 and 南港.

type G = CanvasRenderingContext2D
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const r = rng(411)
const faced = (w: number, h: number, draw: (g: G) => void, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ map: canvasTexture(w, h, draw), side: THREE.DoubleSide, roughness: 0.92, vertexColors: true, ...o })
/** Draws again one sheet to either side so that the picture joins up with itself. */
const wrap = (g: G, w: number, f: () => void) => { for (const x of [-w, 0, w]) { g.save(); g.translate(x, 0); f(); g.restore() } }

/** Old poured concrete: formwork joints, black algae running down from the top, moss at the foot, graffiti painted out. 40 m by one wall height. */
const concrete = faced(2048, 512, g => {
  g.fillStyle = '#8b887e'; g.fillRect(0, 0, 2048, 512)
  for (let i = 0; i < 9000; i++) { const v = r.chance(0.5) ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${r.range(0.02, 0.09)})`; g.fillRect(r.range(0, 2048), r.range(0, 512), r.range(1, 9), r.range(1, 4)) }
  for (let i = 0; i < 46; i++) { const x = r.range(0, 2048), y = r.range(-60, 420), q = r.range(50, 190), dark = r.chance(0.68); wrap(g, 2048, () => { const k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, dark ? 'rgba(26,27,24,.55)' : 'rgba(196,192,178,.35)'); k.addColorStop(1, dark ? 'rgba(26,27,24,0)' : 'rgba(196,192,178,0)'); g.fillStyle = k; g.fillRect(x - q, y - q, q * 2, q * 2) }) }
  for (let i = 0; i < 420; i++) { const x = r.range(0, 2048), w = r.range(3, 30), h = r.range(60, 430), a = r.range(0.12, 0.5); wrap(g, 2048, () => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, `rgba(20,21,19,${a})`); k.addColorStop(0.6, `rgba(24,25,22,${a * 0.6})`); k.addColorStop(1, 'rgba(24,25,22,0)'); g.fillStyle = k; g.fillRect(x, 0, w, h) }) }
  for (let i = 0; i < 1500; i++) { const x = r.range(0, 2048), y = 200 + 300 * Math.sqrt(r.next()); if (Math.sin(x * 0.0123) + Math.sin(x * 0.031) < 0) continue; g.fillStyle = `rgba(18,19,18,${r.range(0.1, 0.4)})`; g.beginPath(); g.ellipse(x, y, r.range(2, 13), r.range(2, 8), r.range(0, 3), 0, 7); g.fill() } // flaking skin
  for (const [x, y, w, h] of [[250, 250, 250, 170], [1180, 290, 150, 130], [1700, 240, 190, 150]]) for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(${178 + r.range(-12, 10)},178,172,.3)`; g.beginPath(); g.ellipse(x + r.range(0, w), y + r.range(0, h), r.range(14, 40), r.range(8, 20), r.range(-0.3, 0.3), 0, 7); g.fill() }
  for (let x = 0; x < 2048; x += 204.8) { g.fillStyle = 'rgba(16,16,15,.55)'; g.fillRect(x, 0, 4, 512) } for (const y of [170, 340]) { g.fillStyle = 'rgba(20,20,18,.28)'; g.fillRect(0, y, 2048, 3) }
  for (let x = 51; x < 2048; x += 102.4) for (const y of [85, 255, 425]) { g.fillStyle = 'rgba(16,16,15,.5)'; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill() }
  const k = g.createLinearGradient(0, 400, 0, 512); k.addColorStop(0, 'rgba(62,70,40,0)'); k.addColorStop(1, 'rgba(62,70,40,.65)'); g.fillStyle = k; g.fillRect(0, 400, 2048, 112)
})
/** A dense hanging mat of creeper, ragged along the lower edge. */
const leaves = faced(1024, 512, g => {
  g.clearRect(0, 0, 1024, 512)
  const edge = (x: number) => 350 + 70 * Math.sin(x * 0.01841) + 45 * Math.sin(x * 0.0491 + 2) + 26 * Math.sin(x * 0.1105 + 1)
  g.fillStyle = '#1c2712'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= 1024; x += 8) g.lineTo(x, edge(x) - 20); g.lineTo(1024, 0); g.fill()
  for (let i = 0; i < 9500; i++) {
    const x = r.range(0, 1024), lim = edge(x) + r.range(-30, 1) ** 2 / 14, y = lim * Math.sqrt(r.next()), s = r.range(5, 11), a = r.range(0, 6.28), c = r.pick(['#25361a', '#2f4420', '#3b5427', '#486330', '#5a7639', '#33481f', '#6d7f3c'])
    wrap(g, 1024, () => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, s, s * 0.6, a, 0, 7); g.fill() })
  }
}, { alphaTest: 0.5 })
/** Pale teal sky with a pink whirl, then plain blue: what is left of the painted walls by 南湖. */
const mural = faced(2048, 512, g => {
  const k = g.createLinearGradient(0, 0, 2048, 0); k.addColorStop(0, '#a9d3d2'); k.addColorStop(0.4, '#8cc6d4'); k.addColorStop(0.55, '#5fa0cf'); k.addColorStop(1, '#79afd6'); g.fillStyle = k; g.fillRect(0, 0, 2048, 512)
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,255,255,${r.range(0.1, 0.4)})`; g.beginPath(); g.ellipse(r.range(0, 2048), r.range(30, 360), r.range(60, 190), r.range(8, 26), -0.2, 0, 7); g.fill() }
  g.lineCap = 'round'; for (let i = 0; i < 260; i++) { const a = r.range(0, 6.28), q = Math.sqrt(r.range(0.02, 1)), x = 620 + Math.cos(a) * 250 * q * (1 + 0.25 * Math.sin(a * 2)), y = 275 + Math.sin(a) * 190 * q; g.strokeStyle = r.pick(['#e58fae', '#d8668f', '#f3c1cf', '#c9537e', '#efa9c0', '#f7dbe2']); g.globalAlpha = 0.75; g.lineWidth = r.range(9, 22); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - Math.sin(a) * 40 + Math.cos(a) * 18, y + Math.cos(a) * 34 + Math.sin(a) * 16, x - Math.sin(a) * 80, y + Math.cos(a) * 60); g.stroke() } g.globalAlpha = 1
  for (let i = 0; i < 9; i++) { g.fillStyle = ['#f0e6d2', '#d8668f', '#3f7f8f'][i % 3]; g.beginPath(); g.ellipse(1150 + i * 92, 190 + (i % 4) * 46, 10, 26, i, 0, 7); g.fill() }
  for (let i = 0; i < 80; i++) { const x = r.range(0, 2048), h = r.range(50, 300), q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(40,44,44,.4)'); q.addColorStop(1, 'rgba(40,44,44,0)'); g.fillStyle = q; g.fillRect(x, 0, r.range(4, 22), h) }
})
/** Blue and green blocks of colour, like a map of the river. */
const atlas = faced(2048, 512, g => {
  g.fillStyle = '#5b9cc2'; g.fillRect(0, 0, 2048, 512)
  for (let i = 0; i < 60; i++) { g.fillStyle = r.pick(['#3f86b4', '#7fc0c9', '#6fae7c', '#4f9a86', '#a9cf9a', '#2f6f9f', '#cfe0c8']); g.beginPath(); const x = r.range(-60, 2048), y = r.range(-40, 480); g.moveTo(x, y); for (let j = 0; j < 5; j++) g.lineTo(x + r.range(-40, 230), y + r.range(-40, 190)); g.fill() }
  g.strokeStyle = '#e8f2f0'; g.lineWidth = 16; g.lineJoin = 'round'; g.beginPath(); for (let x = 0; x <= 2048; x += 64) g.lineTo(x, 250 + 90 * Math.sin(x * 0.009) + 34 * Math.sin(x * 0.031)); g.stroke()
  for (let i = 0; i < 80; i++) { const x = r.range(0, 2048), h = r.range(50, 300), q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(40,44,44,.35)'); q.addColorStop(1, 'rgba(40,44,44,0)'); g.fillStyle = q; g.fillRect(x, 0, r.range(4, 22), h) }
})
/** White-painted wall that local painters have started on. */
const limewash = faced(2048, 512, g => {
  g.fillStyle = '#d8dadb'; g.fillRect(0, 0, 2048, 512); g.fillStyle = '#e0713a'; g.fillRect(260, 60, 330, 84); g.fillRect(540, 96, 90, 40)
  for (let i = 0; i < 9; i++) { g.strokeStyle = ['#5b8fc4', '#c9537e', '#3a3f66', '#58a08a'][i % 4]; g.lineWidth = r.range(8, 17); g.lineJoin = 'round'; g.beginPath(); const x = 820 + i * 96, y = r.range(250, 360); g.moveTo(x, y); for (let j = 0; j < 6; j++) g.lineTo(x + r.range(-60, 70), y + r.range(-60, 60)); g.stroke() }
  for (let i = 0; i < 120; i++) { const x = r.range(0, 2048), h = r.range(60, 380), q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(70,72,70,.4)'); q.addColorStop(1, 'rgba(70,72,70,0)'); g.fillStyle = q; g.fillRect(x, 0, r.range(3, 20), h) }
  for (let x = 0; x < 2048; x += 204.8) { g.fillStyle = 'rgba(60,60,58,.35)'; g.fillRect(x, 0, 3, 512) }
})
/** Ribbed white noise barrier, one bay wide. */
export const louvre = faced(128, 128, g => {
  for (let x = 0; x < 128; x += 8) { const k = g.createLinearGradient(x, 0, x + 8, 0); k.addColorStop(0, '#f1f3f2'); k.addColorStop(0.55, '#cfd4d4'); k.addColorStop(1, '#a3aaab'); g.fillStyle = k; g.fillRect(x, 0, 8, 128) }
  g.fillStyle = 'rgba(60,66,68,.5)'; for (const y of [0, 42, 85, 125]) g.fillRect(0, y, 128, 3); g.fillStyle = 'rgba(80,74,60,.16)'; g.fillRect(0, 96, 128, 32)
}, { roughness: 0.6 })
const both = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide })
const WALLS = { concrete, mural, atlas, limewash }

/** A length of upright wall; the picture fills its height and runs on every `along` metres. */
export function wall(b: Batch, kind: keyof typeof WALLS, s0: number, s1: number, d: number, y0: number, y1: number, o: { along?: number; tint?: number; cap?: number } = {}) {
  const g = band(s0, s1, d, y0, d, y1, 1), t = g.attributes.uv, along = o.along ?? 40; for (let i = 0; i < t.count; i++) t.setXY(i, (t.getX(i) + (kind === 'concrete' ? s0 : 0)) / along, i % 2)
  b.add(WALLS[kind], g, null, o.tint); const k = Math.sign(d); b.add(both, band(s0, s1, d, y1 + 0.02, d + k * 0.5, y1 + 0.02), null, o.cap ?? 0x8d8a80)
}
/** Creeper spilling over the top of a wall at d and hanging `drop` metres down the side that faces the road. */
export function creeper(b: Batch, s0: number, s1: number, d: number, top: number, drop: number, tint = 0xffffff) {
  const k = Math.sign(d), rows = 5
  for (const [lift, shift, fall] of [[0.12, 0, 1], [0.34, 5.3, 0.72]]) {
    const n = Math.ceil((s1 - s0) / 1.1), pos: number[] = [], uv: number[] = [], idx: number[] = []
    for (let i = 0; i <= n; i++) { const s = s0 + ((s1 - s0) * i) / n; for (let j = 0; j <= rows; j++) {
      const t = j / rows, out = lift + (j === 0 ? -0.5 : Math.abs(Math.sin(s * 0.9 + j * 2.1) * Math.sin(s * 0.37 + j)) * 0.42 * Math.sin(t * Math.PI)), p = place(s, d - k * out)
      pos.push(p.x, p.y + top + (j === 0 ? 0.25 : 0) - t * drop * fall, p.z); uv.push((s + shift) / 13, 1 - t)
    } }
    for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const a = i * (rows + 1) + j, c = a + rows + 1; k < 0 ? idx.push(a, a + 1, c, a + 1, c + 1, c) : idx.push(a, c, a + 1, a + 1, c, c + 1) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); b.add(leaves, g, null, tint)
  }
}
/** Concrete stair coming down the face of the wall, with a pipe railing. */
export function wallStair(b: Batch, s: number, d: number, top: number, len = 8) {
  const k = -Math.sign(d); for (let i = 0; i < 12; i++) { const u = i / 11, p = place(s + u * len, d + k * 0.65), y = top * (1 - u), m = at(p.x, p.y, p.z, p.heading); b.box(solid, m, 1.2, 0.7, len / 12 + 0.04, 0, y - 0.2, 0, 0x54534d) }
  for (const h of [0.55, 1.05]) { const a = place(s, d + k * 1.25), e = place(s + len, d + k * 1.25); rod(b, V(a.x, a.y + top + h, a.z), V(e.x, e.y + h, e.z), 0.04, 0xb9bcb8) }
  for (let i = 0; i < 7; i++) { const p = place(s + (i / 6) * len, d + k * 1.25); b.box(metal, at(p.x, p.y, p.z), 0.06, 1.1, 0.06, 0, top * (1 - i / 6) + 0.5, 0, 0xb9bcb8) }
}
export const rod = (b: Batch, p: THREE.Vector3, q: THREE.Vector3, rad: number, color: number, mat: THREE.Material = metal) => { const d = q.clone().sub(p); b.add(mat, new THREE.CylinderGeometry(rad, rad, d.length(), 7), new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1)), color) }

/** A bridge over the riverside path and the river beyond it. */
export function riverBridge(q: Site, s: number, o: { y: number; w: number; color: number; rail?: number; /** how far it reaches over the bank on the left */ left?: number; arch?: { height: number; color: number; ribs?: boolean }; piers?: number }) {
  const { y, w, color, rail = color, left = 22 } = o, p = place(s, 48), m = at(p.x, 0, p.z, p.heading + Math.PI / 2), c = q.casting
  c.box(solid, m, w, 0.5, 140, 0, y + 0.4, 0, color); for (let i = 0, n = Math.max(2, Math.round(w / 3)); i < n; i++) c.box(solid, m, 0.6, 1.5, 140, (i / (n - 1) - 0.5) * (w - 0.8), y - 0.5, 0, color)
  for (const x of [-w / 2, w / 2]) { c.box(solid, m, 0.22, 0.14, 140, x, y + 1.75, 0, rail); c.box(solid, m, 0.22, 0.14, 140, x, y + 1.2, 0, rail); for (let z = -69; z < 70; z += 2.8) c.box(solid, m, 0.14, 1.2, 0.14, x, y + 1.2, z, rail) }
  if (left > 22) c.box(solid, m, w, 2, left - 22, 0, y - 0.4, 70 + (left - 22) / 2, color)
  if (o.arch) for (const x of [-w / 2, w / 2]) {
    const { height: h, color: ink } = o.arch, curve = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1; return V(x * (1 - 0.45 * (1 - u * u)), y + h * (1 - u * u), u * 38) })); c.add(solid, new THREE.TubeGeometry(curve, 44, 0.62, 8), m, ink)
    for (let i = 1; i < 14; i++) { const t = curve.getPoint(i / 14); c.add(metal, new THREE.CylinderGeometry(0.06, 0.06, t.y - y, 5).translate(t.x, (t.y + y) / 2, t.z), m, 0xe8e6e0); if (o.arch.ribs && x < 0 && i > 2 && i < 12) c.box(solid, m, Math.abs(t.x) * 2, 0.5, 0.5, 0, t.y, t.z, ink) }
  }
  for (const z of [-62, -27, 26, 58]) for (let i = 0, n = o.piers ?? 2; i < n; i++) q.still.box(solid, m, 1.4, y - 1, 1.8, (i / (n - 1) - 0.5) * w * 0.7, (y - 1) / 2, z, 0x9c978c)
}

const CELL = TILE / 4
const panes = (wall: string, rough: number, metalness: number, draw: (g: G, x: number, y: number) => void) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness, map: canvasTexture(512, 512, g => { g.fillStyle = wall; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) draw(g, x, y) }) })
const pane = (g: G, x: number, y: number, w: number, h: number, a: string, c: string) => { const k = g.createLinearGradient(x, y, x + w * 0.5, y + h); k.addColorStop(0, a); k.addColorStop(1, c); g.fillStyle = k; g.fillRect(x, y, w, h) }
/** Office and tower fronts that the street houses do not cover. */
const FRONT = {
  /** pale stone with deep square windows in pairs */ stone: panes('#d6d3c9', 0.7, 0, (g, x, y) => { for (const u of [12, 70]) { g.fillStyle = 'rgba(70,70,66,.5)'; g.fillRect(x + u, y + 26, 48, 74); pane(g, x + u + 5, y + 33, 40, 64, r.pick(['#7f95a0', '#6c838f']), '#2d3940') } g.fillStyle = 'rgba(90,88,80,.35)'; g.fillRect(x, y + 118, 128, 5) }),
  /** unbroken bands of dark glass between cream sills */ bands: panes('#d9d6ca', 0.45, 0.1, (g, x, y) => { pane(g, x, y + 30, 128, 72, '#7fa39c', '#2c4144'); g.fillStyle = 'rgba(220,226,220,.5)'; for (const u of [0, 43, 86]) g.fillRect(x + u, y + 30, 3, 72); g.fillStyle = 'rgba(60,62,58,.45)'; g.fillRect(x, y + 102, 128, 5) }),
  /** dark glass behind a grid of pale fins */ grid: panes('#46535d', 0.3, 0.2, (g, x, y) => { for (const u of [0, 64]) pane(g, x + u, y, 64, 128, r.pick(['#7d90a0', '#64798a', '#8fa0ac']), '#33424e'); g.fillStyle = '#b9c0c4'; for (const u of [0, 32, 64, 96]) g.fillRect(x + u, y, 6, 128); g.fillStyle = '#8d979d'; g.fillRect(x, y, 128, 12) }),
  /** sea-green curtain wall */ aqua: panes('#7fb5bd', 0.2, 0.25, (g, x, y) => { for (const u of [0, 64]) pane(g, x + u + 2, y + 2, 60, 94, r.pick(['#b9dfe3', '#9fd0d8', '#8cc2cf']), '#4f8896'); g.fillStyle = '#5e97a3'; g.fillRect(x, y + 98, 128, 28) }),
  /** flats: stone piers, a shadowed balcony and a window to every floor */ flats: panes('#cfc5b4', 0.75, 0, (g, x, y) => { g.fillStyle = '#b5aa98'; g.fillRect(x, y, 14, 128); g.fillStyle = '#4b4a47'; g.fillRect(x + 20, y + 14, 52, 76); g.fillStyle = '#e0d8ca'; g.fillRect(x + 18, y + 86, 58, 32); pane(g, x + 84, y + 26, 36, 60, '#8c9ea6', '#37434a'); g.fillStyle = 'rgba(70,62,52,.4)'; g.fillRect(x, y + 120, 128, 4) }),
  /** the dark woven shell of the oval tower */ weave: panes('#2f353a', 0.6, 0.1, (g, x, y) => { g.strokeStyle = '#70787e'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y + 128); g.lineTo(x + 128, y); g.moveTo(x, y); g.lineTo(x + 128, y + 128); g.stroke(); g.fillStyle = '#888f94'; g.fillRect(x, y + 58, 128, 14) }),
}
export interface Tower { /** along the course and out from it */ s: number; d: number; front: keyof typeof FRONT; /** along the road, away from it, and height, in metres */ w: number; depth: number; h: number; tint?: number; /** round plan */ round?: boolean; top?: 'mansard' | 'plant' | 'steps' | 'frame'; /** solid bands in another colour across the front */ stripe?: number }
export function towers(q: Site, list: Tower[]) {
  for (const t of list) {
    const p = place(t.s, t.d), m = at(p.x, 0, p.z, p.heading), b = q.still, mat = FRONT[t.front], tint = t.tint ?? 0xffffff, { w, depth, h } = t
    if (t.round) { const g = new THREE.CylinderGeometry(w / 2, w / 2, h, 40, 1, true).translate(0, h / 2, 0), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.round((Math.PI * w) / TILE), (u.getY(i) * h) / TILE); b.add(mat, g.scale(depth / w, 1, 1), m, tint); b.add(solid, new THREE.CylinderGeometry(w / 2 + 0.3, w / 2 + 0.3, 1, 40).scale(depth / w, 1, 1).translate(0, h + 0.4, 0), m, 0xa9aca8) }
    else { b.box(mat, m, depth, h, w, 0, h / 2, 0, tint, TILE); b.box(solid, m, depth + 0.4, 1, w + 0.4, 0, h + 0.3, 0, 0xa9aaa5) }
    if (t.stripe !== undefined) for (let y = CELL * 3; y < h - 2; y += CELL * 3) b.box(solid, m, depth + 0.3, CELL * 0.9, w + 0.3, 0, y, 0, t.stripe)
    if (t.top === 'mansard') { b.box(mat, m, depth * 0.8, CELL * 2, w * 0.86, 0, h + CELL, 0, tint, TILE); b.add(solid, new THREE.CylinderGeometry(0.52, 0.707, 5, 4, 1).rotateY(Math.PI / 4).scale(depth * 0.8, 1, w * 0.86).translate(0, h + CELL * 2 + 2.5, 0), m, 0x4c4f55) }
    else if (t.top === 'steps') for (const [i, k] of [0.75, 0.5].entries()) b.box(mat, m, depth * k, CELL * 2, w * k, 0, h + CELL * (1 + i * 2), 0, tint, TILE)
    else if (t.top === 'frame') { for (const x of [-0.4, 0.4]) for (const z of [-0.4, 0, 0.4]) b.box(solid, m, 0.9, 5, 0.9, x * depth, h + 2.5, z * w, 0xb9b4a8); b.box(solid, m, depth * 0.95, 0.7, w * 0.95, 0, h + 5.2, 0, 0xb9b4a8) }
    else b.box(solid, m, depth * 0.5, 3.4, w * 0.5, 0, h + 2, 0, 0x888d8f)
    const c = Math.abs(Math.cos(p.heading)), n = Math.abs(Math.sin(p.heading)); q.reserve(p.x, p.z, (depth * c + w * n) / 2, (w * c + depth * n) / 2)
  }
}

/** Tarmac bleached by years of sun, laid over the street's own. */
export const worn = asphalt.clone(); worn.polygonOffset = true; worn.polygonOffsetFactor = -1; worn.polygonOffsetUnits = -1
export const sunned = (light = 1.85) => new THREE.Color(light, light * 0.97, light * 0.91)
export function bleach(b: Batch, s0: number, s1: number, half: number, y = 0.014, light?: number) { b.add(worn, ribbon(s0, s1, -half, half, y), null, sunned(light)) }

/** An elevated road running beside the course, d0 to d1 out from it. */
export function deck(q: Site, s0: number, s1: number, d0: number, d1: number, y: number, color: number, o: { /** metres between piers; 0 for none */ gap?: number; pier?: number; round?: boolean } = {}) {
  const b = q.still, mid = (d0 + d1) / 2, w = Math.abs(d1 - d0), pier = o.pier ?? 0xa7a49b; b.add(both, band(s0, s1, d0, y, d1, y, 4, 2, true), null, color)
  for (const d of [d0, d1]) b.add(both, band(s0, s1, d, y - 0.9, d, y + 1.1, 4, 2, true), null, color)
  for (const f of [0.25, 0.5, 0.75]) { const d = d0 + (d1 - d0) * f; b.add(both, band(s0, s1, d, y - 1.5, d, y, 4, 2, true), null, new THREE.Color(color).multiplyScalar(0.8).getHex()) }
  if (o.gap !== 0) for (let s = s0 + 5; s < s1; s += o.gap ?? 24) { const p = place(s, mid), m = at(p.x, 0, p.z, p.heading); o.round ? q.casting.add(solid, new THREE.CylinderGeometry(1.2, 1.2, y - 1.8, 20).translate(0, (y - 1.8) / 2, 0), m, pier) : q.casting.box(solid, m, 2.4, y - 1.8, 2, 0, (y - 1.8) / 2, 0, pier); q.casting.box(solid, m, w * 0.85, 1.1, 2.3, 0, y - 2, 0, pier); q.reserve(p.x, p.z, w / 2 + 1, w / 2 + 1) }
}

/** A solid concrete ramp beside the road, coming down from height y at s0 to the ground at s1. */
export function ramp(q: Site, s0: number, s1: number, d0: number, d1: number, y: number) {
  const fall = (g: THREE.BufferGeometry, rows: (u: number) => [number, number]) => { const p = g.attributes.position, n = p.count / 2; for (let i = 0; i < n; i++) { const [a, c] = rows(i / (n - 1)), road = p.getY(i * 2); p.setY(i * 2, road + a); p.setY(i * 2 + 1, road + c) } g.computeVertexNormals(); return g }, h = (u: number) => y * (1 - u)
  for (const d of [d0, d1]) { const g = fall(band(s0, s1, d, 0, d, y, 40), u => [0, h(u) + 1.1]), t = g.attributes.uv; for (let i = 0; i < t.count; i++) t.setY(i, i % 2); q.still.add(WALLS.concrete, g, null, 0xe4e1d8) }
  q.still.add(both, fall(band(s0, s1, d0, 0, d1, 0), u => [h(u), h(u)]), null, 0x77766f)
  const e = place(s0, (d0 + d1) / 2); q.still.box(solid, at(e.x, e.y, e.z, e.heading), Math.abs(d1 - d0), y, 0.5, 0, y / 2, 0, 0xb9b5aa)
  const p = place((s0 + s1) / 2, (d0 + d1) / 2), along = Math.abs(Math.sin(p.heading)) > 0.7, L = (s1 - s0) / 2, W = Math.abs(d1 - d0) / 2; q.reserve(p.x, p.z, along ? L : W, along ? W : L)
}

/** The oval tower with a dark woven shell. */
export function ovalTower(q: Site, s: number, d: number) {
  const p = place(s, d), m = at(p.x, 0, p.z, p.heading), g = new THREE.SphereGeometry(1, 40, 28), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 8, u.getY(i) * 5)
  q.still.add(FRONT.weave, g.scale(13, 33, 15).translate(0, 20, 0), m); q.reserve(p.x, p.z, 15, 15)
}

/** 內湖, in the order the ramp and the flyover pass it. s is measured from the foot of the ramp. The first two are slim: the riverside path runs close behind them. */
export const NEIHU: Tower[] = [
  { s: 34, d: -19, front: 'aqua', w: 20, depth: 12, h: 36, tint: 0xb4cdd9 }, { s: 57, d: -19, front: 'grid', w: 18, depth: 12, h: 32, tint: 0xffffff }, { s: 84, d: -35, front: 'stone', w: 30, depth: 17, h: 30, top: 'frame' },
  { s: 114, d: -34, front: 'bands', w: 29, depth: 24, h: 33, round: true }, { s: 141, d: -38, front: 'grid', w: 17, depth: 17, h: 34, tint: 0x9aa4ac }, { s: 164, d: -36, front: 'stone', w: 25, depth: 16, h: 26, tint: 0x93a9c2 },
  { s: 189, d: -44, front: 'flats', w: 16, depth: 15, h: 50, top: 'mansard' }, { s: 208, d: -46, front: 'flats', w: 14, depth: 15, h: 44, tint: 0xe6dfd6, top: 'mansard' }, { s: 226, d: -44, front: 'flats', w: 14, depth: 14, h: 38, tint: 0xb9aea4, top: 'steps' },
  // Brown-grey residential towers over the left-hand barrier
  { s: 128, d: -74, front: 'flats', w: 20, depth: 18, h: 74, tint: 0xb3a698, top: 'steps' }, { s: 154, d: -70, front: 'flats', w: 20, depth: 18, h: 80, tint: 0xa89c90, top: 'steps' }, { s: 180, d: -74, front: 'flats', w: 19, depth: 18, h: 72, tint: 0xb9aea4, top: 'steps' },
  { s: 46, d: 62, front: 'flats', w: 20, depth: 15, h: 24 }, { s: 96, d: 66, front: 'flats', w: 18, depth: 15, h: 30, tint: 0xd8d4ce }, { s: 178, d: 48, front: 'aqua', w: 28, depth: 22, h: 34, top: 'steps' }, { s: 208, d: 64, front: 'grid', w: 21, depth: 21, h: 38, tint: 0xb4c4cc, round: true }, { s: 236, d: 72, front: 'grid', w: 22, depth: 22, h: 33, tint: 0xbcc8cc, round: true },
  { s: 322, d: 84, front: 'flats', w: 26, depth: 16, h: 31, tint: 0xe09a84, top: 'steps' }, { s: 366, d: 78, front: 'grid', w: 12, depth: 13, h: 60, tint: 0x7d858c },
]
/** 堤頂大道 on the half course: offices across the road, yellow one included. */
export const TIDING: Tower[] = [
  { s: 100, d: -40, front: 'aqua', w: 20, depth: 18, h: 40 }, { s: 132, d: -36, front: 'grid', w: 20, depth: 18, h: 46 }, { s: 158, d: -36, front: 'stone', w: 24, depth: 16, h: 28, top: 'frame' }, { s: 184, d: -38, front: 'bands', w: 19, depth: 19, h: 30, tint: 0xf0b92c, round: true },
  { s: 208, d: -42, front: 'aqua', w: 20, depth: 18, h: 36, tint: 0xa9d4ee }, { s: 234, d: -42, front: 'bands', w: 24, depth: 20, h: 32 }, { s: 262, d: -42, front: 'flats', w: 18, depth: 15, h: 46, top: 'mansard' }, { s: 284, d: -44, front: 'stone', w: 18, depth: 15, h: 34 },
]

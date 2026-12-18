import * as THREE from 'three'
import { FINISH_S, place, RACE } from '../course'
import { at, type Batch, canvasTexture, metal, solid } from './batch'
import { board, FONT } from './props'

// What both finishes share: cloth hoardings along the last stretch, a steel gantry, and the mat under it.

const CLOTHS = [['跑・台北', '#f5f6f7', '#1d3f86'], ['最後 200 公尺', '#1d3f86', '#ffffff'], ['加油！', '#f5f6f7', '#141414'], ['你做到了', '#7a2a72', '#ffffff'], ['TAIPEI', '#f5f6f7', '#1b86a8'], ['一步一步', '#2b62ad', '#ffffff']] as const
const cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, map: canvasTexture(512 * CLOTHS.length, 192, g => CLOTHS.forEach(([text, bg, ink], i) => {
  g.fillStyle = bg; g.fillRect(i * 512, 0, 512, 192); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 92px ${FONT}`; g.fillText(text, i * 512 + 256, 100, 440); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(i * 512, 0, 4, 192)
})) })
/** A run of printed cloth, h metres high with its foot at y, on side k of the road and facing it. `only` repeats a single print. */
export function hoardings(b: Batch, s0: number, s1: number, k: number, d: number, h = 1.05, y = 0.08, only?: number) {
  const w = h * 8 / 3
  for (let s = s0 + w / 2, i = 0; s < s1; s += w, i++) {
    const p = place(s, k * d), g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv, n = only ?? (i * 5 + (k > 0 ? 2 : 0) + Math.floor(i / 4)) % CLOTHS.length
    for (let j = 0; j < 4; j++) uv.setX(j, (n + uv.getX(j)) / CLOTHS.length)
    const m = at(p.x, p.y + y + h / 2, p.z, p.heading + (k > 0 ? Math.PI / 2 : -Math.PI / 2)); b.add(cloth, g, m); b.box(solid, m, w, h, 0.03, 0, 0, -0.03, 0xdfe1e3)
  }
}

/** Gantry and mat on the finish line; half = room left for runners on either side of the centreline. */
export function finishLine(group: THREE.Group, b: Batch, half: number, y = 0.03) {
  const p = place(FINISH_S, 0), m = at(p.x, p.y, p.z, p.heading), X = half + 0.95, H = 5.5, TOP = 7.5, STEEL = 0x2c3036
  const sign = (w: number, h: number, mat: THREE.Material, x: number, up: number, z: number) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(Math.PI), mat); q.position.set(x, up, z); panel.add(q) }
  const panel = new THREE.Group(); panel.applyMatrix4(m); group.add(panel)
  const strut = (x: number, u: number, z: number, w: number, h: number, d: number) => b.box(metal, m, w, h, d, x, u, z, STEEL)
  for (const x of [-X - 0.8, -X + 0.8, X - 0.8, X + 0.8]) for (const z of [-0.8, 0.8]) strut(x, TOP / 2, z, 0.1, TOP, 0.1)
  for (const z of [-0.8, 0.8]) {
    for (const u of [H, TOP]) strut(0, u, z, X * 2 + 1.7, 0.1, 0.1)
    for (const k of [-1, 1]) for (let u = 0.6; u < TOP; u += 1.15) strut(k * X, u, z, 1.6, 0.06, 0.06)
  }
  for (const x of [-X - 0.8, X + 0.8]) for (let u = 0.6; u < TOP; u += 1.15) strut(x, u, 0, 0.06, 0.06, 1.6)
  const W = X * 2 - 1.7, across = W / 1.8
  sign(W, 1.8, board(Math.round(across * 220), 220, '#1d3f86', g => {
    const w = across * 220, k = g.createLinearGradient(0, 0, w, 0); k.addColorStop(0, '#3f78c4'); k.addColorStop(0.3, '#1d3f86'); k.addColorStop(0.7, '#1d3f86'); k.addColorStop(1, '#c8643c'); g.fillStyle = k; g.fillRect(0, 0, w, 220)
    g.fillStyle = '#fff'; g.font = `900 120px ${FONT}`; g.fillText(`跑・台北　${RACE.name}終點`, w / 2, 114, w * 0.9)
  }), 0, 6.5, -0.9)
  sign(W, 0.62, board(1024, 72, '#f5f6f7', g => { g.fillStyle = '#1d3f86'; g.font = '900 60px Arial'; g.fillText('FINISH', 512, 40) }), 0, 5.2, -0.88)
  const led = board(512, 150, '#0a0b0c', g => { g.fillStyle = '#e6ff3a'; g.font = '700 104px "Courier New",monospace'; g.fillText(`${RACE.km}K`, 256, 82, 480) }); led.emissiveMap = led.map; led.emissive.set(0xffffff); led.emissiveIntensity = 0.9
  sign(3.4, 1, led, -half * 0.35, 4.35, -0.86)
  const post = board(192, 768, '#f5f6f7', g => { g.fillStyle = '#1d3f86'; g.fillRect(0, 0, 192, 150); g.fillRect(0, 640, 192, 128); g.font = `900 96px ${FONT}`; [...'跑台北'].forEach((c, i) => g.fillText(c, 96, 240 + i * 135)) })
  for (const k of [-1, 1]) sign(1.5, 6, post, k * X, 3.1, -0.88)
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, 2.6).rotateX(-Math.PI / 2).rotateY(Math.PI), board(2048, 256, '#1d3f86', g => { g.fillStyle = '#fff'; g.font = '900 190px Arial'; for (const x of [480, 1568]) g.fillText('FINISH', x, 140) })); mat.position.y = y; mat.receiveShadow = true; panel.add(mat)
  for (const z of [-2.2, 2.2]) b.box(metal, m, half * 2, 0.03, 0.7, 0, y, z, 0x3a4048)
}

/** Past the line: tables handing out the finisher's bag and bananas, then a printed wall to have your picture taken against. */
export function chute(group: THREE.Group, b: Batch, k: number, d: number, from: number) {
  const s0 = FINISH_S + from, label = (s: number, text: string, bg: string) => {
    const p = place(s, k * (d + 0.5)), sign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.55).rotateY(Math.PI), board(384, 140, bg, g => { g.fillStyle = '#fff'; g.font = `900 92px ${FONT}`; g.fillText(text, 192, 76) }))
    sign.position.set(p.x, p.y + 2.3, p.z); sign.rotation.y = p.heading; group.add(sign); b.add(metal, new THREE.CylinderGeometry(0.04, 0.04, 2.1, 6).translate(0, 1.05, 0), at(p.x, p.y, p.z), 0xb9bec4)
  }
  for (let i = 0; i < 6; i++) {
    const s = s0 + i * 2.1, p = place(s, k * d), m = at(p.x, p.y, p.z, p.heading), bananas = i >= 4
    b.box(solid, m, 0.62, 0.05, 2, 0, 0.8, 0, 0xf4f1ea); b.box(solid, m, 0.58, 0.55, 1.96, 0, 0.52, 0, bananas ? 0xf0c030 : 0x1d3f86)
    for (let j = 0; j < 6; j++) if (bananas) b.box(solid, m, 0.45, 0.1, 0.26, 0, 0.88, -0.75 + j * 0.3, 0xf7d743)
    else b.box(solid, m, 0.34, 0.42, 0.12, -k * 0.05, 1.04, -0.75 + j * 0.3, j % 2 ? 0x2b62ad : 0x1d3f86)
  }
  label(s0 - 0.6, '完賽禮', '#1d3f86'); label(s0 + 7.8, '香蕉', '#c99a12')
  const w = 6, p = place(s0 + 13.4 + w / 2, k * (d + 0.6)), wall = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.4), board(1024, 410, '#1d3f86', g => {
    const q = g.createLinearGradient(0, 0, 1024, 0); q.addColorStop(0, '#3f78c4'); q.addColorStop(0.6, '#1d3f86'); q.addColorStop(1, '#c8643c'); g.fillStyle = q; g.fillRect(0, 0, 1024, 410)
    g.fillStyle = '#fff'; g.font = `900 150px ${FONT}`; g.fillText('我完賽了！', 512, 170); g.font = `800 70px ${FONT}`; g.fillText(`跑・台北 ${RACE.km} 公里`, 512, 320)
  }))
  wall.position.set(p.x, p.y + 1.35, p.z); wall.rotation.y = p.heading + (k > 0 ? -Math.PI / 2 : Math.PI / 2); group.add(wall)
  b.box(solid, at(p.x, p.y, p.z, p.heading), 0.08, 2.5, w + 0.1, k * 0.06, 1.3, 0, 0xdfe1e3)
}

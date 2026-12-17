import * as THREE from 'three'
import { rng, type Rng } from '../rng'
import { Batch, canvasTexture, solid } from './batch'

export const CELL = 3.3 // metres per window bay / floor
export const TILE = CELL * 4

type Style = { wall: string; draw: (g: CanvasRenderingContext2D, r: Rng, x: number, y: number) => void; rough: number; metal?: number; tints: number[]; balcony?: boolean }
const win = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, a: string, b: string) => { const k = g.createLinearGradient(x, y, x + w * 0.4, y + h); k.addColorStop(0, a); k.addColorStop(1, b); g.fillStyle = k; g.fillRect(x, y, w, h) }
export const STYLES: Style[] = [
  { wall: '#d9cdbd', rough: 0.8, balcony: true, tints: [0xffffff, 0xf0dccb, 0xdfe3e0, 0xf5d9c4], draw: (g, r, x, y) => {
    g.fillStyle = 'rgba(90,70,60,.28)'; g.fillRect(x + 20, y + 24, 88, 76); win(g, x + 24, y + 28, 80, 66, '#8ea3b3', '#4d5f70')
    g.fillStyle = '#e9e4da'; g.fillRect(x + 62, y + 28, 4, 66); g.fillRect(x + 24, y + 58, 80, 3)
    if (r.chance(0.45)) { g.fillStyle = '#e6e2da'; g.fillRect(x + 70, y + 98, 34, 20); g.fillStyle = '#a8a59d'; g.beginPath(); g.arc(x + 87, y + 108, 7, 0, 7); g.fill() }
  } },
  { wall: '#b98f7b', rough: 0.85, balcony: true, tints: [0xffffff, 0xe9c9b4, 0xd8b8b0, 0xcfc6c0], draw: (g, _r, x, y) => {
    win(g, x + 14, y + 22, 46, 78, '#93a7b4', '#4c5c6a'); win(g, x + 70, y + 22, 46, 78, '#93a7b4', '#51626f')
    g.strokeStyle = 'rgba(245,240,230,.75)'; g.lineWidth = 3; g.strokeRect(x + 14, y + 22, 46, 78); g.strokeRect(x + 70, y + 22, 46, 78)
  } },
  { wall: '#7d99a6', rough: 0.22, metal: 0.35, tints: [0xffffff, 0xcfe6e2, 0xd5dcf0, 0xe8d9d0], draw: (g, r, x, y) => {
    const v = r.range(-14, 14); win(g, x + 3, y + 3, 122, 88, `rgb(${150 + v},${184 + v},${198 + v})`, `rgb(${88 + v},${122 + v},${142 + v})`)
    g.fillStyle = 'rgba(60,84,98,.8)'; g.fillRect(x + 3, y + 94, 122, 31); g.fillStyle = 'rgba(225,235,240,.5)'; g.fillRect(x + 62, y, 3, 128)
  } },
  { wall: '#cfc8c0', rough: 0.75, tints: [0xffffff, 0xe6ded2, 0xd5dbe0, 0xf0e4d4], draw: (g, _r, x, y) => {
    win(g, x, y + 30, 128, 60, '#86a0b2', '#526a7c'); g.fillStyle = 'rgba(235,230,222,.9)'; g.fillRect(x + 30, y + 30, 3, 60); g.fillRect(x + 94, y + 30, 3, 60)
    g.fillStyle = 'rgba(60,50,50,.16)'; g.fillRect(x, y + 90, 128, 8)
  } },
]
const WORDS = ['牛肉麵', '豆漿大王', '早餐店', '藥局', '咖啡', '書局', '鮮果汁', '牙醫', '便當', '眼鏡行', '花店', '茶行', '小籠包', '自行車', '洗衣', '麵包坊']
const SIGN_BG = ['#c8352b', '#1f6f4a', '#e0a21b', '#1d4f8f', '#f3efe6', '#b5402f', '#2f8f9a', '#f3efe6']

const r = rng(8)
export const facades = STYLES.map(st => {
  const seed = rng(st.wall.length * 31 + st.tints.length), lit: [number, number][] = []
  const map = canvasTexture(512, 512, g => {
    g.fillStyle = st.wall; g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${seed.chance(0.5) ? '255,250,240' : '60,40,30'},.05)`; g.fillRect(seed.range(0, 512), seed.range(0, 512), 7, 3) }
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { st.draw(g, seed, x * 128, y * 128); if (seed.chance(0.16)) lit.push([x, y]) }
    g.fillStyle = 'rgba(255,255,255,.22)'; for (let y = 0; y < 4; y++) g.fillRect(0, y * 128, 512, 4)
    g.fillStyle = 'rgba(40,25,25,.16)'; for (let y = 0; y < 4; y++) g.fillRect(0, y * 128 + 5, 512, 5)
  })
  const em = canvasTexture(512, 512, g => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512)
    for (const [x, y] of lit) { const k = g.createLinearGradient(0, y * 128 + 28, 0, y * 128 + 95); k.addColorStop(0, '#ffc272'); k.addColorStop(1, '#a35a22'); g.fillStyle = k; g.fillRect(x * 128 + 26, y * 128 + 32, 76, 56) }
  })
  return new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 0.75, roughness: st.rough, metalness: st.metal ?? 0, vertexColors: true })
})
const shops = canvasTexture(2048, 256, g => {
  for (let i = 0; i < 16; i++) {
    const x = i * 128; g.fillStyle = '#4a4039'; g.fillRect(x, 0, 128, 256)
    const open = r.chance(0.6), k = g.createLinearGradient(0, 90, 0, 250)
    if (open) { k.addColorStop(0, '#ffdca0'); k.addColorStop(1, '#8d5a34') } else { k.addColorStop(0, '#a9a59d'); k.addColorStop(1, '#85817a') }
    g.fillStyle = k; g.fillRect(x + 8, 84, 112, 168)
    if (open) { g.fillStyle = 'rgba(70,40,25,.55)'; for (let q = 0; q < 5; q++) g.fillRect(x + 12 + q * 21, r.range(150, 200), 15, 100); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x + 62, 84, 3, 168) }
    else { g.fillStyle = 'rgba(0,0,0,.13)'; for (let q = 92; q < 250; q += 9) g.fillRect(x + 8, q, 112, 3) }
    g.fillStyle = SIGN_BG[i % 8]; g.fillRect(x + 4, 14, 120, 58); g.fillStyle = '#e0a21b#f3efe6'.includes(SIGN_BG[i % 8]) ? '#5a1d14' : '#fff8e6'
    g.font = '900 34px "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(WORDS[i], x + 64, 44, 108)
  }
})
const shopMat = new THREE.MeshStandardMaterial({ map: shops, emissiveMap: shops, emissive: 0xffffff, emissiveIntensity: 0.42, roughness: 0.6, vertexColors: true })
const signs = canvasTexture(2048, 512, g => {
  WORDS.forEach((w, i) => {
    const x = i * 128; g.fillStyle = SIGN_BG[i % 8]; g.fillRect(x, 0, 128, 512); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 6; g.strokeRect(x + 8, 8, 112, 496)
    g.fillStyle = '#e0a21b#f3efe6'.includes(SIGN_BG[i % 8]) ? '#5a1d14' : '#fff8e6'; g.textAlign = 'center'; g.textBaseline = 'middle'
    const h = Math.min(120, 470 / w.length); g.font = `900 ${h * 0.84}px "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif`
    ;[...w].forEach((c, k) => g.fillText(c, x + 64, 256 + (k - (w.length - 1) / 2) * h))
  })
})
const signMat = new THREE.MeshStandardMaterial({ map: signs, emissiveMap: signs, emissive: 0xffffff, emissiveIntensity: 0.3, roughness: 0.5, vertexColors: true })

// prettier-ignore
/** Street building. Local +X faces the road, Z runs along it. */
export function building(b: Batch, m: THREE.Matrix4, w: number, depth: number, floors: number, style: number) {
  const st = STYLES[style], mat = facades[style], tint = r.pick(st.tints), h = floors * CELL, G = 4.4
  b.box(mat, m, depth, h, w, -depth / 2, G + h / 2, 0, tint, TILE)
  // Arcade: shopfronts set back behind columns
  b.box(solid, m, depth - 3.2, G, w, -depth / 2 - 1.6, G / 2, 0, 0x6a5d54)
  const bays = Math.max(1, Math.round(w / 4.2)), bw = w / bays
  for (let i = 0; i < bays; i++) {
    const z = -w / 2 + (i + 0.5) * bw, k = Math.floor(r.range(0, 16)), g = new THREE.PlaneGeometry(bw - 0.3, G - 0.2), uv = g.attributes.uv
    for (let q = 0; q < 4; q++) uv.setX(q, (k + uv.getX(q)) / 16)
    g.rotateY(Math.PI / 2).translate(-3.15, G / 2, z); b.add(shopMat, g, m)
    if (r.chance(0.4)) {
      const q = Math.floor(r.range(0, 16)), sh = r.range(2.6, 4.6), sy = G + r.range(0.4, 2) + sh / 2, sz = z + bw / 2 - 0.4
      for (const side of [1, -1]) { const p = new THREE.PlaneGeometry(1, sh), u = p.attributes.uv; for (let j = 0; j < 4; j++) u.setX(j, (q + u.getX(j)) / 16); if (side < 0) p.rotateY(Math.PI); p.translate(0.75, sy, sz + side * 0.13); b.add(signMat, p, m) }
      b.box(solid, m, 1.04, sh + 0.04, 0.24, 0.75, sy, sz, 0x5c5650)
    }
    if (r.chance(0.35)) { const g2 = new THREE.BoxGeometry(1.5, 0.08, bw - 0.5).rotateZ(-0.22).translate(0.6, G - 0.75, z); b.add(solid, g2, m, r.pick([0xb8473a, 0x2f7a5c, 0xd9a441, 0x3f6f9c, 0xe9e2d4])) }
  }
  for (let i = 0; i <= bays; i++) b.box(solid, m, 0.65, G, 0.65, -0.33, G / 2, Math.max(-w / 2 + 0.33, Math.min(w / 2 - 0.33, -w / 2 + i * bw)), 0xcabfb2)
  b.box(solid, m, 0.5, 0.5, w + 0.1, 0.05, G + 0.1, 0, 0xd8cec2)
  if (st.balcony) for (let f = 0; f < floors; f++) for (let z = -w / 2 + CELL; z < w / 2 - 1; z += CELL * 2) if (r.chance(0.72)) {
    const y = G + f * CELL
    b.box(solid, m, 1, 0.14, CELL * 0.92, 0.5, y + 0.07, z, 0xcfc5b8); b.box(solid, m, 0.08, 0.95, CELL * 0.92, 0.98, y + 0.55, z, r.pick([0xe4dbce, 0xb7a596, 0xdad6cf]))
    if (r.chance(0.35)) b.box(solid, m, 0.5, 0.45, CELL * 0.6, 0.72, y + 1.1, z, r.pick([0x5e8438, 0x78994a, 0x4c7236]))
  } else if (f > 0 && r.chance(0.2)) b.box(solid, m, 0.45, 0.6, 0.9, 0.22, y0(f) + 0.5, z, 0xe6e1d8)
  function y0(f: number) { return G + f * CELL }
  // Roofline
  const top = G + h
  b.box(solid, m, depth + 0.3, 0.9, w + 0.3, -depth / 2, top + 0.3, 0, st.metal ? 0x8fa3ad : 0xd5cabd)
  b.box(solid, m, depth * 0.35, 3, w * 0.4, -depth * 0.55, top + 2, r.range(-0.2, 0.2) * w, 0xbdb2a6)
  if (!st.metal) { const t = new THREE.CylinderGeometry(0.9, 0.9, 1.9, 12).translate(-depth * r.range(0.2, 0.45), top + 2.5, w * r.range(-0.35, 0.35)); b.add(tank, t, m, 0xd7dde0) }
}
const tank = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.7, roughness: 0.3 })

/** Swept roof: a square cone whose eaves curl upward at the corners. */
export function roof(w: number, d: number, h: number, curl: number, ridge = 0.12) {
  const N = 12, pos: number[] = [], idx: number[] = []
  const edge: [number, number][] = []
  for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) for (let i = 0; i < N; i++) edge.push([a[0] + ((b[0] - a[0]) * i) / N, a[1] + ((b[1] - a[1]) * i) / N])
  const R = 7, M = edge.length
  for (let j = 0; j <= R; j++) for (const [x, z] of edge) {
    const t = j / R, k = 1 - t * (1 - ridge), corner = Math.min(Math.abs(x), Math.abs(z)) ** 5
    pos.push((x * w * k) / 2, h * t ** 1.55 + curl * corner * (1 - t) ** 2, (z * d * k) / 2)
  }
  for (let j = 0; j < R; j++) for (let i = 0; i < M; i++) { const a = j * M + i, b = j * M + (i + 1) % M; idx.push(a, a + M, b, b, a + M, b + M) }
  const c = pos.length / 3; pos.push(0, h, 0); for (let i = 0; i < M; i++) idx.push(R * M + i, c, R * M + ((i + 1) % M))
  const u = pos.length / 3; pos.push(0, curl * 0.2, 0); for (let i = 0; i < M; i++) idx.push(i, (i + 1) % M, u)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx)
  const f = g.toNonIndexed(); f.computeVertexNormals(); return f
}


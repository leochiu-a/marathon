import * as THREE from 'three'
import { rng, type Rng } from '../rng'
import { Batch, canvasTexture, solid } from './batch'

export const CELL = 3.3 // metres per window bay / floor
export const TILE = CELL * 4
const C = 256, FONT = '"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif' // C: texture pixels per cell

type G = CanvasRenderingContext2D
type Style = { wall: string; /** size of the small facing tiles, in texture pixels */ brick?: [number, number]; draw: (g: G, r: Rng, x: number, y: number) => void; rough: number; metal?: number; tints: number[]; /** how often a bay has a window cage, and an air conditioner */ cage?: number; cooler?: number; balcony?: boolean; grime: number }
/** Aluminium sliding window, sometimes with the curtain drawn. */
function slider(g: G, r: Rng, x: number, y: number, w: number, h: number, frame = '#c3c7c6') {
  g.fillStyle = 'rgba(40,40,40,.35)'; g.fillRect(x - 5, y - 6, w + 10, h + 12); g.fillStyle = frame; g.fillRect(x - 3, y - 3, w + 6, h + 6)
  const n = w > 110 ? 4 : 2
  for (let i = 0; i < n; i++) {
    const X = x + (i * w) / n + 2, W = w / n - 4, k = g.createLinearGradient(X, y, X + W, y + h), v = r.range(-12, 12)
    k.addColorStop(0, `rgb(${112 + v},${128 + v},${138 + v})`); k.addColorStop(0.5, `rgb(${62 + v},${74 + v},${82 + v})`); k.addColorStop(1, '#333d44'); g.fillStyle = k; g.fillRect(X, y + 2, W, h - 4)
    if (r.chance(0.3)) { g.fillStyle = r.pick(['rgba(214,206,190,.75)', 'rgba(170,186,190,.6)', 'rgba(196,170,150,.6)']); g.fillRect(X, y + 2, W, (h - 4) * r.pick([1, 1, 0.6])) }
  }
}
const streak = (g: G, r: Rng, x: number, y: number, w: number, h: number, a: number) => { const k = g.createLinearGradient(0, y, 0, y + h); k.addColorStop(0, `rgba(46,44,40,${a})`); k.addColorStop(1, 'rgba(46,44,40,0)'); g.fillStyle = k; g.fillRect(x + r.range(-3, 3), y, w, h) }
export const STYLES: Style[] = [
  // Walk-up flats faced with small pale tiles, each window caged in and hung with air conditioners
  { wall: '#b9b7ae', brick: [12, 5], rough: 0.7, cage: 0.5, cooler: 0.4, grime: 1, tints: [0xffffff, 0xe9e6dc, 0xdde2e0, 0xf1e8d8, 0xd2d3d0], draw: (g, r, x, y) => {
    slider(g, r, x + 34, y + 62, 188, 118); g.fillStyle = '#a6a49c'; g.fillRect(x + 24, y + 188, 208, 8); for (const u of [40, 120, 196]) streak(g, r, x + u, y + 196, r.range(8, 26), r.range(30, 60), 0.3)
  } },
  // The same blocks in brown tile
  { wall: '#8f7d72', brick: [14, 6], rough: 0.65, cage: 0.35, cooler: 0.35, grime: 0.9, balcony: true, tints: [0xffffff, 0xd9cfc9, 0xe8d8cc, 0xc9c6c4], draw: (g, r, x, y) => {
    slider(g, r, x + 22, y + 58, 92, 124, '#d4d4cf'); slider(g, r, x + 142, y + 58, 92, 124, '#d4d4cf'); g.fillStyle = '#b9b2a8'; g.fillRect(x, y + 206, 256, 16); for (const u of [30, 160]) streak(g, r, x + u, y + 222, 20, 34, 0.28)
  } },
  // Glass office
  { wall: '#5d7180', rough: 0.2, metal: 0.35, grime: 0, tints: [0xffffff, 0xd6e6e4, 0xcfd6e4, 0xe3e3df], draw: (g, r, x, y) => {
    for (const u of [0, 128]) { const v = r.range(-12, 12), k = g.createLinearGradient(x + u, y, x + u + 60, y + 180); k.addColorStop(0, `rgb(${150 + v},${172 + v},${186 + v})`); k.addColorStop(1, `rgb(${74 + v},${98 + v},${114 + v})`); g.fillStyle = k; g.fillRect(x + u + 4, y + 4, 120, 180) }
    g.fillStyle = '#47596a'; g.fillRect(x, y + 190, 256, 62); g.fillStyle = 'rgba(225,232,236,.7)'; g.fillRect(x, y, 4, 256); g.fillRect(x + 128, y, 3, 256)
  } },
  // Office slab with ribbon windows between pale panels
  { wall: '#c2c1bb', brick: [64, 32], rough: 0.6, cooler: 0.12, grime: 0.6, tints: [0xffffff, 0xe4e6e6, 0xd9d5cb, 0xcfd6da], draw: (g, r, x, y) => {
    slider(g, r, x + 4, y + 66, 120, 106, '#9aa1a4'); slider(g, r, x + 132, y + 66, 120, 106, '#9aa1a4'); g.fillStyle = 'rgba(40,40,40,.22)'; g.fillRect(x, y + 178, 256, 7); streak(g, r, x + r.range(10, 220), y + 186, 24, 60, 0.18)
  } },
  // Newer residential tower in grey stone, ribs running up it and a balcony on every floor
  { wall: '#9b9a98', brick: [32, 16], rough: 0.6, balcony: true, cooler: 0.15, grime: 0.35, tints: [0xffffff, 0xe6e0d6, 0xcdd0d4, 0xd9cdc4], draw: (g, r, x, y) => {
    g.fillStyle = '#b7b5b0'; g.fillRect(x, y, 26, 256); g.fillStyle = 'rgba(40,40,44,.3)'; g.fillRect(x + 26, y, 7, 256); slider(g, r, x + 56, y + 44, 168, 158, '#6f7477'); g.fillStyle = 'rgba(60,60,64,.35)'; g.fillRect(x + 33, y + 226, 223, 9)
  } },
]
const WORDS = ['牛肉麵', '永和豆漿', '早餐店', '健保藥局', '咖啡', '書局', '水餃湯包', '牙醫診所', '便當', '眼鏡', '參茸行', '茶行', '補習班', '機車行', '洗衣', '不動產', '當舖', '鐘錶', '刻印影印', '五金行', '滷肉飯', '髮廊', '旅社', '小兒科', '銀行', '通訊行', '素食', '鍋貼', '文具', '電器', '自助餐', '書城']
const SIGN_BG = ['#b3261e', '#f1efe8', '#1c6b45', '#e6b422', '#1b4b8c', '#f1efe8', '#a3223a', '#2a8d95', '#f1efe8', '#5c3a86', '#d65a1f']
const ink = (bg: string, i: number) => bg === '#f1efe8' ? ['#b3261e', '#1b4b8c', '#1d1d1d'][i % 3] : bg === '#e6b422' ? '#8f1d14' : '#fff'
const lettering = (g: G, size: number) => { g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle' }

const r = rng(8)
export const facades = STYLES.map((st, n) => {
  const seed = rng(71 + n * 13), lit: [number, number][] = []
  const map = canvasTexture(C * 4, C * 4, g => {
    g.fillStyle = st.wall; g.fillRect(0, 0, C * 4, C * 4)
    if (st.brick) { // facing tiles with a little variation, then grout
      const [w, h] = st.brick
      for (let y = 0; y < C * 4; y += h) for (let x = 0; x < C * 4; x += w) { const v = seed.next(); if (v < 0.5) { g.fillStyle = v < 0.25 ? `rgba(255,255,250,${v * 0.45})` : `rgba(30,26,22,${(v - 0.25) * 0.45})`; g.fillRect(x, y, w, h) } }
      g.fillStyle = 'rgba(60,56,50,.22)'; for (let y = 0; y < C * 4; y += h) g.fillRect(0, y, C * 4, 1); for (let x = 0; x < C * 4; x += w) g.fillRect(x, 0, 1, C * 4)
    }
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { st.draw(g, seed, x * C, y * C); if (seed.chance(0.12)) lit.push([x, y]) }
    for (let i = 0; i < 46 * st.grime; i++) streak(g, seed, seed.range(0, C * 4), seed.range(0, C * 3), seed.range(6, 40), seed.range(80, 320), seed.range(0.05, 0.2))
  })
  const em = canvasTexture(512, 512, g => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512)
    for (const [x, y] of lit) { const k = g.createLinearGradient(0, y * 128 + 28, 0, y * 128 + 95); k.addColorStop(0, '#e9dcc0'); k.addColorStop(1, '#6d5a3c'); g.fillStyle = k; g.fillRect(x * 128 + 20, y * 128 + 33, 50, 54) }
  })
  return new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 0.6, roughness: st.rough, metalness: st.metal ?? 0, vertexColors: true })
})
/** Sixteen shopfronts. At this hour most still have the shutter down. */
const shops = canvasTexture(2048, 256, g => {
  for (let i = 0; i < 16; i++) {
    const x = i * 128, store = i % 8 === 3, open = store || r.chance(0.3); g.fillStyle = '#4b4946'; g.fillRect(x, 0, 128, 256)
    if (store) { // convenience store: white light and a striped fascia
      const k = g.createLinearGradient(0, 70, 0, 250); k.addColorStop(0, '#fffdf4'); k.addColorStop(1, '#b9c0b6'); g.fillStyle = k; g.fillRect(x + 2, 64, 124, 190)
      for (let q = 0; q < 12; q++) { g.fillStyle = r.pick(['#c94a3a', '#e2b33a', '#3f8f5c', '#3d6fa8', '#d9d4c8']); g.fillRect(x + 6 + (q % 6) * 20, 130 + Math.floor(q / 6) * 46, 17, 40) }
      g.fillStyle = 'rgba(60,66,70,.8)'; for (const u of [2, 62, 123]) g.fillRect(x + u, 64, 3, 190)
      ;['#1f7fb8', '#f6f6f2', '#2f9a62'].forEach((c, q) => { g.fillStyle = c; g.fillRect(x, 10 + q * 17, 128, 17) }); g.fillStyle = '#1f5f8a'; lettering(g, 21); g.fillText('便利商店', x + 64, 36)
      continue
    }
    const k = g.createLinearGradient(0, 80, 0, 250)
    if (open) { k.addColorStop(0, '#f3e6c4'); k.addColorStop(1, '#5d4a38') } else { const c = r.pick([['#a9adac', '#7f8483'], ['#8f9a94', '#6b7570'], ['#b7b3a8', '#8d897e']]); k.addColorStop(0, c[0]); k.addColorStop(1, c[1]) }
    g.fillStyle = k; g.fillRect(x + 6, 78, 116, 176)
    if (open) { g.fillStyle = 'rgba(50,38,28,.65)'; for (let q = 0; q < 5; q++) g.fillRect(x + 10 + q * 22, r.range(140, 200), 16, 110) }
    else { g.fillStyle = 'rgba(0,0,0,.2)'; for (let q = 84; q < 252; q += 7) g.fillRect(x + 6, q, 116, 2); if (r.chance(0.4)) { g.fillStyle = '#f2f0e8'; g.fillRect(x + 44, 140, 38, 28); g.fillStyle = '#b3261e'; lettering(g, 16); g.fillText('請勿', x + 63, 147); g.fillText('停車', x + 63, 162) } }
    const bg = SIGN_BG[i % SIGN_BG.length]; g.fillStyle = bg; g.fillRect(x + 2, 8, 124, 56); g.fillStyle = ink(bg, i); lettering(g, 30); g.fillText(WORDS[i], x + 64, 38, 112)
  }
})
const shopMat = new THREE.MeshStandardMaterial({ map: shops, emissiveMap: shops, emissive: 0xffffff, emissiveIntensity: 0.3, roughness: 0.6, vertexColors: true })
/** Upright signs: 32 across two rows. */
const signs = canvasTexture(2048, 1024, g => WORDS.forEach((w, i) => {
  const x = (i % 16) * 128, y = Math.floor(i / 16) * 512, bg = SIGN_BG[(i * 7) % SIGN_BG.length], h = Math.min(116, 440 / w.length); g.fillStyle = bg; g.fillRect(x, y, 128, 512); g.strokeStyle = 'rgba(30,30,30,.5)'; g.lineWidth = 6; g.strokeRect(x + 3, y + 3, 122, 506)
  g.fillStyle = ink(bg, i); lettering(g, h * 0.9); [...w].forEach((c, k) => g.fillText(c, x + 64, y + 256 + (k - (w.length - 1) / 2) * h))
}))
/** Long boards fixed flat to the wall: 32 in four columns. */
const boards = canvasTexture(2048, 1024, g => WORDS.forEach((w, i) => {
  const x = (i % 4) * 512, y = Math.floor(i / 4) * 128, bg = SIGN_BG[(i * 5 + 2) % SIGN_BG.length]; g.fillStyle = bg; g.fillRect(x, y, 512, 128); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y + 122, 512, 6)
  g.fillStyle = ink(bg, i + 1); lettering(g, 84); g.fillText([...w].join(' '), x + 256, y + 66, 470)
}))
const signBoard = (map: THREE.Texture) => new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.22, roughness: 0.5, vertexColors: true })
const signMat = signBoard(signs), boardMat = signBoard(boards)
/** Window cage, air conditioner and corrugated sheet, side by side. */
const fittings = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.15, map: canvasTexture(768, 256, g => {
  g.fillStyle = '#3b4246'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#5a6a3e'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(r.range(10, 246), r.range(190, 244), r.range(8, 20), 0, 7); g.fill() }
  g.fillStyle = r.pick(['#b9a8a0', '#9fb0ba']); g.fillRect(40, 40, 50, 80); g.fillStyle = '#d9d4cc'; g.fillRect(104, 40, 36, 70); g.fillStyle = '#c4c9ca'; for (let x = 4; x < 256; x += 21) g.fillRect(x, 0, 6, 256); for (const y of [0, 84, 168, 246]) g.fillRect(0, y, 256, 8)
  g.fillStyle = '#d5d4cd'; g.fillRect(256, 0, 256, 256); g.fillStyle = '#8c8c88'; g.beginPath(); g.arc(384, 128, 96, 0, 7); g.fill(); g.strokeStyle = '#c9c8c2'; g.lineWidth = 5; for (let q = 18; q < 96; q += 18) { g.beginPath(); g.arc(384, 128, q, 0, 7); g.stroke() } g.fillStyle = 'rgba(80,60,40,.35)'; g.fillRect(256, 226, 256, 30)
  for (let x = 512; x < 768; x += 16) { const k = g.createLinearGradient(x, 0, x + 16, 0); k.addColorStop(0, '#fff'); k.addColorStop(0.5, '#c9c9c9'); k.addColorStop(1, '#8f8f8f'); g.fillStyle = k; g.fillRect(x, 0, 16, 256) }
}) })
/** A box faced with one third of the fittings sheet, repeated nx times. */
function fitted(b: Batch, m: THREE.Matrix4, part: 0 | 1 | 2, w: number, h: number, d: number, x: number, y: number, z: number, color = 0xffffff) {
  const g = new THREE.BoxGeometry(w, h, d).translate(x, y, z), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, (part + 0.01 + u.getX(i) * 0.98) / 3); b.add(fittings, g, m, color)
}
const picture = (b: Batch, mat: THREE.Material, m: THREE.Matrix4, g: THREE.BufferGeometry, i: number, cols: number, rows: number) => { const u = g.attributes.uv; for (let j = 0; j < u.count; j++) u.setXY(j, ((i % cols) + u.getX(j)) / cols, 1 - (Math.floor(i / cols) + 1 - u.getY(j)) / rows); b.add(mat, g, m) }
/** A tower going up, wrapped in blue netting over its scaffold. */
const netting = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, map: canvasTexture(256, 256, g => {
  g.fillStyle = '#5a88b2'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { g.fillStyle = r.chance(0.5) ? 'rgba(255,255,255,.07)' : 'rgba(0,20,50,.1)'; g.fillRect(r.range(0, 256), r.range(0, 256), r.range(20, 70), r.range(20, 70)) }
  g.fillStyle = 'rgba(20,40,70,.6)'; for (let i = 0; i < 256; i += 32) g.fillRect(i, 0, 3, 256); for (let i = 0; i < 256; i += 51) g.fillRect(0, i, 256, 4)
}) })
export function scaffold(b: Batch, m: THREE.Matrix4, w: number, h: number, d: number) {
  b.box(netting, m, w, h, d, 0, h / 2, 0, 0xffffff, TILE); b.box(solid, m, w * 0.7, 5, d * 0.7, 0, h + 2.5, 0, 0x8e8c87)
  for (const x of [0, 9]) b.box(solid, m, 1, 16 - x, 1, w * 0.2 + x * 0.2, h + 8 - x / 2, 0, 0xd8a12c); b.box(solid, m, 26, 1, 1, w * 0.2 + 5, h + 15, 0, 0xd8a12c)
}
const SHEET = [0x4f7f68, 0x5f86a0, 0xa9b0b0, 0x9a5a48, 0xb9bcb8]

/** Street building. Local +X faces the road, Z runs along it. busy: 0..1, how thick the signs hang. */
export function building(b: Batch, m: THREE.Matrix4, w: number, depth: number, floors: number, style: number, busy = 0.45, shops = true, tint = r.pick(STYLES[style].tints)) {
  const st = STYLES[style], mat = facades[style], h = floors * CELL, G = 4.4, old = (st.cage ?? 0) > 0
  b.box(mat, m, depth, h, w, -depth / 2, G + h / 2, 0, tint, TILE)
  if (!shops) { b.box(mat, m, depth - 0.2, G, w - 0.2, -depth / 2, G / 2, 0, new THREE.Color(tint).multiplyScalar(0.75).getHex(), TILE); b.box(solid, m, 2.2, 0.25, 4, 0.9, 3.3, 0, 0x8d8a83) }
  else {
  // Arcade: shopfronts set back behind columns
  b.box(solid, m, depth - 3.2, G, w, -depth / 2 - 1.6, G / 2, 0, 0x8d8a83); b.box(solid, m, 3.2, 0.1, w, -1.6, G - 0.05, 0, 0x8d8b85)
  const bays = Math.max(1, Math.round(w / 4.2)), bw = w / bays
  for (let i = 0; i < bays; i++) {
    const z = -w / 2 + (i + 0.5) * bw
    picture(b, shopMat, m, new THREE.PlaneGeometry(bw - 0.3, G - 0.2).rotateY(Math.PI / 2).translate(-3.15, G / 2, z), Math.floor(r.range(0, 16)), 16, 1)
    if (r.chance(0.3 + busy * 0.6)) picture(b, boardMat, m, new THREE.PlaneGeometry(bw - 0.1, 1.15).rotateY(Math.PI / 2).translate(0.2, G + 0.45, z), Math.floor(r.range(0, 32)), 4, 8)
    if (r.chance(busy * 0.35) && floors > 3) picture(b, boardMat, m, new THREE.PlaneGeometry(bw - 0.4, 1.5).rotateY(Math.PI / 2).translate(0.16, G + CELL * Math.ceil(r.range(0, 2.9)) + 0.5, z), Math.floor(r.range(0, 32)), 4, 8)
    // Upright signs stacked one above another
    for (let y = G + r.range(0.9, 1.8), k = 0; k < 3 && y < G + h - 4; k++) {
      if (!r.chance(busy * (k ? 0.7 : 1))) break
      const sh = r.range(2.4, 4.4), sw = r.range(0.8, 1.15), sy = y + sh / 2, sz = z + bw / 2 - 0.4, q = Math.floor(r.range(0, 32)), X = 0.35 + sw / 2
      for (const side of [1, -1]) picture(b, signMat, m, (side < 0 ? new THREE.PlaneGeometry(sw, sh).rotateY(Math.PI) : new THREE.PlaneGeometry(sw, sh)).translate(X, sy, sz + side * 0.13), q, 16, 2)
      b.box(solid, m, sw + 0.04, sh + 0.04, 0.24, X, sy, sz, 0x77787a); y += sh + 0.25
    }
    if (r.chance(0.28)) b.add(solid, new THREE.BoxGeometry(1.4, 0.07, bw - 0.5).rotateZ(-0.22).translate(0.6, G - 0.6, z), m, r.pick([0x8f3a32, 0x2f6a50, 0x2f5878, 0xc9c5ba]))
  }
  for (let i = 0; i <= bays; i++) b.box(solid, m, 0.65, G, 0.65, -0.33, G / 2, Math.max(-w / 2 + 0.33, Math.min(w / 2 - 0.33, -w / 2 + i * bw)), r.pick([0xb4b1a9, 0x9f9b93, 0x8d7f76]))
  }
  for (let f = 0; f < Math.min(floors, 12); f++) for (let z = -w / 2 + CELL / 2, i = 0; z < w / 2 - 1; z += CELL, i++) {
    const y = G + f * CELL
    if (st.balcony && i % 2 && r.chance(0.75)) {
      b.box(solid, m, 1, 0.14, CELL * 0.92, 0.5, y + 0.07, z, 0xa9a69f); b.box(solid, m, 0.08, 0.95, CELL * 0.92, 0.98, y + 0.55, z, r.pick([0xb9b6ae, 0x9d9a94, 0x8f8378]))
      if (old && r.chance(0.45)) fitted(b, m, 0, 0.95, 2.1, CELL * 0.9, 0.5, y + 2, z) // balcony caged in
      else if (r.chance(0.3)) b.box(solid, m, 0.5, 0.45, CELL * 0.6, 0.72, y + 1.1, z, r.pick([0x3f5c2c, 0x4f6d35]))
    } else {
      if (r.chance(st.cage ?? 0)) fitted(b, m, 0, 0.6, 1.8, 2.5, 0.3, y + 1.75, z, r.pick([0xffffff, 0xd9d4cc, 0xb9c4c8]))
      if (r.chance(st.cooler ?? 0)) fitted(b, m, 1, 0.5, 0.62, 0.85, 0.28, y + 0.42, z + r.range(-0.8, 0.8))
    }
  }
  // Roofline: parapet, stair head, water tanks and, on older blocks, a corrugated extra floor
  const top = G + h
  b.box(solid, m, depth + 0.3, 1, w + 0.3, -depth / 2, top + 0.3, 0, new THREE.Color(tint).multiply(new THREE.Color(st.metal ? 0x8c98a0 : 0xa5a39b)).getHex())
  if (st.metal) { b.box(solid, m, depth * 0.5, 3.2, w * 0.5, -depth * 0.5, top + 2, 0, 0x8b9499); return }
  b.box(solid, m, depth * 0.3, 3, w * 0.3, -depth * 0.65, top + 2.2, r.range(-0.25, 0.25) * w, 0xa19e96)
  if (old && r.chance(0.7)) { const c = r.pick(SHEET), W = w * r.range(0.45, 0.85), z = (w - W) * r.range(-0.45, 0.45); fitted(b, m, 2, depth * 0.45, 2.5, W, -depth * 0.27, top + 2, z, c); b.add(fittings, new THREE.BoxGeometry(depth * 0.5, 0.12, W + 0.7).rotateZ(-0.09).translate(-depth * 0.27, top + 3.4, z), m, c) }
  for (let i = r.pick([1, 2, 2, 3]), z = w * r.range(-0.35, 0.1); i > 0; i--, z += 2.1) b.add(tank, new THREE.CylinderGeometry(0.85, 0.85, 1.8, 12).translate(-depth * 0.7, top + (i % 2 ? 4.6 : 2), Math.min(w / 2 - 1, z)), m, 0xc9d0d3)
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


/** A city block seen from afar. Most of Taipei is narrow walk-ups with tin sheds and steel tanks on the roof; taller flats with stacked balconies stand between them. */
export function block(b: Batch, m: THREE.Matrix4, w: number, d: number, floors: number, r: Rng) {
  const roof = (x: number, z: number, y: number, sx: number, sz: number) => {
    b.box(solid, m, sx + 0.3, 0.9, sz + 0.3, x, y + 0.2, z, 0x9f9c94)
    if (r.chance(0.6)) { const c = r.pick(SHEET), q = r.range(0.55, 0.95); b.box(solid, m, sx * q, 2.5, sz * q, x, y + 1.6, z, new THREE.Color(c).multiplyScalar(0.8).getHex()); b.box(solid, m, sx * q + 0.7, 0.2, sz * q + 0.7, x, y + 2.9, z, c) }
    else b.box(solid, m, sx * 0.4, 2.8, sz * 0.35, x, y + 1.8, z, 0xa19e96)
    b.box(tank, m, 1.5, 1.7, 1.5, x + sx * r.range(-0.3, 0.3), y + 3.9, z + sz * r.range(-0.3, 0.3), 0xc9d0d3)
  }
  if (floors < 8) { // a terrace of walk-ups, no two quite alike
    const n = w > 17 ? 3 : 2, u = w / n
    for (let i = 0; i < n; i++) {
      const style = r.pick([0, 0, 1, 4]), h = (floors + r.pick([-1, 0, 0, 1])) * CELL, x = -w / 2 + (i + 0.5) * u; b.box(facades[style], m, u - 0.1, h, d, x, h / 2, 0, r.pick(STYLES[style].tints), TILE); roof(x, 0, h, u, d)
      if (r.chance(0.6)) for (let y = CELL; y < h - 1; y += CELL) for (const k of [-1, 1]) b.box(solid, m, u * 0.6, 1, 0.9, x, y + 0.5, k * (d / 2 + 0.45), 0xaba79e)
    }
    return
  }
  const style = r.pick([4, 0, 0, 3, 1, 2]), tint = r.pick(STYLES[style].tints), h = floors * CELL
  b.box(facades[style], m, w, h, d, 0, h / 2, 0, tint, TILE)
  if (style === 2 || style === 3) { b.box(solid, m, w + 0.4, 0.9, d + 0.4, 0, h + 0.2, 0, 0x9aa0a2); b.box(solid, m, w * 0.5, 3.4, d * 0.5, 0, h + 1.9, 0, 0x848c90); return }
  for (const k of [-1, 1]) for (const x of [-w * 0.27, w * 0.27]) { // balcony stacks front and back
    b.box(solid, m, w * 0.2, h - CELL, 0.25, x, h / 2, k * (d / 2 + 0.1), 0x55585a); for (let y = CELL; y < h - 1; y += CELL) b.box(solid, m, w * 0.22, 1.05, 1.2, x, y + 0.5, k * (d / 2 + 0.6), new THREE.Color(tint).multiplyScalar(0.82).getHex())
  }
  const top = r.pick([0.55, 0.7]); b.box(facades[style], m, w * top, CELL * 2, d * top, 0, h + CELL, 0, tint, TILE); roof(0, 0, h + CELL * 2, w * top, d * top)
}

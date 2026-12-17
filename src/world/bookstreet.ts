import * as THREE from 'three'
import { MARK as M, place } from '../course'
import { at, canvasTexture, solid } from './batch'
import { building, CELL } from './kit'
import { FONT } from './props'
import type { Site } from './site'

/** One upright or flat sign: the words, ground and ink. */
type Sign = [string, string, string]
interface Lot {
  w: number; floors: number; style: number; tint: number
  /** colour of the cladding over the lower floors, and how many floors it covers */ front?: [number, number]
  /** shop name across the front */ name: Sign
  /** signs hung out over the pavement, from the bottom up */ up: Sign[]
  /** a banner covering the upper wall */ banner?: 'portrait' | 'pink' | 'sale' | 'scroll'
  /** heavy round columns along the pavement */ columns?: number
}
const RED = '#b5221c', BLUE = '#17498f', GREEN = '#176043', WHITE = '#f3f1ea', YELLOW = '#eebb22', NAVY = '#142a5c', PURPLE = '#5b3690', BLACK = '#1c1d20'

// The shops in the order the course video passes them, with names made up in the same spirit.
const LEFT: Lot[] = [
  { w: 8, floors: 7, style: 1, tint: 0xe0c0b4, name: ['巧味牛肉麵', RED, WHITE], up: [['巧味麵食', RED, YELLOW], ['國民補習班', BLUE, WHITE], ['升大學', BLUE, YELLOW]] },
  { w: 15, floors: 8, style: 2, tint: 0x9fc8ee, front: [0x2763a6, 1], name: ['商務大樓', NAVY, WHITE], up: [['影印', WHITE, BLUE]] },
  { w: 11, floors: 6, style: 3, tint: 0xffffff, front: [0xd66a9c, 1], name: ['流行服飾', '#d9559a', WHITE], up: [['出租', RED, WHITE], ['美髮', WHITE, '#c43a80']], banner: 'sale' },
  { w: 10, floors: 5, style: 0, tint: 0xb9b4ab, name: ['文具百貨', RED, WHITE], up: [['參考書', GREEN, WHITE], ['文具', RED, WHITE]], banner: 'pink' },
  { w: 12, floors: 6, style: 3, tint: 0x8f9090, front: [0x26282b, 1], name: ['商業銀行', BLACK, '#5fb2e8'], up: [], columns: 0x9a9890 },
  { w: 9, floors: 8, style: 0, tint: 0xdfe3e2, name: ['電腦圖書', WHITE, BLUE], up: [['電腦資訊圖書', WHITE, BLUE], ['考試用書', BLACK, WHITE]] },
  { w: 12, floors: 7, style: 0, tint: 0xcfcac0, front: [0xb3261e, 2], name: ['鐵板牛排', RED, WHITE], up: [['牛排館', RED, WHITE], ['麵包', RED, YELLOW]] },
  { w: 10, floors: 7, style: 1, tint: 0xd0a48e, name: ['國學書局', GREEN, WHITE], up: [['國學書局', GREEN, WHITE], ['法律書店', NAVY, WHITE]] },
  { w: 12, floors: 6, style: 1, tint: 0xc98e72, name: ['茶葉', GREEN, YELLOW], up: [['中醫診所', WHITE, GREEN]] },
]
const RIGHT: Lot[] = [
  { w: 13, floors: 9, style: 3, tint: 0xd3d6d8, front: [0x1b315f, 1], name: ['日光旅店', NAVY, '#f0c060'], up: [['旅店', NAVY, WHITE], ['咖啡', GREEN, WHITE]], columns: 0x8f9092 },
  { w: 11, floors: 8, style: 4, tint: 0xe6e0d6, name: ['眼鏡行', WHITE, BLACK], up: [['眼鏡', BLACK, WHITE]], banner: 'portrait' },
  { w: 9, floors: 6, style: 0, tint: 0xa5a39b, name: ['排骨麵', RED, WHITE], up: [['排骨麵', WHITE, RED], ['國華書局', WHITE, BLACK], ['體育用品', RED, WHITE]] },
  { w: 8, floors: 7, style: 0, tint: 0xd9d2c4, front: [0x5b3690, 1], name: ['驗光配鏡', PURPLE, WHITE], up: [['當舖', YELLOW, BLACK], ['驗光', PURPLE, YELLOW], ['補習班', RED, WHITE]] },
  { w: 9, floors: 8, style: 3, tint: 0xcdc6b8, name: ['字畫裱褙', GREEN, WHITE], up: [['天一書局', RED, WHITE]], banner: 'scroll' },
  { w: 10, floors: 7, style: 1, tint: 0xdcb8a0, front: [0xd8b02c, 1], name: ['青草茶', YELLOW, RED], up: [['停車場', BLUE, WHITE], ['藥局', GREEN, WHITE], ['篆刻印章', RED, WHITE]] },
]

const COLS = 16, ROWS = 4
export function bookstreet(q: Site) {
  const b = q.still, words: Sign[] = [], names: Sign[] = []
  for (const l of [...LEFT, ...RIGHT]) { words.push(...l.up); names.push(l.name) }
  const write = (g: CanvasRenderingContext2D, size: number, ink: string) => { g.fillStyle = ink; g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle' }
  const lit = (map: THREE.Texture) => new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.22, roughness: 0.5, vertexColors: true })
  const upright = lit(canvasTexture(COLS * 128, ROWS * 512, g => words.forEach(([w, bg, ink], i) => {
    const x = (i % COLS) * 128, y = Math.floor(i / COLS) * 512, h = Math.min(118, 470 / w.length); g.fillStyle = bg; g.fillRect(x, y, 128, 512); g.strokeStyle = ink; g.lineWidth = 5; g.strokeRect(x + 8, y + 8, 112, 496)
    write(g, Math.min(h * 0.94, 98), ink); [...w].forEach((c, k) => g.fillText(c, x + 64, y + 258 + (k - (w.length - 1) / 2) * h))
  })))
  const flat = lit(canvasTexture(1024, 2048, g => names.forEach(([w, bg, ink], i) => { const y = i * 128; g.fillStyle = bg; g.fillRect(0, y, 1024, 128); write(g, 92, ink); g.fillText([...w].join(' '), 512, y + 68, 900) })))
  const banners = lit(canvasTexture(1024, 512, g => {
    let k = g.createLinearGradient(0, 0, 0, 512); k.addColorStop(0, '#dcdad6'); k.addColorStop(1, '#8e8c8a'); g.fillStyle = k; g.fillRect(0, 0, 256, 512) // a faded portrait, no one in particular
    g.fillStyle = '#4a4644'; g.beginPath(); g.ellipse(128, 190, 92, 120, 0, 0, 7); g.fill(); g.fillStyle = '#e9e2da'; g.beginPath(); g.ellipse(128, 205, 60, 84, 0, 0, 7); g.fill(); g.fillStyle = '#77706c'; g.fillRect(40, 340, 176, 172); g.fillStyle = '#3d3937'; g.fillRect(90, 190, 26, 6); g.fillRect(140, 190, 26, 6)
    k = g.createLinearGradient(256, 0, 512, 512); k.addColorStop(0, '#f07db4'); k.addColorStop(1, '#c43d86'); g.fillStyle = k; g.fillRect(256, 0, 256, 512); write(g, 92, '#fff'); g.fillText('春裝', 384, 170); g.fillText('上市', 384, 290)
    g.fillStyle = '#f4f2ec'; g.fillRect(512, 0, 256, 512); write(g, 210, '#c2231c'); g.fillText('售', 640, 190); write(g, 62, '#c2231c'); g.fillText('店面出售', 640, 390)
    g.fillStyle = '#eeece4'; g.fillRect(768, 0, 256, 512); write(g, 100, '#2b2b2b'); [...'山水書畫'].forEach((c, i) => g.fillText(c, 896, 70 + i * 122))
  }))
  const show = (mat: THREE.Material, m: THREE.Matrix4, w: number, h: number, i: number, cols: number, rows: number, put: (g: THREE.BufferGeometry) => void) => {
    const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let j = 0; j < 4; j++) u.setXY(j, ((i % cols) + u.getX(j)) / cols, 1 - (Math.floor(i / cols) + 1 - u.getY(j)) / rows); put(g); b.add(mat, g, m)
  }
  let sign = 0, name = 0
  const row = (lots: Lot[], k: number, from: number) => {
    let s = from
    for (const l of lots) {
      const p = place(s + l.w / 2, k * 13.6), m = at(p.x, 0, p.z, p.heading + (k > 0 ? 0 : Math.PI)), G = 4.4, top = G + l.floors * CELL, near = -k * l.w / 2
      building(b, m, l.w - 0.2, 9, l.floors, l.style, 0.12, true, l.tint); q.reserve(p.x, p.z, l.w / 2 + 4, l.w / 2)
      if (l.front) b.box(solid, m, 0.35, l.front[1] * CELL - 0.5, l.w - 0.3, 0.16, G + 1.3 + (l.front[1] * CELL - 0.5) / 2, 0, l.front[0])
      const n = name++; show(flat, m, l.w - 0.3, 1.5, n, 1, 16, g => g.rotateY(Math.PI / 2).translate(0.74, G + 0.6, 0)); b.box(solid, m, 0.6, 1.6, l.w - 0.2, 0.4, G + 0.6, 0, 0x55565a)
      if (l.columns) for (let z = -l.w / 2 + 1; z <= l.w / 2 - 0.9; z += (l.w - 2) / 3) b.add(solid, new THREE.CylinderGeometry(0.62, 0.62, G, 20).translate(0, G / 2, z), m, l.columns)
      if (l.banner) { const i = ['portrait', 'pink', 'sale', 'scroll'].indexOf(l.banner), thin = l.banner === 'scroll', h = thin ? 13 : 9, w = thin ? 3 : 5.6, y = Math.min(top - h / 2 - 0.8, G + 4 + h / 2); show(banners, m, w, h, i, 4, 1, g => g.rotateY(Math.PI / 2).translate(0.75, y, 0)); b.box(solid, m, 0.5, h + 0.2, w + 0.2, 0.45, y, 0, 0x6b6c6e) }
      // Nearest the runner first, so each is read before the next one hides it
      l.up.forEach((_, i) => {
        const id = sign++, len = words[id][0].length, h = len * 1.15 + 0.6, w = 1.35, z = near + (k > 0 ? 1 : -1) * (0.5 + i * (l.w - 1) / l.up.length), y = G + 1.9 + h / 2 + (i % 2) * 2.2, x = 0.6 + w / 2
        for (const f of [1, -1]) show(upright, m, w, h, id, COLS, ROWS, g => { if (f < 0) g.rotateY(Math.PI); g.translate(x, y, z + f * 0.15) }); b.box(solid, m, w + 0.06, h + 0.06, 0.27, x, y, z, 0x6f7072); for (const u of [-0.35, 0.35]) b.box(solid, m, 0.7, 0.08, 0.08, 0.3, y + u * h, z, 0x55565a)
      })
      s += l.w
    }
  }
  row(LEFT, -1, M.chongqing + 2); row(RIGHT, 1, M.chongqing + 2)
}

import * as THREE from 'three'
import { place } from '../course'
import { at, canvasTexture, metal, solid } from './batch'
import { building, CELL } from './kit'
import { FONT } from './props'
import type { Site } from './site'

/** One upright or flat sign: the words, ground and ink. */
export type Sign = [string, string, string]
export interface Lot {
  w: number; floors: number; style: number; tint: number
  /** colour of the cladding over the lower floors, and how many floors it covers */ front?: [number, number]
  /** shop name across the front; without one it is flats or offices, with no shops below */ name?: Sign
  /** signs hung out over the pavement, from the bottom up */ up?: Sign[]
  /** a banner covering the upper wall */ banner?: 'portrait' | 'pink' | 'sale' | 'scroll'
  /** heavy round columns along the pavement */ columns?: number
  /** colour of upright ribs running the full height */ ribs?: number
  /** a round tower standing on a square base */ round?: boolean
}

const write = (g: CanvasRenderingContext2D, size: number, ink: string) => { g.fillStyle = ink; g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle' }
const lit = (map: THREE.Texture) => new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.22, roughness: 0.5, vertexColors: true })
/** What can hang down an upper wall, four side by side. */
const banners = lit(canvasTexture(1024, 512, g => {
  let k = g.createLinearGradient(0, 0, 0, 512); k.addColorStop(0, '#dcdad6'); k.addColorStop(1, '#8e8c8a'); g.fillStyle = k; g.fillRect(0, 0, 256, 512) // a faded portrait, no one in particular
  g.fillStyle = '#4a4644'; g.beginPath(); g.ellipse(128, 190, 92, 120, 0, 0, 7); g.fill(); g.fillStyle = '#e9e2da'; g.beginPath(); g.ellipse(128, 205, 60, 84, 0, 0, 7); g.fill(); g.fillStyle = '#77706c'; g.fillRect(40, 340, 176, 172); g.fillStyle = '#3d3937'; g.fillRect(90, 190, 26, 6); g.fillRect(140, 190, 26, 6)
  k = g.createLinearGradient(256, 0, 512, 512); k.addColorStop(0, '#f07db4'); k.addColorStop(1, '#c43d86'); g.fillStyle = k; g.fillRect(256, 0, 256, 512); write(g, 92, '#fff'); g.fillText('春裝', 384, 170); g.fillText('上市', 384, 290)
  g.fillStyle = '#f4f2ec'; g.fillRect(512, 0, 256, 512); write(g, 210, '#c2231c'); g.fillText('售', 640, 190); write(g, 62, '#c2231c'); g.fillText('店面出售', 640, 390)
  g.fillStyle = '#eeece4'; g.fillRect(768, 0, 256, 512); write(g, 100, '#2b2b2b'); [...'山水書畫'].forEach((c, i) => g.fillText(c, 896, 70 + i * 122))
}))
/** A street built house by house. Lots are laid end to end from `from`; those that would stand on a crossing or on reserved ground are left out. */
export function shopfronts(q: Site, left: Lot[], right: Lot[], from: number, o: { to: number; d: number; depth: number; gaps?: number[]; check?: boolean }) {
  const b = q.still, words: Sign[] = [], names: Sign[] = []
  const index = new Map<Lot, { name: number; sign: number }>()
  for (const l of [...left, ...right]) { index.set(l, { name: names.length, sign: words.length }); words.push(...(l.up ?? [])); if (l.name) names.push(l.name) }
  const ROWS = Math.max(1, Math.ceil(words.length / 16)), COLS = Math.max(1, Math.ceil(words.length / ROWS)), N = Math.max(1, names.length)
  const upright = lit(canvasTexture(COLS * 128, ROWS * 512, g => words.forEach(([w, bg, ink], i) => {
    const x = (i % COLS) * 128, y = Math.floor(i / COLS) * 512, h = Math.min(118, 470 / w.length); g.fillStyle = bg; g.fillRect(x, y, 128, 512); g.strokeStyle = ink; g.lineWidth = 5; g.strokeRect(x + 8, y + 8, 112, 496)
    write(g, Math.min(h * 0.94, 98), ink); [...w].forEach((c, k) => g.fillText(c, x + 64, y + 258 + (k - (w.length - 1) / 2) * h))
  })))
  const flat = lit(canvasTexture(1024, N * 128, g => names.forEach(([w, bg, ink], i) => { const y = i * 128; g.fillStyle = bg; g.fillRect(0, y, 1024, 128); write(g, 92, ink); g.fillText([...w].join(' '), 512, y + 68, 900) })))
  const show = (mat: THREE.Material, m: THREE.Matrix4, w: number, h: number, i: number, cols: number, rows: number, put: (g: THREE.BufferGeometry) => void) => {
    const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let j = 0; j < 4; j++) u.setXY(j, ((i % cols) + u.getX(j)) / cols, 1 - (Math.floor(i / cols) + 1 - u.getY(j)) / rows); put(g); b.add(mat, g, m)
  }
  const row = (lots: Lot[], k: number, from: number) => {
    let s = from
    for (const l of lots) {
      const gap = (o.gaps ?? []).find(g => g > s - 8 && g < s + l.w + 8); if (gap) s = gap + 8.5
      if (s + l.w > o.to) return
      const c = place(s + l.w / 2, k * (o.d + o.depth / 2)), { name: n, sign: id0 } = index.get(l)!
      if (o.check && !q.free(c.x, c.z, o.d - 0.8)) { s += l.w; continue }
      const p = place(s + l.w / 2, k * o.d), m = at(p.x, 0, p.z, p.heading + (k > 0 ? 0 : Math.PI)), G = 4.4, top = G + l.floors * CELL, near = -k * l.w / 2
      if (l.round) {
        const R = Math.min(l.w, o.depth) / 2 - 0.3, h = l.floors * CELL; b.box(solid, m, o.depth, G + 3, l.w - 0.2, -o.depth / 2, (G + 3) / 2, 0, 0x8a8c8e); b.box(metal, m, 0.3, 3.6, l.w - 2, 0.05, 2.1, 0, 0x27323a); b.box(solid, m, 2.4, 0.3, l.w - 1, 1.1, 4.3, 0, 0x6f7478)
        b.add(solid, new THREE.CylinderGeometry(R, R, h, 40).translate(-o.depth / 2, G + 3 + h / 2, 0), m, l.tint); for (let i = 0; i < l.floors; i++) b.add(metal, new THREE.CylinderGeometry(R + 0.12, R + 0.12, CELL * 0.5, 40, 1, true).translate(-o.depth / 2, G + 3 + (i + 0.55) * CELL, 0), m, 0x2f3b44)
        b.add(solid, new THREE.CylinderGeometry(R * 0.6, R, 2.6, 40).translate(-o.depth / 2, G + 4.3 + h, 0), m, l.tint)
      } else building(b, m, l.w - 0.2, o.depth, l.floors, l.style, l.name ? 0.12 : 0, !!l.name, l.tint)
      if (l.ribs !== undefined) { const n = Math.round(l.w / 2.4); for (let i = 0; i <= n; i++) b.box(solid, m, 0.55, top - 0.4, 0.5, 0.25, (top - 0.4) / 2, (i / n - 0.5) * (l.w - 0.8), l.ribs) }
      const ns = Math.abs(Math.cos(p.heading)) > 0.7; q.reserve(c.x, c.z, (ns ? o.depth : l.w) / 2, (ns ? l.w : o.depth) / 2)
      if (l.front) b.box(solid, m, 0.35, l.front[1] * CELL - 0.5, l.w - 0.3, 0.16, G + 1.3 + (l.front[1] * CELL - 0.5) / 2, 0, l.front[0])
      if (l.name) { show(flat, m, l.w - 0.3, 1.5, n, 1, N, g => g.rotateY(Math.PI / 2).translate(1.1, G + 0.6, 0)); b.box(solid, m, 1, 1.6, l.w - 0.2, 0.57, G + 0.6, 0, 0x55565a) }
      if (l.columns) for (let z = -l.w / 2 + 1; z <= l.w / 2 - 0.9; z += (l.w - 2) / 3) b.add(solid, new THREE.CylinderGeometry(0.62, 0.62, G, 20).translate(0, G / 2, z), m, l.columns)
      if (l.banner) { const i = ['portrait', 'pink', 'sale', 'scroll'].indexOf(l.banner), thin = l.banner === 'scroll', h = thin ? 13 : 9, w = thin ? 3 : 5.6, y = Math.min(top - h / 2 - 0.8, G + 4 + h / 2); show(banners, m, w, h, i, 4, 1, g => g.rotateY(Math.PI / 2).translate(0.75, y, 0)); b.box(solid, m, 0.5, h + 0.2, w + 0.2, 0.45, y, 0, 0x6b6c6e) }
      // Nearest the runner first, so each is read before the next one hides it
      l.up?.forEach((_, i) => {
        const id = id0 + i, len = words[id][0].length, h = len * 1.15 + 0.6, w = 1.35, z = near + (k > 0 ? 1 : -1) * (0.5 + i * (l.w - 1) / l.up!.length), y = G + 1.9 + h / 2 + (i % 2) * 2.2, x = 0.6 + w / 2
        for (const f of [1, -1]) show(upright, m, w, h, id, COLS, ROWS, g => { if (f < 0) g.rotateY(Math.PI); g.translate(x, y, z + f * 0.15) }); b.box(solid, m, w + 0.06, h + 0.06, 0.27, x, y, z, 0x6f7072); for (const u of [-0.35, 0.35]) b.box(solid, m, 0.7, 0.08, 0.08, 0.3, y + u * h, z, 0x55565a)
      })
      s += l.w
    }
  }
  row(left, -1, from); row(right, 1, from)
}

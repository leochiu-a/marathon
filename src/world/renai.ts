import * as THREE from 'three'
import { MARK, place, RING_S, ringCentre } from '../course'
import { at, type Batch, canvasTexture, solid } from './batch'
import { building, CELL, facades, roof, scaffold, TILE } from './kit'
import { CROSSINGS, grass, ribbon } from './road'
import { shopfronts } from './shopfronts'
import type { Site } from './site'
import { house, RENAI_EAST, RENAI_WEST, sunshades } from './west'

/** Buildings and landmarks along 仁愛路. */
export function renaiCity(q: Site) {
  const b = q.still, far = MARK.memorial, o = { d: 25.2, depth: 16, gaps: CROSSINGS, check: true }
  q.reserve(ringCentre.x, ringCentre.z, 46, 46); q.reserve(place(130, 92).x, -92, 46, 60)
  shopfronts(q, RENAI_EAST.left, RENAI_EAST.right, 14, { ...o, to: RING_S - 50 }); shopfronts(q, RENAI_WEST.left, RENAI_WEST.right, RING_S + 58, { ...o, to: far - 78 })
  { // The last stretch: offices with deep sunshades, then a grey stone ministry behind the trees
    const m = house(q, far - 76, -1, 25.2, 26, 16, 8, 3, 0xe8dfcc); sunshades(b, m, 26, 8)
    const n = house(q, far - 48, -1, 26, 24, 16, 7, 4, 0xc2b4a4); for (let z = -10.5; z < 11; z += 3.5) b.box(solid, n, 0.8, 7 * CELL + 3, 1, 0.3, (7 * CELL + 3) / 2 + 1, z, 0xa89a8a); b.box(solid, n, 1.4, 1.2, 24, 0.4, 7 * CELL + 4.4, 0, 0xb4a696)
  }
  for (const [a, z] of [[-40, -9], [9, 40]]) b.add(grass, ribbon(RING_S + a, RING_S + z, 10, 17.5, 0.1), null) // planted islands on its outer side
  ring(q)
  // Roads that lead away between the houses stay open
  for (const s of CROSSINGS) q.reserve(place(s, 0).x, 0, 7.5, 280)
  const x = place(far, 0).x; q.reserve(ringCentre.x, 0, 16, 300); q.reserve(x - 62, 0, 70, 46); q.reserve(x - 260, 0, 200, 40); q.reserve(150, -120, 78, 34); q.reserve(place(150, 215).x, -215, 74, 74)
  scaffold(b, at(place(506, 0).x, 0, -62), 18, 66, 18); q.reserve(place(506, 0).x, -62, 10, 10)
  q.blocks({ from: 0, to: far, near: 50, far: 175, share: 0.74, only: (u, v) => v < 0 || u > x + 130 })
  landmarks(b)
}

/** What stands around 仁愛圓環, by bearing from its centre: 180 is where the race leaves, 270 its northern side. */
function ring(q: Site) {
  const b = q.still, spot = (deg: number, R: number) => { const t = deg * Math.PI / 180, x = ringCentre.x + Math.cos(t) * R, z = ringCentre.z + Math.sin(t) * R; q.reserve(x, z, 14, 14); return at(x, 0, z, Math.PI - t) }
  const wrap = (g: THREE.BufferGeometry, w: number, h: number) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / TILE, u.getY(i) * h / TILE); return g }
  { // Bronze glass bowed towards the island, in a pale stone frame, with a blue banner down one edge
    const m = spot(143, 62), R = 26, a = 0.62, H = 38, bow = (r: number, h: number, y: number, open: boolean) => new THREE.CylinderGeometry(r, r, h, 28, 1, open, Math.PI / 2 - a, a * 2).translate(-R, y + h / 2, 0), C = 0xdcc4a6
    b.add(facades[2], wrap(bow(R, H - 10, 7, true), R * a * 2, H - 10), m, 0xd89a58); for (const [h, y] of [[7, 0], [3, H - 3]]) b.add(solid, bow(R + 0.5, h, y, false), m, y ? C : 0x4a3a30)
    for (let f = 0; f < 8; f++) b.add(solid, bow(R + 0.12, 0.3, 7 + f * CELL, true), m, 0x7a5636)
    b.box(solid, m, 13, H, 31.5, -11.6, H / 2, 0, C); for (const z of [-15.4, 15.4]) b.box(solid, m, 4, H, 1.6, -5, H / 2, z, C)
    b.box(solid, m, 2.4, H - 8, 0.5, -2.4, H / 2 + 5, 16.4, 0x2f5fb4); b.box(solid, m, 2.4, H - 12, 0.5, -2.4, H / 2 + 3, -16.4, 0xd9692e)
  }
  { // The round tower: smooth below, rings of balconies above
    const m = spot(221, 77), disc = (r: number, h: number, y: number, c: number) => b.add(solid, new THREE.CylinderGeometry(r, r, h, 44).translate(0, y + h / 2, 0), m, c), C = 0xe0cdb0
    disc(10.4, 44, 0, 0x4c4640); b.add(facades[3], wrap(new THREE.CylinderGeometry(10.8, 10.8, 22, 44, 1, true).translate(0, 15, 0), 68, 22), m, C); disc(12, 3, 2, 0x8a7c6a)
    for (let i = 0; i < 5; i++) disc(12.4, 2.1, 25.4 + i * 3.6, C); disc(12.8, 3, 43.4, C); disc(7, 4, 46, 0xbdab90)
  }
  building(b, spot(248, 66), 27, 16, 11, 3, 0.2, true, 0xe8ccb0) // the old block of flats studded with air conditioners
  building(b, spot(296, 64), 18, 16, 10, 0, 0.2, true, 0xe6dccb); building(b, spot(318, 68), 18, 16, 12, 4, 0.2, true, 0xe4bfa8)
  scaffold(b, spot(116, 74), 16, 40, 16)
  building(b, spot(64, 64), 18, 16, 13, 2, 0.2, true, 0x8fb4d8); building(b, spot(42, 68), 18, 16, 10, 0, 0.2, true, 0xe2dccf)
}

/** Where it stands; the skyline uses this to know which way to look for it. */
export const TOWER = { x: 265, z: 300 }
/** 508 m tall at scale 1. */
export function taipei101(b: Batch, m: THREE.Matrix4, glass: THREE.Material, solid: THREE.Material) {
  const sq = (w0: number, w1: number, h: number, y: number, c: number, mat = glass) => {
      const g = new THREE.CylinderGeometry(w1 * 0.7071, w0 * 0.7071, h, 4, 1).toNonIndexed().rotateY(Math.PI / 4); g.computeVertexNormals()
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 14, (uv.getY(i) * h) / 12)
      g.translate(0, y + h / 2, 0); b.add(mat, g, m, c)
    }
    sq(66, 50, 112, 0, 0xffffff); b.box(solid, m, 53, 3, 53, 0, 113, 0, 0xa9c4bd)
    for (const [x, z] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const c = new THREE.CylinderGeometry(6.5, 6.5, 2, 24).rotateX(Math.PI / 2).rotateY(x ? Math.PI / 2 : 0).translate(x * 27, 106, z * 27); b.add(solid, c, m, 0xd8c88e) }
    for (let i = 0; i < 8; i++) {
      const y = 116 + i * 34
      sq(43, 54, 31, y, 0xffffff); sq(55, 46, 3, y + 31, 0xbcd8cf, solid)
      for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(solid, m, 5, 4, 5, x * 25, y + 29, z * 25, 0xd6e4dc)
    }
    sq(34, 34, 16, 388, 0xffffff); sq(26, 22, 22, 404, 0xe6f2ee); sq(14, 9, 18, 426, 0xd6e4dc, solid); sq(5, 1.2, 64, 444, 0xd9dfe0, solid)
    b.box(glass, m, 120, 26, 70, -70, 13, -20, 0xdfeae6)
}
function landmarks(b: Batch) {
  const glass = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.4, map: canvasTexture(256, 256, g => {
    g.fillStyle = '#5f9c97'; g.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(210,240,235,${i % 2 ? 0.2 : 0.1})`; g.fillRect(i * 32, 0, 30, 256); g.fillStyle = 'rgba(20,60,64,.5)'; g.fillRect(0, i * 32 + 24, 256, 8) }
  }) })
  taipei101(b, at(TOWER.x, 0, TOWER.z, 0.12, 0.64), glass, solid) // south of the plaza, so behind the runner's left shoulder at the start
  // City hall: broad stepped block just north-east of the start
  {
    const m = at(150, 0, -120)
    for (const [w, h, d, x, z] of [[150, 24, 60, 0, 0], [44, 42, 52, -50, 0], [44, 42, 52, 50, 0], [40, 54, 40, 0, 0]]) { b.box(facades[3], m, w, h, d, x, h / 2, z, 0xf2d9c6, TILE); b.box(solid, m, w + 1.5, 2, d + 1.5, x, h, z, 0xcbb3a2) }
  }
  // Sun Yat-sen Memorial Hall on the right: yellow swept roof over a ring of columns
  {
    const p = place(130, 92), m = at(p.x, 0, p.z, p.heading), Y = 0xe0a63a, C = 0xd9cbb8
    b.box(solid, m, 78, 2.4, 92, 0, 1.2, 0, 0xcfc5b6); b.box(solid, m, 70, 1.6, 84, 0, 3.2, 0, 0xdcd3c4); b.box(facades[3], m, 48, 17, 62, 0, 12, 0, 0xc98f74, TILE)
    for (let i = 0; i < 11; i++) for (const x of [-29, 29]) b.box(solid, m, 2, 17, 2, x, 12, -36 + i * 7.2, C)
    for (let i = 1; i < 8; i++) for (const z of [-36, 36]) b.box(solid, m, 2, 17, 2, -29 + i * 7.25, 12, z, C)
    b.box(solid, m, 62, 2.4, 78, 0, 21.4, 0, 0xc9b08e)
    const g = roof(82, 98, 15, 8, 0.3); g.translate(0, 22.4, 0); b.add(solid, g, m, Y)
    for (let i = 0; i < 9; i++) { b.box(solid, m, 0.14, 9, 0.14, 42, 4.5, -32 + i * 8, 0xe8e8e8); b.box(solid, m, 0.05, 1.5, 2.3, 42, 8, -30.8 + i * 8, [0xc8352b, 0x2f7fb8, 0xf2c230][i % 3]) }
    // Taipei Dome further back
    const q = place(150, 215), dome = new THREE.SphereGeometry(72, 48, 12, 0, 6.2832, 0, Math.PI / 2).scale(1, 0.48, 1); b.add(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.5, roughness: 0.35 }), dome, at(q.x, 8, q.z), 0xd9c7b4)
    b.add(solid, new THREE.CylinderGeometry(72, 70, 9, 48).translate(0, 4.5, 0), at(q.x, 0, q.z), 0xa9978a)
  }
}

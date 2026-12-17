import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Boxes make up most of the city, so they are stamped from one ready-made cube
const cube = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), CUBE = { p: cube.attributes.position.array, n: cube.attributes.normal.array, t: cube.attributes.uv.array }

/** Collects static geometry per material and merges it into one mesh each. */
export class Batch {
  private parts = new Map<THREE.Material, THREE.BufferGeometry[]>()
  add(mat: THREE.Material, geo: THREE.BufferGeometry, m: THREE.Matrix4 | null, color: THREE.ColorRepresentation = 0xffffff) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone()
    if (m) g.applyMatrix4(m)
    const n = g.attributes.position.count, c = new THREE.Color(color), col = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2))
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k)
    const l = this.parts.get(mat); l ? l.push(g) : this.parts.set(mat, [g])
  }
  box(mat: THREE.Material, m: THREE.Matrix4, w: number, h: number, d: number, x: number, y: number, z: number, color?: THREE.ColorRepresentation, uv?: number) {
    const g = new THREE.BufferGeometry(), p = new Float32Array(CUBE.p.length), t = new Float32Array(CUBE.t)
    for (let i = 0, k = 0; i < p.length; i += 3, k += 2) {
      const X = CUBE.p[i] * w, Y = CUBE.p[i + 1] * h, Z = CUBE.p[i + 2] * d; p[i] = X + x; p[i + 1] = Y + y; p[i + 2] = Z + z
      if (uv) { t[k] = (Math.abs(CUBE.n[i]) > 0.5 ? Z + d / 2 : X + w / 2) / uv; t[k + 1] = (Y + h / 2) / uv }
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(CUBE.n), 3)); g.setAttribute('uv', new THREE.BufferAttribute(t, 2))
    this.add(mat, g, m, color)
  }
  build(o: { cast?: boolean; receive?: boolean } = {}) {
    const group = new THREE.Group()
    for (const [mat, l] of this.parts) {
      const mesh = new THREE.Mesh(mergeGeometries(l), mat)
      mesh.castShadow = !!o.cast; mesh.receiveShadow = o.receive ?? true; group.add(mesh)
    }
    return group
  }
}
export const solid = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 })
export const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.55 })
export const glow = new THREE.MeshBasicMaterial({ vertexColors: true })

export const at = (x: number, y: number, z: number, heading = 0, scale = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), heading), new THREE.Vector3(scale, scale, scale))

export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** A level sheet, textured every uv metres. */
export const flat = (w: number, d: number, uv = 8) => { const g = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), t = g.attributes.uv; for (let i = 0; i < 4; i++) t.setXY(i, t.getX(i) * w / uv, t.getY(i) * d / uv); return g }
/** Beam between two points. */
export const beam = (b: Batch, mat: THREE.Material, p: THREE.Vector3, q: THREE.Vector3, r: number, color: number) => { const d = q.clone().sub(p); b.add(mat, new THREE.CylinderGeometry(r, r, d.length(), 7), new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), color) }
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

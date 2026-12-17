import * as THREE from 'three'

// Boxes make up most of the city, so they are all stamped with one cube, cut to size each time
const cube = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), CUBE = { p: cube.attributes.position.array.slice(), n: cube.attributes.normal.array, t: cube.attributes.uv.array.slice() }

/** The graphics card keeps its own copy of a shape that never changes, so ours can go once it has been handed over. */
function release(this: THREE.BufferAttribute) { (this as { array: unknown }).array = null }

const v = new THREE.Vector3(), turn = new THREE.Matrix3(), tint = new THREE.Color()
/** Loose triangles laid end to end. The arrays double as they fill, so thousands of small parts leave no litter behind. */
class Sheet {
  private n = 0; private p = new Float32Array(768); private nor = new Float32Array(768); private uv = new Float32Array(512); private col = new Float32Array(768)
  private room(n: number) {
    let size = this.p.length / 3; if (this.n + n <= size) return; while (size < this.n + n) size *= 2
    const grow = (a: Float32Array, each: number) => { const q = new Float32Array(size * each); q.set(a.subarray(0, this.n * each)); return q }
    this.p = grow(this.p, 3); this.nor = grow(this.nor, 3); this.uv = grow(this.uv, 2); this.col = grow(this.col, 3)
  }
  add(g: THREE.BufferGeometry, m: THREE.Matrix4 | null, color: THREE.ColorRepresentation) {
    const { position, normal, uv } = g.attributes, index = g.index, n = (index ?? position).count; this.room(n); tint.set(color); if (m) turn.getNormalMatrix(m)
    for (let i = 0; i < n; i++, this.n++) {
      const from = index ? index.getX(i) : i, k = this.n * 3
      v.fromBufferAttribute(position, from); if (m) v.applyMatrix4(m); v.toArray(this.p, k)
      v.fromBufferAttribute(normal, from); if (m) v.applyNormalMatrix(turn); v.toArray(this.nor, k)
      if (uv) { this.uv[this.n * 2] = uv.getX(from); this.uv[this.n * 2 + 1] = uv.getY(from) }
      tint.toArray(this.col, k)
    }
  }
  geometry() {
    const g = new THREE.BufferGeometry(), put = (name: string, a: Float32Array, each: number) => g.setAttribute(name, new THREE.BufferAttribute(a.subarray(0, this.n * each), each).onUpload(release))
    put('position', this.p, 3); put('normal', this.nor, 3); put('uv', this.uv, 2); put('color', this.col, 3); g.computeBoundingSphere(); return g
  }
}

/** Collects static geometry per material and merges it into one mesh each. */
export class Batch {
  private sheets = new Map<THREE.Material, Sheet>()
  add(mat: THREE.Material, geo: THREE.BufferGeometry, m: THREE.Matrix4 | null, color: THREE.ColorRepresentation = 0xffffff) {
    let q = this.sheets.get(mat); if (!q) this.sheets.set(mat, q = new Sheet()); q.add(geo, m, color)
  }
  box(mat: THREE.Material, m: THREE.Matrix4, w: number, h: number, d: number, x: number, y: number, z: number, color?: THREE.ColorRepresentation, uv?: number) {
    const p = cube.attributes.position.array, t = cube.attributes.uv.array
    for (let i = 0, k = 0; i < p.length; i += 3, k += 2) {
      const X = CUBE.p[i] * w, Y = CUBE.p[i + 1] * h, Z = CUBE.p[i + 2] * d; p[i] = X + x; p[i + 1] = Y + y; p[i + 2] = Z + z
      t[k] = uv ? (Math.abs(CUBE.n[i]) > 0.5 ? Z + d / 2 : X + w / 2) / uv : CUBE.t[k]; t[k + 1] = uv ? (Y + h / 2) / uv : CUBE.t[k + 1]
    }
    this.add(mat, cube, m, color)
  }
  build(o: { cast?: boolean; receive?: boolean } = {}) {
    const group = new THREE.Group()
    for (const [mat, q] of this.sheets) {
      const mesh = new THREE.Mesh(q.geometry(), mat)
      mesh.castShadow = !!o.cast; mesh.receiveShadow = o.receive ?? true; group.add(mesh)
    }
    this.sheets.clear(); return group
  }
}
export const solid = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 })
export const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.55 })
export const glow = new THREE.MeshBasicMaterial({ vertexColors: true })

export const at = (x: number, y: number, z: number, heading = 0, scale = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), heading), new THREE.Vector3(scale, scale, scale))

/** Textures drawn while the game loads are worn by every race. Once this is set, they belong to the race being laid out and go with it. */
export const drawing = { forRace: false }
/** Draws a texture. Its canvas is emptied as soon as the graphics card has the picture: Safari holds several copies of every canvas. */
export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.userData.ofRace = drawing.forRace; t.onUpdate = () => { c.width = c.height = 0 }
  return t
}

/** A level sheet, textured every uv metres. */
export const flat = (w: number, d: number, uv = 8) => { const g = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), t = g.attributes.uv; for (let i = 0; i < 4; i++) t.setXY(i, t.getX(i) * w / uv, t.getY(i) * d / uv); return g }
/** Beam between two points. */
export const beam = (b: Batch, mat: THREE.Material, p: THREE.Vector3, q: THREE.Vector3, r: number, color: number) => { const d = q.clone().sub(p); b.add(mat, new THREE.CylinderGeometry(r, r, d.length(), 7), new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), color) }
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

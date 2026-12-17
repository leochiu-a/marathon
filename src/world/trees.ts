import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { place, ringCentre } from '../course'
import { rng, type Rng } from '../rng'
import { inMedian } from './road'

const wind = { uTime: { value: 0 } }
export const tickWind = (t: number) => { wind.uTime.value = t }

function foliageMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: THREE.DoubleSide })
  const sway = (s: THREE.WebGLProgramParametersWithUniforms) => {
    Object.assign(s.uniforms, wind)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', `vec3 transformed = position;
      vec3 root = (instanceMatrix*vec4(0.,0.,0.,1.)).xyz; float w = smoothstep(2.5, 9., position.y);
      transformed.xz += w*(vec2(sin(uTime*.9 + root.x*.2), cos(uTime*.7 + root.z*.2))*.09 + .035*sin(uTime*3.1 + position.x*2.3 + position.zy*1.7));`)
  }
  m.onBeforeCompile = s => {
    sway(s)
    // Keep leaf shading round and soft regardless of which way a leaf faces; let some sun through.
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb*vec3(.5,.42,.12)*.22;')
  }
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); d.onBeforeCompile = sway
  return { m, d }
}

const tmp = new THREE.Color()
function paint(g: THREE.BufferGeometry, f: (x: number, y: number, z: number) => number) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) { tmp.set(f(p.getX(i), p.getY(i), p.getZ(i))); c.set([tmp.r, tmp.g, tmp.b], i * 3) }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g
}
const tube = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, seg = 7) => {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), seg, 1).toNonIndexed()
  g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)))
  return g
}

/** A cloud of small leaves shaded as if it were a ball. */
function leafBall(r: Rng, centre: THREE.Vector3, rad: THREE.Vector3, count: number, size: number, shades: number[], mid: THREE.Vector3) {
  const pos: number[] = [], nor: number[] = [], col: number[] = []
  const n = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Vector3()
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count, a = i * 2.39996 + r.range(-0.3, 0.3), k = Math.sqrt(1 - y * y)
    n.set(Math.cos(a) * k, y, Math.sin(a) * k)
    p.copy(n).multiply(rad).multiplyScalar(r.range(0.84, 1.08)).add(centre)
    const round = p.clone().sub(mid).normalize().lerp(n, 0.55).normalize()
    q.set(r.range(-1, 1), r.range(-1, 1), r.range(-1, 1)).multiplyScalar(0.75).add(n).normalize()
    u.set(r.range(-1, 1), r.range(-1, 1), r.range(-1, 1)).cross(q).normalize(); v.crossVectors(q, u)
    const s = size * r.range(0.7, 1.3)
    const A = p.clone().addScaledVector(u, -s), B = p.clone().addScaledVector(v, -s * 0.55), C = p.clone().addScaledVector(u, s), D = p.clone().addScaledVector(v, s * 0.55)
    tmp.set(r.pick(shades)).multiplyScalar(0.72 + 0.34 * (n.y * 0.5 + 0.5) + r.range(-0.06, 0.06))
    for (const w of [A, B, C, A, C, D]) { pos.push(w.x, w.y, w.z); nor.push(round.x, round.y, round.z); col.push(tmp.r, tmp.g, tmp.b) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  return g
}

function camphor(seed: number) {
  const r = rng(seed), parts: THREE.BufferGeometry[] = [], bark = (_x: number, y: number) => y > 3 ? 0x6b5342 : 0x5b4638
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), fork = V(r.range(-0.2, 0.2), 3.1, r.range(-0.2, 0.2)), mid = V(0, 6.2, 0)
  const wood = [tube(V(0, 0, 0), V(0.02, 0.5, 0), 0.4, 0.27, 9), tube(V(0.02, 0.5, 0), fork, 0.27, 0.2, 9)]
  const shades = [0x5f8a36, 0x6f9a3e, 0x4f7a33, 0x84a848, 0x587f30]
  const n = 7
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * 6.283 + r.range(-0.3, 0.3), out = i === n ? 0.2 : r.range(1.5, 2.5), y = i === n ? 7.9 : r.range(4.9, 7.1), c = V(Math.cos(a) * out, y, Math.sin(a) * out)
    wood.push(tube(fork, c, 0.12, 0.04, 5))
    const rad = V(r.range(1.35, 1.85), r.range(1, 1.35), r.range(1.35, 1.85))
    const core = new THREE.IcosahedronGeometry(1, 1).toNonIndexed(); core.deleteAttribute('uv'); core.scale(rad.x * 0.8, rad.y * 0.8, rad.z * 0.8).translate(c.x, c.y, c.z)
    parts.push(paint(core, () => 0x39542a), leafBall(r, c, rad, 170, 0.27, shades, mid))
  }
  for (const w of wood) { w.deleteAttribute('uv'); parts.push(paint(w, bark)) }
  return mergeGeometries(parts)
}

function palm(seed: number) {
  const r = rng(seed), parts: THREE.BufferGeometry[] = [], H = 8.6
  const prof = [[0, 0.36], [0.3, 0.3], [2, 0.27], [4.2, 0.31], [6.4, 0.25], [H, 0.19]]
  const trunk = new THREE.LatheGeometry(prof.map(([y, x]) => new THREE.Vector2(x, y)), 10).toNonIndexed()
  const shaft = new THREE.LatheGeometry([[H, 0.2], [H + 0.5, 0.21], [H + 1.35, 0.1]].map(([y, x]) => new THREE.Vector2(x, y)), 10).toNonIndexed()
  for (const [g, c] of [[trunk, 0xb8ab9b], [shaft, 0x86a04c]] as const) { g.deleteAttribute('uv'); parts.push(paint(g, (_x, y) => y < 8.5 && Math.floor(y * 2.4) % 2 ? 0xa99c8c : c)) }
  const pos: number[] = [], nor: number[] = [], col: number[] = []
  for (let f = 0; f < 15; f++) {
    const a = f * 2.4 + r.range(-0.2, 0.2), rise = r.range(0.35, 1.25), L = r.range(2.9, 3.7), dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), side = new THREE.Vector3(-dir.z, 0, dir.x)
    const spine = (t: number) => new THREE.Vector3(0, H + 1.2, 0).addScaledVector(dir, L * (t - 0.12 * t * t)).add(new THREE.Vector3(0, L * (rise * t - (0.55 + rise * 0.62) * t * t), 0))
    const N = 17
    for (let i = 1; i <= N; i++) for (const k of [-1, 1]) {
      const t = i / N, p = spine(t), q = spine(Math.min(1, t + 0.04)), len = (0.85 * Math.sin(Math.PI * (0.12 + 0.82 * t)) + 0.1)
      const tip = p.clone().addScaledVector(side, k * len * 0.86).addScaledVector(dir, len * 0.42).add(new THREE.Vector3(0, -len * 0.42, 0))
      tmp.set(r.pick([0x6f9a3e, 0x5d8a38, 0x86ab48])).multiplyScalar(0.8 + 0.35 * rise)
      const up = new THREE.Vector3(dir.x * 0.3 + side.x * k * 0.4, 0.85, dir.z * 0.3 + side.z * k * 0.4).normalize()
      for (const w of [p, q, tip]) { pos.push(w.x, w.y, w.z); nor.push(up.x, up.y, up.z); col.push(tmp.r, tmp.g, tmp.b) }
    }
    for (let i = 0; i < 6; i++) { const g = tube(spine(i / 6), spine((i + 1) / 6), 0.035, 0.028, 4); g.deleteAttribute('uv'); parts.push(paint(g, () => 0x7c9447)) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  parts.push(g)
  return mergeGeometries(parts)
}
function shrub() {
  const r = rng(77), c = new THREE.Vector3(0, 0.3, 0), rad = new THREE.Vector3(0.75, 0.5, 0.75)
  const core = new THREE.IcosahedronGeometry(1, 1).toNonIndexed(); core.deleteAttribute('uv'); core.scale(0.6, 0.4, 0.6).translate(0, 0.28, 0)
  return mergeGeometries([paint(core, () => 0x35502a), leafBall(r, c, rad, 130, 0.12, [0x5d8737, 0x4b7430, 0x78a043, 0x8ab04d], new THREE.Vector3(0, 0, 0))])
}

interface Spot { x: number; y: number; z: number; k: number }
let shapes: { camphor: THREE.BufferGeometry[]; palm: THREE.BufferGeometry[]; shrub: THREE.BufferGeometry[]; m: THREE.Material; d: THREE.Material } | null = null

/** Collects planting positions, then draws them instanced in chunks so off-screen trees are culled. */
export class Grove {
  private spots = { camphor: [[], [], []] as Spot[][], palm: [[], []] as Spot[][], shrub: [[]] as Spot[][] }
  constructor(private r: Rng) {}
  add(kind: 'camphor' | 'palm' | 'shrub', p: { x: number; y?: number; z: number }, k = 1, y = 0) { this.r.pick(this.spots[kind]).push({ x: p.x, y: (p.y ?? 0) + y, z: p.z, k }) }
  build() {
    const { m, d } = foliage(), r = this.r, group = new THREE.Group(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0)
    shapes ??= { camphor: [100, 101, 102].map(camphor), palm: [200, 201].map(palm), shrub: [shrub()], m, d }
    for (const kind of ['camphor', 'palm', 'shrub'] as const) this.spots[kind].forEach((l, i) => {
      const chunks = new Map<string, Spot[]>()
      for (const p of l) { const c = `${Math.floor(p.x / 90)},${Math.floor(p.z / 90)}`, q = chunks.get(c); q ? q.push(p) : chunks.set(c, [p]) }
      for (const c of chunks.values()) {
        const mesh = new THREE.InstancedMesh(shapes![kind][i], shapes!.m, c.length); mesh.customDepthMaterial = shapes!.d; mesh.castShadow = kind !== 'shrub'; mesh.receiveShadow = true
        c.forEach((p, j) => mesh.setMatrixAt(j, M.compose(new THREE.Vector3(p.x, p.y, p.z), Q.setFromAxisAngle(up, r.range(0, 6.28)), new THREE.Vector3(p.k, p.k * r.range(0.94, 1.08), p.k))))
        mesh.computeBoundingSphere(); group.add(mesh)
      }
    })
    return group
  }
}
const foliage = () => shapes ?? foliageMaterial()

export function renaiTrees() {
  const r = rng(21), g = new Grove(r)
  for (let s = 14; s < 588; s += 7.2) {
    if (!inMedian(s - 2) || !inMedian(s + 2)) continue
    const i = Math.round(s / 7.2)
    for (const k of [-1, 1]) {
      // Royal palms lead the way out of the plaza, then camphors close in overhead.
      g.add(s < 200 || i % 3 === 0 ? 'palm' : 'camphor', place(s + r.range(-0.6, 0.6), k * 10.9), r.range(0.95, 1.2))
      if (s < 200 && i % 2 === 0) g.add('camphor', place(s + 3.6, k * 22.6), r.range(0.75, 0.95))
      for (let q = 0; q < 7.2; q += 1.15) if (inMedian(s + q)) g.add('shrub', place(s + q, k * (11.7 + r.range(-0.15, 0.15))), r.range(0.75, 1.1), 0.14)
    }
  }
  for (let s = 205; s < 580; s += 13) if (inMedian(s)) for (const k of [-1, 1]) g.add('camphor', place(s, k * 22.6), r.range(0.75, 0.95))
  for (let s = -150; s < 4; s += 12) for (const k of [-1, 1]) for (const d of [15, 27]) g.add('camphor', place(s + d * 0.2, k * d), r.range(0.85, 1.15))
  for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.283, q = i % 2 ? 12 : 16.5; g.add('camphor', { x: ringCentre.x + Math.cos(a) * q, z: ringCentre.z + Math.sin(a) * q }, r.range(0.75, 1)) }
  for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.283; g.add('shrub', { x: ringCentre.x + Math.cos(a) * 20.4, z: ringCentre.z + Math.sin(a) * 20.4 }, 1, 0.18) }
  return g.build()
}

import * as THREE from 'three'
import { QUALITY } from '../device'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { clearance, place, RING_S, ringCentre } from '../course'
import { rng, type Rng } from '../rng'
import { castAs } from '../shade'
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
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb*vec3(.4,.4,.2)*.16;')
  }
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); d.onBeforeCompile = sway
  return { m, d }
}

/** Corners share their points wherever they can, so that swaying a tree costs less; shapes that cannot are listed corner by corner. */
const inOrder = (g: THREE.BufferGeometry) => g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))

const tmp = new THREE.Color()
function paint(g: THREE.BufferGeometry, f: (x: number, y: number, z: number) => number) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) { tmp.set(f(p.getX(i), p.getY(i), p.getZ(i))); c.set([tmp.r, tmp.g, tmp.b], i * 3) }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g
}
const tube = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, seg = 7) => {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), seg, 1)
  g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)))
  return g
}

/** A cloud of small leaves shaded as if it were a ball. */
function leafBall(r: Rng, centre: THREE.Vector3, rad: THREE.Vector3, count: number, size: number, shades: number[], mid: THREE.Vector3) {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], index: number[] = []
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
    for (const k of [0, 1, 2, 0, 2, 3]) index.push(i * 4 + k)
    for (const w of [A, B, C, D]) { pos.push(w.x, w.y, w.z); nor.push(round.x, round.y, round.z); col.push(tmp.r, tmp.g, tmp.b) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(index)
  return g
}

/** Where the detail of a planting drops: metres from the camera to the middle of its 90 m chunk. */
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
/** The parts of a broad-leaved tree: wooden limbs and the clumps of leaves they carry. */
function timber(seed: number, near: boolean, look: { wood: number; core: number; shades: number[]; /** leaves per clump, up close */ leaves: number; mid: THREE.Vector3 }) {
  const r = rng(seed), leaf = rng(seed + 50), parts: THREE.BufferGeometry[] = [], sides = near ? 7 : 4
  return {
    r, parts,
    limb(a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, seg = sides) { const w = tube(a, b, r0, r1, seg); w.deleteAttribute('uv'); parts.push(paint(w, () => look.wood)) },
    twig(a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number) { this.limb(a, b, r0, r1, near ? 5 : 3) },
    /** solid: how much of the clump its dark heart fills. */
    clump(c: THREE.Vector3, x: number, y: number, solid = 0.74) {
      const rad = V(x, y, x * r.range(0.85, 1.15)), core = new THREE.IcosahedronGeometry(1, near ? 1 : 0); core.deleteAttribute('uv'); inOrder(core).scale(rad.x * solid, rad.y * solid * 0.95, rad.z * solid).translate(c.x, c.y, c.z)
      parts.push(paint(core, () => look.core), leafBall(leaf, c, rad, near ? look.leaves : Math.round(look.leaves * 0.22), near ? 0.25 : 0.56, look.shades, look.mid))
    },
  }
}
const spoke = (a: number) => (u: number, y: number, turn = 0) => V(Math.cos(a + turn) * u, y, Math.sin(a + turn) * u)

/** A street tree as they grow in Taipei: dark sinuous stems forking low, and a high loose crown with sky showing through it. */
function camphor(seed: number, near: boolean) {
  const t = timber(seed, near, { wood: 0x352d27, core: 0x293a22, shades: [0x41563a, 0x4b6140, 0x384b32, 0x5a6f48, 0x31432d, 0x66774e], leaves: 120, mid: V(0, 7.6, 0) }), { r } = t
  const fork = V(r.range(-0.15, 0.15), r.range(1.5, 2.6), r.range(-0.15, 0.15)); t.limb(V(0, 0, 0), V(0, 0.5, 0), 0.42, 0.28); t.limb(V(0, 0.5, 0), fork, 0.28, 0.23)
  for (let i = 0; i < 3; i++) {
    const out = spoke(i * 2.1 + r.range(-0.4, 0.4)), knee = out(r.range(0.5, 0.9), r.range(3.6, 4.4), r.range(-0.5, 0.5)), top = out(r.range(1, 1.5), r.range(6, 7.1), r.range(-0.5, 0.5)); t.limb(fork, knee, 0.18, 0.14); t.limb(knee, top, 0.14, 0.09)
    for (const [from, u, y, turn, size] of [[knee, 3.1, 6.2, -0.5, 1.45], [top, 3, 7.7, 0.55, 1.6], [top, 1.5, 9.3, -0.3, 1.65], [top, 0.8, 10.9, 1.2, 1.3]] as const) {
      const c = out(u + r.range(-0.45, 0.45), y + r.range(-0.5, 0.5), turn + r.range(-0.25, 0.25)); t.twig(from, c, 0.085, 0.03); t.clump(c, size * r.range(0.85, 1.15), size * r.range(0.56, 0.74))
    }
  }
  return mergeGeometries(t.parts)
}

/** The banyans of 北安路 and 樂群一路: a sheaf of slim pale stems, bare to well above head height, under a tall narrow crown. Planted close they make a wall. */
function screen(seed: number, near: boolean) {
  const t = timber(seed, near, { wood: 0x6f695e, core: 0x22301f, shades: [0x3a4f36, 0x455b3d, 0x32452f, 0x526745, 0x2b3c29], leaves: 64, mid: V(0, 8.5, 0) }), { r } = t
  for (let i = 0; i < 6; i++) {
    const out = spoke(i * 1.05 + r.range(-0.3, 0.3)), foot = out(r.range(0.2, 0.55), 0), bend = out(r.range(0.35, 0.8), r.range(3, 4.2), r.range(-0.4, 0.4)), top = out(r.range(0.7, 1.5), r.range(8, 10.5), r.range(-0.3, 0.3)); t.limb(foot, bend, 0.12, 0.09, near ? 5 : 3); t.limb(bend, top, 0.09, 0.05, near ? 5 : 3)
    t.clump(out(r.range(1.2, 1.9), 5.3 + (i % 3) * 1.5 + r.range(-0.4, 0.4)), r.range(1.1, 1.45), r.range(0.95, 1.25)); t.clump(top.clone().add(V(0, r.range(0, 0.9), 0)), r.range(1.15, 1.5), r.range(1.1, 1.5))
  }
  return mergeGeometries(t.parts)
}

/** A spreading tree on one thin dark trunk, its leaves in flat open tiers with bare twigs between them. */
function umbrella(seed: number, near: boolean, wood = 0x3a322b, leaves = 105) {
  const t = timber(seed, near, { wood, core: 0x46562f, shades: [0x5c6e3f, 0x6b7c48, 0x4d5f38, 0x7d8a52, 0x56683c], leaves, mid: V(0, 4.5, 0) }), { r } = t
  const fork = V(r.range(-0.3, 0.3), r.range(2.6, 3.3), r.range(-0.3, 0.3)); t.limb(V(0, 0, 0), fork, 0.2, 0.14)
  for (let i = 0; i < 5; i++) {
    const out = spoke(i * 1.257 + r.range(-0.3, 0.3)), elbow = out(r.range(1.1, 1.7), r.range(4.6, 5.4)), tip = out(r.range(2.7, 3.7), r.range(5.8, 6.9), r.range(-0.2, 0.2)); t.limb(fork, elbow, 0.1, 0.07); t.twig(elbow, tip, 0.06, 0.025)
    t.clump(tip, r.range(1.2, 1.6), r.range(0.34, 0.46), 0.5)
    const up = out(r.range(0.6, 1.7), r.range(7, 8.2), r.range(0.3, 0.7)); t.twig(elbow, up, 0.055, 0.025); t.clump(up, r.range(1.15, 1.5), r.range(0.34, 0.46), 0.5)
    t.twig(elbow, out(r.range(3, 3.9), r.range(4.9, 5.6), 0.6), 0.04, 0.015)
  }
  return mergeGeometries(t.parts)
}

/** A slim street tree: one straight trunk, clear for half its height, and a light upright crown. */
function slender(seed: number, near: boolean) {
  const t = timber(seed, near, { wood: 0x40382f, core: 0x35492a, shades: [0x4f6640, 0x5d7549, 0x435838, 0x6c8352, 0x3b4f33], leaves: 110, mid: V(0, 8, 0) }), { r } = t
  const neck = V(r.range(-0.25, 0.25), r.range(4.2, 5), r.range(-0.25, 0.25)), top = V(r.range(-0.4, 0.4), 10.4, r.range(-0.4, 0.4)); t.limb(V(0, 0, 0), neck, 0.2, 0.15); t.limb(neck, top, 0.14, 0.05)
  for (let i = 0; i < 8; i++) {
    const h = i / 7, out = spoke(i * 2.4 + r.range(-0.3, 0.3)), c = out((2.1 - h * 1.2) * r.range(0.85, 1.1), 6 + h * 4.6 + r.range(-0.3, 0.3)); t.twig(neck.clone().lerp(top, h * 0.75), c, 0.06, 0.025); t.clump(c, (1.4 - h * 0.25) * r.range(0.85, 1.1), r.range(0.75, 0.95))
  }
  t.clump(top.clone().add(V(0, 0.5, 0)), 1.05, 0.95)
  return mergeGeometries(t.parts)
}

function palm(seed: number, near: boolean) {
  const r = rng(seed), parts: THREE.BufferGeometry[] = [], H = 13.4
  const prof = [[0, 0.42], [0.4, 0.31], [3, 0.27], [7, 0.29], [10.5, 0.23], [H, 0.17]]
  const trunk = new THREE.LatheGeometry(prof.map(([y, x]) => new THREE.Vector2(x, y)), near ? 10 : 5)
  const shaft = new THREE.LatheGeometry([[H, 0.2], [H + 0.5, 0.21], [H + 1.35, 0.1]].map(([y, x]) => new THREE.Vector2(x, y)), near ? 10 : 5)
  for (const [g, c] of [[trunk, 0x8f8c86], [shaft, 0x4f6b3a]] as const) { g.deleteAttribute('uv'); parts.push(paint(g, (_x, y) => y < H - 0.1 && Math.floor(y * 2.4) % 2 ? 0x817e78 : c)) }
  const pos: number[] = [], nor: number[] = [], col: number[] = []
  for (let f = 0; f < 15; f++) {
    const a = f * 2.4 + r.range(-0.2, 0.2), rise = r.range(0.35, 1.25), L = r.range(2.9, 3.7), dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), side = new THREE.Vector3(-dir.z, 0, dir.x)
    const spine = (t: number) => new THREE.Vector3(0, H + 1.2, 0).addScaledVector(dir, L * (t - 0.12 * t * t)).add(new THREE.Vector3(0, L * (rise * t - (0.55 + rise * 0.62) * t * t), 0))
    const N = near ? 17 : 7
    for (let i = 1; i <= N; i++) for (const k of [-1, 1]) {
      const t = i / N, p = spine(t), q = spine(Math.min(1, t + 0.68 / N)), len = (1.02 * Math.sin(Math.PI * (0.12 + 0.82 * t)) + 0.1)
      const tip = p.clone().addScaledVector(side, k * len * 0.86).addScaledVector(dir, len * 0.42).add(new THREE.Vector3(0, -len * 0.58, 0))
      tmp.set(r.pick([0x31482a, 0x2a4024, 0x3d5832])).multiplyScalar(0.78 + 0.3 * rise)
      const up = new THREE.Vector3(dir.x * 0.3 + side.x * k * 0.4, 0.85, dir.z * 0.3 + side.z * k * 0.4).normalize()
      for (const w of [p, q, tip]) { pos.push(w.x, w.y, w.z); nor.push(up.x, up.y, up.z); col.push(tmp.r, tmp.g, tmp.b) }
    }
    if (near) for (let i = 0; i < 6; i++) { const g = tube(spine(i / 6), spine((i + 1) / 6), 0.035, 0.028, 4); g.deleteAttribute('uv'); parts.push(paint(g, () => 0x40562f)) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  parts.push(inOrder(g))
  return mergeGeometries(parts)
}
/** Clipped hedge, 2.4 m long along Z. */
function hedge(near: boolean) {
  const r = rng(78), c = new THREE.Vector3(0, 0.45, 0), rad = new THREE.Vector3(0.48, 0.5, 1.3)
  const core = new THREE.BoxGeometry(0.72, 0.78, 2.45); core.deleteAttribute('uv'); core.translate(0, 0.4, 0)
  return mergeGeometries([paint(core, () => 0x26391f), leafBall(r, c, rad, near ? 230 : 50, near ? 0.11 : 0.22, [0x3f6030, 0x35532a, 0x4d7038, 0x5b7d3f], new THREE.Vector3(0, -0.4, 0))])
}
function shrub(near: boolean, shades = [0x44672f, 0x3a5a2a, 0x567a3a, 0x64863f]) {
  const r = rng(77), c = new THREE.Vector3(0, 0.3, 0), rad = new THREE.Vector3(0.75, 0.5, 0.75)
  const core = new THREE.IcosahedronGeometry(1, near ? 1 : 0); core.deleteAttribute('uv'); inOrder(core).scale(0.6, 0.4, 0.6).translate(0, 0.28, 0)
  return mergeGeometries([paint(core, () => 0x26391f), leafBall(r, c, rad, near ? 130 : 34, near ? 0.12 : 0.22, shades, new THREE.Vector3(0, 0, 0))])
}

interface Spot { x: number; y: number; z: number; k: number; turn?: number }
/** Plants with a trunk; these cast shadows. */
const TREES = ['camphor', 'screen', 'umbrella', 'pale', 'slender', 'palm'] as const
export type Tree = typeof TREES[number]
type Kind = Tree | 'shrub' | 'hedge' | 'flower'
/** Every shape twice: up close, then as seen from afar. */
type Pair = [near: THREE.BufferGeometry, far: THREE.BufferGeometry]
let shapes: (Record<Kind, Pair[]> & { m: THREE.Material; d: THREE.Material }) | null = null
const pair = (f: (near: boolean) => THREE.BufferGeometry): Pair => [f(true), f(false)]

/** Collects planting positions, then draws them instanced in chunks so off-screen trees are culled. */
export class Grove {
  private spots = { camphor: [[], [], []] as Spot[][], screen: [[], []] as Spot[][], umbrella: [[], [], []] as Spot[][], pale: [[], []] as Spot[][], slender: [[], []] as Spot[][], palm: [[], []] as Spot[][], shrub: [[]] as Spot[][], flower: [[]] as Spot[][], hedge: [[]] as Spot[][] }
  constructor(private r: Rng) {}
  add(kind: Kind, p: { x: number; y?: number; z: number }, k = 1, y = 0, turn?: number) { this.r.pick(this.spots[kind]).push({ x: p.x, y: (p.y ?? 0) + y, z: p.z, k, turn }) }
  build() {
    const { m, d } = foliage(), r = this.r, group = new THREE.Group(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0)
    shapes ??= { camphor: [100, 101, 102].map(i => pair(n => camphor(i, n))), screen: [110, 111].map(i => pair(n => screen(i, n))), umbrella: [120, 121, 122].map(i => pair(n => umbrella(i, n))), pale: [125, 126].map(i => pair(n => umbrella(i, n, 0x9a9184, 46))), slender: [130, 131].map(i => pair(n => slender(i, n))), palm: [200, 201].map(i => pair(n => palm(i, n))), shrub: [pair(n => shrub(n))], flower: [pair(n => shrub(n, [0xa8283a, 0xc23a4a, 0x8f2740, 0x44672f, 0xb5303c]))], hedge: [pair(hedge)], m, d }
    for (const kind of [...TREES, 'shrub', 'hedge', 'flower'] as const) this.spots[kind].forEach((l, i) => {
      const chunks = new Map<string, Spot[]>()
      for (const p of l) { const c = `${Math.floor(p.x / 90)},${Math.floor(p.z / 90)}`, q = chunks.get(c); q ? q.push(p) : chunks.set(c, [p]) }
      for (const c of chunks.values()) {
        const lod = new THREE.LOD(), mid = c.reduce((v, p) => v.add(new THREE.Vector3(p.x, p.y, p.z)), new THREE.Vector3()).divideScalar(c.length); lod.position.copy(mid)
        const spots = c.map(p => M.clone().compose(new THREE.Vector3(p.x, p.y, p.z).sub(mid), Q.setFromAxisAngle(up, p.turn ?? r.range(0, 6.28)), new THREE.Vector3(p.k, p.k * r.range(0.94, 1.08), p.k)))
        shapes![kind][i].forEach((shape, far) => {
          const mesh = new THREE.InstancedMesh(shape, shapes!.m, c.length); mesh.customDepthMaterial = shapes!.d; mesh.castShadow = TREES.includes(kind as Tree); mesh.receiveShadow = true
          spots.forEach((s, j) => mesh.setMatrixAt(j, s)); mesh.computeBoundingSphere(); if (!far && mesh.castShadow && QUALITY.simpleShadows) castAs(mesh, shapes![kind][i][1]).boundingSphere = mesh.boundingSphere; lod.addLevel(mesh, far * QUALITY.trees)
        })
        group.add(lod)
      }
    })
    return group
  }
}
const foliage = () => shapes ?? foliageMaterial()

export function renaiTrees() {
  const r = rng(21), g = new Grove(r)
  for (let s = 12; s < 588; s += 6.2) {
    if (!inMedian(s - 2) || !inMedian(s + 2)) continue
    for (const k of [-1, 1]) {
      // Royal palms line both sides at either end; between them camphors take over the right-hand strip.
      const shade = k > 0 && s > 70 && s < 372, open = k > 0 && s > 50 && s < 175 // half-bare trees with pale trunks over the grass before the dark ones
      g.add(!shade ? 'palm' : open ? 'pale' : 'camphor', place(s + r.range(-0.4, 0.4), k * 11.3), shade ? r.range(1.12, 1.32) : r.range(0.94, 1.1)); if (!shade) g.add('palm', place(s + 3.1, k * (11.3 + r.range(-0.15, 0.15))), r.range(0.9, 1.08))
      if (k > 0 || s < 552) g.add(open ? 'pale' : 'camphor', place(s + 3, k * 20.4), s > 285 && s < 445 ? r.range(1.35, 1.6) : r.range(1, 1.25))
    }
  }
  for (let s = 10; s < 588; s += 2.35) for (const k of [-1, 1]) if (inMedian(s - 1) && inMedian(s + 1)) { const p = place(s, k * 10.15); g.add('hedge', p, r.range(0.95, 1.1), 0.14, p.heading) }
  for (let s = -150; s < 4; s += 12) for (const k of [-1, 1]) for (const d of [15, 27]) g.add('camphor', place(s + d * 0.2, k * d), r.range(0.85, 1.15))
  for (let s = -37; s < 40; s += 6.4) if (Math.abs(s) > 10) { const p = place(RING_S + s, 14); if (clearance(p.x, p.z, 0, 590) > 12) g.add('camphor', p, r.range(0.95, 1.2), 0.1) }
  for (const [a, q] of [[0.5, 15], [1.9, 12], [2.6, 16], [4.4, 14], [5.5, 15]]) g.add('umbrella', { x: ringCentre.x + Math.cos(a) * q, z: ringCentre.z + Math.sin(a) * q }, r.range(0.6, 0.75)) // a low lawn with a few trees
  for (const q of [9, 12.5]) for (let i = 0; i < q * 2.4; i++) { const a = (i / (q * 2.4)) * 6.283; if (Math.sin(a * 2) > -0.3) g.add('hedge', { x: ringCentre.x + Math.cos(a) * q, z: ringCentre.z + Math.sin(a) * q }, 0.85, 0.18, -a) }
  for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.283; g.add('shrub', { x: ringCentre.x + Math.cos(a) * 20.4, z: ringCentre.z + Math.sin(a) * 20.4 }, 1, 0.18) }
  return g.build()
}

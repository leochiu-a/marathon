import * as THREE from 'three'
import { FINISH_S, MARK as M, place, TRACK } from '../course'
import { at, beam, flat, glow, metal, solid, V } from './batch'
import { chute, finishLine, hoardings } from './finish'
import { facades, TILE } from './kit'
import { asphalt, grass, paint, paving, ribbon } from './road'
import type { Site } from './site'
import { board, FONT, tent } from './props'

// 臺北田徑場. Runners leave 南京東路 for the lane between the stadium and the arena, turn left through gate A under
// the west stand, and come out on the blue home straight with the finish in front of them.

const CONCRETE = 0xb9b7b0, DARK = 0x77756f, BLUE = 0x4b709a, SEATS = [0x3f9fd2, 0x3f9fd2, 0x56aedb, 0xe8ecee], ROWS = 16
const two = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide })

export function stadium(q: Site) {
  const b = q.still, c = q.casting, r = q.r, R = TRACK.radius
  const gate = place(M.gate, 0), home = place(M.home, 0), cx = home.x + R, z0 = home.z, z1 = z0 + TRACK.straight, cz = (z0 + z1) / 2, west = cx - R - 8.5
  q.reserve(cx, cz, 50, 88)

  // The lane: tall cloth screens the stadium on the left, barriers and trees stand on the right
  b.add(asphalt, ribbon(M.stadium - 10, M.gate + 4, -8, 8, 0.03), null); b.add(paving, ribbon(M.stadium + 2, M.gate - 14, 6, 12, 0.06, 2.4), null)
  hoardings(c, M.stadium - 6, M.track - 1, -1, 5.6); hoardings(c, M.stadium + 1, M.gate - 19, -1, 7, 2.9, 0.7); hoardings(c, M.stadium - 20, M.track - 1, 1, 5.6)
  for (let s = M.stadium + 1; s < M.gate - 17; s += 3.8) { const p = place(s, -7.15); c.box(metal, at(p.x, 0, p.z, p.heading), 0.08, 3.6, 0.08, 0, 1.8, 0, 0x9aa1a4) }
  for (let s = M.stadium + 6; s < M.stadium + 26; s += 6.5) q.grove.add('camphor', place(s, 9.6), r.range(0.85, 1.1), 0.1)
  for (let i = 0; i < 12; i++) q.grove.add('camphor', { x: gate.x - 34 + (i % 6) * 6, z: gate.z + 12 + Math.floor(i / 6) * 7 }, r.range(1, 1.3)) // the lane ends in trees
  q.crowd(M.stadium - 6, M.gate - 1, 0.8, [1], 1.4)

  // Track: eight lanes round a grass field, on a blue apron that runs out to the gate
  const lap = (half0: number, half1: number, y: number, mat: THREE.Material, color: number) => {
    const shape = (rad: number) => { const s = new THREE.Shape(); s.absarc(0, TRACK.straight / 2, rad, 0, Math.PI, false); s.absarc(0, -TRACK.straight / 2, rad, Math.PI, Math.PI * 2, false); s.closePath(); return s }
    const s = shape(half1); if (half0 > 0) s.holes.push(shape(half0) as unknown as THREE.Path); const t = new THREE.ShapeGeometry(s, 40).rotateX(-Math.PI / 2); const u = t.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 8, u.getY(i) / 8); b.add(mat, t, at(cx, y, cz), color)
  }
  lap(0, R + 22, 0.006, paving, 0xe4ddd4); lap(R - 5.2, R + 9, 0.09, solid, BLUE); lap(0, R - 5.2, 0.095, grass, 0xffffff); for (let i = 0; i <= 8; i++) lap(R - 5 + i * 1.25 - 0.03, R - 5 + i * 1.25 + 0.03, 0.1, paint, 0xffffff)
  b.add(solid, flat(22, 24), at(west + 6, 0.088, gate.z + 1), BLUE)
  for (let i = -3; i < 4; i++) b.add(grass, flat(R * 2 - 12, TRACK.straight / 14), at(cx, 0.1, cz + i * TRACK.straight / 7), 0xd2e6b4)

  // Stands rise away from the track; a gap is a way through at ground level with the top rows carried over it
  const stand = (x: number, z: number, heading: number, len: number, rows: number, people: number, gap?: [number, number]) => {
    const m = at(x, 0, z, heading), runs = gap ? [[-len / 2, gap[0]], [gap[1], len / 2]] : [[-len / 2, len / 2]]
    for (let i = 0; i < rows; i++) for (const [a, e] of i > rows - 4 ? [[-len / 2, len / 2]] : runs) {
      const top = 1.7 + i * 0.48 + (i > rows - 4 && gap ? 0.3 : 0), foot = i > rows - 4 && gap ? top - 0.9 : 1.2, z_ = -i * 0.95
      b.box(solid, m, e - a, top - foot, 0.95, (a + e) / 2, (top + foot) / 2, z_, CONCRETE); b.box(solid, m, e - a - 0.6, 0.34, 0.4, (a + e) / 2, top + 0.2, z_ - 0.2, SEATS[i % 4])
    }
    for (const [a, e] of runs) { b.box(solid, m, e - a, 1.2, 0.3, (a + e) / 2, 0.6, 0.6, CONCRETE); b.box(facades[3], m, e - a, rows * 0.48 + 2, 1, (a + e) / 2, rows * 0.24 + 1, -rows * 0.95 - 0.6, 0xd2d0c9, TILE) }
    for (let n = 0; n < people; n++) { const i = Math.floor(r.range(0, rows)), u = r.range(-len / 2 + 0.6, len / 2 - 0.6); if (gap && u > gap[0] - 0.8 && u < gap[1] + 0.8) continue; const p = V(u, 1.7 + i * 0.48, -i * 0.95 + 0.15).applyMatrix4(m); q.fans.push({ s: FINISH_S - 20, d: 99, x: p.x, y: p.y, z: p.z, heading: heading + r.range(-0.3, 0.3), keen: r.next() * 0.8 }) }
  }
  const zc = cz - 6, u = zc - gate.z, HALF = 6.6
  stand(west, zc, Math.PI / 2, 2 * u + 18, ROWS, 280, [u - HALF, u + HALF]); stand(cx + R + 9, cz, -Math.PI / 2, 96, ROWS, 90); stand(cx, z1 + R + 9, Math.PI, 56, 9, 60); stand(cx, z0 - R - 9, 0, 56, 9, 60)
  { // Gate A: concrete walls and a low beamed ceiling, with blue crash pads where it meets the track
    const m = at(west - 7.6, 0, gate.z, Math.PI / 2), D = 16.8, Y = 5.5 // local +Z points into the stadium
    for (const k of [-1, 1]) { c.box(solid, m, 0.6, Y, D, k * (HALF - 0.3), Y / 2, 0, DARK); c.box(solid, m, 4, 2.6, 0.3, k * (HALF + 2), 1.4, D / 2 + 0.2, 0x3f78c0) }
    c.box(solid, m, HALF * 2, 0.5, D, 0, Y + 0.25, 0, 0x55534e); for (let z = -D / 2 + 0.4; z < D / 2; z += 2.5) c.box(solid, m, HALF * 2 - 1, 0.55, 0.5, 0, Y - 0.2, z, 0x55534e)
    c.box(solid, m, HALF * 2 + 3, 1.7, 0.6, 0, Y + 0.7, -D / 2 - 0.5, 0xd2d0c9); c.box(solid, m, HALF * 2, 1.2, 0.4, 0, Y + 0.6, D / 2, CONCRETE)
    for (const x of [-2.6, 2.6]) for (let z = -D / 2 + 1.6; z < D / 2; z += 5) b.box(glow, m, 1.4, 0.06, 0.2, x, Y - 0.52, z, 0xf4f7ff)
    const sign = (w: number, h: number, mat: THREE.Material, x: number, y: number) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(Math.PI), mat), g = new THREE.Group(); s.position.set(x, y, -D / 2 - 0.84); g.add(s); g.applyMatrix4(m); q.group.add(g) }
    sign(8, 1.3, board(1024, 166, '#2f5f9e', g => { g.fillStyle = '#fff'; g.font = `900 104px ${FONT}`; g.fillText('臺北田徑場　A 入口', 512, 88) }), 0, Y + 0.7)
  }
  { // The roof of the west stand: dark trusses left bare, curving up and out over the track, with grey sheeting on top
    const len = 2 * u - 4, m = at(west - 8, 0, zc + 8, Math.PI / 2), RAD = 21, Y = -6.5, a0 = 1.02, a1 = 2.05, T = 0x454b51, N = 12
    c.add(two, new THREE.CylinderGeometry(RAD, RAD, len, 30, 1, true, a0, a1 - a0).rotateZ(Math.PI / 2).translate(0, Y, 0), m, 0x8d9498)
    const p = (x: number, a: number, r: number) => V(x, Y + r * Math.sin(a), r * Math.cos(a)).applyMatrix4(m), ang = (i: number) => a0 + ((a1 - a0) * i) / N, deep = (i: number) => RAD - 0.5 - 1.9 * Math.sin((i / N) * Math.PI)
    for (let x = -len / 2 + 1; x < len / 2; x += 4.7) {
      for (let i = 0; i < N; i++) { beam(c, metal, p(x, ang(i), RAD - 0.2), p(x, ang(i + 1), RAD - 0.2), 0.13, T); beam(c, metal, p(x, ang(i), deep(i)), p(x, ang(i + 1), deep(i + 1)), 0.13, T); beam(c, metal, p(x, ang(i), i % 2 ? deep(i) : RAD - 0.2), p(x, ang(i + 1), i % 2 ? RAD - 0.2 : deep(i + 1)), 0.08, T) }
      beam(c, metal, V(x, 0, -9.6).applyMatrix4(m), p(x, a1 - 0.1, RAD - 0.4), 0.26, T)
    }
    for (const i of [1, 4, 7, 10]) beam(c, metal, p(-len / 2, ang(i), deep(i)), p(len / 2, ang(i), deep(i)), 0.1, T)
  }
  for (const [x, z] of [[-R - 24, z0 - 26], [-R - 24, z1 + 24], [R + 24, z0 - 6], [R + 24, z1 + 24]]) { const m = at(cx + x, 0, z, x < 0 ? Math.PI / 2 : -Math.PI / 2); c.add(metal, new THREE.CylinderGeometry(0.4, 0.7, 30, 10).translate(0, 15, 0), m, 0xd8dcdd); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) c.add(glow, new THREE.BoxGeometry(1.1, 1, 0.2).translate(-2 + i * 1.35, 29 + j * 1.2, 0.3), m, 0xfffbe8) }

  // Home straight: cloth on both sides, supporters in front of the stand, white marquees beyond the line
  for (const k of [-1, 1]) hoardings(c, M.home + (k > 0 ? 2 : 4), FINISH_S + 22, k, 5.5, 1.05, 0.1)
  q.crowd(M.home + 2, FINISH_S + 22, 0.9, [1], 1.2); q.crowd(FINISH_S - 24, FINISH_S + 20, 0.4, [-1], 1.2)
  for (let i = 0; i < 3; i++) tent(c, place(FINISH_S + 4 + i * 6, -10.5), -1, 0xf6f6f3)
  finishLine(q.group, c, 5, 0.11); chute(q.group, c, -1, 6.1, 24)
}

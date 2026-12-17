import * as THREE from 'three'
import { rng } from '../rng'
import { at, Batch } from './batch'
import { taipei101, TOWER } from './renai'

const HAZY = [[0xa7b0c2, 0x8593a6, 0x8e9bb0], [0x97b1c8, 0x6f9088, 0x7fa0b4]].map(l => l.map(c => new THREE.Color(c)))
/** The course is drawn shorter than life, so from afar the tower is sighted here, where it shows ahead on 堤頂大道 and 塔悠路 as it really does. */
const SIGHT = { x: -195, z: 460 }
/** What closes the view all round the Taipei basin: two ranges of hills and, to the south-east, Taipei 101 over its neighbours. */
export function skyline() {
  const group = new THREE.Group(), far = new THREE.Group(), r = rng(12), mats: THREE.MeshBasicMaterial[] = []
  for (const [R, h, seed] of [[900, 150, 2], [760, 84, 9]]) {
    const pts: number[] = [], idx: number[] = [], N = 200
    for (let i = 0; i <= N; i++) { // higher to the north, where 陽明山 is
      const a = (i / N) * 6.2832, y = h * (0.3 + 0.26 * Math.sin(a * 3 + seed) + 0.2 * Math.sin(a * 7 + seed * 2) + 0.1 * Math.sin(a * 17 + seed)) * (0.75 + 0.6 * Math.max(0, -Math.sin(a))) + r.range(0, 3)
      pts.push(Math.cos(a) * R, Math.max(y, 8), Math.sin(a) * R, Math.cos(a) * R, -2, Math.sin(a) * R)
      if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3)
    }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); q.setIndex(idx)
    const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }); mats.push(m); group.add(new THREE.Mesh(q, m))
  }
  const m = new THREE.MeshBasicMaterial({ fog: false }), b = new Batch(); mats.push(m)
  taipei101(b, at(0, 0, 0, 0.5, 0.46), m, m); for (let i = 0; i < 12; i++) b.box(m, at(r.range(-85, 85), 0, r.range(-20, 20), r.range(0, 1)), r.range(9, 17), r.range(34, 70), r.range(9, 17), 0, 22, 0)
  far.add(b.build({ receive: false })); group.add(far)
  return { group, update(cam: THREE.Vector3, day: number, haze: THREE.Color, cloud: number) {
    group.position.set(cam.x, 0, cam.z); mats.forEach((q, i) => q.color.copy(HAZY[0][i]).lerp(HAZY[1][i], day).lerp(haze, cloud * 0.72))
    const dx = SIGHT.x - cam.x, dz = SIGHT.z - cam.z, l = Math.hypot(dx, dz); far.visible = Math.hypot(TOWER.x - cam.x, TOWER.z - cam.z) > 520; far.position.set((dx / l) * 730, 0, (dz / l) * 730) // up close the real one is there
  } }
}

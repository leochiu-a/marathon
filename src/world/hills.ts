import * as THREE from 'three'
import { rng } from '../rng'

/** Hills around the Taipei basin; follows the camera. */
export function mountains() {
  const g = new THREE.Group(), r = rng(12), mats: THREE.MeshBasicMaterial[] = []
  for (const [R, h, color, seed] of [[900, 105, 0xd9a9a6, 2], [700, 62, 0xb9989a, 9]] as const) {
    const pts: number[] = [], idx: number[] = [], N = 160
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * 6.2832, y = h * (0.35 + 0.3 * Math.sin(a * 3 + seed) + 0.2 * Math.sin(a * 7.3 + seed * 2) + 0.12 * Math.sin(a * 17 + seed)) * (0.7 + 0.5 * Math.max(0, -Math.sin(a))) + r.range(0, 4)
      pts.push(Math.cos(a) * R, Math.max(y, 6), Math.sin(a) * R, Math.cos(a) * R, -2, Math.sin(a) * R)
      if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3)
    }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); q.setIndex(idx)
    const m = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, fog: false }); mats.push(m); g.add(new THREE.Mesh(q, m))
  }
  return { group: g, mats }
}

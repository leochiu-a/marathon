import * as THREE from 'three'
import type { Sound } from './audio'
import { halfAt, place, RACE } from './course'
import { ACC } from './crowd/geometry'
import type { Look, PeopleMesh, Pose } from './crowd/mesh'
import { at, Batch, metal, solid } from './world/batch'
import { board, FONT } from './world/props'

const DRUMS = 5, GAP = 1.5, OUT = 2, HEARD = 110, SEEN = 170 // OUT: metres from the kerb
const BEAT = 60 / 128 / 4 // a sixteenth note
/** Two bars of sixteenths: 2 = everyone on the skin, 1 = a lighter stroke, 0 = rest. */
const SCORE = [2, 0, 0, 1, 2, 0, 1, 0, 2, 0, 0, 1, 2, 0, 1, 1, 2, 0, 0, 1, 2, 0, 1, 0, 2, 0, 2, 0, 2, 1, 1, 1]
const DRUMMER: Look = { shirt: 0xc8281f, shorts: 0x1c1d22, skin: 0xe8b48c, hair: 0x17130f, shoe: 0xf2f2f2, leg: 0x1c1d22, sleeve: 0xc8281f, accent: 0xf6f0e0, bib: 0, acc: 1 << ACC.headband, scale: 0.98, seed: 0.5 }
const pose: Pose = { x: 0, y: 0, z: 0, heading: 0, phase: 0, run: 0, cheer: 0, fade: 1, lean: 0 }

function stand(s: number, side: number) {
  const b = new Batch(), group = new THREE.Group(), face = side * Math.PI / 2
  for (let i = 0; i < DRUMS; i++) {
    const p = place(s + (i - (DRUMS - 1) / 2) * GAP, side * (halfAt(s) + OUT)), m = at(p.x, p.y + 0.15, p.z, p.heading + face)
    b.add(solid, new THREE.CylinderGeometry(0.34, 0.34, 0.62, 18).translate(0, 0.66, 0), m, 0x9c2219); b.add(solid, new THREE.CylinderGeometry(0.39, 0.39, 0.3, 18).translate(0, 0.66, 0), m, 0x9c2219)
    b.add(solid, new THREE.CylinderGeometry(0.335, 0.335, 0.02, 18).translate(0, 0.98, 0), m, 0xf1e6cc); b.add(metal, new THREE.TorusGeometry(0.34, 0.018, 5, 20).rotateX(Math.PI / 2).translate(0, 0.95, 0), m, 0xe0b040)
    for (const x of [-0.26, 0.26]) b.box(solid, m, 0.06, 0.5, 0.6, x, 0.2, 0, 0x5b3a22)
  }
  const cloth = board(160, 640, '#f2b134', g => { g.fillStyle = '#9c2219'; g.fillRect(0, 0, 160, 26); g.fillRect(0, 614, 160, 26); g.font = `900 108px ${FONT}`; [...'加油鼓隊'].forEach((c, i) => g.fillText(c, 80, 108 + i * 140)) }); cloth.side = THREE.DoubleSide
  for (const k of [-1, 1]) {
    const p = place(s + k * (DRUMS / 2 * GAP + 0.5), side * (halfAt(s) + OUT)), m = at(p.x, p.y, p.z, p.heading + Math.PI)
    b.box(metal, m, 0.04, 3.4, 0.04, 0, 1.7, 0, 0xd5d8da); const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 2.4), cloth); flag.position.set(0.34, 2.15, 0).applyMatrix4(m); flag.rotation.y = p.heading + Math.PI; flag.castShadow = true; group.add(flag)
  }
  group.add(b.build({ cast: true })); return group
}

/** Drum squads beside the road: heard well before they are seen. */
export class Squads {
  readonly group = new THREE.Group()
  private sets = RACE.squads.map(([s, side]) => { const g = stand(s, side); this.group.add(g); return { s, side, g } }); private beat = 0
  constructor(private sound: Sound) {}
  /** Plays whatever is due; off is how far to the runner's right things at d are. */
  step(s: number, time: number) {
    const now = Math.floor(time / BEAT); if (now === this.beat) return; this.beat = now; const hit = SCORE[now % SCORE.length]; if (!hit) return
    for (const q of this.sets) { const away = Math.abs(q.s - s); if (away < HEARD) this.sound.drum((hit === 2 ? 0.9 : 0.4) * (1 - away / HEARD) ** 2, q.side * Math.min(0.8, 6 / (away + 4)), hit === 2) }
  }
  draw(mesh: PeopleMesh, s: number, time: number) {
    const t = time / BEAT, n = Math.floor(t), since = t - n + (SCORE[n % SCORE.length] ? 0 : 1) // arms come down on each stroke and rise again after it
    for (const q of this.sets) {
      q.g.visible = Math.abs(q.s - s) < SEEN; if (!q.g.visible) continue
      for (let i = 0; i < DRUMS; i++) {
        const p = place(q.s + (i - (DRUMS - 1) / 2) * GAP, q.side * (halfAt(q.s) + OUT + 0.62))
        mesh.add({ ...DRUMMER, seed: 0.06 + i * 0.111, acc: i % 2 ? DRUMMER.acc | 1 << ACC.ponytail : DRUMMER.acc }, Object.assign(pose, { x: p.x, y: p.y + 0.15, z: p.z, heading: p.heading + q.side * Math.PI / 2, cheer: 0.25 + 0.6 * Math.min(1, since), lean: Math.sin(t * Math.PI / 8) * 0.06 }))
      }
    }
  }
}

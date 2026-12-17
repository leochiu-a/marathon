import type { Vector3 } from 'three'
import { spectatorLook } from './crowd/looks'
import type { Look, PeopleMesh, Pose } from './crowd/mesh'
import { rng } from './rng'
import { forSupporter, type Weather } from './weather'
import type { FanSpot } from './world/site'

interface Fan { look: Look; dry: Look; pose: Pose; s: number; d: number; keen: number }

/** The supporters of one stage. */
export class Spectators {
  readonly fans: Fan[]
  constructor(spots: FanSpot[], seed: number) {
    const r = rng(seed)
    this.fans = spots.map(q => {
      const look = spectatorLook(r); if (q.crew) Object.assign(look, { shirt: 0x1b8fc4, sleeve: 0x1b8fc4, accent: 0xf2f2f2, acc: 4 })
      return { s: q.s, d: q.d, keen: q.keen, look, dry: look, pose: { x: q.x, y: q.y, z: q.z, heading: q.heading, phase: 0, run: 0, cheer: 0, fade: 1, lean: 0 } }
    })
  }
  dress(w: Weather) { for (const f of this.fans) f.look = forSupporter(f.dry, w) }
  draw(mesh: PeopleMesh, cam: Vector3, focusS: number, heat: number, time: number) {
    for (const f of this.fans) {
      const dx = f.pose.x - cam.x, dz = f.pose.z - cam.z; if (dx * dx + dz * dz > 150 * 150) continue
      const near = Math.max(0, 1 - Math.abs(f.s - focusS - 5) / 45), want = heat * (0.35 + near) > f.keen * 1.1 + 0.25 * Math.sin(time * 0.6 + f.s) ? 1 : 0
      f.pose.cheer += (want - f.pose.cheer) * 0.06
      mesh.add(f.look, f.pose, cam)
    }
  }
  /** Is someone standing within arm's reach of a runner at (s, d)? */
  handAt(s: number, d: number) { return this.fans.some(f => Math.abs(f.s - s) < 0.7 && Math.sign(f.d) === Math.sign(d) && Math.abs(f.d) - Math.abs(d) < 2.3) }
}

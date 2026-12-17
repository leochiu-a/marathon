import * as THREE from 'three'
import type { PeopleMesh } from '../crowd/mesh'
import { Spectators } from '../spectators'
import { skyline } from './hills'
import { paving } from './road'
import type { Weather } from '../weather'
import { scenes } from './stages'
import type { Site } from './site'

interface Part { site: Site; show: [number, number]; fans: Spectators }

/** The whole course. Each stage is a separate set that is only shown from its own stretch of road. */
/** Takes something out of the scene for good and frees what it holds on the graphics card. */
export function scrap(root: THREE.Object3D) {
  root.traverse(o => {
    const m = o as THREE.Mesh; m.geometry?.dispose(); if (o instanceof THREE.InstancedMesh) o.dispose()
    for (const q of [m.material ?? []].flat()) { for (const v of Object.values(q)) if (v instanceof THREE.Texture) v.dispose(); q.dispose() }
  })
  root.removeFromParent()
}
export class World {
  readonly group = new THREE.Group()
  private parts: Part[] = []; private skyline = skyline()
  constructor() {
    const g = new THREE.PlaneGeometry(3200, 3200).rotateX(-Math.PI / 2), uv = g.attributes.uv, n = uv.count
    for (let i = 0; i < n; i++) uv.setXY(i, uv.getX(i) * 1000, uv.getY(i) * 1000)
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(n).fill([0.6, 0.6, 0.59]).flat(), 3))
    const ground = new THREE.Mesh(g, paving); ground.position.set(-200, -0.05, -120); ground.receiveShadow = true
    this.group.add(ground, this.skyline.group)
  }
  /** Builds one stage per step so the page stays responsive, and yields how far along it is. */
  *build() {
    const all = scenes()
    for (const [i, b] of all.entries()) {
      yield i / all.length
      const site = b.build(); site.group.visible = false
      if (!site.moving.length) site.group.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false })
      this.group.add(site.group); this.parts.push({ site, show: b.show, fans: new Spectators(site.fans, 55 + i) })
    }
  }
  dress(w: Weather) { for (const p of this.parts) p.fans.dress(w) }
  private get live() { return this.parts.filter(p => p.site.group.visible) }
  update(s: number, time: number, cam: THREE.Vector3, day: number, haze: THREE.Color, cloud: number) {
    for (const p of this.parts) p.site.group.visible = s >= p.show[0] && s <= p.show[1]
    for (const p of this.live) for (const f of p.site.moving) f(time)
    this.skyline.update(cam, day, haze, cloud)
  }
  drawFans(mesh: PeopleMesh, cam: THREE.Vector3, s: number, heat: number, time: number) { for (const p of this.live) p.fans.draw(mesh, cam, s, heat, time) }
  handAt(s: number, d: number) { return this.live.some(p => p.fans.handAt(s, d)) }
}

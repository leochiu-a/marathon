import * as THREE from 'three'
import type { PeopleMesh } from '../crowd/mesh'
import { Spectators } from '../spectators'
import { drawing } from './batch'
import { skyline } from './hills'
import { plates } from './props'
import { paving } from './road'
import type { Weather } from '../weather'
import { scenes } from './stages'

/** What is left of a stage once it stands. The plans it was built from are let go. */
interface Part { group: THREE.Group; moving: ((t: number) => void)[]; show: [number, number]; fans: Spectators }

/** Takes something out of the scene for good and frees what it holds on the graphics card. */
export function scrap(root: THREE.Object3D) {
  root.traverse(o => {
    const m = o as THREE.Mesh; m.geometry?.dispose(); if (o instanceof THREE.InstancedMesh) o.dispose()
    for (const q of [m.material ?? []].flat()) { for (const v of Object.values(q)) if (v instanceof THREE.Texture && v.userData.ofRace) v.dispose(); q.dispose() }
  })
  root.removeFromParent()
}
/** The whole course. Each stage is a separate set that is only shown from its own stretch of road. */
export class World {
  readonly group = new THREE.Group()
  private parts: Part[] = []; private skyline = skyline(); private todo = scenes(); private weather?: Weather
  constructor() {
    drawing.forRace = true; plates.clear()
    const g = new THREE.PlaneGeometry(3200, 3200).rotateX(-Math.PI / 2), uv = g.attributes.uv, n = uv.count
    for (let i = 0; i < n; i++) uv.setXY(i, uv.getX(i) * 1000, uv.getY(i) * 1000)
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(n).fill([0.6, 0.6, 0.59]).flat(), 3))
    const ground = new THREE.Mesh(g, paving); ground.position.set(-200, -0.05, -120); ground.receiveShadow = true
    this.group.add(ground, this.skyline.group)
  }
  /** How much of the course is standing, 0..1. */
  get built() { return this.parts.length / (this.parts.length + this.todo.length) }
  /** Whether everything that can be seen from s is standing. */
  readyAt(s: number) { return !this.todo.some(q => s >= q.show[0] && s <= q.show[1]) }
  /** Builds the next stage along the course and returns it. */
  buildNext() {
    const { build, show } = this.todo.shift()!, site = build(); site.group.visible = false
    const fans = new Spectators(site.fans, 55 + this.parts.length); if (this.weather) fans.dress(this.weather)
    const { group, moving } = site; this.group.add(group); group.updateMatrixWorld(true)
    // three.js walks everything in the scene before each picture; only a stage in sight with something moving in it needs that
    const walk = group.updateMatrixWorld; group.updateMatrixWorld = function (force) { if (this.visible && moving.length) walk.call(this, force) }
    this.parts.push({ group, moving, show, fans }); return site
  }
  dress(w: Weather) { this.weather = w; for (const p of this.parts) p.fans.dress(w) }
  private get live() { return this.parts.filter(p => p.group.visible) }
  update(s: number, time: number, cam: THREE.Vector3, day: number, haze: THREE.Color, cloud: number) {
    for (const p of this.parts) p.group.visible = s >= p.show[0] && s <= p.show[1]
    for (const p of this.live) for (const f of p.moving) f(time)
    this.skyline.update(cam, day, haze, cloud)
  }
  drawFans(mesh: PeopleMesh, cam: THREE.Vector3, s: number, heat: number, time: number) { for (const p of this.live) p.fans.draw(mesh, cam, s, heat, time) }
  /** Supporters and volunteers standing between these two points. */
  fansIn(from: number, to: number) { return this.live.flatMap(p => p.fans.callers(from, to)) }
  handAt(s: number, d: number) { return this.live.some(p => p.fans.handAt(s, d)) }
}

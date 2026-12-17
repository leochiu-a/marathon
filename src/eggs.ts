import * as THREE from 'three'
import type { Sound } from './audio'
import { type Body, FASTEST } from './body'
import { cardboardTrain, placard, troupe } from './costumes'
import { EGG, FINISH_S, kmAt, place, RACE, speedForPace } from './course'
import { CARS, Convoy } from './crowd/convoy'
import { ACC } from './crowd/geometry'
import type { Look, PeopleMesh, Pose } from './crowd/mesh'
import type { Crowd, Runner } from './crowd/sim'
import type { Voice } from './voices'
import { at, Batch, metal, solid } from './world/batch'

const base: Look = { shirt: 0xd98a1e, shorts: 0x6b3f1f, skin: 0xe8b48c, hair: 0x2b2420, shoe: 0x3a2d25, leg: 0x6b3f1f, sleeve: 0xd98a1e, accent: 0xf2c230, bib: 0, acc: (1 << ACC.cap) | (1 << ACC.ponytail), scale: 0.95, seed: 0.62 }
const SINGER: Look = { ...base, acc: 1 << ACC.ponytail, shirt: 0x4f7fa8, sleeve: 0x4f7fa8, shorts: 0x34363d, leg: 0x34363d }
const AUNTIE: Look = { ...base, shirt: 0xd9487a, sleeve: 0xd9487a, shorts: 0x3a3550, leg: 0x3a3550, accent: 0xf6e0c8, acc: 1 << ACC.cap, seed: 0.4 }
const GRANNY: Look = { ...base, shirt: 0x7b5aa6, sleeve: 0x7b5aa6, shorts: 0x2f2f38, leg: 0x2f2f38, hair: 0xd9d6d2, acc: 0, scale: 0.88, seed: 0.95 }
const HUSBAND: Look = { ...base, shirt: 0x2f7fb8, sleeve: 0x2f7fb8, shorts: 0x22252c, leg: 0xe8b48c, shoe: 0xf7d038, hair: 0x17130f, acc: 0, bib: 520, scale: 1.04, seed: 0.3 }
const WIFE: Look = { ...base, shirt: 0xe86a9a, sleeve: 0xe86a9a, shorts: 0x22252c, leg: 0xf0c29c, skin: 0xf0c29c, shoe: 0xf5f5f5, bib: 521, acc: 1 << ACC.ponytail, scale: 0.94, seed: 0.9 }
const LINES: [Voice, string][] = [['where', '老婆～妳在哪裡？'], ['coat', '老婆！雨衣我帶來了！'], ['excuse', '借過借過，我找我老婆！'], ['cold', '老婆，妳會不會冷啊？']]

/** The street singer's parked bicycle. */
function bicycle() {
  const p = place(EGG.chant.s, EGG.chant.d), m = at(p.x, p.y, p.z, p.heading + (Math.PI / 2) * Math.sign(EGG.chant.d)), b = new Batch() // local +Z faces the road
  const bike = m.clone().multiply(at(1.15, 0.17, 0))
  for (const x of [-0.52, 0.52]) { b.add(metal, new THREE.TorusGeometry(0.31, 0.025, 6, 24).translate(x, 0.33, 0), bike, 0x2b2d33); for (let i = 0; i < 4; i++) b.add(metal, new THREE.CylinderGeometry(0.006, 0.006, 0.6, 4).rotateZ(i * 0.785).translate(x, 0.33, 0), bike, 0xc9ced2) }
  const tube = (a: number[], c: number[]) => b.add(metal, new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(a[0], a[1], 0), new THREE.Vector3(c[0], c[1], 0)), 1, 0.02, 6), bike, 0xb3382c)
  tube([-0.52, 0.33], [-0.18, 0.75]); tube([-0.18, 0.75], [0.36, 0.78]); tube([-0.52, 0.33], [0, 0.3]); tube([0, 0.3], [-0.2, 0.86]); tube([0, 0.3], [0.36, 0.78]); tube([0.52, 0.33], [0.34, 0.98])
  b.box(solid, bike, 0.24, 0.06, 0.15, -0.2, 0.89, 0, 0x1c1c20); b.box(metal, bike, 0.04, 0.04, 0.5, 0.34, 0.99, 0, 0x2b2d33)
  // Front basket.
  for (const y of [0.66, 0.76, 0.86]) b.add(metal, new THREE.TorusGeometry(0.17, 0.008, 4, 4).rotateZ(Math.PI / 4).rotateX(Math.PI / 2).translate(0.56, y, 0), bike, 0xc9ced2)
  b.box(metal, bike, 0.24, 0.01, 0.24, 0.56, 0.64, 0, 0xc9ced2)
  return b.build({ cast: true })
}

/** Techno Santaizi: an oversized temple-parade puppet with shades. Local +Z is its front. */
function prince() {
  const root = new THREE.Group(), I = new THREE.Matrix4(), RED = 0xd1281f, GOLD = 0xf2b92c, TEAL = 0x1a8f8a, SKIN = 0xf6cdb0
  const body = new Batch()
  for (const x of [-0.2, 0.2]) { body.add(solid, new THREE.CylinderGeometry(0.13, 0.15, 0.6, 12).translate(x, 0.32, 0), I, TEAL); body.box(solid, I, 0.22, 0.14, 0.4, x, 0.07, 0.06, 0xf4f4f0) }
  body.add(solid, new THREE.CylinderGeometry(0.4, 0.56, 0.85, 20).translate(0, 0.98, 0), I, RED); body.add(metal, new THREE.TorusGeometry(0.55, 0.05, 8, 28).rotateX(Math.PI / 2).translate(0, 0.58, 0), I, GOLD); body.add(metal, new THREE.TorusGeometry(0.46, 0.06, 8, 28).rotateX(Math.PI / 2).translate(0, 1.02, 0), I, GOLD)
  body.add(metal, new THREE.CylinderGeometry(0.2, 0.2, 0.06, 20).rotateX(Math.PI / 2).translate(0, 1.22, 0.4), I, GOLD)
  for (let i = -2; i <= 2; i++) { const a = i * 0.36, M = new THREE.Matrix4().makeTranslation(0, 1.1, -0.38).multiply(new THREE.Matrix4().makeRotationZ(-a)); body.add(metal, new THREE.CylinderGeometry(0.015, 0.015, 1.6, 5).translate(0, 0.9, 0), M, GOLD); const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0.5, 0.2); f.lineTo(0, 0.55); const fg = new THREE.ExtrudeGeometry(f, { depth: 0.015, bevelEnabled: false }); body.add(solid, fg.translate(0.01, 1.1, 0), M, i % 2 ? GOLD : i ? TEAL : RED) }
  const head = new Batch()
  head.add(solid, new THREE.SphereGeometry(0.46, 28, 20).scale(1.06, 1, 0.94), I, SKIN); head.add(solid, new THREE.SphereGeometry(0.475, 24, 12, 0, 6.2832, 0, 1.25).scale(1.06, 1, 0.96).translate(0, 0.01, -0.03), I, 0x17130f)
  for (const x of [-0.19, 0.19]) { head.add(metal, new THREE.BoxGeometry(0.31, 0.17, 0.07).translate(x, 0.03, 0.43), I, 0x0c0d10); head.add(solid, new THREE.SphereGeometry(0.075, 12, 8).scale(1, 0.7, 0.5).translate(x * 1.35, -0.15, 0.38), I, 0xf08a80) } head.box(metal, I, 0.12, 0.04, 0.05, 0, 0.06, 0.45, 0x0c0d10)
  head.add(solid, new THREE.TorusGeometry(0.1, 0.022, 8, 16, Math.PI).rotateZ(Math.PI).translate(0, -0.18, 0.41), I, 0xc22a2a)
  head.add(metal, new THREE.CylinderGeometry(0.44, 0.48, 0.16, 24, 1, true).translate(0, 0.26, 0), I, GOLD)
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.3; head.add(solid, new THREE.SphereGeometry(i % 2 ? 0.07 : 0.1, 12, 9).translate(Math.sin(a) * 0.46, 0.42 + Math.cos(a) * 0.12, Math.cos(a) * 0.36), I, [RED, TEAL, 0xe86a9a][i % 3]) }
  for (const k of [-1, 1]) { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(k * 0.2, 0.4, 0), new THREE.Vector3(k * 0.55, 1.4, -0.1), new THREE.Vector3(k * 1.25, 1.15, -0.4)); head.add(solid, new THREE.TubeGeometry(c, 20, 0.03, 6), I, 0xa85f24); for (let i = 1; i < 8; i++) { const q = c.getPoint(i / 8); head.add(solid, new THREE.TorusGeometry(0.035, 0.012, 5, 10).rotateY(1).translate(q.x, q.y, q.z), I, 0x2b1a10) } }
  const arm = () => { const a = new Batch(); a.add(solid, new THREE.CylinderGeometry(0.13, 0.19, 0.62, 12).translate(0, -0.31, 0), I, RED); a.add(metal, new THREE.TorusGeometry(0.18, 0.035, 6, 18).rotateX(Math.PI / 2).translate(0, -0.6, 0), I, GOLD); a.add(solid, new THREE.SphereGeometry(0.15, 14, 10).translate(0, -0.74, 0), I, 0xfbfbf8); return a.build({ cast: true }) }
  const h = head.build({ cast: true }), L = arm(), R = arm(); h.position.y = 1.82; L.position.set(0.42, 1.34, 0); R.position.set(-0.42, 1.34, 0)
  const stage = new Batch(); stage.add(solid, new THREE.CylinderGeometry(1.25, 1.35, 0.5, 28).translate(0, 0.25, 0), I, 0x7d1f1a); stage.add(metal, new THREE.TorusGeometry(1.28, 0.05, 6, 40).rotateX(Math.PI / 2).translate(0, 0.48, 0), I, GOLD); for (const x of [-1.75, 1.75]) { stage.box(solid, I, 0.7, 1.5, 0.6, x, 0.75, -0.3, 0x1d1e22); for (const y of [0.45, 1.05]) stage.add(metal, new THREE.CylinderGeometry(0.24, 0.24, 0.03, 22).rotateX(Math.PI / 2).translate(x, y, 0.01), I, 0x70767c) }
  const dancer = new THREE.Group(); dancer.add(body.build({ cast: true }), h, L, R); root.add(dancer, stage.build({ cast: true }))
  const p = place(EGG.prince.s, EGG.prince.d); root.position.set(p.x, p.y, p.z); root.rotation.y = p.heading + (Math.PI / 2) * Math.sign(EGG.prince.d)
  return { root, dance(time: number) {
    const b = time * (132 / 60) * Math.PI, hop = Math.abs(Math.sin(b)), side = Math.sin(b / 2)
    dancer.position.set(side * 0.28, 0.5 + hop * 0.16, 0); dancer.rotation.set(0, Math.sin(b / 4) * 0.7, side * 0.12)
    h.rotation.set(hop * 0.12, 0, -side * 0.22); L.rotation.set(-0.5, 0, 1.3 + 1.1 * side); R.rotation.set(-0.5, 0, -1.3 + 1.1 * side)
  } }
}

function raincoat() {
  const b = new Batch(), I = new THREE.Matrix4(), Y = 0xffd21f
  b.add(solid, new THREE.CylinderGeometry(0.07, 0.3, 0.72, 10, 1).scale(1, 1, 0.35).translate(0, -0.36, 0), I, Y); b.add(solid, new THREE.SphereGeometry(0.12, 10, 8).scale(1, 1, 0.6), I, Y)
  for (const k of [-1, 1]) b.add(solid, new THREE.CylinderGeometry(0.05, 0.07, 0.5, 8).rotateZ(k * 0.5).translate(k * 0.21, -0.28, 0), I, 0xf2c10f)
  const g = b.build({ cast: true }); g.scale.setScalar(0.72); return g
}

interface Spot { x: number; y: number; z: number }
/** A point h above the road at (s, d). */
const above = (s: number, d: number, h: number): Spot => { const p = place(s, d); return { x: p.x, y: p.y + h, z: p.z } }
export interface Encounter { name: string; text: string; stamina: number; heart: number }
const pose: Pose = { x: 0, y: 0, z: 0, heading: 0, phase: 0, run: 0, cheer: 0, fade: 1, lean: 0 }

/** Surprises along the course: street characters, a costumed crew and a man looking for his wife. */
export class Eggs {
  readonly group = new THREE.Group(); readonly met = new Set<string>()
  /** What somebody is saying right now and where, for the speech bubble. */
  speech: { text: string; at: () => Spot } | null = null
  husband: Runner | null = null
  private bike = bicycle(); private prince = prince(); private coat = raincoat(); private sign = placard('自己報的馬', '含淚也要跑完'); private crew = troupe(); private hint = placard('據研究指出', '吐舌頭會跑更快！'); private train = cardboardTrain(CARS); private called = 0; private ridden = 0; private boost = 0; private ready = false; private cues: { wait: number; go: () => void }[] = []; private line = 0; private wait = 0; private spoke = 0; private reunion = -1
  constructor(private sound: Sound, private tell: (text: string, seconds: number) => void) {
    this.coat.visible = false; this.group.add(this.bike, this.prince.root, this.coat, this.sign, this.hint, ...[...this.crew, ...this.train].map(q => q.model))
    for (const [sign, e] of [[this.sign, EGG.granny], [this.hint, EGG.tongue]] as const) { const g = place(e.s, e.d), h = g.heading + 0.8 * Math.PI * Math.sign(e.d); sign.position.set(g.x + Math.sin(h) * 0.3, g.y, g.z + Math.cos(h) * 0.3); sign.rotation.y = h }
  }
  /** How many there are to find in this race. */
  get total() { return 1 + Object.values(EGG).filter(e => e.s < Infinity).length + Number(RACE.convoy < Infinity) }
  reset() { this.met.clear(); this.cues = []; this.called = this.ridden = this.boost = 0; this.ready = false; this.husband = null; this.speech = null; this.line = 0; this.reunion = -1; this.coat.visible = false; this.hush() }
  hush() { this.sound.level('chant', 0); this.sound.level('techno', 0) }
  lookFor(a: Runner) { return a === this.husband ? HUSBAND : null }

  /** The runner sticks out their tongue. Only counts in front of the students. */
  tongue() { if (this.ready) { this.ready = false; this.boost = 5 } }
  /** Target speed after any surprise that puts a spring in the step. */
  spur(target: number) { return this.boost > 0 ? Math.min(FASTEST * 1.1, target * 1.22) : target }
  /** Sheltered by the three-hour convoy? */
  aboard(crowd: Crowd) { const p = crowd.player; return !!crowd.convoy?.shelters(p.s, p.d) && p.v > Convoy.speed * 0.9 }

  step(dt: number, crowd: Crowd, body: Body, before: number, finished: boolean, time: number): Encounter | null {
    const p = crowd.player; let met: Encounter | null = null
    const near = (q: { s: number; d: number }, range: number) => Math.max(0, 1 - Math.abs(q.s - p.s) / range) ** 1.4, pan = (d: number) => Math.max(-0.8, Math.min(0.8, (d - p.d) / 9))
    this.sound.level('chant', near(EGG.chant, 75) * 0.9, pan(EGG.chant.d)); this.sound.level('techno', near(EGG.prince, 80) * 0.75, pan(EGG.prince.d))
    const meet = (e: Encounter) => { if (!this.met.has(e.name)) { this.met.add(e.name); met = e } }
    if (Math.abs(p.s - EGG.chant.s) < 5) meet({ name: '阿彌陀佛', text: '阿彌陀佛，心靜自然快，體力 +3', stamina: 3, heart: -10 })
    if (Math.abs(p.s - EGG.prince.s) < 5) meet({ name: '電音三太子', text: '電音三太子加持，體力 +3', stamina: 3, heart: 0 })

    const passing = (s: number) => !finished && before < s && p.s >= s, cue = (wait: number, go: () => void) => this.cues.push({ wait, go })
    const call = (e: { s: number; d: number }, v: Voice, text: string, h = 2.3) => this.say(v, text, 1, (e.d - p.d) / 8, () => above(e.s, e.d, h))
    if (passing(EGG.auntie.s - 24)) {
      call(EGG.auntie, 'only30', '還有 30 公里而已！'); cue(2.3, () => call(EGG.auntie, 'jiayou', '加油加油！'))
      cue(4.1, () => { // whoever is just ahead answers for everybody
        const a = crowd.runners.reduce<Runner | null>((b, q) => q !== p && !q.pacer && q.s - p.s > 3 && q.s - p.s < 14 && Math.abs(q.d - p.d) < 4 && (!b || q.s < b.s) ? q : b, null)
        if (a) this.say('despair', '聽了好絕望喔…', 0.9, (a.d - p.d) / 8, () => above(a.s, a.d, 2.2)); meet({ name: '還有 30 公里而已', text: '阿姨說得很輕鬆', stamina: 0, heart: 0 })
      })
    }
    if (passing(EGG.troupe.s - 46)) this.cues.push({ wait: 0, go: () => this.sound.say('crew', 0.45, -0.5) }, { wait: 3.6, go: () => call({ s: EGG.troupe.s - 6, d: EGG.troupe.d }, 'crew', '加油！加油！加油！') })
    if (passing(EGG.troupe.s - EGG.troupe.half - 22)) meet({ name: '變裝加油團', text: '變裝加油團！靠左可以一路擊掌', stamina: 0, heart: 0 })
    if (passing(EGG.granny.s - 24)) {
      const tired = body.stamina < 35 || p.v < speedForPace(400)
      call(EGG.granny, 'granny', '自己報的馬，含淚也要跑完！', 3.5); if (tired) cue(3, () => call(EGG.granny, 'dontstop', '不要停下來，是你自己選的！', 3.5))
      cue(3.2, () => meet(tired ? { name: '舉牌阿嬤', text: '被阿嬤念了，體力 +4', stamina: 4, heart: 0 } : { name: '舉牌阿嬤', text: '阿嬤點點頭，繼續跑', stamina: 0, heart: 0 }))
    }
    if (passing(EGG.tongue.s - 30)) { this.ready = true; call(EGG.tongue, 'tongue', '吐舌頭會跑更快喔！', 3.5); this.tell('按 T 吐舌頭', 4) }
    if (this.boost === 5) { this.speech = { text: '😛', at: () => above(p.s, p.d, 2.15) }; this.spoke = 1.4; meet({ name: '吐舌頭跑更快', text: '吐舌頭！加速 5 秒，體力 +2', stamina: 2, heart: 0 }); cue(1.5, () => call(EGG.tongue, 'faster', '有效！真的變快了！', 3.5)) }
    this.boost = Math.max(0, this.boost - dt)
    if (passing(EGG.tongue.s + 5) && this.ready) { this.ready = false; meet({ name: '吐舌頭跑更快', text: '舌頭沒吐出來，下次試試', stamina: 0, heart: 0 }) }

    // From behind, or already up the road when the player is the faster one.
    if (passing(RACE.convoy)) crowd.dispatch(p.target > Convoy.speed ? p.s + 40 : p.s - 52, p.d > 0 ? p.d - 1.5 : p.d + 1.5)
    const c = crowd.convoy
    if (c && !finished) {
      const at = () => above(c.head.s, c.head.d, 2.2), pan = (c.head.d - p.d) / 8, gap = c.head.s - p.s
      if (this.called === 0 && gap > -24) { this.called = 1; this.sound.whistle(); this.say('train', '破三列車來了，借過借過！', 1, pan, at); meet({ name: '破三列車', text: gap > 0 ? '破三列車在前面！追上去比較省力' : '破三列車來了！跟在後面比較省力', stamina: 0, heart: 0 }) }
      if (this.called === 1 && gap > 1 && gap < 12) { this.called = 2; this.sound.whistle(); this.say('board', '要上車的，跟緊囉！', 1, pan, at) }
      if (this.aboard(crowd)) { this.ridden += kmAt(p.s) - kmAt(before); if (this.ridden > 1) meet({ name: '搭上破三列車', text: '跟著列車跑了 1 公里，體力 +3', stamina: 3, heart: 0 }) }
    }
    for (const c of this.cues.splice(0)) if ((c.wait -= dt) > 0) this.cues.push(c); else if (!finished) c.go()

    if (this.husband && !crowd.runners.includes(this.husband)) this.husband = null
    if (!finished && RACE.search.some(s => before < s && p.s >= s)) {
      // Somebody just out of view behind turns out to be looking for his wife.
      const pool = crowd.runners.filter(a => a !== p && !a.pacer && p.s - a.s > 8 && p.s - a.s < 45)
      this.husband = pool.reduce<Runner | null>((b, a) => !b || a.s > b.s ? a : b, null); this.wait = 0.5; if (this.husband) this.husband.water = false
    }
    const h = this.husband
    if (h && !finished) {
      const ahead = h.s - p.s; h.target = ahead < 6 ? p.v * 1.3 + 0.5 : ahead < 20 ? p.v * 1.12 : Math.max(p.v * 1.35, 6)
      this.wait -= dt
      if (this.wait < 0 && !this.speech && ahead > -22 && ahead < 30) { const [v, text] = LINES[this.line++ % LINES.length]; this.say(v, text, Math.max(0.25, 1 - Math.abs(ahead) / 36), (h.d - p.d) / 8, () => above(h.s, h.d, 2.5)); this.wait = 4.2; if (ahead > -6) meet({ name: '找老婆', text: '有人在找老婆', stamina: 0, heart: 0 }) }
    }
    if (finished && this.met.has('找老婆')) {
      if (this.reunion < 0) this.reunion = time
      if (time - this.reunion > 1.6 && this.reunion < 1e8) { this.say('wife', '老公，我早就跑完啦！', 1, -0.3, () => above(FINISH_S + 12, -3.6, 2.3)); this.reunion = 1e9 }
    }
    if (this.speech && (this.spoke -= dt) < 0) this.speech = null
    if (!this.speech && !finished && EGG.chant.s - p.s > -2 && EGG.chant.s - p.s < 45) { this.speech = { text: '♪ 阿～彌～陀～佛～', at: () => above(EGG.chant.s - 0.5, EGG.chant.d, 2.3) }; this.spoke = 0.5 }
    return met
  }
  /** Is a runner at (s, d) within reach of the costumed crew? */
  handAt(s: number, d: number) { return d < 0 && Math.abs(s - EGG.troupe.s) < EGG.troupe.half && Math.abs(EGG.troupe.d - d) < 2.4 }
  private say(v: Voice, text: string, gain: number, pan: number, at: () => Spot) { this.sound.say(v, gain, Math.max(-0.8, Math.min(0.8, pan))); this.speech = { text, at }; this.spoke = 2.6 }

  draw(mesh: PeopleMesh, cam: THREE.Vector3, crowd: Crowd, time: number) {
    const s = crowd.player.s
    this.bike.visible = Math.abs(s - EGG.chant.s) < 150; this.prince.root.visible = Math.abs(s - EGG.prince.s) < 150; if (this.prince.root.visible) this.prince.dance(time)
    if (this.bike.visible) { const p = place(EGG.chant.s - 0.5, EGG.chant.d); Object.assign(pose, { x: p.x, y: p.y + 0.17, z: p.z, heading: p.heading + Math.PI / 2 * Math.sign(EGG.chant.d) + Math.sin(time * 0.9) * 0.3, phase: 0, run: 0, cheer: 0.12 + 0.12 * Math.sin(time * 6.07), lean: Math.sin(time * 6.07) * 0.06, fade: 1 }); mesh.add(SINGER, pose, cam) }
    const stand = (look: Look, e: { s: number; d: number }, turn: number, cheer: number, lean = 0, lift = 0) => { const p = place(e.s, e.d); mesh.add(look, Object.assign(pose, { x: p.x, y: p.y + lift, z: p.z, heading: p.heading + turn * Math.PI * Math.sign(e.d), phase: 0, run: 0, cheer, lean, fade: 1 }), cam); return p }
    if (Math.abs(s - EGG.auntie.s) < 150) stand(AUNTIE, EGG.auntie, 0.72, 0.75 + 0.25 * Math.sin(time * 5), Math.sin(time * 3) * 0.04)
    this.sign.visible = Math.abs(s - EGG.granny.s) < 150; if (this.sign.visible) { stand(GRANNY, EGG.granny, 0.8, 1); this.sign.rotation.z = Math.sin(time * 2.2) * 0.05 }
    this.hint.visible = Math.abs(s - EGG.tongue.s) < 150
    if (this.hint.visible) for (const [i, shirt] of [0x2f9e8f, 0xf2f2f2, 0xf2a53a].entries()) stand({ ...base, shirt, sleeve: shirt, shorts: 0x2b3550, leg: 0x2b3550, shoe: 0xf2f2f2, hair: 0x17130f, acc: i === 1 ? 0 : 1 << ACC.ponytail, seed: 0.28 + i * 0.335 }, { s: EGG.tongue.s + (i - 1) * 1.3, d: EGG.tongue.d }, 0.8, i === 1 ? 1 : 0.6 + 0.4 * Math.sin(time * 5 + i))
    const show = Math.abs(s - EGG.troupe.s) < 160
    this.crew.forEach((q, i) => {
      q.model.visible = show; if (!show) return
      const look: Look = { ...base, ...q.look, scale: 1, seed: 0.06 + i * 0.111 }, lean = Math.sin(time * 4.2 + i * 1.3) * 0.07, w = (time * (0.8 + look.seed * 0.5) + look.seed * 40) * 4.5
      const e = { s: EGG.troupe.s + (i - (this.crew.length - 1) / 2) * 2.5, d: EGG.troupe.d }, p = stand(look, e, 0.6, 1, lean)
      q.model.position.set(p.x, p.y + 0.07 * Math.abs(Math.sin(w)), p.z); q.model.rotation.set(0, p.heading - 0.6 * Math.PI, lean) // hops with its wearer
    })
    this.train.forEach((q, i) => {
      const a = crowd.convoy?.cars[i]; q.model.visible = !!a; if (!a) return
      // Not between the camera and the player.
      const p = place(a.s, a.d), behind = s - a.s, heading = p.heading - Math.atan2(a.vd, a.v) * 0.7; if (behind > 0.5 && behind < 6.5 && Math.abs(a.d - crowd.player.d) < 0.9) { q.model.visible = false; return }
      mesh.add({ ...base, shorts: 0x22252c, leg: 0xe8b48c, shoe: 0xf7d038, ...q.look, scale: 1, seed: 0.1 + i * 0.12 }, Object.assign(pose, { x: p.x, y: p.y, z: p.z, heading, phase: a.phase, run: 1, cheer: 0, lean: 0, fade: 1 }), cam)
      q.model.position.set(p.x, p.y - 0.022 - 0.034 * Math.cos(2 * a.phase + 0.5), p.z); q.model.rotation.y = heading
    })
    const wife = place(FINISH_S + 12, -3.6)
    if (this.met.has('找老婆') && s > FINISH_S - 40) { Object.assign(pose, { x: wife.x, y: wife.y + 0.1, z: wife.z, heading: wife.heading + Math.PI, phase: 0, run: 0, cheer: 1, lean: 0, fade: 1 }); mesh.add(WIFE, pose, cam) }
    const h = this.husband; this.coat.visible = !!h
    if (h) {
      const q = place(h.s, h.d), c = Math.cos(q.heading), n = Math.sin(q.heading), lx = 0.34, lz = 0.24
      this.coat.position.set(q.x + c * lx + n * lz, q.y + 1.94 + Math.sin(time * 7) * 0.05, q.z - n * lx + c * lz); this.coat.rotation.set(Math.sin(time * 6) * 0.35, q.heading, Math.sin(time * 4.3) * 0.25)
    }
  }
}

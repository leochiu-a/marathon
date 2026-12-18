import * as THREE from 'three'
import { BloomEffect, EffectComposer, EffectPass, HueSaturationEffect, RenderPass, SMAAEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect } from 'postprocessing'
import { N8AOPostPass } from 'n8ao'
import './style.css'
import { Sound } from './audio'
import { stayAwake } from './awake'
import { Eggs } from './eggs'
import { Album, crop } from './album'
import { Staff } from './staff'
import { FARE, fare, fareAt, type Item } from './fare'
import { Cup } from './cup'
import { Calls } from './calls'
import { medal, wrapped } from './medal'
import { Squads } from './squads'
import { mats, RaceClock } from './world/timing'
import { Body, FASTEST, SLOWEST } from './body'
import { AID, aidNear, clockRate, dayAt, FINISH_S, frameAt, heightAt, kmAt, livelyAt, MARK, paceForSpeed, place, RACE, RACES, setRace, speedForPace, STAGES, stageAt, streetAt } from './course'
import { forRunner, type Weather, WEATHERS } from './weather'
import { Rain } from './world/rain'
import { PACER_LOOK, PLAYER_LOOK, runnerLook } from './crowd/looks'
import { PeopleMesh, type Look } from './crowd/mesh'
import { Crowd } from './crowd/sim'
import { QUALITY, TOUCH } from './device'
import { $, hms, Hud, mmss } from './hud'
import { Resolution } from './resolution'
import { rng } from './rng'
import { touchKeys } from './touch'
import { Confetti } from './world/props'
import type { Site } from './world/site'
import { sky } from './world/sky'
import { tickWind } from './world/trees'
import { scrap, World } from './world/world'

const FIELD = 1000, PLAYER_START = -24, COUNTDOWN = 7, SIP = 4 // SIP: stamina from one drink station

const renderer = new THREE.WebGLRenderer({ canvas: $('view') as HTMLCanvasElement, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false }) // only the composer draws to the canvas, and it brings its own depth
renderer.domElement.addEventListener('webglcontextlost', () => location.reload()) // the scenery is only on the graphics card, so it has to be built again
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap
const resolution = new Resolution(Math.min(devicePixelRatio, QUALITY.pixels), QUALITY.leastPixels, dpr => { renderer.setPixelRatio(dpr); composer.setSize(innerWidth, innerHeight) })
renderer.setPixelRatio(resolution.now)
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 0.25, 1600)
const light = sky(scene, renderer), confetti = new Confetti(), people = new PeopleMesh(FIELD + 2000, QUALITY.people), rain = new Rain()
scene.add(people.group, confetti.mesh, rain.group)
let weather = WEATHERS[0], dry = 1
const hud = new Hud(), sound = new Sound()
let world: World, eggs: Eggs, squads: Squads, staff: Staff // rebuilt for each race
const cup = new Cup(), album = new Album(), calls = new Calls(), clock = new RaceClock(), prize = medal(); scene.add(clock.group, prize, cup.mesh)

// Pacers carry balloons so they are easy to find
const balloons = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 18, 14).scale(1, 1.2, 1), new THREE.MeshPhysicalMaterial({ roughness: 0.25, clearcoat: 0.6 }), 9)
balloons.castShadow = true; balloons.frustumCulled = false; scene.add(balloons)
for (let i = 0; i < 9; i++) balloons.setColorAt(i, new THREE.Color([0xff5fa2, 0xffc45e, 0x27b3ac][i % 3]))

const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, multisampling: QUALITY.effects ? 0 : 2 }) // every sample is held in memory for the whole picture
composer.addPass(new RenderPass(scene, camera))
// Contact shading, edge smoothing and glow each read the whole picture several times, which phones cannot afford
if (QUALITY.effects) {
  const ao = new N8AOPostPass(scene, camera); ao.configuration.aoRadius = 1.6; ao.configuration.distanceFalloff = 1; ao.configuration.intensity = 2.6; ao.configuration.color = new THREE.Color(0x2a1a2e); ao.configuration.halfRes = true; ao.setQualityMode('Medium')
  ao.autoDetectTransparency = false // its extra passes for see-through things walk the whole scene twice a frame, for a few panes and nets
  composer.addPass(ao)
}
const fine = QUALITY.effects ? [new SMAAEffect(), new BloomEffect({ intensity: 0.55, luminanceThreshold: 0.92, luminanceSmoothing: 0.25, mipmapBlur: true })] : []
composer.addPass(new EffectPass(camera, ...fine, new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }), new HueSaturationEffect({ saturation: 0.12 }), new VignetteEffect({ darkness: 0.36, offset: 0.28 })))
const resize = () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); composer.setSize(innerWidth, innerHeight) }
addEventListener('resize', resize); resize()

type Mode = 'title' | 'countdown' | 'race' | 'done'
let mode: Mode = 'title', time = 0, sinceGun = -COUNTDOWN, raceClock = 0, passedLineAt = -1, paused = false
let crowd: Crowd, looks: Look[], body: Body, targetPace = RACE.steady, taken: Item[] = [], sipWait = 0, clapWait = 0, row = 0, heat = 0.3, splitKm = 0, splitClock = 0, lapKm = 0, lapClock = 0, splits: number[] = [], stage = STAGES[0], bumpWait = 0, warned = false, fov = 55
let from = STAGES[0] // where the next race starts
let snap = 0 // a photograph is due, from this side: -1 left, 1 right
let sprayWait = 0
let doneFor = 0 // seconds since the player finished
const camD = { v: 0.4, y: 0 }, eye = new THREE.Vector3(), look = new THREE.Vector3()
const keys = new Set<string>()
touchKeys()
const late = () => from !== STAGES[0]

function reset() {
  const r = rng(Date.now() & 0xffff), s = late() ? from.from + 4 : PLAYER_START
  const dress = (pacer: boolean) => pacer ? PACER_LOOK(r) : forRunner(runnerLook(r, 1000 + Math.floor(r.range(0, 8999))), weather)
  crowd = new Crowd(FIELD, s, r); body = new Body(); targetPace = RACE.steady
  looks = crowd.runners.map((a, i) => i === 0 ? PLAYER_LOOK : dress(a.pacer))
  crowd.onRemove = i => looks.splice(i, 1); crowd.onAdd = () => looks.push(dress(false))
  sinceGun = -COUNTDOWN; raceClock = 0; passedLineAt = -1
  if (late()) { // the first part is taken as run at the race's steady pace
    sinceGun = 9999; passedLineAt = 0; raceClock = from.km0 * RACE.steady; body.stamina = Math.max(40, 100 - body.drainPerKm(speedForPace(RACE.steady), 0.3) * from.km0 + SIP * AID.filter(a => a.to < from.from).length); body.heart = 148; crowd.player.run = 1
  }
  eggs.reset(); calls.reset(); staff.reset(); cup.reset(); album.reset(); snap = sprayWait = doneFor = 0; taken = []; clapWait = 0; row = 0; heat = 0.3; splits = []; splitKm = Math.floor(kmAt(s) / 5) * 5; splitClock = splitKm * RACE.steady; lapKm = Math.floor(kmAt(s)); lapClock = lapKm * RACE.steady; body.reset(); body.fuel = AID.filter(a => a.to < s).length; stage = stageAt(Math.max(0, s)); warned = false; camD.v = 0.4; camD.y = heightAt(s)
}
async function begin() {
  if (mode === 'countdown' || mode === 'race' || hurry) return
  sound.start(); void stayAwake(true) // both have to happen within the tap
  if (world.built < 1) { hurry = true; document.body.classList.add('loading'); await stocked; hurry = false; document.body.classList.remove('loading') }
  reset(); resolution.restart(); mode = late() ? 'race' : 'countdown'; $('title').hidden = $('result').hidden = true; $('result').classList.remove('photos'); document.body.classList.remove('menu'); hud.show(true); hud.clearPop(); hud.count('')
  if (late()) { hud.pop(`${from.name}　${from.note}`, 3.5); sound.beep(true) } else hud.pop(`主持人：${RACE.name}跑者早安！一起倒數！`, 2.6)
}
function menu() { reset(); mode = 'title'; $('result').hidden = true; $('result').classList.remove('photos'); $('title').hidden = false; document.body.classList.add('menu'); hud.show(false); hud.clearPop(); $('start').focus() }
function choose(q: typeof from) {
  from = q; for (const b of $('stages').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.id === q.id))
  $('start').textContent = late() ? `從${q.name}開始` : '站上起跑線'
  $('stageNote').textContent = late() ? `${q.note}。前 ${q.km0} 公里以每公里 ${mmss(RACE.steady)} 計算。` : `完整 ${RACE.km} 公里，大約 ${Math.round(FINISH_S / speedForPace(RACE.steady) / 60)} 分鐘。`
  reset()
}
function finish() {
  mode = 'done'
  const net = raceClock - passedLineAt, rank = crowd.rank(), pace = net / RACE.km
  splits.push((raceClock - splitClock) / (RACE.km - splitKm))
  $('rTime').textContent = hms(net); $('rGun').textContent = passedLineAt < 1 ? '' : `晶片時間。大會時間 ${hms(raceClock)}，多了走到起跑線的 ${Math.round(passedLineAt)} 秒`; $('rPace').textContent = `${mmss(pace)}/公里`; $('rRank').textContent = `${rank} / 1,000`; $('rBest').textContent = `${mmss(Math.min(...splits))}/公里`; $('rStamina').textContent = String(Math.round(body.stamina))
  $('rSplits').replaceChildren(...splits.map((v, i) => { const li = document.createElement('li'), b = document.createElement('b'), end = i === splits.length - 1 ? '終點' : `${(Math.floor(RACE.km / 5) - (splits.length - 2 - i)) * 5}K`; b.textContent = mmss(v); li.append(end, b); return li }))
  $('rEggs').textContent = eggs.met.size ? `遇到的彩蛋：${[...eggs.met].join('、')}` : `路上有${'零一二三四五六七八'[eggs.total]}個彩蛋，這次都沒遇到。`
  if (eggs.met.has('舉牌阿嬤')) $('rEggs').textContent += '。阿嬤有看到你跑完。'
  $('rNote').textContent = (late() ? `從${from.name}起跑，前 ${from.km0} 公里以每公里 ${mmss(RACE.steady)} 計算。` : '') + (splits[splits.length - 1] - splits[0] > 20 ? '後段掉速了。下次前半段放慢一點。' : body.stamina > 25 ? '體力還有剩，下次可以早一點加速。' : '體力用得剛好，配速很穩。')
  setTimeout(() => { if (mode === 'done') { void stayAwake(false); album.show(); $('result').hidden = false; document.body.classList.add('menu'); hud.show(false); hud.clearPop(); ($('again') as HTMLButtonElement).focus() } }, 8000)
}
const option = (text: string, small: string, id: string, go: () => void) => { const b = document.createElement('button'), k = document.createElement('small'); b.type = 'button'; b.dataset.id = id; b.disabled = true; k.textContent = small; b.append(text, k); b.onclick = go; return b }
for (const q of RACES) $('races').append(option(q.name, `${q.km}K`, q.id, () => { if (q !== RACE) void prepare(q) }))
for (const w of WEATHERS) $('weathers').append(option(w.name, `${w.degrees}°C`, w.id, () => { setWeather(w); reset() }))
function setWeather(w: Weather) {
  weather = w; light.setWeather(w); world.dress(w); $('when').textContent = `12 月，${RACE.start}，${w.name} ${w.degrees}°C`
  for (const b of $('weathers').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.id === w.id))
}
$('start').onclick = $('again').onclick = begin; $('menu').onclick = menu
// Where the screen is too small to show them beside the result, the photos open over it
const photos = (on: boolean) => { $('result').classList.toggle('photos', on); if (!on) $('rShow').focus() }
$('rShow').onclick = () => photos(true); $('rClose').onclick = () => photos(false); $('rPhotos').onclick = e => { if (e.target === e.currentTarget) photos(false) }
const UP = ['ArrowUp', 'KeyW'], DOWN = ['ArrowDown', 'KeyS']
/** One tap moves the target to the next five seconds per km; holding the key glides. */
const nudge = (by: number) => { targetPace = clampPace(Math.round(targetPace / 5) * 5 + by); gliding = 0 }
const clampPace = (p: number) => Math.min(540, Math.max(paceForSpeed(FASTEST), p))
let gliding = 0
addEventListener('keydown', e => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && (mode === 'race' || mode === 'countdown')) e.preventDefault()
  if (!e.repeat && e.code === 'KeyM') sound.toggle()
  if (!e.repeat && e.code === 'KeyP' && (mode === 'race' || mode === 'countdown')) { paused = !paused; $('paused').hidden = !paused; sound.pause(paused); void stayAwake(!paused) }
  if (!e.repeat && mode === 'race') { if (UP.includes(e.code)) nudge(-5); if (DOWN.includes(e.code)) nudge(5) }
  if (!e.repeat && e.code === 'KeyT' && mode === 'race') eggs.tongue()
  keys.add(e.code)
})
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear())
const held = (...k: string[]) => k.some(q => keys.has(q))

/** What the stamina left means for the rest of the race at speed v. */
function advise(v: number, left: number) {
  const o = body.outlook(v, left)
  if (o.resting) return { text: '放慢中，體力慢慢回復', mood: 'rest' as const }
  if (o.lasts >= left) return { text: '照這配速撐得到終點', mood: 'good' as const }
  return { text: `約撐 ${Math.max(1, Math.round(o.lasts))} 公里，建議 ${mmss(Math.ceil(o.even / 5) * 5)}`, mood: 'low' as const }
}
const CHEER: Record<string, number> = { renai: 0.62, memorial: 0.5, palace: 0.6, zhongshan: 0.72, dazhi: 0.35, viaduct: 0.3, river: 0.25, tiding: 0.35, finish: 0.95 }
function update(dt: number) {
  time += dt; tickWind(time); PeopleMesh.tick(time); confetti.step(dt)
  const p = crowd.player
  if (mode === 'countdown' || mode === 'race' || mode === 'done') {
    const before = sinceGun; sinceGun += dt
    if (mode === 'countdown') {
      const left = Math.ceil(-sinceGun); hud.count(left > 5 ? '' : left > 3 ? '各就各位' : left > 0 ? String(left) : '')
      for (const k of [3, 2, 1]) if (before < -k && sinceGun >= -k) sound.beep(k === 1)
      if (sinceGun >= 0) { mode = 'race'; sound.gun(); sound.roar(); confetti.fire(-1); hud.count(''); hud.pop('起跑！跟著人群慢慢往前', 3); heat = 1.2 }
    }
    const racing = mode === 'race', steer = racing ? Number(held('ArrowRight', 'KeyD')) - Number(held('ArrowLeft', 'KeyA')) : 0
    if (racing) { const way = Number(held(...DOWN)) - Number(held(...UP)); gliding = way ? gliding + dt : 0; if (gliding > 0.35) targetPace = clampPace(targetPace + way * 40 * dt) }
    const sprint = racing && held('Space', 'ShiftLeft', 'ShiftRight') && body.stamina > 3
    p.target = mode === 'done' ? (p.s < FINISH_S + 16 ? SLOWEST * 0.8 : 0) : Math.min(body.topSpeed, sprint ? Math.max(FASTEST, speedForPace(targetPace)) : speedForPace(targetPace))
    if (racing) p.target = eggs.spur(p.target)
    if (mode === 'done') {
      const was = doneFor; doneFor += dt
      if (was < 1.2 && doneFor >= 1.2) hud.show(false)
      if (was < 6.2 && doneFor >= 6.2) { snap = 1; sound.shutter() }
      if (was < 4.2 && doneFor >= 4.2) hud.pop('志工幫你掛上獎牌，披上毛巾', 3.4)
      if (was < 6.6 && doneFor >= 6.6) hud.pop('往前領完賽禮和香蕉，再去背板前拍一張', 2.4)
    }
    const s0 = p.s, ph0 = p.phase, { ahead } = crowd.step(dt, sinceGun, steer)
    const met = eggs.step(dt, crowd, body, s0, mode === 'done', time)
    if (met) { hud.pop(met.text, 3); body.recover(met.stamina); body.heart += met.heart }
    squads.step(p.s, time); cup.step(dt)
    for (const m of [0, ...mats(), FINISH_S]) if (Math.abs(m - p.s) < 45) for (const a of crowd.runners) if (a !== p && a.s >= m && a.s - a.v * dt < m) sound.chip(0.05 * (1 - Math.abs(m - p.s) / 45))
    if (sinceGun > 0 && mode === 'race') {
      calls.step(dt, crowd, (a, b) => eggs.speech ? [] : world.fansIn(a, b), weather, pan => sound.call(pan))
      const rate = clockRate(p.s), climb = (heightAt(p.s + 2) - heightAt(p.s - 2)) / 4, wind = stage.wind
      raceClock += dt * rate
      if (passedLineAt < 0 && p.s >= 0) { passedLineAt = raceClock; splitClock = raceClock; sound.beep(true); hud.pop('通過起跑線，晶片計時開始') }
      const draft = eggs.aboard(crowd) ? 2 : crowd.draft(); body.step({ v: p.v, draft, climb, wind, km: p.s > 0 ? kmAt(p.s) - kmAt(Math.max(0, s0)) : 0, raceSeconds: dt * rate })
      if (Math.floor(ph0 / Math.PI) !== Math.floor(p.phase / Math.PI)) { sound.step(p.v / FASTEST, weather.wet); sound.breathe(Math.min(1, Math.max(0, (body.heart - 150) / 45) * 0.6 + Math.max(0, 45 - body.stamina) / 60)) }
      const now = stageAt(Math.max(0, p.s)); if (now !== stage) { stage = now; hud.pop(`${now.name}　${now.note}`, 4) }
      if (!TOUCH && p.s > MARK.kaidao + 18 && s0 <= MARK.kaidao + 18) hud.pop('按住 C 回頭看，總統府在身後', 3)
      for (const [km, text] of RACE.moments) if (kmAt(p.s) >= km && kmAt(s0) < km) hud.pop(text, 4)
      if (p.s >= MARK.track && s0 < MARK.track) { sound.roar(); heat = 1.4 } // out of the gate, into the stadium
      const shot = staff.shoot(s0, p.s, time); if (shot) { snap = shot; sound.shutter(); hud.pop('攝影師拍到你了！', 1.6) }
      const medics = staff.medicsAhead(s0, p.s); if (medics) hud.pop(`前方醫護站，靠${medics > 0 ? '右' : '左'}側可以噴痠痛噴霧`, 3)
      sprayWait -= dt; if (sprayWait < 0 && staff.reaches(p.s, p.d)) { sprayWait = 20; staff.spray(time); sound.spray(); body.recover(4); hud.pop(body.sore > 0 ? '噴了藥，小腿鬆開了' : '腳涼涼的，體力 +4', 1.8); body.sore = 0 }
      sipWait -= dt; const aid = aidNear(p.s, p.d)
      const item = aid && Math.abs(p.d - aid.d) < 2.3 && sipWait < 0 ? fareAt(aid, p.s) : null
      if (aid && item && !taken.includes(item)) { const q = FARE[item]; taken.push(item); sipWait = 0.9; cup.take(Math.sign(aid.d), item); body.recover(q.stamina); body.heart -= q.heart; body.fuel += q.fuel ?? 0; if (item !== 'banana') sound.water(); hud.pop(`${q.said}，體力 +${q.stamina}`, 1.5) }
      const next = AID.filter(a => p.s > a.from - 40 && s0 <= a.from - 40); if (next.length) { taken = []; hud.pop(`前方補給站，${next.length > 1 ? '兩側都有' : `靠${next[0].d > 0 ? '右' : '左'}側跑`}：${fare(next[0]).map(q => FARE[q].name).join('、')}`, 3.5) }
      clapWait -= dt
      if (p.d ** 2 > 0 && clapWait < 0 && p.v > 1 && world.handAt(p.s, p.d)) { clapWait = 1.5; body.recover(0.3); sound.clap(); heat = Math.min(1.4, heat + 0.2); hud.pop('擊掌！', 0.9) }
      if (clapWait < 1.05 && p.v > 1 && eggs.handAt(p.s, p.d)) { clapWait = 1.5; body.recover(0.4); sound.clap(); heat = Math.min(1.4, heat + 0.1); hud.pop(`一路擊掌 ×${++row}`, 1.2) }
      bumpWait -= dt; if (ahead && p.s > 20 && p.v < p.target * 0.72 && bumpWait < 0) { bumpWait = 25; hud.pop('前面塞住了，往兩側找空隙', 2) }
      if (!warned && body.stamina < 25) { warned = true; hud.pop('體力快沒了。放慢到 6:30 以後會慢慢回復', 3.5) }
      const km = kmAt(p.s), cramped = body.cramp > 0; body.ease(dt, p.s > 0 ? kmAt(p.s) - kmAt(Math.max(0, s0)) : 0)
      if (cramped && body.cramp <= 0) hud.pop('好一點了。先慢慢跑，找醫護站噴一下', 3)
      if (km >= lapKm + 1 && km < RACE.km) {
        lapKm = Math.floor(km); const lap = raceClock - lapClock; lapClock = raceClock; sound.watch()
        const hit = body.kilometre(lapKm, p.v, RACE.km, Math.random())
        if (hit === 'wall') hud.pop('撞牆了！腿突然變得好重。放慢撐過去，吃點東西會好一點', 4.5)
        else if (hit === 'cramp') hud.pop('小腿抽筋了！先停下來拉一拉', 3.5)
        else if (lapKm % 5) hud.pop(`手錶：第 ${lapKm} 公里 ${mmss(lap)}`, 1.6)
      }
      if (km >= splitKm + 5 && km < RACE.km) { const each = (raceClock - splitClock) / 5; splits.push(each); splitKm += 5; splitClock = raceClock; hud.pop(`${splitKm} 公里　平均 ${mmss(each)}`, 2.8); sound.beep() }
      if (p.s >= FINISH_S) { sound.beep(true); sound.gun(); sound.roar(); confetti.fire(FINISH_S + 13); hud.pop(`完賽！${RACE.km} 公里`, 4); heat = 1.4; finish() }
      hud.update({ v: p.v, pace: paceForSpeed(p.v), target: targetPace, heart: body.heart, stamina: body.stamina, advice: advise(sprint ? p.target : speedForPace(targetPace), RACE.km - kmAt(p.s)), draft: draft > 0.3 && p.v > 2, km: kmAt(p.s), place: streetAt(p.s), clock: passedLineAt < 0 ? 0 : raceClock - passedLineAt, rank: crowd.rank(), dt })
    } else if (mode === 'countdown') hud.update({ v: 0, pace: 0, target: targetPace, heart: body.heart, stamina: 100, advice: advise(speedForPace(targetPace), RACE.km), draft: false, km: 0, place: '市民廣場', clock: 0, rank: crowd.rank(), dt })
    heat += (CHEER[stage.id] * (p.s < 60 ? 1.5 : 1) - heat) * dt * 0.25
    const full = p.s < 0 || livelyAt(p.s) // between the busy places there is little more than feet and breath
    sound.ambience(full ? 0.5 + heat * 0.3 : CHEER[stage.id] * 0.35, full ? heat : heat * 0.3, Math.min(1, stage.wind * 1.2), dry)
    $('weary').style.opacity = mode === 'race' ? (Math.min(1, Math.max(0, 32 - body.stamina) / 32) * (0.62 + 0.2 * Math.sin(time * body.heart / 60 * Math.PI * 2))).toFixed(2) : '0'
  }
  else if (late()) { // the title page follows the pack through the chosen stage
    p.target = speedForPace(RACE.steady); crowd.step(dt, sinceGun, 0); if (p.s > Math.min(from.to, FINISH_S - 30)) reset()
  }
}
/** Puts the camera, scenery and people where the race now is. Once per picture, however many steps the race took. */
function stageView(dt: number) {
  const p = crowd.player, still = mode === 'title' && !late()
  moveCamera(dt); light.setDay(dayAt(p.s))
  world.update(p.s, time, camera.position, light.day, light.haze, weather.cloud); fillPeople()
  dry += (Number(RACE.cover.some(([a, b]) => p.s > a && p.s < b)) - dry) * Math.min(1, dt * 2); const road = place(p.s, p.d); rain.update(time, camera.position, road, weather.rain * (1 - dry))
  const focus = frameAt(still ? -14 : p.s + 16); light.follow(focus.x, focus.y, focus.z); light.move(camera.position)
}

const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), ease = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (t * 6 - 15) + 10) }
function titleCam(out: THREE.Vector3, at: THREE.Vector3) {
  const a = place(20 + Math.sin(time * 0.13) * 1.5, 3.4 + Math.sin(time * 0.1)); out.set(a.x, 3.3 + Math.sin(time * 0.17) * 0.25, a.z)
  at.set(a.x + 30, 8.6, a.z + 12.5)
}
function chase(out: THREE.Vector3, at: THREE.Vector3) {
  const p = crowd.player, back = held('KeyC') && mode === 'race' ? -1 : 1, dist = 4.5 + p.v * 0.06
  const a = place(p.s - dist * back, camD.v), b = place(p.s + 7 * back, camD.v * 0.9 + p.d * 0.1)
  out.set(a.x, camD.y + 2.35, a.z); at.set(b.x, camD.y * 0.4 + b.y * 0.6 + 1.42, b.z)
  // In a bend the road ahead is off to one side of the runner: turn back towards them just enough to keep them near the middle, however narrow the screen
  const q = place(p.s, p.d), far = Math.hypot(at.x - out.x, at.z - out.z), ahead = Math.atan2(at.x - out.x, at.z - out.z), off = Math.atan2(q.x - out.x, q.z - out.z) - ahead, aside = Math.atan2(Math.sin(off), Math.cos(off))
  const most = Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * camera.aspect) * 0.35, aim = ahead + aside - most * Math.tanh(aside / most)
  at.x = out.x + Math.sin(aim) * far; at.z = out.z + Math.cos(aim) * far
}
/** Swings round to the front once the line is crossed, to see the medal go on. */
function salute(out: THREE.Vector3, at: THREE.Vector3) {
  const p = crowd.player, t = ease((doneFor - 1) / 3.5), q = place(p.s, p.d), turn = q.heading + Math.PI + t * 2.75, dist = 4.6 - t * 1.5
  chase(tmpA, tmpB); out.set(q.x + Math.sin(turn) * dist, q.y + 2.35 - t * 0.75, q.z + Math.cos(turn) * dist); at.set(q.x, q.y + 1.3, q.z)
  const k = Math.min(1, doneFor); out.lerpVectors(tmpA, out, k); at.lerpVectors(tmpB, at, k)
}
function moveCamera(dt: number) {
  const p = crowd.player; camD.v += (p.d - camD.v) * Math.min(1, dt * 4.5); camD.y = heightAt(p.s - 2)
  if (mode === 'title' && !late()) titleCam(eye, look)
  else if (mode === 'countdown') {
    // Crane down over the whole field and settle behind the player
    const t = ease((sinceGun + COUNTDOWN) / (COUNTDOWN - 1.5)), a = place(-92, -5), b = place(-30, 0)
    chase(eye, look); tmpA.set(a.x, 13, a.z).lerp(eye, t); tmpB.set(b.x, 3, b.z).lerp(look, Math.min(1, t * 1.25))
    eye.copy(tmpA); look.copy(tmpB)
  } else if (mode === 'done') salute(eye, look)
  else chase(eye, look)
  camera.position.copy(eye)
  if (mode === 'race') camera.position.y += Math.sin(p.phase * 2) * (0.012 + Math.max(0, 30 - body.stamina) * 0.0009) * Math.min(1, p.v / 4)
  camera.lookAt(look)
  const want = mode === 'race' ? 55 + Math.max(0, p.v - 4.5) * 2.4 : 55; fov += (want - fov) * Math.min(1, dt * 3); if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix() }
}

/** Draws the runner as the photographer sees them, keeps that, and puts the race back as it was. Nothing of it reaches the screen. */
function photograph() {
  const p = crowd.player, q = place(p.s, p.d), from = place(p.s + (mode === 'done' ? 3.4 : 4.8), p.d + snap * 1.3), { width, height } = renderer.domElement
  camera.position.set(from.x, from.y + 0.8, from.z); camera.lookAt(q.x, q.y + 1.42, q.z) // from low down, so that whatever stands behind gets in too
 ; camera.fov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(20)) * height / crop(width, height).h) * THREE.MathUtils.RAD2DEG; camera.updateProjectionMatrix()
  fillPeople(); composer.render(); album.add(renderer.domElement, `${mode === 'done' ? '完賽' : streetAt(p.s)}　${mode === 'done' ? RACE.km : Math.floor(kmAt(p.s) * 10) / 10}K　${hms(raceClock - Math.max(0, passedLineAt))}`)
  snap = 0; camera.fov = fov; camera.updateProjectionMatrix(); stageView(0)
}
const spot = new THREE.Vector3()
/** Speech bubble over whoever is talking. */
function bubble() {
  const e = $('bubble'), q = eggs.speech ?? calls.speech; let on = !!q && (mode === 'race' || mode === 'done') && $('result').hidden
  if (q && on) { camera.updateMatrixWorld(); spot.copy(q.at()).project(camera); on = spot.z < 1 && Math.abs(spot.x) < 0.95 && Math.abs(spot.y) < 1.2; if (on) { e.textContent = q.text; e.hidden = false; const room = e.offsetWidth / 2 + 8; e.style.left = `${Math.max(room, Math.min(innerWidth - room, (spot.x + 1) / 2 * innerWidth)).toFixed(1)}px`; e.style.top = `${Math.max(24, 50 - spot.y * 50).toFixed(2)}%` } }
  e.hidden = !on
}
const pose = { x: 0, y: 0, z: 0, heading: 0, phase: 0, run: 0, cheer: 0, fade: 1, lean: 0 }, M = new THREE.Matrix4(), balloon = new THREE.Vector3()
function fillPeople() {
  camera.updateMatrixWorld(); people.begin(camera); $('tongue').hidden = !eggs.ready
  const p = crowd.player, chasing = mode !== 'countdown' && (mode !== 'title' || late()), back = held('KeyC') && mode === 'race'
  let pacer = 0; const p0 = place(p.s, p.d)
  prize.visible = mode === 'done' && p.s > FINISH_S + 11; prize.position.set(p0.x, p0.y, p0.z); prize.rotation.y = p0.heading
  crowd.runners.forEach((a, i) => {
    if (Math.abs(a.s - p.s) > 260) return
    const q = place(a.s, a.d); pose.x = q.x; pose.z = q.z; pose.y = q.y; pose.heading = q.heading - (a.v > 0.5 ? Math.atan2(a.vd, a.v) * 0.7 : 0)
    pose.phase = a.phase; pose.run = a.run; pose.lean = a.vd * 0.03 * a.run; pose.cheer = 0; pose.fade = 1
    if (mode === 'done' && i === 0) pose.cheer = doneFor < 3.5 ? 1 : 0
    if (!i && cup.lift) pose.cheer = cup.lift * 0.5
    if (i && looks[i].seed > 0.35) pose.cheer = Math.abs(a.s - FINISH_S - 2) < 7 ? 1 : Math.abs(sinceGun) < 3.5 ? Math.min(1, 3.5 - Math.abs(sinceGun)) : 0 // hands up for the gun and the line
    // Runners between the camera and the player turn see-through
    if (i && mode !== 'done' && !snap && (chasing || sinceGun > -3)) {
      const behind = back ? a.s - p.s : p.s - a.s, side = Math.abs(a.d - camD.v)
      if (behind > 0.5 && behind < 6.2 && side < 1.25) pose.fade = Math.max(0, Math.min(1, (side - 0.62) / 0.6)); if (pose.fade < 0.15) pose.fade = 0
    }
    if (i && (mode === 'done' || snap)) { // nor may anyone stand in front of the medal
      const cx = p0.x - camera.position.x, cz = p0.z - camera.position.z, ax = q.x - camera.position.x, az = q.z - camera.position.z, l = Math.hypot(cx, cz), along = (ax * cx + az * cz) / l
      if (along > -0.5 && along < l - 0.3 && Math.abs(ax * cz - az * cx) / l < 0.9) return
    }
    const guise = eggs.lookFor(a), dress = guise ?? (!i && cup.lift ? { ...looks[0], seed: 0.01 } : looks[i]); // that seed lifts only the left arm
    if (guise) pose.cheer = 1; people.add(a.s > FINISH_S + 11 ? wrapped(dress) : dress, pose)
    if (a.pacer) for (let k = 0; k < 3; k++) {
      const sway = Math.sin(time * 1.7 + k * 2 + pacer) * 0.09; balloon.set(q.x + (k - 1) * 0.27 + sway, q.y + 2.3 + (k === 1 ? 0.3 : 0) + Math.abs(Math.sin(a.phase)) * 0.05 * a.run, q.z + sway + (k === 1 ? 0.16 : 0))
      const size = THREE.MathUtils.smoothstep(balloon.distanceTo(camera.position), 1, 2.6); M.makeScale(size, size, size).setPosition(balloon) // gone before one can fill the screen
      balloons.setMatrixAt(pacer * 3 + k, M); if (k === 2) pacer++
    }
  })
  balloons.count = pacer * 3; balloons.instanceMatrix.needsUpdate = true
  eggs.draw(people, crowd, time); squads.draw(people, p.s, time); staff.draw(people, p.s, p.d, time); cup.draw(p.s, p.d); clock.update(raceClock, p.s); bubble()
  world.drawFans(people, camera.position, Math.max(0, p.s), mode === 'title' ? 0.7 : heat, time)
  people.end()
}

const rest = (ms = 0) => new Promise(r => setTimeout(r, ms)) // lets the page paint between steps
/** The loading runner covers the race's distance. */
const progress = (at: number) => { document.querySelector<HTMLElement>('.lane')!.style.setProperty('--at', String(at)); $('loaderKm').textContent = (at * RACE.km).toFixed(1); return rest() }
let stocked: Promise<void>, hurry = false // hurry: someone is waiting at the start line for the rest of the course
// Graphics chips build their programs per kind of target, so this one has to match the one the race is drawn to
const peek = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: composer.multisampling }), scout = new THREE.PerspectiveCamera(55, 1, 0.25, 1600)
/** Lays out a race, then opens its title page as soon as the start line is standing. The rest of the course follows behind it. */
async function prepare(race: typeof RACE) {
  const go = $('start') as HTMLButtonElement
  renderer.setAnimationLoop(null); document.body.classList.add('menu', 'loading'); go.disabled = true
  for (const b of document.querySelectorAll<HTMLButtonElement>('fieldset button')) { b.disabled = true; if (b.parentElement!.id === 'races') b.setAttribute('aria-pressed', String(b.dataset.id === race.id)) }
  setRace(race); hud.load()
  $('label').textContent = race.label; $('blurb').textContent = race.blurb; $('rTitle').textContent = `${race.name}完賽，${race.km} 公里`
  $('stages').replaceChildren($('stages').firstElementChild!, ...STAGES.map(q => option(q.name, q.km0 ? `${q.km0}K` : '起點', q.id, () => choose(q))))
  if (world) { scrap(world.group); scrap(eggs.group); scrap(squads.group); scrap(staff.group) }
  world = new World(); eggs = new Eggs(sound, (text, seconds) => hud.pop(text, seconds)); squads = new Squads(sound); staff = new Staff(); scene.add(world.group, eggs.group, squads.group, staff.group)
  let at = 0; await progress(at)
  const first: Site[] = []
  while (!world.readyAt(PLAYER_START)) { first.push(world.buildNext()); await progress(at += (1 - at) / 2) }
  setWeather(weather); choose(STAGES[0]); update(0.001); stageView(0.001); confetti.mesh.visible = true; composer.render(); confetti.mesh.visible = false; // drawn once ahead of the gun, so nothing has to be prepared when it fires
  await progress(1)
  for (const b of document.querySelectorAll<HTMLButtonElement>('#races button, #weathers button')) b.disabled = false
  hurry = false; stocked = stock(world, first); go.disabled = false; go.focus(); document.body.classList.remove('loading'); last = performance.now(); renderer.setAnimationLoop(frame); void rest(300).then(() => sound.load()) // once the title page has been painted
}
/** Draws the whole of a stage once, unseen, so that the graphics card holds all of it before the race gets there and the page can let go of its own copy. */
function ready(site: Site) {
  const a = place(site.from + 1, 0), b = place(site.from + 30, 0), all = (culled: boolean) => site.group.traverse(o => { o.frustumCulled = culled }); scout.position.set(a.x, a.y + 2.4, a.z); scout.lookAt(b.x, b.y + 1.4, b.z)
  site.group.visible = true; all(false); renderer.setRenderTarget(peek); renderer.render(scene, scout); renderer.setRenderTarget(null); all(true); site.group.visible = false
}
/** Builds the rest of the course behind the title page, opening each starting point as it becomes ready. */
async function stock(w: World, first: Site[]) {
  const open = () => { for (const q of STAGES) if (w.readyAt(q.from + 4)) $('stages').querySelector<HTMLButtonElement>(`[data-id=${q.id}]`)!.disabled = false }
  for (const q of first) { await (hurry ? progress(w.built) : rest(120)); if (w !== world) return; ready(q) }
  for (open(); w.built < 1; open()) {
    await (hurry ? progress(w.built) : rest(120)); if (w !== world) return // another race was chosen
    ready(w.buildNext())
  }
}
let last = 0
function frame(now: number) {
  const ms = now - last; last = now; if (document.hidden) return
  if (!paused) { const dt = Math.min(0.1, ms / 1000); for (let left = dt; left > 0; left -= 1 / 40) update(Math.min(left, 1 / 40)); stageView(dt); if (world.built === 1) resolution.frame(Math.min(ms, 100)) }
  if (snap) photograph()
  composer.render()
}
await prepare(RACES[0])
if (import.meta.env.DEV) Object.assign(window, { game: { light, course: await import('./course'), get crowd() { return crowd }, get mode() { return mode }, get body() { return body }, get dpr() { return resolution.now }, get clock() { return raceClock }, renderer, camera, keys, begin, scene, get world() { return world }, get eggs() { return eggs }, race: (i: number) => prepare(RACES[i]), startAt: (i: number) => { choose(STAGES[i]); begin() }, stop: () => renderer.setAnimationLoop(null), draw: () => composer.render(), advance: (t: number) => { for (let q = 0; q < t; q += 1 / 40) { update(1 / 40); stageView(1 / 40); if (snap) photograph() } composer.render() } } })

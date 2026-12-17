import routes from './route.json'
import { RACE } from './course'
import { TOUCH } from './device'

const $ = (id: string) => document.getElementById(id)!
export const mmss = (sec: number) => { const s = Math.round(sec); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }
export const hms = (sec: number) => { const s = Math.floor(sec); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` }

/** Text set again, even to the same words, makes the page lay itself out again. */
const write = (e: HTMLElement, text: string) => { if (e.textContent !== text) e.textContent = text }

const BOLD = TOUCH ? 1.9 : 1 // the map is shown much smaller on a phone, so it is drawn with thicker lines

/** Course outline with the distance covered so far. */
class CourseMap {
  private g = ($('map') as HTMLCanvasElement).getContext('2d')!
  private pts: { x: number; y: number; at: number }[] = []; private drawn = NaN
  load() {
    const route = routes[RACE.id], k = Math.cos((25.05 * Math.PI) / 180), P = route.map(([x, y]) => [x * k, y]), xs = P.map(p => p[0]), ys = P.map(p => p[1])
    const x0 = Math.min(...xs), y1 = Math.max(...ys), sc = Math.min(360 / (Math.max(...xs) - x0), 250 / (y1 - Math.min(...ys)))
    let len = 0; const l = P.map((p, i) => i ? (len += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1])) : 0)
    this.pts = P.map((p, i) => ({ x: 20 + (p[0] - x0) * sc, y: 28 + (y1 - p[1]) * sc, at: (l[i] / len) * RACE.km })); this.drawn = NaN
  }
  /** Redraws once the runner has moved far enough to see, about once a second. */
  draw(km: number) {
    if (Math.abs(km - this.drawn) < 0.05) return; this.drawn = km
    const g = this.g; g.clearRect(0, 0, 400, 300); g.lineJoin = g.lineCap = 'round'
    const line = (to: number, color: string, w: number) => { g.strokeStyle = color; g.lineWidth = w * BOLD; g.beginPath(); for (const p of this.pts) { if (p.at > to) break; g.lineTo(p.x, p.y) } g.stroke() }
    line(RACE.km, 'rgba(255,255,255,.5)', 5); line(km, '#27b3ac', 8)
    let i = this.pts.findIndex(p => p.at >= km); if (i < 1) i = 1
    const a = this.pts[i - 1], b = this.pts[i], t = Math.min(1, Math.max(0, (km - a.at) / (b.at - a.at || 1))), x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 9 * BOLD, 0, 7); g.fill(); g.fillStyle = '#ff6f4d'; g.beginPath(); g.arc(x, y, 6 * BOLD, 0, 7); g.fill()
  }
}

export class Hud {
  private map = new CourseMap(); private el = Object.fromEntries(['pace', 'target', 'heart', 'stamina', 'staminaText', 'advice', 'draft', 'km', 'place', 'clock', 'rank', 'pop', 'count'].map(k => [k, $(k)])) as Record<string, HTMLElement>
  private until = 0; private beat = 0
  /** Set up for the race about to be run. */
  load() { this.map.load(); $('total').textContent = `/ ${RACE.km} 公里` }
  show(on: boolean) { $('hud').hidden = !on }
  update(s: { v: number; pace: number; target: number; heart: number; stamina: number; advice: { text: string; mood: 'good' | 'low' | 'rest' }; draft: boolean; km: number; place: string; clock: number; rank: number; dt: number }) {
    const e = this.el
    write(e.pace, s.v < 0.6 ? '--:--' : mmss(Math.min(s.pace, 1199))); write(e.target, mmss(s.target))
    write(e.heart, String(Math.round(s.heart))); write(e.staminaText, String(Math.round(s.stamina)))
    e.stamina.style.transform = `scaleX(${s.stamina / 100})`; e.stamina.style.background = s.stamina > 50 ? '#27b3ac' : s.stamina > 25 ? '#ffc45e' : '#ff6f4d'
    write(e.advice, s.advice.text); e.advice.dataset.mood = s.advice.mood
    e.draft.classList.toggle('on', s.draft); write(e.km, s.km >= RACE.km ? String(RACE.km) : (Math.floor(s.km * 100) / 100).toFixed(2)); write(e.place, s.place); write(e.clock, hms(s.clock)); write(e.rank, String(s.rank))
    this.beat += (s.dt * s.heart) / 60; (e.heart.previousElementSibling as HTMLElement).style.transform = `scale(${1 + 0.28 * Math.max(0, 1 - (this.beat % 1) * 4)})`
    this.map.draw(s.km)
    if (this.until > 0 && (this.until -= s.dt) <= 0) e.pop.classList.remove('on')
  }
  pop(text: string, seconds = 2) { this.el.pop.textContent = text; this.el.pop.classList.add('on'); this.until = seconds }
  clearPop() { this.el.pop.classList.remove('on'); this.until = 0 }
  count(text: string) { if (this.el.count.textContent !== text) { this.el.count.textContent = text; this.el.count.className = text.length > 1 ? 'words' : '' } }
}
export { $ }

import { aidNear, FINISH_S, kmAt, place, RACE, streetAt } from './course'
import { FARE, fareAt } from './fare'
import type { Crowd } from './crowd/sim'
import type { Weather } from './weather'

/** Someone beside the road who could call out. */
export interface Caller { s: number; d: number; x: number; y: number; z: number; crew: boolean }

const ALWAYS = ['加油！', '跑者加油！', '你很棒！', '腳步很漂亮！', '加油加油加油！', '帥喔！', '保持這個節奏！']
const EARLY = ['不要衝，後面還很長！', '早安，加油！', '慢慢來，跑得開心！']
const LATE = ['撐住！你可以的！', '不要停，小步跑也好！', '都跑到這裡了，加油！', '深呼吸，再一下下！']
const CREW = ['後面桌子還有！', '杯子丟旁邊就好！', '辛苦了，加油！']
const CHAT = ['先不要追，慢慢跑', '等一下吃什麼？', '你第幾次跑台北馬？', '昨天緊張到睡不著', '我跟在你後面喔！']
const WET = ['鞋子全濕了…', '下雨反而比較涼', '小心水窪！']
/** What runners remark on as they pass it, by the name of the street. */
const SIGHTS: Record<string, string[]> = {
  國父紀念館: ['人好多喔！', '平常哪能跑在仁愛路中間'], '忠孝西路・北門': ['北門耶！', '第一次從路中間看北門'], 凱達格蘭大道: ['總統府耶！', '等一下回頭拍一張'], 中山北路: ['樹好漂亮', '前面就是中山橋了'],
  環東高架: ['第一次用跑的上高架', '這個坡好長…'], 麥帥一橋: ['橋上風好大', '過橋就快到了'], 塔悠路: ['終於離開河濱了！'], 南京東路: ['快到田徑場了！'], 南京東路五段: ['看到小巨蛋就快到了'], 南京東路四段: ['看到終點了！'],
}
const SORE = ['我當初幹嘛報名…', '腳快抽筋了…', '先走到下一個水站', '膝蓋，再陪我一下', '明天請假好了…', '跑完要吃一大碗麵']

/** Ordinary voices along the course: supporters, volunteers and the runners nearby. */
export class Calls {
  speech: { text: string; at: () => { x: number; y: number; z: number } } | null = null
  private left = 0; private wait = 5; private recent: string[] = []
  reset() { this.speech = null; this.wait = 5 }
  /** heard: called with -1..1, the side a shout comes from. */
  step(dt: number, crowd: Crowd, near: (from: number, to: number) => Caller[], weather: Weather, heard: (pan: number) => void) {
    if (this.speech && (this.left -= dt) < 0) this.speech = null
    if ((this.wait -= dt) > 0) return
    const p = crowd.player, km = kmAt(p.s), left = RACE.km - km, worn = km / RACE.km > 0.68
    this.wait = 1 // looked again shortly if nobody is about
    const fans = near(p.s + 9, p.s + 24), one = fans[Math.floor(Math.random() * fans.length)]
    const pacer = crowd.runners.find(a => a.pacer && a.s - p.s > 2 && a.s - p.s < 14)
    if (pacer && Math.random() < 0.3) this.say(['跟著氣球跑，肩膀放鬆！', '配速很穩，跟好！', '前面有水站，記得喝！'], () => { const q = place(pacer.s, pacer.d); return { ...q, y: q.y + 2.95 } })
    else if (one && Math.random() < 0.7) {
      const aid = aidNear(one.s, one.d), lines = one.crew ? [...aid ? FARE[fareAt(aid, one.s)].calls : [], ...CREW] : left < 1.2 ? ['最後一公里！衝啊！', '終點就在前面！'] : worn ? [...LATE, ...ALWAYS.slice(0, 3), `剩下 ${Math.ceil(left)} 公里！`] : km < 5 ? [...ALWAYS, ...EARLY] : ALWAYS
      this.say(lines, () => ({ x: one.x, y: one.y + 2.05, z: one.z })); heard(Math.sign(one.d) * 0.6)
    } else {
      const a = crowd.runners.find(a => a !== p && !a.pacer && a.s - p.s > 4 && a.s - p.s < 12 && Math.abs(a.d - p.d) < 3.5 && (!worn || a.walk > 0 || Math.random() < 0.3)); if (!a || p.s > FINISH_S - 40) return
      this.say([...SIGHTS[streetAt(p.s)] ?? [], ...worn ? SORE : weather.wet ? [...CHAT, ...WET] : CHAT], () => { const q = place(a.s, a.d); return { ...q, y: q.y + 2.1 } })
    }
  }
  private say(lines: string[], at: () => { x: number; y: number; z: number }) {
    const fresh = lines.filter(t => !this.recent.includes(t)), text = fresh[Math.floor(Math.random() * fresh.length)]
    if (!text) return // all of it was said a moment ago
    this.recent = [...this.recent.slice(-4), text]; this.speech = { text, at }; this.left = 2.3; this.wait = 7 + Math.random() * 6
  }
}

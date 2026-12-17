/**
 * The two races, each as a list of streets to run down plus everything placed along them.
 * Streets keep their real order and turns; their lengths are folded to a tenth or less.
 */
const deg = Math.PI / 180, RIGHT = 90, LEFT = -90
export const BEFORE = 240 // straight road behind the start line
export const RING_RADIUS = 31, UTURN = 9, TRACK = { radius: 26, straight: 84 }, VIADUCT_Y = 11

export type Piece = { len: number; turn: number } // turn in radians, positive = right
export type Keys = [s: number, value: number][]
export interface Stage { id: string; name: string; from: number; to: number; km0: number; km1: number; /** runners kept around the player */ field: number; /** headwind, 0..1 */ wind: number; note: string }
/** Something standing at (s, d) that reaches half metres along the road either way. */
export interface Post { s: number; d: number; half: number }
export interface Race {
  id: 'full' | 'half'; name: string; label: string; km: number; start: string; blurb: string; finish: string
  /** seconds per km the player starts with, also assumed for any part skipped */ steady: number
  /** by km: 0 = grey first light, 1 = clear blue day; the full race clouds over again after the riverside */ day: Keys
  pieces: Piece[]; marks: Record<string, number>; stages: Stage[]; /** road surface height */ height: Keys; /** half the width runners may use */ width: Keys
  /** drink tables: where each starts and on which side, 1 = right */ aid: [s: number, side: 1 | -1][]
  /** metres of street before the finish lined with supporters */ cheer: number
  eggs: Record<'chant' | 'prince' | 'auntie' | 'troupe' | 'tongue' | 'granny', Post>; /** where a man starts looking for his wife */ search: number[]; /** drum squads: where and on which side */ squads: [s: number, side: 1 | -1][]; /** photographers, who shoot runners coming towards them */ photos: [s: number, side: 1 | -1][]; /** medics with spray */ medics: [s: number, side: 1 | -1][]; /** what goes through a runner's mind, by km */ moments: [km: number, text: string][]; /** where the three-hour convoy shows up */ convoy: number
  streets: [number, string][]
  /** stretches with a deck overhead that keeps the rain off */ cover: [number, number][]
}
/** For surprises that belong to the other race: never reached. */
const NOWHERE: Post = { s: Infinity, d: 1, half: 0 }

export const sOn = (stages: Stage[], km: number) => { const q = stages.find(t => km <= t.km1) ?? stages[stages.length - 1]; return q.from + ((km - q.km0) / (q.km1 - q.km0)) * (q.to - q.from) }
const stage = (id: string, name: string, from: number, to: number, km0: number, km1: number, field: number, note: string, wind = 0): Stage => ({ id, name, from, to, km0, km1, field, wind, note })

function draw() {
  const pieces: Piece[] = [], marks: Record<string, number> = {}; let length = -BEFORE
  return {
    pieces, marks,
    line(len: number) { pieces.push({ len, turn: 0 }); length += len },
    arc(radius: number, angle: number) { const len = Math.abs(radius * angle * deg); pieces.push({ len, turn: angle * deg }); length += len },
    mark(name: string) { marks[name] = length },
  }
}
type Pen = ReturnType<typeof draw>
/** 仁愛路, then 中山南路 and 信義路: both races open with these. */
function opening({ line, arc, mark }: Pen) {
  line(BEFORE + 225); arc(22, 48); mark('ring'); arc(RING_RADIUS, -96); arc(22, 48); line(290)
  mark('memorial'); arc(26, LEFT); line(34); arc(16, LEFT); mark('xinyi'); line(90); arc(16, RIGHT); mark('hangzhou')
}
/** 中山北路, 中山橋, 北安路, 明水路, 樂群一路: shared again. */
function north({ line, arc, mark }: Pen) {
  mark('zhongshan'); line(240); mark('bridge'); line(95)
  arc(22, RIGHT); mark('dazhi'); line(110); arc(120, 12); line(85); arc(120, -12); mark('lequn'); line(95)
}
const openingStreets = (m: Record<string, number>): [number, string][] => {
  const ring = m.ring + (RING_RADIUS * 96 * deg) / 2
  return [[0, '仁愛路四段'], [80, '國父紀念館'], [178, '仁愛路四段'], [ring - 52, '仁愛圓環'], [ring + 52, '仁愛路三段'], [440, '仁愛路二段'], [m.memorial, '中山南路'], [m.xinyi - 12, '信義路'], [m.hangzhou - 12, '杭州南路']]
}
const northStreets = (m: Record<string, number>): [number, string][] => [[m.bridge - 10, '中山橋'], [m.dazhi - 10, '北安路'], [m.dazhi + 115, '明水路'], [m.lequn, '樂群一路']]

function full(): Race {
  const pen = draw(), { line, arc, mark, marks: m } = pen
  opening(pen)
  // 愛國東路 closes the loop round the memorial hall; then 愛國西路, 中華路, 忠孝西路, 重慶南路, 凱達格蘭大道
  line(50); arc(16, RIGHT); mark('aiguo'); line(80)
  mark('palace'); line(100); arc(16, RIGHT); mark('zhonghua'); line(136); arc(16, RIGHT); mark('zhongxiao'); line(44); arc(16, RIGHT); mark('chongqing'); line(92); arc(16, LEFT); mark('kaidao'); line(64)
  arc(22, LEFT); north(pen)
  // 環東高架, 經貿一路折返
  mark('tiding'); line(80); mark('viaduct'); line(40); arc(110, 25); line(70); arc(110, -50); line(60); arc(110, 25); line(45); mark('nangang'); line(34); mark('uturn'); arc(UTURN, -180); mark('back'); line(26); arc(12, RIGHT); line(8); arc(12, LEFT)
  // 南湖, 成美, 觀山, 迎風 riverside parks
  mark('river'); line(85); arc(90, 20); line(50); arc(90, -40); mark('guanshan'); line(60); arc(90, 20); line(80); arc(18, RIGHT); line(46); mark('uturn2'); arc(UTURN, -180); line(24); arc(12, RIGHT); mark('floodgate'); line(16); arc(14, LEFT)
  // 塔悠路, 南京東路, 臺北田徑場
  mark('tayou'); line(95); arc(16, RIGHT); mark('nanjing'); line(125); arc(16, LEFT)
  mark('stadium'); line(62); arc(10, LEFT); mark('gate'); line(18); mark('track'); arc(12, RIGHT); mark('home'); line(60); mark('finish'); line(24); arc(TRACK.radius, LEFT) // finishers carry on round the bend
  const turn = m.dazhi - 22 * RIGHT * deg
  const stages = [
    stage('renai', '仁愛路', 0, m.memorial, 0, 4.5, 1000, '椰林大道，人潮最擠'),
    stage('memorial', '中正紀念堂', m.memorial, m.palace, 4.5, 7, 700, '轉彎多，走內線省距離'),
    stage('palace', '北門到總統府', m.palace, m.zhongshan, 7, 10, 620, '穿過西區老城'),
    stage('zhongshan', '中山北路', m.zhongshan, turn, 10, 14.1, 540, '樹蔭下，最後上中山橋'),
    stage('dazhi', '大直河岸', turn, m.viaduct, 14.1, 20.4, 440, '人群散開，穩住配速'),
    stage('viaduct', '環東高架', m.viaduct, m.river, 20.4, 27.6, 380, '全程最高點，上坡很耗體力'),
    stage('river', '河濱公園', m.river, m.tayou, 27.6, 38.6, 320, '逆風，躲在別人身後', 1),
    stage('finish', '南京東路到終點', m.tayou, m.finish, 38.6, 42.195, 360, '回到市區，衝進田徑場'),
  ]
  return {
    id: 'full', name: '全馬', label: '42K', km: 42.195, start: '清晨 6:30', blurb: '跑完 42.195 公里，進臺北田徑場。', finish: '臺北田徑場', steady: 340, day: [[20, 0], [28, 1], [37, 1], [38.6, 0.35]],
    pieces: pen.pieces, marks: m, stages,
    height: [[m.bridge - 48, 0], [m.bridge + 38, 4], [m.bridge + 62, 4], [m.dazhi + 34, 0], [m.viaduct - 6, 0], [m.viaduct + 78, VIADUCT_Y], [m.nangang - 78, VIADUCT_Y], [m.nangang - 4, 0], [m.river - 4, 0], [m.river + 24, 1], [m.floodgate - 16, 1], [m.floodgate + 4, 0]],
    width: [[m.memorial + 20, 7], [m.memorial + 60, 6.6], [m.chongqing + 4, 6.6], [m.chongqing + 18, 5.6], [m.kaidao - 38, 5.6], [m.kaidao - 20, 6.6], [m.zhongshan, 6.6], [m.dazhi, 6.2], [m.viaduct - 24, 6.2], [m.viaduct + 2, 4], [m.viaduct + 70, 4], [m.viaduct + 112, 5.4], [m.nangang - 30, 5.4], [m.nangang + 12, 4.4], [m.river, 4.4], [m.tayou - 10, 4.4], [m.tayou + 18, 6.4], [m.stadium - 12, 6.4], [m.stadium + 12, 4.8]],
    // As the course video passes them; those by the river are a guess, the video shows none between 27 and 39 km
    aid: [[m.xinyi + 3, -1], [m.xinyi + 3, 1], [m.zhonghua + 56, 1], [m.zhongshan + 76, 1], [m.dazhi + 184, -1], [m.lequn + 14, -1], [m.tiding + 34, 1], [m.viaduct + 116, -1], [m.viaduct + 302, -1], [m.back + 48, 1], [sOn(stages, 31), 1], [sOn(stages, 34), 1], [m.tayou + 46, 1]],
    cheer: 245,
    eggs: {
      chant: { s: m.zhonghua + 40, d: 8.6, half: 3.5 }, prince: { s: m.zhongshan + 100, d: -8.9, half: 3.5 }, auntie: { s: sOn(stages, 12.15), d: 7.35, half: 3 },
      troupe: { s: sOn(stages, 15.35), d: -7.45, half: 13 }, tongue: { s: m.dazhi + 176, d: -7.35, half: 3.5 }, granny: { s: sOn(stages, 35) + 9, d: 5.6, half: 3 },
    },
    squads: [[130, -1], [m.zhongshan + 45, 1], [m.tayou + 84, 1]],
    photos: [[100, 1], [m.kaidao + 64, 1], [m.bridge + 60, 1], [m.viaduct + 180, 1], [m.guanshan + 20, -1]], medics: [[sOn(stages, 29.4), -1], [sOn(stages, 36.9), 1]],
    moments: [[21.2, '半馬了。前半段結束，後半段才開始'], [30.8, '30 公里，很多人在這裡撞牆。小步跑，穩住'], [35.8, '河堤好長。盯著前面的人，一個一個追'], [41.2, '最後一公里']],
    search: [m.xinyi + 10, m.lequn - 40, m.guanshan, m.nanjing + 12], convoy: m.viaduct + 120, cover: [[m.gate, m.track]],
    streets: [...openingStreets(m), [m.aiguo - 12, '愛國東路'], [m.palace, '愛國西路'], [m.zhonghua - 12, '中華路'], [m.zhongxiao - 12, '忠孝西路・北門'], [m.chongqing - 12, '重慶南路'], [m.kaidao - 12, '凱達格蘭大道'], [m.zhongshan - 10, '中山北路'], ...northStreets(m),
      [m.tiding - 8, '堤頂大道'], [m.viaduct + 10, '環東高架'], [m.nangang, '經貿一路'], [m.uturn - 4, '全馬折返點'], [m.back + 6, '經貿一路'], [m.river, '南湖左岸河濱'], [m.river + 105, '成美左岸河濱'], [m.guanshan, '觀山河濱'], [m.guanshan + 175, '迎風河濱'], [m.floodgate, '塔悠疏散門'], [m.tayou, '塔悠路'], [m.nanjing - 10, '南京東路'], [m.stadium, '臺北田徑場']],
  }
}

function half(): Race {
  const pen = draw(), { line, arc, mark, marks: m } = pen
  opening(pen)
  // 杭州南路 out past 金華街 and back, 愛國東路, then north up 中山南路 beside the road everyone came down
  line(125); mark('uturn'); arc(UTURN, 180); mark('back'); line(43); arc(16, LEFT); mark('aiguo'); line(90); arc(16, RIGHT); mark('south'); line(122)
  north(pen)
  // 堤頂大道, 麥帥一橋, 南京東路
  mark('tiding'); line(90); arc(30, RIGHT); line(157); arc(35, RIGHT); mark('maishuai'); line(195); mark('nanjing'); line(230); mark('finish'); line(80)
  const turn = m.dazhi - 22 * RIGHT * deg
  const stages = [
    stage('renai', '仁愛路', 0, m.memorial, 0, 4.5, 1000, '椰林大道，人潮最擠'),
    stage('memorial', '中正紀念堂', m.memorial, m.zhongshan, 4.5, 7.1, 800, '杭州南路折返，對向都是跑者'),
    stage('zhongshan', '中山北路', m.zhongshan, turn, 7.1, 11.1, 640, '經過景福門，最後上中山橋'),
    stage('dazhi', '大直河岸', turn, m.tiding, 11.1, 17.4, 540, '人群散開，穩住配速'),
    stage('tiding', '麥帥一橋', m.tiding, m.nanjing, 17.4, 19.7, 460, '最後一個上坡，橋上有風', 0.5),
    stage('finish', '南京東路到終點', m.nanjing, m.finish, 19.7, 21.0975, 460, '直直衝到底，終點在健康路口前'),
  ]
  return {
    id: 'half', name: '半馬', label: '21K', km: 21.0975, start: '清晨 7:00', blurb: '跑完 21.0975 公里，衝過南京東路的終點。', finish: '南京東路四段', steady: 320, day: [[1, 0], [13, 1]],
    pieces: pen.pieces, marks: m, stages,
    height: [[m.bridge - 48, 0], [m.bridge + 38, 4], [m.bridge + 62, 4], [m.dazhi + 34, 0], [m.maishuai - 34, 0], [m.maishuai + 58, 5], [m.nanjing - 72, 5], [m.nanjing - 4, 0]],
    width: [[m.memorial + 20, 7], [m.memorial + 60, 6.6], [m.uturn - 24, 6.6], [m.uturn - 4, 5.2], [m.back + 4, 5.2], [m.back + 24, 6.6], [m.zhongshan, 6.6], [m.dazhi, 6.2], [m.tiding, 6.2], [m.maishuai, 6.2], [m.maishuai + 24, 5.3], [m.nanjing - 24, 5.3], [m.nanjing, 6.4], [m.nanjing + 110, 6.4], [m.finish - 60, 8]],
    aid: [[m.xinyi + 3, -1], [m.xinyi + 3, 1], [m.south + 3, 1], [m.zhongshan + 76, 1], [m.dazhi + 62, 1], [m.tiding + 36, 1]],
    cheer: 130,
    eggs: {
      chant: { s: m.aiguo + 44, d: -8.6, half: 3.5 }, prince: { s: m.zhongshan + 100, d: -8.9, half: 3.5 }, auntie: NOWHERE,
      troupe: { s: m.dazhi + 34, d: -7.45, half: 13 }, tongue: { s: m.dazhi + 176, d: -7.35, half: 3.5 }, granny: { s: m.tiding + 210, d: -7.35, half: 3 },
    },
    squads: [[130, -1], [m.zhongshan + 45, 1], [m.nanjing + 70, 1]],
    photos: [[100, 1], [m.zhongshan - 30, -1], [m.bridge + 60, 1], [m.maishuai + 110, 1]], medics: [[sOn(stages, 15.8), -1]],
    moments: [[10.7, '一半了，呼吸還很穩'], [18.6, '最後一座橋，過去就是南京東路'], [20.2, '最後一公里']],
    search: [m.xinyi + 10, m.lequn - 40, m.nanjing + 12], convoy: Infinity, cover: [[m.maishuai + 38, m.nanjing - 40]],
    streets: [...openingStreets(m), [m.uturn - 6, '半馬折返點'], [m.back + 6, '杭州南路'], [m.aiguo - 12, '愛國東路'], [m.south - 12, '中山南路'], [m.zhongshan - 40, '景福門'], [m.zhongshan + 30, '中山北路'], ...northStreets(m),
      [m.tiding + 10, '堤頂大道'], [m.maishuai - 12, '南京東路六段'], [m.maishuai + 10, '麥帥一橋'], [m.nanjing - 8, '南京東路五段'], [m.nanjing + 100, '南京東路四段']],
  }
}

export const RACES = [full(), half()]

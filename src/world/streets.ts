import type { Lot } from './shopfronts'

// Each street's houses in the order the course video passes them. Shop names are made up in the same spirit as the real ones.
const RED = '#b5221c', BLUE = '#17498f', GREEN = '#176043', WHITE = '#f3f1ea', YELLOW = '#eebb22', NAVY = '#142a5c', PURPLE = '#5b3690', BLACK = '#1c1d20', TEAL = '#1f8a8c', PINK = '#d4558f', ORANGE = '#e0701e'

export const CHONGQING: { left: Lot[]; right: Lot[] } = {
 left: [
  { w: 8, floors: 7, style: 1, tint: 0xe0c0b4, name: ['巧味牛肉麵', RED, WHITE], up: [['巧味麵食', RED, YELLOW], ['國民補習班', BLUE, WHITE], ['升大學', BLUE, YELLOW]] },
  { w: 15, floors: 8, style: 2, tint: 0x9fc8ee, front: [0x2763a6, 1], name: ['商務大樓', NAVY, WHITE], up: [['影印', WHITE, BLUE]] },
  { w: 11, floors: 6, style: 3, tint: 0xffffff, front: [0xd66a9c, 1], name: ['流行服飾', '#d9559a', WHITE], up: [['出租', RED, WHITE], ['美髮', WHITE, '#c43a80']], banner: 'sale' },
  { w: 10, floors: 5, style: 0, tint: 0xb9b4ab, name: ['文具百貨', RED, WHITE], up: [['參考書', GREEN, WHITE], ['文具', RED, WHITE]], banner: 'pink' },
  { w: 12, floors: 6, style: 3, tint: 0x8f9090, front: [0x26282b, 1], name: ['商業銀行', BLACK, '#5fb2e8'], up: [], columns: 0x9a9890 },
  { w: 9, floors: 8, style: 0, tint: 0xdfe3e2, name: ['電腦圖書', WHITE, BLUE], up: [['電腦資訊圖書', WHITE, BLUE], ['考試用書', BLACK, WHITE]] },
  { w: 12, floors: 7, style: 0, tint: 0xcfcac0, front: [0xb3261e, 2], name: ['鐵板牛排', RED, WHITE], up: [['牛排館', RED, WHITE], ['麵包', RED, YELLOW]] },
  { w: 10, floors: 7, style: 1, tint: 0xd0a48e, name: ['國學書局', GREEN, WHITE], up: [['國學書局', GREEN, WHITE], ['法律書店', NAVY, WHITE]] },
  { w: 12, floors: 6, style: 1, tint: 0xc98e72, name: ['茶葉', GREEN, YELLOW], up: [['中醫診所', WHITE, GREEN]] },
],
 right: [
  { w: 13, floors: 9, style: 2, tint: 0x6fb59a, front: [0xe6e4da, 2], name: ['日光旅店', NAVY, '#f0c060'], up: [['旅店', NAVY, WHITE], ['咖啡', GREEN, WHITE]], columns: 0x8f9092 },
  { w: 11, floors: 8, style: 4, tint: 0xe6e0d6, name: ['眼鏡行', WHITE, BLACK], up: [['眼鏡', BLACK, WHITE]], banner: 'portrait' },
  { w: 9, floors: 6, style: 0, tint: 0xa5a39b, name: ['排骨麵', RED, WHITE], up: [['排骨麵', WHITE, RED], ['國華書局', WHITE, BLACK], ['體育用品', RED, WHITE]] },
  { w: 8, floors: 7, style: 0, tint: 0xd9d2c4, front: [0x5b3690, 1], name: ['驗光配鏡', PURPLE, WHITE], up: [['當舖', YELLOW, BLACK], ['驗光', PURPLE, YELLOW], ['補習班', RED, WHITE]] },
  { w: 9, floors: 8, style: 3, tint: 0xcdc6b8, name: ['字畫裱褙', GREEN, WHITE], up: [['天一書局', RED, WHITE]], banner: 'scroll' },
  { w: 10, floors: 7, style: 1, tint: 0xdcb8a0, front: [0xd8b02c, 1], name: ['青草茶', YELLOW, RED], up: [['停車場', BLUE, WHITE], ['藥局', GREEN, WHITE], ['篆刻印章', RED, WHITE]] },
],
}

export const NANJING: { left: Lot[]; right: Lot[] } = {
 left: [
  { w: 13, floors: 6, style: 0, tint: 0xd6d0c2, name: ['古早味切仔麵', RED, YELLOW], up: [['切仔麵', RED, YELLOW], ['社區教堂', BLACK, WHITE], ['永安當舖', RED, WHITE]] },
  { w: 11, floors: 5, style: 3, tint: 0xb9b2a8, columns: 0xb7b0a6, name: ['花藝禮品', PURPLE, WHITE], up: [['手作花藝', PURPLE, WHITE], ['安親班', YELLOW, RED]] },
  { w: 12, floors: 7, style: 0, tint: 0xe2ddd0, name: ['巷口咖啡', BLACK, YELLOW], up: [['鎖匙刻印', YELLOW, RED], ['冷氣維修', WHITE, BLUE], ['水電行', RED, WHITE]] },
  { w: 10, floors: 6, style: 0, tint: 0xa8a49a, name: ['相館', YELLOW, BLACK], up: [['證件快照', BLACK, YELLOW], ['中藥房', GREEN, WHITE]] },
  { w: 13, floors: 8, style: 1, tint: 0xd8bfb0, front: [0x1d3f7c, 1], name: ['麻辣火鍋', RED, YELLOW], up: [['火鍋', YELLOW, RED], ['鍋貼專賣', RED, WHITE], ['彩券行', YELLOW, BLACK]] },
  { w: 17, floors: 14, style: 4, tint: 0x6a6c74, front: [0x1b1c20, 1], name: ['信義百貨', BLACK, WHITE], up: [['停車場', BLUE, WHITE]] },
  { w: 14, floors: 11, style: 2, tint: 0xb8c4c8, front: [0x6d1f35, 3], banner: 'pink', name: ['農商銀行', GREEN, WHITE], up: [['農商銀行', GREEN, WHITE]] },
  { w: 16, floors: 7, style: 1, tint: 0xb08676, columns: 0x80584c, name: ['地產開發', BLACK, WHITE], up: [['房屋仲介', ORANGE, WHITE]] },
  { w: 13, floors: 12, style: 3, tint: 0xb5b8bc, name: ['證券', NAVY, WHITE], up: [['證券公司', NAVY, WHITE], ['牙醫', WHITE, BLUE]] },
  { w: 12, floors: 9, style: 1, tint: 0xa05a50, front: [0x1b7d80, 1], name: ['健康生活館', TEAL, WHITE], up: [['健檢中心', TEAL, WHITE], ['藥局', GREEN, WHITE]] },
  { w: 13, floors: 8, style: 2, tint: 0x9ad0e0, front: [0x2a92b4, 1], name: ['衛浴傢飾', TEAL, WHITE], up: [['衛浴', TEAL, WHITE], ['窗簾', PURPLE, WHITE]] },
  { w: 12, floors: 13, style: 4, tint: 0x8a8c92, name: ['聯合診所', WHITE, RED], up: [['聯合診所', WHITE, PURPLE], ['眼科', WHITE, BLUE]] },
  { w: 12, floors: 11, style: 3, tint: 0x9a9ca2, name: ['訂製傢俱', NAVY, WHITE], up: [['網路科技', RED, WHITE], ['訂製傢俱', NAVY, WHITE], ['停車', BLUE, WHITE]] },
  { w: 22, floors: 8, style: 2, tint: 0xa9bcc0, front: [0x8fb52c, 1], name: ['運動用品大賣場', YELLOW, BLACK], up: [['運動用品', GREEN, WHITE]] },
  { w: 12, floors: 14, style: 4, tint: 0x70727a, name: ['商務中心', BLACK, WHITE], up: [['健身房', BLACK, YELLOW]] },
  { w: 12, floors: 5, style: 0, tint: 0xb5b0a6, name: ['阿婆小館', PINK, YELLOW], up: [['阿婆小館', PINK, YELLOW], ['當舖', YELLOW, BLACK], ['麵線', RED, WHITE]] },
  { w: 13, floors: 12, style: 3, tint: 0xd8dadb, name: ['便當', RED, YELLOW], up: [['自助餐', RED, WHITE], ['影印', BLUE, WHITE]] },
 ],
 right: [
  { w: 15, floors: 13, style: 1, tint: 0xffb595, name: ['診所', WHITE, GREEN], up: [['小兒科', WHITE, GREEN], ['補習班', BLUE, WHITE]] },
  { w: 13, floors: 14, style: 4, tint: 0xd9dde0, name: ['合作銀行', GREEN, WHITE], up: [['合作銀行', GREEN, WHITE]] },
  { w: 14, floors: 12, style: 3, tint: 0xffffff, name: ['汽車百貨', RED, WHITE], up: [['汽車百貨', RED, WHITE], ['輪胎', YELLOW, BLACK]] },
  { w: 12, floors: 10, style: 2, tint: 0xb5c8d4, name: ['電信門市', BLUE, WHITE], up: [['電信', BLUE, WHITE]] },
  { w: 15, floors: 12, style: 1, tint: 0xf4c0a0, name: ['早午餐', ORANGE, WHITE], up: [['早午餐', ORANGE, WHITE], ['美語', RED, WHITE]] },
  { w: 13, floors: 15, style: 4, tint: 0xe4e6e8, name: ['產物保險', RED, WHITE], up: [['產物保險', RED, WHITE]] },
  { w: 16, floors: 10, style: 0, tint: 0xf0e6d2, name: ['洗衣店', WHITE, BLUE], up: [['洗衣', WHITE, BLUE], ['素食', GREEN, YELLOW]] },
  { w: 13, floors: 13, style: 2, tint: 0x7d8890, name: ['設計旅店', BLACK, WHITE], up: [['旅店', BLACK, WHITE]] },
  { w: 12, floors: 5, style: 0, tint: 0xbdb7aa, name: ['牛肉麵', RED, YELLOW], up: [['牛肉麵', RED, YELLOW], ['青草茶', GREEN, WHITE], ['機車行', YELLOW, RED]] },
  { w: 14, floors: 11, style: 1, tint: 0xe8a88c, name: ['眼鏡', WHITE, BLACK], up: [['眼鏡', TEAL, WHITE], ['髮廊', PINK, WHITE]] },
  { w: 13, floors: 9, style: 3, tint: 0xd5d8d6, name: ['文具行', YELLOW, BLUE], up: [['文具', YELLOW, BLUE], ['五金行', RED, WHITE]] },
  { w: 15, floors: 12, style: 4, tint: 0xc9c4bc, name: ['房屋', GREEN, YELLOW], up: [['房屋', GREEN, YELLOW]] },
  { w: 12, floors: 8, style: 0, tint: 0xdcdad2, name: ['餃子館', RED, WHITE], up: [['水餃', RED, WHITE], ['豆漿', WHITE, RED]] },
 ],
}

export const ZHONGSHAN: { left: Lot[]; right: Lot[] } = {
 left: [
  { w: 13, floors: 10, style: 1, tint: 0xe8bcae, front: [0x2f6fb0, 1], name: ['綜合診所', BLUE, WHITE], up: [['診所', BLUE, WHITE], ['藥局', GREEN, WHITE]] },
  { w: 13, floors: 9, style: 0, tint: 0xe9e7e0, name: ['瓷器藝品', WHITE, RED], up: [['瓷器', WHITE, RED], ['藝品', RED, YELLOW]] },
  { w: 16, floors: 6, style: 3, tint: 0xe8d9c2, columns: 0xd9ccb8, name: ['珠寶精品', BLACK, YELLOW], up: [['珠寶', BLACK, YELLOW]] },
  { w: 14, floors: 10, style: 2, tint: 0x9cc4b4, name: ['西服訂做', NAVY, WHITE], up: [['西服', NAVY, WHITE]] },
  { w: 12, floors: 6, style: 1, tint: 0x9a8078, name: ['居酒屋', RED, WHITE], up: [['居酒屋', RED, WHITE], ['卡拉OK', PURPLE, YELLOW]] },
  { w: 15, floors: 8, style: 3, tint: 0xd9d9d6, name: ['婚紗攝影', WHITE, PINK], up: [['婚紗', WHITE, PINK]] },
  { w: 12, floors: 5, style: 0, tint: 0xc4bdb0, front: [0xb85a1c, 1], name: ['拉麵', ORANGE, WHITE], up: [['拉麵', ORANGE, WHITE], ['壽司', RED, WHITE]] },
  { w: 16, floors: 12, style: 4, tint: 0xc0b8b0, name: ['商旅', NAVY, YELLOW], up: [['商旅', NAVY, YELLOW]] },
  { w: 13, floors: 7, style: 0, tint: 0xd8d2c6, name: ['家具行', YELLOW, RED], up: [['家具', YELLOW, RED]] },
 ],
 right: [
  { w: 15, floors: 18, style: 2, tint: 0x6fc4ac, ribs: 0xe0d2a4, name: ['商業大樓', GREEN, WHITE] },
  { w: 17, floors: 8, style: 1, tint: 0xd89880, front: [0x7a2c22, 1], columns: 0xa05a48, name: ['信託銀行', RED, YELLOW], up: [['信託銀行', RED, YELLOW]] },
  { w: 15, floors: 5, style: 1, tint: 0xe0aa90, name: ['茶莊', GREEN, YELLOW], up: [['茶莊', GREEN, YELLOW]] },
  { w: 16, floors: 13, style: 3, tint: 0xffffff, name: ['大飯店', BLUE, WHITE], up: [['大飯店', BLUE, WHITE]] },
  { w: 12, floors: 7, style: 0, tint: 0xd5d8d8, name: ['藥妝', GREEN, WHITE], up: [['藥妝', GREEN, WHITE], ['牙科', WHITE, BLUE]] },
  { w: 16, floors: 14, style: 2, tint: 0xc4d4da, name: ['金融大樓', NAVY, WHITE], up: [['金融', NAVY, WHITE]] },
  { w: 14, floors: 10, style: 3, tint: 0xf4f4f0, name: ['旅行社', TEAL, WHITE], up: [['旅行社', TEAL, WHITE]] },
  { w: 14, floors: 11, style: 2, tint: 0x66737c, name: ['餐酒館', BLACK, RED], up: [['燒肉', RED, WHITE]] },
 ],
}

/** Only the right-hand side: on the left a wooded strip and the opposite lanes lie between. */
export const ZHONGHUA: Lot[] = [
  { w: 12, floors: 6, style: 0, tint: 0xe0dcd2, name: ['牙醫診所', TEAL, WHITE], up: [['牙醫', TEAL, WHITE], ['中醫', GREEN, WHITE]] },
  { w: 15, floors: 14, style: 2, tint: 0x8fd0c4, ribs: 0xcfe0dc },
  { w: 17, floors: 8, style: 3, tint: 0xfff6e2, ribs: 0xe6dcc6, name: ['百貨公司', '#efe9dc', '#7a5a2c'] },
  { w: 14, floors: 12, style: 2, tint: 0x9aaab4, round: true },
  { w: 13, floors: 7, style: 2, tint: 0x3c444c, front: [0x17181b, 2], name: ['影城', BLACK, WHITE], banner: 'pink' },
  { w: 12, floors: 9, style: 4, tint: 0xc8c6c0, name: ['鐘錶行', NAVY, YELLOW], up: [['鐘錶', NAVY, YELLOW], ['皮鞋', RED, WHITE]] },
]

/** 忠孝西路: the stone post office, then offices over a grey stone base. */
export const ZHONGXIAO: Lot[] = [
  { w: 18, floors: 4, style: 4, tint: 0xb3a88e },
  { w: 16, floors: 13, style: 4, tint: 0xb9b6ae, front: [0x77736a, 2], name: ['補習班大樓', '#77736a', WHITE], up: [['升學補習', RED, WHITE], ['公職', BLUE, WHITE], ['留學', NAVY, WHITE]] },
]

/** 明水路, left: old walk-ups by the bridge, then flats in brown-pink tile round an orange warehouse. */
export const MINGSHUI: Lot[] = [
  { w: 13, floors: 4, style: 0, tint: 0xd9d0bb },
  { w: 12, floors: 5, style: 0, tint: 0xe4dcc8 },
  { w: 16, floors: 14, style: 4, tint: 0xd9a08e },
  { w: 22, floors: 2, style: 3, tint: 0xd98a52, front: [0xc9753f, 2], ribs: 0xe9e2d4 },
  { w: 14, floors: 15, style: 4, tint: 0x5a5e66, ribs: 0x44484f },
  { w: 15, floors: 12, style: 4, tint: 0xd6a49c },
  { w: 12, floors: 7, style: 4, tint: 0xf2f0ea },
  { w: 17, floors: 13, style: 4, tint: 0xc99a88 },
]

/** 塔悠路: low walk-ups behind the trees, shutters and small workshops below. */
export const TAYOU: { left: Lot[]; right: Lot[] } = {
  left: [
    { w: 12, floors: 4, style: 1, tint: 0xd8b8a8, name: ['汽車保養', BLUE, WHITE], up: [['汽車保養', BLUE, WHITE]] },
    { w: 11, floors: 5, style: 0, tint: 0xd8d4c8, name: ['五金行', YELLOW, RED], up: [['五金', YELLOW, RED], ['水電', BLUE, WHITE]] },
  ],
  right: [
    { w: 13, floors: 5, style: 0, tint: 0xc9c2b2, name: ['早餐店', YELLOW, RED], up: [['早餐', YELLOW, RED]] },
    { w: 12, floors: 4, style: 0, tint: 0xe0d8c6, name: ['機車行', RED, WHITE], up: [['機車', RED, WHITE], ['輪胎', NAVY, WHITE]] },
    { w: 15, floors: 12, style: 4, tint: 0xe8e4d8 },
  ],
}

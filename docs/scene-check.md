# 賽道場景核對

逐段比對遊戲畫面與真實賽道。這份文件只記錄差異，沒有改動任何場景程式。

**怎麼比的**：遊戲用預設天氣（雨）、1440×900，從跑者視角每 22 m 截一張，重要地標再往左右各看一次。真實畫面在瀏覽器裡逐格看影片，位置關係再用地圖確認。程式行號以提交 `4ca524c` 為準。

**參考來源**

| 代號 | 來源 | 用途 |
|---|---|---|
| A | [2026 全馬路線官方影片](https://www.youtube.com/watch?v=kVUnZzGX390) | 全馬全程 |
| B | [2026 半馬路線官方影片](https://www.youtube.com/watch?v=AZuWVHg2qQk) | 半馬全程 |
| C | [2025 半馬跑者實跑](https://www.youtube.com/watch?v=C45YezjcORI) | 比賽當天的人潮、三角錐；畫面上有坡度 |
| D | [2025 全馬跑者實跑](https://www.youtube.com/watch?v=jPgWgYw6xeg) | 比賽當天、濕路面、田徑場內 |
| E | [2025 電視直播](https://www.youtube.com/watch?v=l8DRLmNKNYo) | 比賽當天的遠景 |
| M1 | [開放街圖：北門、臺北車站](https://www.openstreetmap.org/#map=17/25.04750/121.51150) | 地標位置 |
| M2 | [開放街圖：中正紀念堂、景福門](https://www.openstreetmap.org/#map=17/25.03650/121.51900) | 地標位置 |
| M3 | [開放街圖：南京東路、田徑場](https://www.openstreetmap.org/#map=17/25.05120/121.55000) | 地標位置 |
| N | 共用筆記 `video-trees-and-lamps.md` | 逐街的樹種與路燈，時間同 A |

**嚴重度**：錯誤＝東西放錯地方或根本不存在；明顯＝一眼就不像；輕微＝細看才發現。

**分支欄**：本機分支 `claude/trees-lamps-600540`（`c9e54c3`）已改善多少。這是讀它的差異內容判斷的，沒有實際跑過那個分支。它和目前的基準在 `stages.ts`、`trees.ts` 會有合併衝突。

`s` 是遊戲裡離起點的公尺數。真實距離約縮成十分之一，所以「路太短」「坡太陡」有一部分是刻意取捨，遇到時會註明。

## 全馬
### 一、仁愛路（s 0–604，半馬相同）

做得像的：圓環的弧面古銅大樓、圓塔和條紋大樓（[A 0:28–0:34](https://www.youtube.com/watch?v=kVUnZzGX390&t=28s)）、西段兩側椰林、國旗、公車專用道字樣、綠籬。

| 編號 | 程度 | 真實 | 遊戲 | 證據 | 程式 | 建議 | 分支 |
|---|---|---|---|---|---|---|---|
| 仁1 | 錯誤 | 景福門偏在路的左側，路底正前方是開闊天空，遠處是總統府中央塔 | 景福門正對路中央，最後約 200 m 都擋在眼前，也遮住總統府 | [A 1:36–1:49](https://www.youtube.com/watch?v=kVUnZzGX390&t=96s)、M2（門在道路軸線左邊約 45 m） | `stages.ts:59` `jingfu()` | 門往左（南）移約 20–25 m，總統府留在軸線上。全、半馬的位置各設一次 | 未修（只讓周圍的樹變少） |
| 仁2 | 錯誤 | 路口左前方的綠屋頂就是景福門本身，旁邊沒有另一座劇院 | 左側路邊有一棟綠屋頂、紅柱、黃藍簷的「劇院」（s≈545 往左看） | [A 1:45–1:49](https://www.youtube.com/watch?v=kVUnZzGX390&t=105s) 看不到這棟；M2 該處是一般大樓 | `west.ts:181-185` `eastGateCorner()` | 刪除。仁1 修好後，左邊的綠屋頂由景福門本身呈現 | 未修 |
| 仁3 | 明顯 | 第一個補給站在信義路，兩側都有，已過 4 km | 設在 3.05 km，落在仁愛路（s 409–431） | [A 1:49–1:57](https://www.youtube.com/watch?v=kVUnZzGX390&t=109s)（字幕寫明即將進入第一個補給站） | `races.ts:86`、`races.ts:119` 的 `aid` | 移到信義路。其他站見「跨段問題」 | 未修 |
| 仁4 | 明顯 | 椰子葉深綠、葉束厚，樹幹灰白 | 葉子亮黃綠，像羽毛 | [A 1:14–1:44](https://www.youtube.com/watch?v=kVUnZzGX390&t=74s)、[D 11:30](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=690s) | `trees.ts:83` `palm()` | 降低亮度與飽和度，葉片加寬、下垂 | 部分 |
| 仁5 | 明顯 | 四段右側是半禿、淺色樹幹的大樹；三段右側才是深色樟樹 | 全線同一種圓胖深色樹 | [A 0:12–0:34](https://www.youtube.com/watch?v=kVUnZzGX390&t=12s)、[A 0:36–1:06](https://www.youtube.com/watch?v=kVUnZzGX390&t=36s)、N | `trees.ts:153` `renaiTrees()` | 依路段換樹種 | 部分 |
| 仁6 | 明顯 | 樹下是草和泥土，外緣有連續矮綠籬和高路緣 | 路緣內側先鋪一條淺色磚面，人站在上面 | [A 0:42–1:06](https://www.youtube.com/watch?v=kVUnZzGX390&t=42s)、[A 1:22–1:30](https://www.youtube.com/watch?v=kVUnZzGX390&t=82s)、[C 10:00](https://www.youtube.com/watch?v=C45YezjcORI&t=600s) | `road.ts:83` `renaiRoad()` 的 `paving` | 這條窄磚面改成草或土，綠籬連續種 | 未修 |
| 仁7 | 明顯 | 二段到一段左側是雙黃線，線外還有一條對向車道；中間單條白虛線 | 全線中央雙白線，左緣一條黃線 | [A 1:14–1:45](https://www.youtube.com/watch?v=kVUnZzGX390&t=74s)、[C 16:50–18:20](https://www.youtube.com/watch?v=C45YezjcORI&t=1010s) | `road.ts:89` 起 `renaiRoad()` 的 Lane markings | 圓環以西改為左雙黃、中央單虛線、右側雙白 | 未修 |
| 仁8 | 輕微 | 三、四段雙白線偏右，不在正中央 | 在正中央 | [A 0:12–1:06](https://www.youtube.com/watch?v=kVUnZzGX390&t=12s)、[E 45:00](https://www.youtube.com/watch?v=l8DRLmNKNYo&t=2700s) | 同上 | 往右移約 1 m | 未修 |
| 仁9 | 輕微 | 圓環中間是低草坪、修剪矮籬和少數樹 | 樹偏多偏高，擋住對面大樓 | [A 0:28–0:34](https://www.youtube.com/watch?v=kVUnZzGX390&t=28s) | `trees.ts:153` `renaiTrees()` | 減少島上的樹 | 部分 |
| 仁10 | 輕微 | 建國高架是青綠鋼梁，上面有粉褐與白色隔音牆；新生高架有玻璃隔音牆和成排藍色指標 | 兩座都是素色板，沒有隔音牆和標誌 | [A 0:38](https://www.youtube.com/watch?v=kVUnZzGX390&t=38s)、[A 0:54](https://www.youtube.com/watch?v=kVUnZzGX390&t=54s) | `stages.ts:33` `overpass()`、`stages.ts:45` | `overpass()` 加可選的隔音牆，橋上掛藍牌 | 未修 |

### 二、中正紀念堂（s 604–974）

做得像的：愛國東路口掛布條的學校與種椰子的學校、杭州南路右側遊覽車、藍瓦白牆、白色角亭。

| 編號 | 程度 | 真實 | 遊戲 | 證據 | 程式 | 建議 | 分支 |
|---|---|---|---|---|---|---|---|
| 紀1 | 錯誤 | 音樂廳在園區西端，一進信義路就在右手邊；紀念堂本體在東端。杭州南路右側看到的是公園樹和圍牆 | 左右顛倒：橘頂紅柱的音樂廳在東端，緊貼杭州南路；紀念堂本體反而偏西 | M2、[A 1:57](https://www.youtube.com/watch?v=kVUnZzGX390&t=117s)、[A 2:20–2:27](https://www.youtube.com/watch?v=kVUnZzGX390&t=140s) | `stages.ts:116` `memorial()`（音樂廳 `c.x + 33`）、`stages.ts:110`（本體 `c.x - 4`） | 兩者東西對調。音樂廳移到信義路起點右側，本體移到靠杭州南路、退到樹後 | 未修 |
| 紀2 | 錯誤 | 「自由廣場」牌樓在園區西側，面向中山南路。全馬不會經過；信義路右側是樹和圍牆 | 五拱牌樓立在信義路右側，變成大片白牆（s≈750） | M2、[A 1:56–2:12](https://www.youtube.com/watch?v=kVUnZzGX390&t=116s)（整段都沒出現） | `stages.ts:99-107` | 全馬移除。半馬見半紀2 | 未修 |
| 紀3 | 錯誤 | 戲劇院靠近愛國東路西端，右側看得到橘色屋頂 | 沒有戲劇院，右側只有角亭 | M2、[A 2:34–2:38](https://www.youtube.com/watch?v=kVUnZzGX390&t=154s)、[B 4:10](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=250s) | `stages.ts:115` 附近 | 音樂廳的造型再放一次在西南角 | 未修 |
| 紀4 | 明顯 | 信義路左側是連續的圓形深色行道樹和綠籬 | 長排玻璃候車亭，後面店面外露 | [A 1:56–2:12](https://www.youtube.com/watch?v=kVUnZzGX390&t=116s) | `stages.ts:120` `q.stop(...)`、`stages.ts:80` | 縮短候車亭，左側樹加密 | 部分（樹已加密，候車亭還在） |
| 紀5 | 明顯 | 信義路右側是低矮綠籬，加上間隔很大、樹幹傾斜的老樹 | 等距小圓樹，外緣鋪磚 | [A 1:57–2:12](https://www.youtube.com/watch?v=kVUnZzGX390&t=117s)、N | `stages.ts:122`、`stages.ts:96` | 右側改為稀疏大樹加連續綠籬 | 部分 |
| 紀6 | 明顯 | 愛國東路右側只有一排修剪過的圓灌木，後面是白牆和開闊天空 | 牆後整排大樹遮住天空 | [A 2:32–2:41](https://www.youtube.com/watch?v=kVUnZzGX390&t=152s)、[B 3:54–4:06](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=234s) | `stages.ts:97` 的 `wood(a0, a1, …)` | 拿掉大部分牆後的樹 | 已修 |
| 紀7 | 輕微 | 愛國東路尾端的中山南路口非常寬，右前方是紅白花圃和白亭 | 路口偏窄，直接接進樹林 | [A 2:43–2:48](https://www.youtube.com/watch?v=kVUnZzGX390&t=163s)、[E 53:30](https://www.youtube.com/watch?v=l8DRLmNKNYo&t=3210s) | `races.ts` `full()` 裡 `mark('palace')` 前後、`stages.ts:167` | 接縫處加一片路口鋪面，樹往後退 | 未修 |

### 三、北門到總統府（s 974–1545）

做得像的：愛國西路的樹林、小南門在路尾左側（[A 3:10](https://www.youtube.com/watch?v=kVUnZzGX390&t=190s)，位置正確）、中華路左側的公車與植栽、重慶南路的書店招牌、凱道前方景福門與施工大樓。

| 編號 | 程度 | 真實 | 遊戲 | 證據 | 程式 | 建議 | 分支 |
|---|---|---|---|---|---|---|---|
| 西1 | 錯誤 | 北門在右轉彎的內側（忠孝西路南邊）。中華路盡頭正前方是公車、老公寓和包藍網的高樓 | 北門立在中華路正前方、忠孝西路北邊，又大又橘，最後 100 m 都對著它 | M1、[A 3:47–3:52](https://www.youtube.com/watch?v=kVUnZzGX390&t=227s) | `stages.ts:170` `northGate(q, at(-711, 0, -40, 0))` | 移到轉角內側，約 `(-665, 22)`，要避開店面；原地改成遠處的公車與老公寓。同時縮小、降低橘色 | 未修 |
| 西2 | 錯誤 | 臺北車站在左前方遠處，低矮，只占畫面寬度約五分之一 | 像一棟大樓，轉過來就占滿前方 | [A 3:54–3:56](https://www.youtube.com/watch?v=kVUnZzGX390&t=234s)、M1 | `stages.ts:172-176` | 高度與寬度大幅縮小，往左後方放 | 已修 |
| 西3 | 明顯 | 中華路的天橋很薄，淺灰綠色，右側是鋼構樓梯 | 很厚的深綠色箱形梁橫在眼前，還有玻璃圓頂 | [A 3:42–3:46](https://www.youtube.com/watch?v=kVUnZzGX390&t=222s) | `stages.ts:149-150` `zhonghua()` | 梁高減半、改淺灰綠；圓頂換成樓梯 | 未修 |
| 西4 | 明顯 | 忠孝西路右側依序是老石砌建築、直條招牌大樓、綠玻璃大樓，轉角底部是米色石材 | 一般店面加補習班招牌 | [A 3:53–3:56](https://www.youtube.com/watch?v=kVUnZzGX390&t=233s) | `streets.ts` `ZHONGXIAO`、`stages.ts:153` | 重寫這一小段的店面清單 | 未修 |
| 西5 | 明顯 | 重慶南路盡頭變開闊：低矮建築、白帳篷、停車場和天空 | 一面大樹牆 | [A 4:14–4:20](https://www.youtube.com/watch?v=kVUnZzGX390&t=254s) | `stages.ts:205` `kaidao()` | 只留轉角一叢，其餘拿掉 | 已修 |
| 西6 | 明顯 | 凱道約十線道寬，左側樹林、右側樹很遠，中間很空 | 路寬和一般街道相同，兩側有淺色公寓 | [A 4:22–4:33](https://www.youtube.com/watch?v=kVUnZzGX390&t=262s)、[E 1:10:00](https://www.youtube.com/watch?v=l8DRLmNKNYo&t=4200s) | `stages.ts:197` `q.street(...)`、`stages.ts:218` `q.blocks(...)` | 用 `half` 把鋪面加寬到約 18 m，兩側建築後退 | 部分（樹與建築後退，路沒加寬） |
| 西7 | 明顯 | 中華路右側有兩個弧形玻璃頂捷運出口 | 只在愛國西路有一個 | [A 3:30–3:34](https://www.youtube.com/watch?v=kVUnZzGX390&t=210s)、[A 3:06](https://www.youtube.com/watch?v=kVUnZzGX390&t=186s) | `stages.ts:183` `metro(...)` | 在中華路補兩個 | 已修 |
| 西8 | 明顯 | 愛國西路和中華路是瘦高樹，樹冠高 | 矮胖樟樹 | [A 2:50–3:22](https://www.youtube.com/watch?v=kVUnZzGX390&t=170s)、[D 12:10](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=730s) | `stages.ts:144`、`stages.ts:179-180`、`stages.ts:188` | 換瘦高樹種 | 已修 |
| 西9 | 輕微 | 愛國西路中段左側是深色石材建築，右側路口有白色高牆大樓 | 左側只有樹 | [A 2:53–3:00](https://www.youtube.com/watch?v=kVUnZzGX390&t=173s) | `stages.ts:178-179` `palace()` | 左側樹林開一個缺口放石材建築 | 未修 |
| 西10 | 輕微 | 重慶南路左側三角錐排在車道內 2–3 m，跑者偏右 | 兩側對稱的護欄 | [A 3:58–4:10](https://www.youtube.com/watch?v=kVUnZzGX390&t=238s)、N | `stages.ts:217` `q.fence(...)` | 左側改三角錐並往內移 | 已修 |

### 四、中山北路與中山橋（s 1545–1880）

做得像的：弧形米色大樓、市民大道高架（[A 4:58–5:05](https://www.youtube.com/watch?v=kVUnZzGX390&t=298s)）、左側綠色分隔桿、橋上黑欄杆、正前方的圓山飯店。

| 編號 | 程度 | 真實 | 遊戲 | 證據 | 程式 | 建議 | 分支 |
|---|---|---|---|---|---|---|---|
| 北1 | 明顯 | 路寬約為遊戲的兩倍。全馬左邊貼綠籬，右邊先是三角錐，再是空車道，右側的樹在 10 m 外 | 路窄，兩側對稱護欄，樹緊貼兩邊 | [A 5:08–6:02](https://www.youtube.com/watch?v=kVUnZzGX390&t=308s)、[D 14:30–15:10](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=870s) | `stages.ts:228` `q.street(...)`、`stages.ts:239` `q.trees(...)` | 右側加一組空車道（約 7 m）和分隔島，樹往外移；護欄只留一側 | 未修 |
| 北2 | 明顯 | 過紅橋後豁然開朗：四線道以上、樹退遠、左邊白色建築 | 樹洞一路壓到橋頭 | [A 6:24–6:28](https://www.youtube.com/watch?v=kVUnZzGX390&t=384s)、[B 7:52–7:58](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=472s)、[C 46:00](https://www.youtube.com/watch?v=C45YezjcORI&t=2760s) | `stages.ts:239`（範圍到 `M.bridge - 24`） | 最後 60 m 不種近樹 | 未修 |
| 北3 | 明顯 | 上橋坡很緩，實跑畫面顯示約 3% | 63 m 升 6 m（約 10%），像突起的土丘 | [C 46:40](https://www.youtube.com/watch?v=C45YezjcORI&t=2800s)、[C 47:30](https://www.youtube.com/watch?v=C45YezjcORI&t=2850s)、[A 6:31–6:39](https://www.youtube.com/watch?v=kVUnZzGX390&t=391s) | `races.ts:84`、`races.ts:117` 的 `height`（`m.bridge - 25` 到 `m.bridge + 38`） | 里程縮短，坡一定偏陡；可把最高點降到約 3.5 m，坡起點提前 30 m | 未修 |
| 北4 | 明顯 | 橋頭有好幾條彎曲匝道上下交疊，右側一條實心牆匝道下來 | 兩條筆直的板子橫過頭頂 | [A 6:31–6:39](https://www.youtube.com/watch?v=kVUnZzGX390&t=391s)、[D 15:50–16:20](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=950s)、[C 47:30](https://www.youtube.com/watch?v=C45YezjcORI&t=2850s) | `stages.ts:269` | 換成彎曲匝道 | 已修 |
| 北5 | 明顯 | 紅色人行橋是鏤空弧形桁架 | 實心紅色長方盒 | [A 6:14–6:18](https://www.youtube.com/watch?v=kVUnZzGX390&t=374s) | `stages.ts:241` 第二個 `overpass(...)` | 改成桁架，兩側露空 | 未修 |
| 北6 | 輕微 | 中山南路段椰子樹和深色樹交錯，長度較長 | 只剩約 60 m | [A 4:40–5:04](https://www.youtube.com/watch?v=kVUnZzGX390&t=280s) | `stages.ts:237` | 屬於里程縮短，可不改 | 未修 |

### 五、大直河岸（s 1880–2255）

做得像的：左側白色長廠房（[A 7:24](https://www.youtube.com/watch?v=kVUnZzGX390&t=444s)）、大直橋拱、明水路磚紅公寓與九重葛、右側防洪牆、樂群一路掛布條的低橋。

| 編號 | 程度 | 真實 | 遊戲 | 證據 | 程式 | 建議 | 分支 |
|---|---|---|---|---|---|---|---|
| 直1 | 明顯 | 北安路右側是一整面高樹牆，樹幹細、淺色 | 圓胖深色樹，有空隙 | [A 6:46–7:22](https://www.youtube.com/watch?v=kVUnZzGX390&t=406s)、[C 50:50–59:20](https://www.youtube.com/watch?v=C45YezjcORI&t=3050s) | `stages.ts:312`、`stages.ts:315` `dazhi()` | 換高瘦淺幹的樹，間距約 4–5 m | 已修 |
| 直2 | 明顯 | 堤頂大道很長、很寬，平頂傘狀樹、紅花，沿途好幾座跨越橋 | 只剩約 30 m，一晃就上高架 | [A 8:56–9:54](https://www.youtube.com/watch?v=kVUnZzGX390&t=536s)、[E 1:30:00–1:35:00](https://www.youtube.com/watch?v=l8DRLmNKNYo&t=5400s) | `races.ts:48` `north()` 最後的 `line(95)`、`races.ts:64` | 全馬在 `viaduct` 前加 60–80 m，放傘狀樹和一座跨越橋 | 未修（只換了樹） |
| 直3 | 明顯 | 樂群一路盡頭是深灰藍格子大樓和扭轉的深色玻璃塔 | 全馬這裡同時擠進黃藍條紋大樓和淺藍方塊 | [A 8:50–9:06](https://www.youtube.com/watch?v=kVUnZzGX390&t=530s) | `stages.ts:292-296` `dazhi()`、`east.ts:157` `NEIHU` | 先只留深色塔；黃色環狀大樓移到高架前（[A 9:48–9:56](https://www.youtube.com/watch?v=kVUnZzGX390&t=588s)、[D 17:10](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=1030s)） | 未修 |
| 直4 | 輕微 | 大直橋右側有樓梯與人行坡道 | 只有斜坡牆 | [B 10:06](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=606s) | `stages.ts:307-311` | 補一座樓梯 | 未修 |

### 六、環東高架（s 2255–2796）

做得像的：右側綠色防眩板、先左後右的白色隔音牆、黃色拱橋、圓頂格紋塔、展覽館、港東街的高架橋下。

| 編號 | 程度 | 真實 | 遊戲 | 證據 | 程式 | 建議 | 分支 |
|---|---|---|---|---|---|---|---|
| 高1 | 錯誤 | 跑的是逆向車道，路上的門架只看得到灰色背面 | 綠色指標正對跑者 | [A 10:40–11:00](https://www.youtube.com/watch?v=kVUnZzGX390&t=640s)（字幕寫「逆向」）、[D 20:00](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=1200s) | `stages.ts:346` `gantry()`、`stages.ts:368` | 這三座改成灰色背板，不印字 | 未修 |
| 高2 | 明顯 | 上坡匝道只有一線加路肩，上去後兩線 | 一路都三線寬（12.8 m） | [A 10:06–10:22](https://www.youtube.com/watch?v=kVUnZzGX390&t=606s)、[D 17:10–18:20](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=1030s) | `races.ts:85` 的 `width`、`stages.ts:353-354` `viaduct()` | 匝道半寬收到約 4.5，主線約 5.5，路面與護欄一起縮 | 未修 |
| 高3 | 明顯 | 拱橋過後右前方是遠處的藍網工地和珊瑚色住宅，圓頂格紋塔更遠 | 飽和藍色塔和格紋塔緊貼橋邊 | [A 11:30–12:02](https://www.youtube.com/watch?v=kVUnZzGX390&t=690s)、[D 25:20](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=1520s) | `stages.ts:371-372`、`east.ts:151` `ovalTower()` | 往外移 30–40 m，降低藍色飽和度 | 未修 |
| 高4 | 輕微 | 左牆後面有一排棕灰色高層住宅 | 沒有 | [A 10:40–11:00](https://www.youtube.com/watch?v=kVUnZzGX390&t=640s) | `east.ts:157` `NEIHU` | 加兩三棟 | 未修 |
| 高5 | 輕微 | 黃拱橋的拱肋是白色，橫撐才有顏色（A 是淡黃，2025 年實跑是橘色） | 拱肋和橫撐都是淡黃 | [A 11:16](https://www.youtube.com/watch?v=kVUnZzGX390&t=676s)、[D 20:00–20:35](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=1200s) | `stages.ts:373-376` | 拱肋改白 | 未修 |
| 高6 | 輕微 | 下到河濱前要穿過水門和一段下坡 | 路面直接接上河濱步道 | [A 13:20–13:22](https://www.youtube.com/watch?v=kVUnZzGX390&t=800s)、[D 27:30](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=1650s) | `stages.ts:493-496` `jingmao()` | 加一座水門門框 | 未修 |
| 高7 | 輕微 | 左側有河面和遠山，空曠 | 大樓多，看不太到山 | [D 20:30](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=1230s)、[D 23:20](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=1400s)、[A 12:15–12:25](https://www.youtube.com/watch?v=kVUnZzGX390&t=735s) | `stages.ts:393` `q.blocks(...)` | 拱橋後左側不放高樓 | 未修 |

### 七、河濱公園（s 2796–3380）

做得像的：防洪牆的順序（爬藤、水漬、彩繪、白牆）、黑色與黃色欄杆、紫色人行橋、紅色拱橋、白色柱列、白牆上的小鳥彩繪、停車場、紅白方格牆。粉色彩繪牆在 [D 33:10](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=1990s) 確認存在。

| 編號 | 程度 | 真實 | 遊戲 | 證據 | 程式 | 建議 | 分支 |
|---|---|---|---|---|---|---|---|
| 河1 | 明顯 | 自行車道約 4–5 m 寬，中間黃虛線，兩側直接是草 | 8.8 m 寬，像一般馬路 | [A 14:36–15:40](https://www.youtube.com/watch?v=kVUnZzGX390&t=876s)、[D 33:10–38:20](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=1990s) | `stages.ts:399` `track()`、`races.ts:85` 的 `width` | 鋪面畫成約 6 m。可跑範圍若要留給人群，多出的部分用草或碎石表示 | 未修 |
| 河2 | 明顯 | 疏散門是灰白磚面、米色門楣，門上有紅黃布條，門是綠色鋼板 | 白柱加青綠橫梁 | [A 17:06–17:09](https://www.youtube.com/watch?v=kVUnZzGX390&t=1026s) | `stages.ts:438-439` `river()` | 換顏色與材質，加綠色門板 | 未修 |
| 河3 | 明顯 | 紅拱橋之後的藍色彩繪牆（地圖圖案），右邊看得到黃色拱橋 | 兩面彩繪同一種粉色漩渦，沒有黃拱橋 | [A 15:08](https://www.youtube.com/watch?v=kVUnZzGX390&t=908s)、[D 42:00](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=2520s) | `stages.ts:411`、`stages.ts:443`、`east.ts:41` `mural` | 第二面改藍綠色塊；黃拱橋放在右側遠景 | 未修 |
| 河4 | 輕微 | 紫橋前有黃綠格柵引道，觀山段有白欄藍邊的引橋 | 沒有 | [A 14:58](https://www.youtube.com/watch?v=kVUnZzGX390&t=898s)、[A 15:20](https://www.youtube.com/watch?v=kVUnZzGX390&t=920s) | `stages.ts:442-443` | 各加一段 | 未修 |
| 河5 | 輕微 | 迎風段回程有兩面牆夾著的下凹步道，一側是綠紅相間的圍籬 | 沒有 | [A 15:44–15:48](https://www.youtube.com/watch?v=kVUnZzGX390&t=944s)、[D 43:00](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=2580s) | `stages.ts:426-431` | 加 20 m 圍籬 | 未修 |
| 河6 | 輕微 | 遠處有 101 和山脈天際線 | 看不到 101，山很淡 | [A 16:54–17:04](https://www.youtube.com/watch?v=kVUnZzGX390&t=1014s)、[A 15:28–15:40](https://www.youtube.com/watch?v=kVUnZzGX390&t=928s) | `hills.ts`、`stages.ts:450` | 折返後的遠景加 101 剪影 | 未修 |
| 河7 | 輕微 | 步道邊是短白柱加藍色底座的燈，另一段是灰柱雙短臂燈 | 單一種路燈 | [A 14:36–14:48](https://www.youtube.com/watch?v=kVUnZzGX390&t=876s)、[D 35:20](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=2120s)、N | `stages.ts:454` | 依段換燈 | 部分 |

### 八、南京東路到終點（s 3380–3825）

做得像的：塔悠路青綠高架（[A 17:38–17:46](https://www.youtube.com/watch?v=kVUnZzGX390&t=1058s)）、田徑場入口順序、A 入口、藍色跑道、看臺在右側、終點門、兩側布條（[D 58:30–1:00:00](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=3510s)）。小巨蛋在轉彎前位於左前方、轉進通道後在右側，位置正確（M3、[A 18:55–19:04](https://www.youtube.com/watch?v=kVUnZzGX390&t=1135s)）。

| 編號 | 程度 | 真實 | 遊戲 | 證據 | 程式 | 建議 | 分支 |
|---|---|---|---|---|---|---|---|
| 終1 | 明顯 | 南京東路很寬：右側先是分隔島或匝道牆，再是對向車道，右邊建築約 30 m 外 | 沒有分隔島，兩側店面夾成窄街 | [A 18:06–18:55](https://www.youtube.com/watch?v=kVUnZzGX390&t=1086s)、[D 52:40–57:20](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=3160s) | `stages.ts:558` `finale()`、`stages.ts:571`、`stages.ts:578` | 右側加分隔島與三條對向車道，右邊建築從 14.2 移到約 30 | 未修 |
| 終2 | 明顯 | 小巨蛋是深色大圓盤屋頂外挑，下面玻璃和斜柱。進通道後屋簷就在右手邊頭上 | 直條紋圓筒加圓錐頂，被樹擋住 | [A 18:55–19:04](https://www.youtube.com/watch?v=kVUnZzGX390&t=1135s)、[D 58:20–58:40](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=3500s) | `stages.ts:500-504` `arena()` | 改成外挑的扁平深色屋頂，通道右側的樹在中段後拿掉。招牌用一般字樣 | 未修 |
| 終3 | 明顯 | 終點看臺屋頂是深色外露鋼桁架，往跑道上方彎曲 | 一片淺白色薄板 | [D 59:00–1:00:00](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=3540s) | `stadium.ts:59` 起（White steel roof） | 加桁架線條，顏色改灰；弧度加大 | 未修 |
| 終4 | 明顯 | 塔悠路右側是寬植栽帶，樹高且密，中間夾椰子，建築很遠 | 右側較空，後段店面貼近 | [A 17:16–17:38](https://www.youtube.com/watch?v=kVUnZzGX390&t=1036s)、[D 46:50–49:30](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=2810s) | `stages.ts:573-580` | 右側種兩排高樹，後段店面外移 | 已修（樹；店面未動） |
| 終5 | 明顯 | 轉進田徑場前，左側是一排密而整齊的瘦樹，後面白色長建築 | 樹稀疏，左邊白帳篷和店面 | [A 18:52–18:55](https://www.youtube.com/watch?v=kVUnZzGX390&t=1132s)、[D 57:50–58:10](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=3470s) | `stages.ts:581-582` | 密排瘦樹，帳篷移到右側 | 部分（樹） |
| 終6 | 輕微 | 對向車道當時有半馬跑者往同方向跑 | 看不到 | [D 52:40–54:40](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=3160s) | 無（新增） | 終1 完成後再考慮 | 未修 |
| 終7 | 輕微 | 最後一段南京東路左側是連續紫色布條、紫色氣球和人潮 | 一般護欄 | [D 57:50–58:20](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=3470s) | `stages.ts:584` | 最後 40 m 改布條 | 未修 |
| 終8 | 輕微 | 田徑場外看到中低樓和遠山 | 一圈高樓，像在市中心盆地 | [D 59:00](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=3540s)、[D 1:00:00](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=3600s) | `stages.ts:585` `q.blocks(...)` | 這一段把 `tall` 降到約 0.7 | 未修 |

## 半馬

仁愛路與全馬相同，見「一」。

### 九、中正紀念堂到中山南路（s 604–1277）

做得像的：杭州南路折返的規模與分隔、沿途三角錐、愛國東路圍牆。

| 編號 | 程度 | 真實 | 遊戲 | 證據 | 程式 | 建議 | 分支 |
|---|---|---|---|---|---|---|---|
| 半紀1 | 錯誤 | 折返後往北，前方是街道與公園樹，右邊不會有音樂廳擋住路底 | 紅柱橘頂的音樂廳在杭州南路正前方（s 962–1006） | [B 3:44–3:49](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=224s)、M2 | 同紀1，`stages.ts:116` | 同紀1 | 未修 |
| 半紀2 | 錯誤 | 中山南路這一段右側是園區白牆、花圃與廣場入口 | 自由廣場牌樓放在信義路，這裡反而沒有 | M2、[B 4:24–4:39](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=264s)。影片中只拍到牆和花圃，牌樓本身沒入鏡 | `stages.ts:99-107` | 牌樓移到 `M.south + 50` 右側，退到樹和花圃後面 | 未修 |
| 半紀3 | 錯誤 | 景福門在正前方遠處一路看得到，最後從左邊通過 | 直到 s≈1248 才在左邊突然出現，前方是一棟綠玻璃塔 | [B 4:36–4:46](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=276s)、[C 28:20](https://www.youtube.com/watch?v=C45YezjcORI&t=1700s) | `stages.ts:59`、`stages.ts:71` 的 `open`、`west.ts:192` | 左側最後幾排樹拿掉，門往路的軸線靠近。和仁1 一起調 | 未修 |
| 半紀4 | 明顯 | 中山南路兩側是高大椰子樹，右側還有紅花圃和低白牆 | 左側密集樟樹，右側樟樹和公車 | [B 4:24–4:42](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=264s)、[C 29:20–32:30](https://www.youtube.com/watch?v=C45YezjcORI&t=1760s) | `stages.ts:122`、`west.ts:192` | `M.south` 以北改種椰子 | 未修 |
| 半紀5 | 輕微 | 補給站一轉進中山南路就到，約 6 km，在右側 | 設在 6.75 km，位置往後約 20 m | [B 4:24–4:30](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=264s) | `races.ts:119` 的 `aid` | 往前移一點即可 | 未修 |
| 半紀6 | 輕微 | 戲劇院在愛國東路尾端右側，屋簷很大，離路很近 | 沒有 | [B 4:10](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=250s) | 同紀3 | 同紀3，半馬效果更明顯 | 未修 |

### 十、中山北路（半馬，s 1277–1612）

場景和全馬共用，北1 到北5 全部適用。只有一點不同：

| 編號 | 程度 | 真實 | 遊戲 | 證據 | 程式 | 建議 | 分支 |
|---|---|---|---|---|---|---|---|
| 半北1 | 明顯 | 半馬走順向車道：右邊貼分隔島，左邊是三角錐和空車道，和全馬左右相反 | 和全馬完全一樣 | [B 5:00–7:50](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=300s)、[C 35:20–44:00](https://www.youtube.com/watch?v=C45YezjcORI&t=2120s) | `stages.ts:224` `zhongshan()` | 北1 加空車道時，依 `half` 換邊 | 未修 |

### 十一、大直河岸（半馬，s 1612–1987）

場景和全馬共用，直1 和直4 適用。

| 編號 | 程度 | 真實 | 遊戲 | 證據 | 程式 | 建議 | 分支 |
|---|---|---|---|---|---|---|---|
| 半直1 | 輕微 | 樂群一路的低橋像短箱涵，柱子漆黃黑斜紋，路從下面鑽過去 | 一般高架橋 | [B 10:48–10:50](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=648s) | `stages.ts:289` 第二個 `overpass(...)` | 柱子移近路邊、橋面壓低一點 | 未修 |

### 十二、堤頂大道與麥帥一橋（s 1987–2524）

做得像的：橘色鋼柱、左側綠色防眩板、白色門架、下坡右側波浪隔音牆、河邊高壓電塔。使用者先前說「上橋怪怪的」，以下麥1 到麥3 是對照後找到的原因。

| 編號 | 程度 | 真實 | 遊戲 | 證據 | 程式 | 建議 | 分支 |
|---|---|---|---|---|---|---|---|
| 麥1 | 明顯 | 上坡時高架橋在左上方，右半邊完全是天空和樹，過了白門架才移到正上方 | 高架在約 60 m 內就移到頭頂，兩座白門架端正地跨在路中央，像走進隧道 | [B 14:14–14:20](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=854s)、[C 1:19:50–1:20:30](https://www.youtube.com/watch?v=C45YezjcORI&t=4790s) | `macarthur.ts:26` `side()`、`macarthur.ts:67` White portals | `side()` 的移動延後到 u≈40–66；前兩座門架左腳再往左，右腳貼路肩 | 未修 |
| 麥2 | 明顯 | 上坡平緩，實跑畫面顯示約 5%，橋頂接近平 | 59 m 升 6.5 m（約 11%） | [C 1:19:50–1:22:10](https://www.youtube.com/watch?v=C45YezjcORI&t=4790s) | `races.ts:117` 的 `height`（`m.maishuai - 4` 到 `m.maishuai + 55`） | 起點提前到 `maishuai - 30`，高度降到約 5 m。高架底部 `level()` 跟著降 | 未修 |
| 麥3 | 明顯 | 上坡前是迴轉匝道，先從高架下繞進去，再接上坡 | 從堤頂大道直角右轉就上坡 | [B 14:06–14:14](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=846s) | `races.ts:104` `mark('maishuai')` 前的 `arc(22, RIGHT)` | 轉彎半徑加大到約 35，轉彎中就看得到左側高架 | 未修 |
| 麥4 | 明顯 | 鋼結構是明亮黃橘色，柱子垂直粗大 | 暗褐橘色 | [B 14:20–14:22](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=860s)、[C 1:21:10](https://www.youtube.com/watch?v=C45YezjcORI&t=4870s) | `macarthur.ts:19` `ORANGE` | 顏色調亮調黃，例如 `0xe09a2c` | 未修 |
| 麥5 | 輕微 | 下坡時上方是好幾條交疊的彎匝道 | 一條彎橋加一座直橋 | [B 14:26](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=866s) | `stages.ts:541` 的 `overpass(...)` | 換成彎匝道（可用分支的 `flyover.ts`） | 未修 |
| 麥6 | 輕微 | 堤頂大道的跨越橋是淡灰綠色 | 飽和翠綠 | [B 12:36](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=756s)、[B 12:52](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=772s)、[C 1:18:00](https://www.youtube.com/watch?v=C45YezjcORI&t=4680s) | `stages.ts:511` | 改 `0x9fb3a8` 一類的灰綠 | 未修 |
| 麥7 | 輕微 | 堤頂大道後段左側一直有高架橋與綠籬分隔島，右側黑牆與樹 | 高架只在最後一段出現 | [C 1:16:40–1:18:00](https://www.youtube.com/watch?v=C45YezjcORI&t=4600s)、[B 13:36](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=816s) | `stages.ts:518` `deck(...)` | 起點提前約 60 m | 未修 |

### 十三、南京東路到終點（半馬，s 2524–2754）

做得像的：路寬（半寬 9.8 m）、終點門與兩側布條、沿街店面、終點前才聚集的人潮位置。

| 編號 | 程度 | 真實 | 遊戲 | 證據 | 程式 | 建議 | 分支 |
|---|---|---|---|---|---|---|---|
| 半終1 | 明顯 | 左側是分隔島，有綠籬或捷運出口長雨棚，對面還有一整組車道，左邊建築很遠 | 左右對稱，兩邊都是人行道和店面 | [B 14:36–15:23](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=876s)、[C 1:23:30–1:28:20](https://www.youtube.com/watch?v=C45YezjcORI&t=5010s) | `stages.ts:539` `nanjing()`、`stages.ts:542-546` | 左側改為分隔島加對向車道，左邊建築移到約 32 m。和終1 共用同一套做法 | 未修 |
| 半終2 | 明顯 | 終點前左側是連續布條與雨棚，右側才有整排觀眾 | 兩側觀眾一樣多 | [C 1:27:55–1:28:20](https://www.youtube.com/watch?v=C45YezjcORI&t=5275s)、[B 15:21–15:23](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=921s) | `stages.ts:547` `q.crowd(...)` | 左側人數降到約 0.2 | 未修 |
| 半終3 | 輕微 | 白帳篷在終點後方右側，前方遠處是小巨蛋附近的大樓 | 帳篷兩側都有 | [B 15:21–15:23](https://www.youtube.com/watch?v=AZuWVHg2qQk&t=921s) | `stages.ts:552` | 左側帳篷拿掉 | 未修 |

## 跨段問題

| 編號 | 程度 | 真實 | 遊戲 | 證據 | 程式 | 建議 | 分支 |
|---|---|---|---|---|---|---|---|
| 跨1 | 明顯 | 大多數路段幾乎沒有觀眾，只有起點、路口、補給站、加油團和終點前有人；界線多半是三角錐 | 市區幾乎全程兩側都是觀眾加鐵欄杆 | [C 13:40–44:00](https://www.youtube.com/watch?v=C45YezjcORI&t=820s)、[D 11:30–15:10](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=690s)、[D 46:50–57:20](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=2810s)、[E 40:00–57:10](https://www.youtube.com/watch?v=l8DRLmNKNYo&t=2400s) | `stages.ts` 各段的 `q.crowd(...)`、`q.fence(...)`；`site.ts` `crowd()`、`fence()` | 一般路段密度降到約 0.15–0.25、護欄改三角錐，集中到路口與終點。這也是遊戲氣氛的取捨，請使用者決定 | 未修 |
| 跨2 | 明顯 | 全馬看到的補給站（里程為影片字幕）：信義路兩側 4K、中華路右 7K、中山北路右 12K、明水路左 15K、樂群一路左 17K、堤頂右 20K、環東左 22K 與 25K、港東街右 27K、塔悠路右 39K | 9 站，位置是估的；第一站落在仁愛路 | [A 1:57](https://www.youtube.com/watch?v=kVUnZzGX390&t=117s)、[A 3:26](https://www.youtube.com/watch?v=kVUnZzGX390&t=206s)、[A 5:46](https://www.youtube.com/watch?v=kVUnZzGX390&t=346s)、[A 7:28](https://www.youtube.com/watch?v=kVUnZzGX390&t=448s)、[A 8:20](https://www.youtube.com/watch?v=kVUnZzGX390&t=500s)、[A 9:48](https://www.youtube.com/watch?v=kVUnZzGX390&t=588s)、[A 10:52](https://www.youtube.com/watch?v=kVUnZzGX390&t=652s)、[A 12:02](https://www.youtube.com/watch?v=kVUnZzGX390&t=722s)、[A 13:08](https://www.youtube.com/watch?v=kVUnZzGX390&t=788s)、[A 17:47](https://www.youtube.com/watch?v=kVUnZzGX390&t=1067s) | `races.ts` 兩個 `aid` | 依影片重新填里程。左側站需要新支援：`AID` 目前只放右側（`course.ts`） | 未修 |
| 跨3 | 明顯 | 樹種每條街不同 | 幾乎只有一種圓胖樹 | N | `trees.ts:64` `camphor()` | 採用分支的樹種（瘦高、傘狀、樹牆） | 已修 |
| 跨4 | 明顯 | 路燈每條街不同：雙臂、藍底座、淺藍桿、柱狀 | 一種路燈 | N | `props.ts:65` `lamp()` | 採用分支的路燈 | 已修 |
| 跨5 | 輕微 | 遠景大樓以中低樓、老公寓、頂樓加蓋為主，少數高樓 | 遠景多是相似的高塔 | [A 3:47–3:52](https://www.youtube.com/watch?v=kVUnZzGX390&t=227s)、[A 18:55](https://www.youtube.com/watch?v=kVUnZzGX390&t=1135s)、[D 59:00](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=3540s) | `site.ts` `blocks()` | 降低高樓比例，多用鐵皮屋頂的老公寓 | 未修 |

## 第二輪複查

這些項目第一輪拿不準，回頭用地圖和另外兩支比賽當天的影片確認：

| 項目 | 結論 |
|---|---|
| 北門位置 | 確認放錯邊（西1）。官方影片沒拍到門本身，位置以地圖為準 |
| 小南門 | 第一輪以為該在愛國西路起點，**是我看錯**。[A 3:10](https://www.youtube.com/watch?v=kVUnZzGX390&t=190s) 顯示在路尾左側，遊戲正確 |
| 小巨蛋 | 第一輪以為順序錯，**是我看錯**。轉進通道後它在右側，遊戲正確，只有造型要改 |
| 粉色彩繪牆 | 第一輪以為不存在，[D 33:10](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=1990s) 證實存在 |
| 仁愛路底綠屋頂建築 | 確認不存在，是把景福門誤認成另一棟（仁2） |
| 音樂廳與紀念堂 | 確認東西顛倒（紀1） |
| 田徑場內部 | 用 [D 58:50–1:00:00](https://www.youtube.com/watch?v=jPgWgYw6xeg&t=3530s) 確認大致正確，屋頂造型要改（終3） |
| 兩座橋的坡度 | 用 C 畫面上的坡度數字對照（北3、麥2）。那是手錶估計，誤差可能有 1–2 個百分點 |

### 仍未確認

- 愛國西路與公園路口中央，地圖上另有一座南門（麗正門）。[A 2:44–2:50](https://www.youtube.com/watch?v=kVUnZzGX390&t=164s) 沒拍到，遊戲也沒有，不確定跑者看不看得到。
- 自由廣場牌樓從中山南路跑過時看得到多少。地圖確認它在那一側，但 B、C 的取樣畫面都沒有拍到。
- 河濱段（27K 到 39K）的補給站：影片取樣畫面裡沒有看到攤位，所以沒列入跨2。實際應該有，需要另找官方補給站表。
- 黃拱橋橫撐的顏色：兩支影片一黃一橘，不確定今年是哪一種。
- 路寬都是從畫面上的車道數和人估的，沒有實測數字。

## 建議修正順序

先修「放錯地方」的，一處改動就很有感；再修路的骨架；最後才是細節。

1. **景福門移位，刪掉假劇院**（仁1、仁2、半紀3）。兩場都會看到，占開場最後 200 m，改動很小。
2. **音樂廳與紀念堂對調，移走自由廣場牌樓，補戲劇院**（紀1–3、半紀1、2、6）。
3. **北門移到轉角內側**（西1）。
4. **採用 `claude/trees-lamps-600540`**（跨3、跨4、紀6、西2、西5、西7、西8、西10、北4、直1、終4）。一次解決最多項，但要先處理 `stages.ts` 和 `trees.ts` 的衝突，再重新截圖確認。
5. **南京東路加分隔島和對向車道**（終1、半終1）。兩場的結尾都受影響。
6. **中山北路加空車道，橋前拿掉樹**（北1、北2、半北1）。和第 5 項可共用同一個做法。
7. **麥帥一橋的上坡**（麥1–4）。使用者點名過。
8. **中山橋坡度放緩，紅橋改桁架**（北3、北5）。
9. **小巨蛋與田徑場屋頂造型**（終2、終3）。
10. **環東高架縮窄，指標改背面**（高1、高2），**河濱步道縮窄**（河1）。
11. **觀眾、護欄密度與補給站位置**（跨1、跨2、仁3）。會影響遊戲氣氛和補水節奏，需要使用者先決定。
12. 其餘標「明顯」的：仁4–7、紀4、5、西3、4、6、直2、3、高3、河2、3、終5、半紀4、半終2、跨5。
13. 標「輕微」的項目。

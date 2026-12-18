# 跑・台北

瀏覽器裡的 3D 台北馬拉松。和一千名電腦跑者從市民廣場出發，控制配速、管理體力，跑完全馬或半馬。

[**▶ 線上試玩**](https://leochiu-a.github.io/marathon/)（需要鍵盤）

[![仁愛路起跑，前方是擠滿跑者的起跑拱門](docs/start.jpg)](https://leochiu-a.github.io/marathon/)

| 中山北路 | 環東高架 |
| --- | --- |
| ![中山北路，路旁有電音三太子加油](docs/zhongshan.jpg) | ![環東高架，兩側是內湖辦公大樓](docs/huandong.jpg) |
| **河濱公園** | **南京東路（半馬）** |
| ![河濱補給站，左邊是堤防壁畫](docs/riverside.jpg) | ![南京東路的招牌和騎樓](docs/nanjing.jpg) |

- **全馬 42.195K**：仁愛路、中正紀念堂、北門、總統府、中山橋、環東高架、河濱公園，進臺北田徑場
- **半馬 21.0975K**：杭州南路折返、景福門、中山橋、堤頂大道、麥帥一橋，終點在南京東路四段
- 比賽日的氣氛：加油鼓隊、路人和志工喊話、每 5 公里的計時地墊和大會時鐘、後段撐不住改用走的跑者，醫護站的痠痛噴霧，完賽有獎牌和毛巾
- 起跑依 A、B、C、D 分區排隊，起跑後路邊散著丟掉的雨衣和垃圾袋；終點後有完賽禮、香蕉和拍照背板，成績頁同時列出晶片時間和大會時間
- 前半段衝太快，全馬 29 公里後會撞牆，速度掉下來約 3 公里；吃香蕉、喝運動飲料和可樂能降低撞牆的機會。後段沒力還硬撐可能抽筋，得停下來，之後要跛著跑一段，噴痠痛噴霧就好了。手錶每公里震一下報配速
- 前段幾個補給站後面有一排流動廁所，前面有人在排隊
- 補給站分桌：運動飲料和水，中段加香蕉，後段有可樂、海綿和熱湯
- 賽道攝影師會幫你拍照，跑完在成績頁看，點一下就能存檔
- 沿途有彩蛋，全馬八個、半馬六個

街道順序照實際路線，長度有壓縮，補給站位置是估的。這是個人作品，與賽事主辦單位無關。

## 操作

| 按鍵 | 功能 |
| --- | --- |
| ↑ ↓ | 配速 |
| ← → | 左右移動 |
| 空白 | 衝刺 |
| C | 回頭看 |
| T | 吐舌頭（遇到舉牌的學生時） |
| M | 聲音 |
| P | 暫停 |

手機上會改成螢幕按鈕，畫質也會調低來保持順暢（設定在 `src/device.ts`）。

## 開發

使用 TypeScript、three.js 和 Vite，需要 Node.js 和 pnpm。

```bash
pnpm install
pnpm dev         # http://localhost:5199
pnpm test
pnpm build       # 輸出到 dist/，遊戲是單一檔案，聲音另外下載
```

推到 `main` 會自動測試、打包並部署到 GitHub Pages。

## 程式結構

- `src/races.ts`：兩種賽事的路線、賽段、補給站、鼓隊和彩蛋位置
- `src/calls.ts`、`src/squads.ts`、`src/staff.ts`、`src/world/timing.ts`：沿途喊話、加油鼓隊、攝影師和醫護站、計時地墊和時鐘
- `src/fare.ts`、`src/world/aid.ts`：補給站的品項和桌子
- `src/album.ts`：成績頁的賽道照片
- `src/course.ts`：賽道座標與里程換算
- `src/crowd/`：人群模擬
- `src/weather.ts`：天氣（毛毛雨、濕冷、放晴）和雨天的穿著
- `src/world/`：街景
- `src/main.ts`：遊戲流程

## 授權

程式碼以 [MIT](LICENSE) 授權釋出。

`public/sounds/` 的人群、歡呼和腳步聲剪自 [BigSoundBank](https://bigsoundbank.com)（Joseph Sardin，CC0），踩濕地的聲音剪自 [Freesound 770085](https://freesound.org/s/770085/)（Vrymaa，CC0）。

小地圖的路線資料來自 © OpenStreetMap contributors（ODbL），不在 MIT 範圍內。

# 跑・台北

瀏覽器裡的 3D 台北馬拉松。和一千名電腦跑者從市民廣場出發，控制配速、管理體力，跑完全馬或半馬。

**線上試玩：https://leochiu-a.github.io/marathon/**（需要鍵盤）

- **全馬 42.195K**：仁愛路、中正紀念堂、北門、總統府、中山橋、環東高架、河濱公園，進臺北田徑場
- **半馬 21.0975K**：杭州南路折返、景福門、中山橋、堤頂大道、麥帥一橋，終點在南京東路四段
- 沿途有彩蛋，全馬八個、半馬六個

街道順序照實際路線，長度有壓縮，補給站位置是估的。這是個人作品，與賽事主辦單位無關。

## 開發

```bash
pnpm install
pnpm dev         # http://localhost:5199
pnpm test
pnpm build       # 輸出單一檔案 dist/index.html
```

推到 `main` 會自動測試、打包並部署到 GitHub Pages。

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

## 程式結構

- `src/races.ts`：兩種賽事的路線、賽段、補給站和彩蛋位置
- `src/course.ts`：賽道座標與里程換算
- `src/crowd/`：人群模擬
- `src/world/`：街景
- `src/main.ts`：遊戲流程

小地圖的路線資料來自 © OpenStreetMap contributors（ODbL）。

# 洪翊宸 Eric Hung 攝影作品集

純靜態網站（HTML + 一支 JS + 一支 CSS，沒有框架、沒有建置步驟），放在 GitHub Pages：
https://erich-5245.github.io （repo：`erich-5245/erich-5245.github.io`，分支 `main`）

## 和 Eric 合作的方式
- **一律用繁體中文回覆**，用詞白話，不要假設他懂程式術語。
- 他用 **GitHub Desktop** 上線：Summary 寫一句 → Commit to main → Push origin。改完檔案後提醒他做這步，不要自己 push（除非他要求）。
- **畫面上看得到的改動（版面、動畫、配色），先做範例給他看**（截圖或錄影），他說好才改正式檔案。
- 要改的地方不確定（地名、照片在哪拍的），用問的，不要猜著寫進網站。
- 他不想讓攝影 IG 帳號和真實身分連在一起：**不要在網站放 IG 連結**，也不要建議把網站連結放進那個 IG（除非他自己提）。`content.js` 的 `contact.ig` 維持空字串。

## 檔案結構
```
index.html              入口，幾乎不用改（標題、分享預覽 meta、Google 字型）
content.js              ★ 所有文字和照片清單（中英雙語），改內容只改這裡
assets/app.js           全部功能：路由、版面、看大圖、足跡地圖、動畫
assets/style.css        樣式（黑底極簡；朱印紅 --red 是主要強調色，金色 --gold 只給得獎和地圖上的台灣；照片卡片圓角 --r，按鈕標籤膠囊形）
assets/map.js           足跡地圖的陸地輪廓，tools/build_map.py 產生，不要手改
s/<代號>/index.html     每個旅程的獨立網頁（SEO、分享預覽），tools/build_pages.py 產生，不要手改
about/ series/          「關於」「旅程系列總覽」的獨立網頁，同樣由 build_pages.py 產生，不要手改
photos/                 網頁版照片（JPG + 同名 WebP），見下方「照片」
tools/                  Python 小工具（需要 pip install pillow）
sitemap.xml robots.txt  給 Google；sitemap 由 build_pages.py 產生
google190e13b291395c2e.html  Google Search Console 驗證檔，**不能刪**
開場/ 精選/ 系列/ 關於/  相機原檔，.gitignore 排除，不會上傳。只讀不改
```

## content.js 的資料結構
`const C = { ... }`，每段文字都是 `{ zh: '…', en: '…' }`。`〔…〕` 代表還沒填，網站會用金色顯示。

- `name` `intro` `about` `contact` `analytics`（GoatCounter 代碼 `erich-5245`）
- `hero`：首頁輪播，`{ file: 'hero/xxx.jpg', series: '<系列或舊城市代號>', title, sub, pos }`；`pos` 是電腦版滿版時照片的上下位置（0% 貼上緣、100% 貼下緣），換照片要重新看裁切
- `works`：得獎作品（《破格》《日常的節奏》是**同一張照片**投兩個比賽，`versions` 兩筆）
- `films`：影片（YouTube 代碼 `yt`，`series` 連到系列）
- `singles`：首頁「精選」12 張，`{ file: 'series/<資料夾>/x.jpg', from: '<代號>', title, text, place, exif }`
- `series`：**旅程系列**（新到舊），最後一個是 `kind: 'singles'` 的「單張」
  ```js
  { id: 'meizhu-2', name: {zh,en}, year: '2024.07', cover: 'img_8998.jpg', coverDir: 'beijing', coverPos: '55%',
    intro: {zh,en},
    chapters: [
      { key: 'beijing', date: '8.04–8.05', name: {zh:'北京',en:'Beijing'}, dir: 'beijing', cover: 'img_8998.jpg',
        note: {zh,en},            // 選填，章節底下一句話
        photos: [ { file: 'img_8835.jpg', caption: {zh,en}, w: 2000, h: 1333, exif: {...} }, ... ] },
    ] }
  ```
  - 一趟旅程一個系列，章節依日期或城市分。照片**依拍攝時間**排。
  - `dir` = 照片實際所在的資料夾 `photos/series/<dir>/`。照片檔不搬家，合併旅程時只改 `dir`。
  - **舊城市代號自動對應**：章節的 `dir` 如果不等於旅程 `id`（例如 `busan`），`#s-busan` 會打開「大邱・釜山・慶州」並捲到釜山章。所以 `hero`、`singles.from`、`places` 裡寫舊代號沒關係。
  - 單張系列沒有 `chapters`，直接是 `photos`。
- `places`：足跡地圖的點 `{ zh, en, lon, lat, series: [代號...], side: 'r'|'l'|'t'|'b', group?, home?, local? }`。`local: true` 給台灣境內的地點（例如玉山）：不畫弧線，只在那一步亮起並閃一圈紅色漣漪。`series` 可以寫章節的舊城市代號，彈出卡片會顯示章節名和月份。`group` 是手機上太擠時合併的分組（定義在 `groups`）。
- `experience`：關於頁的經歷。

**照片簡述（caption）的寫法**：一句、10–25 字，只寫畫面看得到的東西；Eric 會改中文，英文跟著中文直譯。

## app.js 重點
- **路由**：hash。`#home` `#series` `#about` `#s-<代號>`。`s/<代號>/` 獨立網頁會設 `window.START`，並用 `<base href="../../">`；在那裡點站內連結會 `history.pushState` 回根目錄（`goTo()`）。
- 開頭把 `chapters` 攤平成 `s.photos`（每張帶 `dir`、`ch`），建 `ALIAS`（舊代號 → 旅程+章節）。查系列一律用 `findSeries(id)`，不要直接 `C.series.find`。
- **照片路徑**：`pathFor()` / `coverOf()` 產生 JPG 路徑，`WP()` 換成 `.webp`；`<img>` 帶 `FB`（onerror 時退回 JPG）。縮圖用 `thumb()` → `photos/thumbs/...`。
- **照片牆**：`layoutMasonry()` 把照片放進最短的欄，最後一張最多裁 15% 讓底部切齊；章節各自一個 `data-mason` 區塊（`data-from` / `data-to`）。
- **看大圖**：`openLb` / `drawLb`；上一張下一張用 `lbStep(±1)`（照片＋文字滑動，手機可手指拖曳，放開超過 50px 才翻頁）。簡述位置：寬螢幕在右側、筆電在下方、手機貼在照片正下方。
- **換頁動畫**：View Transitions（`navigate()`），封面從卡片放大到左半邊；`prefers-reduced-motion` 時全部關掉。
- **足跡地圖**：`mapBlock()` / `mapScroll()`，滑到地圖才開始，依年月自動循環播放（速度是 `MAP_PLAY` / `MAP_HOLD`），每趟旅程從台灣出發依章節一站接一站畫弧線（`local` 的點例外，不畫線）。
- 換語言是 `L`（`'zh'|'en'`，存在 localStorage），文字用 `T(obj)` 取。

## 照片
- 規格：長邊 2000px，JPG q80 + WebP q80；縮圖 JPG 長邊 800、WebP 長邊 720，放 `photos/thumbs/series/<dir>/`；首頁輪播長邊 2560。
- **一律用 `tools/process_photos.py` 處理**（它會讀 EXIF 填好 `w` `h` `exif`）。不要手動壓照片，也不要放原檔進 `photos/`。
- 照片缺 WebP 時網站會自動用 JPG，不會破圖，但還是要補齊。

## 常見工作流程
**加照片到既有旅程**
1. Eric 把原檔放進 `系列/<原檔資料夾>/`
2. `python tools/process_photos.py 系列/<原檔資料夾>` → 它印出照片清單
3. 貼進 `content.js` 對應章節的 `photos`（依拍攝時間），寫好 `caption` 中英
4. `python tools/check.py`

**加一趟新旅程**
1. 在 `tools/process_photos.py` 的 `FOLDERS` 加「原檔資料夾名 → 代號」
2. 處理照片（同上），在 `series` 依日期插入新旅程（章節照 EXIF 日期分）
3. `places` 加地點（經緯度）；超出地圖範圍就要 `python tools/build_map.py 西 東 南 北`
4. `python tools/build_pages.py`（產生 `s/<代號>/`、分享預覽圖、sitemap）
5. `python tools/check.py`

**改了旅程名稱、封面、介紹、關於頁文字、得獎或經歷** → 跑 `python tools/build_pages.py`。只改簡述不用。
- 它每次都會重新壓 `photos/og/*.jpg`，換過封面的才需要上傳；其他沒換封面的可以用 `git checkout -- photos/og/<代號>.jpg` 還原，避免多傳一堆沒變的圖。

## 測試
- Windows 上指令可能是 `py` 而不是 `python`（例如 `py tools/check.py`）。第一次用工具前先 `pip install pillow`（或 `py -m pip install pillow`）。
- 直接雙擊 `index.html` 就能看大部分功能。
- `s/` 獨立網頁和換頁網址要用本機伺服器測：`python -m http.server 8000`，開 http://localhost:8000/
- 改版面要看三種寬度：寬螢幕（1920×1080）、13 吋筆電（1280×800）、手機（390×844，直拿和橫拿）。

## 不要做的事
- 不要刪或改名 `google190e13b291395c2e.html`、`photos/` 裡既有的資料夾和檔名（舊連結和 ALIAS 靠它們）。
- 不要動 `開場/ 精選/ 系列/ 關於/` 裡的原檔。
- 不要引入框架或建置工具（React、npm 打包等），網站要能直接雙擊開。
- 不要在 `content.js` 寫沒有根據的地名或故事；不確定就問 Eric。

## 還沒做的
- 履歷下載按鈕、作品集 PDF（等 Eric 更新履歷）
- 自訂網域（目前不做，因為攝影 IG 不想跟網站連在一起）
- 想過但先不做：首頁輪播 → 系列的放大動畫、自訂 404 頁、單張照片分享連結

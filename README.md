# 牛乳手帳 · JP Milk

Rex Lai 的日本牛乳手帳。出門時用手機記下看到的牛奶、包裝上的成分，以及每一口的品飲。

資料留在這台瀏覽器裡，不需要帳號，也沒有伺服器。這一版沒有部署，也不會開啟 GitHub Pages。

Japanese product names stay in Japanese. The interface is Traditional Chinese, with an English switch.

## 本地執行

需要 Node.js 20 或以上。

```bash
npm install
npm run dev
```

打開 [http://localhost:5173](http://localhost:5173)。Vite 會另外印出區域網路網址；手機和電腦在同一個網路時，可以用那個網址看手機版面。

要先做一次本機建置檢查：

```bash
npm run build
npm run preview
```

`npm run preview` 會在本機提供建置結果（預設 <http://localhost:4173>）。這不是上線。

## 這一版有什麼

- 牛乳：日文名稱、品牌、成分、容量、在哪裡買到或看到、選填營養（每 100 ml 的脂肪、蛋白質、碳水化合物、熱量）
- 品飲：日期、地點、一到五顆星、風味、口感、會不會再買。筆記掛在某一瓶牛乳上
- 瀏覽、搜尋、篩選、新增、編輯、刪除
- 繁體中文介面，右上角可切換英文。產品名稱與品牌維持原文
- 第一次打開有五筆標成「示範」的牛乳和品飲。首頁可以清除；選單裡也可以清，或之後放回來
- 手機優先，主要按鈕放在拇指碰得到的地方

## 資料存在哪

| 鍵 | 內容 |
| --- | --- |
| `jpmilk.v1` | 牛乳、品飲、是否已清過示範 |
| `jpmilk.lang` | `zh-Hant` 或 `en` |

存在 `localStorage`。清除這個網站的瀏覽器資料，手帳會一起消失。選單裡的「清空全部」也會刪掉這台瀏覽器裡的內容。

改過示範牛乳再儲存，它就變成你自己的紀錄，清除示範時會留下。在示範牛乳上新寫一則品飲，那一瓶也會留下。

已經打開的頁面在斷線時仍可改資料。重新整理或重新打開需要開發伺服器還開著；這一版沒有離線應用程式殼。

## 示範資料

名稱是市面上的牛乳。營養數字是包裝標示換算成每 100 ml（脂質克數，不是「乳脂肪分 ○%以上」那個最低標準）。最低標準寫在成分裡。品飲句子是編的，用來認識介面。

- 明治おいしい牛乳
- 特選よつ葉牛乳
- タカナシ低温殺菌牛乳
- 蒜山ジャージー牛乳プレミアム
- 小岩井 農場3.7牛乳

## 這一版沒有

帳號、照片、地圖、分享、後端、正式環境部署。

---

## English

JP Milk is Rex Lai’s pocket notebook for Japanese milk: the carton in front of him, and what it tasted like.

Data stays in this browser. There is no account and no server. This version is not deployed, and GitHub Pages is not enabled.

### Run it locally

Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite also prints a Network URL for a phone on the same LAN.

```bash
npm run build
npm run preview
```

`npm run preview` serves the production build on this machine (default <http://localhost:4173>). That is still local.

### v1

- Milk: Japanese name, brand, ingredients, package size, where it was bought or seen, optional nutrition per 100 ml (fat, protein, carbs, calories)
- Tastings attached to a milk: date, place, rating, flavor, texture, and whether to buy it again
- Browse, search, filter, add, edit, and delete
- Traditional Chinese interface with an English toggle. Product names stay in Japanese
- Five sample milks and tastings on first open, clearly badged. Clear them from the home banner or the notebook menu. The menu can put them back
- Mobile-first layout, with the main actions in thumb reach

### Storage

`jpmilk.v1` holds the notebook. `jpmilk.lang` holds `zh-Hant` or `en`. Both are `localStorage`. Clearing site data, or “Erase everything” in the menu, deletes the notebook on this browser.

Saving a real edit to a sample keeps that item. Writing your own tasting on a sample bottle keeps the bottle too.

An open page can still be edited if the network drops. A reload needs the dev server. There is no offline app shell.

### Samples

The names are real products. Nutrition figures are published panel values scaled to 100 ml (lipid grams, not the legal “milk fat % or more” minimum). That minimum is copied into ingredients when the carton states it. The tasting sentences are fictional.

### Not in v1

Accounts, photos, maps, sharing, a backend, or a production deploy.

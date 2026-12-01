# 牛乳手帳 · JP Milk

Rex Lai 的日本牛乳手帳。用手機拍下牛奶包裝、核對標籤讀到的內容，再寫下品飲。

介面以繁體中文為主，可切換英文。產品名稱維持日文。這一版沒有正式環境部署，也不會開啟 GitHub Pages。資料在 Supabase 專案 `jpmilk`（`lbijihmqdbqxslyfbjmi`，`ap-southeast-1`）。

## 本地執行

需要 Node.js 20 或以上。

```bash
npm install
cp .env.example .env.local
```

在 `.env.local` 填上（不要提交這個檔案，也不要寫入 `service_role`）：

```bash
VITE_SUPABASE_URL=https://lbijihmqdbqxslyfbjmi.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=你的 publishable key
```

Publishable key 在 [專案 API 設定](https://supabase.com/dashboard/project/lbijihmqdbqxslyfbjmi/settings/api)。可以用新的 publishable key，或舊的 anon key。

```bash
npm run dev
```

打開 [http://localhost:5173](http://localhost:5173)。Vite 會印出區域網路網址，手機和電腦在同一個網路時可以用它拍照。

第一次使用在 App 裡用電郵註冊。Supabase 預設是密碼登入，也可以寄登入連結。

到 [Authentication → URL Configuration](https://supabase.com/dashboard/project/lbijihmqdbqxslyfbjmi/auth/url-configuration)，把 **Site URL** 和 **Redirect URLs** 加上你實際打開 App 的網址，至少要有：

- `http://localhost:5173`
- 若用手機開區域網路，再加上那個網址，例如 `http://192.168.1.10:5173`

登入連結只會回到允許清單裡的網址。

本機建置檢查（仍是本機，不是上線）：

```bash
npm run build
npm run preview
```

`npm run preview` 預設是 <http://localhost:4173>。若用它收登入連結，這個網址也要加進 Redirect URLs。

## 讀取包裝

拍照或選一張包裝照片後，按「讀取包裝」。照片會先上傳到私人 bucket `carton-photos`（路徑是 `{你的使用者 id}/…`），再由 Edge Function `scan-carton` 讀標籤，填上日文名稱、品牌、成分、容量，以及看得到的營養（每 100 ml 的脂肪、蛋白質、碳水化合物、熱量）。每個欄位都可以改，再按儲存。不掃描也可以手動輸入。

函式在 `supabase/functions/scan-carton`。它用 Gemini 讀日文包裝（預設模型 `gemini-2.5-flash`，可用 secret `GEMINI_MODEL` 換掉）。金鑰只放在函式環境，不進前端。

有這個專案權限時：

```bash
supabase functions deploy scan-carton --project-ref lbijihmqdbqxslyfbjmi
supabase secrets set GEMINI_API_KEY=你的金鑰 --project-ref lbijihmqdbqxslyfbjmi
```

還沒設定 `GEMINI_API_KEY`，或函式還沒部署時，App 會說明掃不到，照片和手動輸入仍然可用。

## 這一版有什麼

- 電郵登入、建立帳號、登入連結。要先登入才能看和改自己的資料
- 牛乳：日文名稱、品牌、成分、容量、在哪裡買到或看到、選填營養、包裝照片
- 品飲：日期、地點、一到五顆星、風味、口感、會不會再買
- 瀏覽、搜尋、篩選、新增、編輯、刪除
- 第一次登入若帳號還是空的，會放進五筆標成「示範」的牛乳。可以清除，也可以從選單放回來
- 若這台瀏覽器裡還有舊的 `jpmilk.v1` 手帳，第一次登入會搬進這個帳號

改過示範再儲存，它就變成你自己的紀錄。在示範牛乳上新寫品飲，那一瓶也會留下。

## 示範資料

名稱是市面上的牛乳。營養數字是包裝標示換算成每 100 ml。乳脂肪分「%以上」寫在成分裡。品飲句子是編的。

- 明治おいしい牛乳
- 特選よつ葉牛乳
- タカナシ低温殺菌牛乳
- 蒜山ジャージー牛乳プレミアム
- 小岩井 農場3.7牛乳

## 還沒有

地圖、分享、正式網站。掃描要等 `GEMINI_API_KEY` 和函式部署之後才會填欄位。

---

## English

JP Milk is Rex Lai’s phone notebook for Japanese milk: a photo of the carton, a check of what was read off the label, and a tasting note.

The interface is Traditional Chinese, with an English toggle. Product names stay in Japanese. This repo does not deploy a production site or enable GitHub Pages. Data lives in the Supabase project `jpmilk` (`lbijihmqdbqxslyfbjmi`, `ap-southeast-1`).

### Run it locally

Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local
```

Fill `.env.local` and do not commit it. Do not put a `service_role` key in the frontend.

```bash
VITE_SUPABASE_URL=https://lbijihmqdbqxslyfbjmi.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

The publishable key (or the legacy anon key) is on the [API settings page](https://supabase.com/dashboard/project/lbijihmqdbqxslyfbjmi/settings/api).

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Sign up with email in the app. Password sign-in and an email link are both there.

In [Authentication → URL Configuration](https://supabase.com/dashboard/project/lbijihmqdbqxslyfbjmi/auth/url-configuration), add every address you open the app from to **Site URL** and **Redirect URLs**:

- `http://localhost:5173`
- the phone LAN address Vite prints, if you take photos from a phone, for example `http://192.168.1.10:5173`

`npm run build` then `npm run preview` serves the production build locally (default <http://localhost:4173>). Add that origin too if you sign in from it.

### Reading a carton

Take or choose a photo, then tap “Read the carton”. The photo is stored in the private `carton-photos` bucket under `{your user id}/…`. The Edge Function `scan-carton` reads the label and fills Japanese name, brand, ingredients, package size, and nutrition per 100 ml when those figures are visible. Edit every field before saving. Typing without a scan still works.

The function is `supabase/functions/scan-carton`. It sends the image to Gemini (`gemini-2.5-flash` by default, override with the `GEMINI_MODEL` secret). The key stays in the function secret `GEMINI_API_KEY`.

With access to this project:

```bash
supabase functions deploy scan-carton --project-ref lbijihmqdbqxslyfbjmi
supabase secrets set GEMINI_API_KEY=your-key --project-ref lbijihmqdbqxslyfbjmi
```

Until that secret is set, or until the function is deployed, the app says so and still lets you type and save the photo.

### What you can do

- Email sign-in, sign-up, and a magic link. Reads and writes require a session
- Milk fields, an optional carton photo, and tasting notes attached to a bottle
- Browse, search, filter, add, edit, and delete
- Five labeled samples on the first empty login. Clear them, or put them back from the menu
- A one-time import of an older `jpmilk.v1` notebook from this browser

### Samples

The names are real products. Nutrition figures are published panel values scaled to 100 ml. A legal “milk fat % or more” line stays in the ingredients. The tasting sentences are fictional.

### Not included

Maps, sharing, or a production website. Label fill-in waits on `GEMINI_API_KEY` and a deploy of `scan-carton`.

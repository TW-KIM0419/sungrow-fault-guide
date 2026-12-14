# 陽光電源 Sungrow 雙端分離架構部署指南

本壓縮檔包含「**純淨客戶公開版（PWA 秒開離線快取）**」與「**獨立原廠管理後台（Google Sheets 雲端同步）**」兩套完全隔離的系統，確保一般客戶在任何情況下都看不到原廠內部資料與維護按鈕。

## 目錄結構
- `client/`：給客戶與現場人員使用的公開版（可免費部署於 GitHub Pages / Vercel / Cloudflare Pages）
  - `index.html`：純淨客戶版（不含任何原廠資料與按鈕）
  - `faults_public.json`：公開版故障碼靜態資料（供首頁秒開與離線快取）
  - `manifest.json` & `sw.js`：PWA 設定，支援加到手機主畫面與無訊號離線查詢
- `vendor-gas/`：僅限原廠工程師使用的雲端管理後台
  - `Code.gs`：Google Apps Script 後端（自動建立「故障碼資料庫」工作表）
  - `Admin.html`：原廠管理後台介面（需密碼登入）

---

## 部署步驟

### 步驟 1：建立原廠雲端資料庫與後台（Google Sheets + Apps Script）
1. 建立一份新的 Google 試算表（例如命名為 `陽光電源_故障碼資料庫`）。
2. 點選上方選單「**擴充功能 > Apps Script**」。
3. 將 `vendor-gas/Code.gs` 內容貼入 `Code.gs`（請記得修改 `VENDOR_PASSWORD` 為您的專屬原廠密碼）。
4. 點選左側「**檔案 > 新增 > HTML**」，命名為 `Admin`（系統會自動存成 `Admin.html`），貼入 `vendor-gas/Admin.html` 內容。
5. 點選右上角「**部署 > 新增部署作業 > 網頁應用程式**」：
   - 執行身分：**我**
   - 誰可以存取：**所有人**
6. 複製產生的 `/exec` 網址（這個網址就是**原廠管理後台網址**，請自行收藏，勿外流給客戶）。
7. 打開原廠後台登入后，可點右上角「⬆️ 批次匯入 JSON」，選擇之前匯出的資料庫檔案即可一鍵寫入 Google Sheets。
   > ⚠️ 注意：日後若有修改 `Code.gs` 或 `Admin.html`，務必點選「**管理部署作業 > 編輯 > 建立新版本**」才會生效。

### 步驟 2：部署純淨客戶公開版（GitHub Pages PWA 秒開版）
1. 打開 `client/index.html`，找到最上方 `<script>` 內的 `CLOUD_SYNC_URL`，填入步驟 1 的 `/exec` 網址加上 `?mode=public`（例如 `https://script.google.com/macros/s/xxx/exec?mode=public`）。
2. 將 `client/` 資料夾內的所有檔案（`index.html`、`faults_public.json`、`manifest.json`、`sw.js`）上傳至 GitHub Repository 並開啟 GitHub Pages。
3. 客戶打開網址時：
   - **開啟速度 < 0.3 秒**：直接讀取本地快取與 `faults_public.json` 瞬間顯示畫面。
   - **自動背景同步**：連網時會在背景向 `CLOUD_SYNC_URL` 檢查最新公開版故障碼並更新快取，屋頂或地下室斷網時也能正常查詢。

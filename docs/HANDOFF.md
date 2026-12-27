# nl-eigen-risico 接手紀錄

## 專案定位與地區標記
- **產品名稱**：荷蘭健保自付額損益試算（NL Eigen Risico Break-Even）
- **Slug / Repo**：`nl-eigen-risico` / `peterkuo/nl-eigen-risico`（待建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`NL`**（Netherlands，公開清單 `webApps` 投遞應標記 `data-region="NL"` 與 `Beta` 標籤）。
- **語系政策**：Beta 期內文 UI 支援 `nl` + `en`（首選語系不支援時自動回退 `en`）；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明適用荷蘭（NL）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`。
- `offline.html` 僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單外部連結，並內嵌完整 MIT License；`#share` 依 R053 置於「？」彈窗頂端。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs nl-eigen-risico --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs nl-eigen-risico
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：**已完成本機 Git 初始化（`main` 分支）與 `v001 Beta` 乾淨提交，尚未建立 GitHub 遠端倉或推送**。
- **後續發布路線**：依 GH 單線發布解耦規範，**待 GH 發布員統一建倉（`peterkuo/nl-eigen-risico`，Public）、推送 `main`、啟用 Pages（`https://peterkuo.github.io/nl-eigen-risico/`）與投遞 `directory-queue`（帶 `data-region="NL"` 與 `Beta` 標籤）**。
- **Local 測試清單**：已透過 `catalog.mjs --add nl-eigen-risico "NL Eigen Risico Break-Even"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（確認 `v001`，產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 損益平衡與邊界數學測試、`(A)` 類 `nl`+`en` 語系回退、18 語 `directory-names.json`、雙導流白名單 `#moreApps`/`#feedback`、SW 快取與預覽一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs nl-eigen-risico --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs nl-eigen-risico`（concurrency-gate 保護）：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`nl`/`en`、`file://offline.html`、自願階梯與折扣調整、Reset+Undo Toast、`?` 彈窗 `#share`/`#moreApps` 檢查）：PASS（0 溢位、0 遮擋、手機互動按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規依據：荷蘭 *Zorgverzekeringswet* / *Rijksoverheid* 2025–2026 年度 *Basisverzekering* 強制自付額 **€385**（*verplicht eigen risico*）、自願加額階梯 **+€100 至 +€500**（總自付額最高 **€885**），以及家醫科（*huisarts*）、產科／產後護理（*verloskundige / kraamzorg*）與居家護理（*wijkverpleging*）免計入自付額之規則。

## 已知限制與下一步
- 各荷蘭保險公司提供的實際月折扣（*premiekorting*）因方案與年份略有差異，預設 €18/月（€216/年）僅為常見市場目安，使用者可依自身保單報價直接微調。
- 轉正（移除 `Beta` 標記）前須依 `languages.md` 補齊全 18 語系產品 UI 翻譯並通過 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T21:08:21.815Z
- **GitHub 儲存庫**：https://github.com/peterkuo/nl-eigen-risico（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/nl-eigen-risico/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs nl-eigen-risico --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

[简体中文](README_zh.md) · [English](README.md) · 繁體中文

# EPUB 繁簡轉換器

以 Next.js 16、React 19 與 TypeScript 7 建置的瀏覽器端 EPUB 繁簡互轉工具。**所有轉換皆在你的瀏覽器本機完成，書籍檔案不會上傳至任何伺服器。**

![CI](https://github.com/xlongDev/epub-zh-convert/actions/workflows/ci.yml/badge.svg)
![Node](https://img.shields.io/badge/node-%3E%3D22.12-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-blue)
![Next.js](https://img.shields.io/badge/Next.js-16.5-black)
![pnpm](https://img.shields.io/badge/pnpm-12.31-orange)

## 目錄

- [功能特色](#功能特色)
- [環境需求](#環境需求)
- [安裝](#安裝)
- [使用方式](#使用方式)
- [專案結構](#專案結構)
- [設定說明](#設定說明)
- [腳本命令](#腳本命令)
- [測試與品質閘門](#測試與品質閘門)
- [部署](#部署)
- [設計 Demo](#設計-demo)
- [貢獻指南](#貢獻指南)
- [授權條款](#授權條款)

## 功能特色

- **基於 OpenCC 的 5 種轉換模式**：
  - 繁體轉簡體（`t2s`）：簡體只有一套規範，此方向固定為單一模式。
  - 簡體轉繁體提供 4 種地區／用語預設：通用（`s2t`）、臺灣（`s2tw`）、香港（`s2hk`）、臺灣習慣用語（`s2twp`）。點選滑塊上的 `⌄` 或已啟用的「簡體轉繁體」標籤即可展開直排選單；選取非通用地區時，標籤內會顯示小徽標。
- **本機優先、隱私安全**：轉換優先於 Web Worker 執行，失敗時自動降級至主執行緒；書籍內容不會離開裝置。
- **保留 EPUB 結構**：`mimetype` 固定為首個 `STORED` 條目並保留各條目壓縮設定；轉換 `.html` / `.xhtml` / `.htm` / `.ncx` / `.txt` / `.svg` / `.xml` / `.css` 文字內容、OPF 中繼資料（`dc:title`、`dc:creator`、`dc:subject`、`dc:description`、`dc:publisher`、`dc:contributor`）以及輸出檔名。
- **編碼容錯**：優先以 UTF-8 解碼，遇到不合規的舊版 EPUB 自動回退 GBK / Big5。
- **上傳校驗**：同時檢查 `.epub` 副檔名與 ZIP 本機檔頭（`PK\x03\x04`），在轉換前拒絕偽 EPUB；批次上傳中的無效檔案會被略過並提示。
- **批次與佇列控制**：支援拖曳／多選上傳、即時進度、檔案間暫停／繼續、取消，以及只重試失敗檔案。
- **彈性輸出**：單檔下載、多選下載或打包 ZIP 全部下載；支援刪除所選、二次確認後清空全部，以及複製轉換結果的分享連結。
- **液態玻璃介面**：明暗兩套半透明玻璃材質、隨主題切換的網站圖示與 apple-touch-icon、15 組背景漸變、依裝置語言決定安裝名稱的可安裝 PWA manifest、完成提示音，以及無障礙支援（`aria-live` 狀態播報、`role="progressbar"`、鍵盤焦點環、減少動態效果／減少透明度回退）。

## 環境需求

- **Node.js** `>= 22.12.0`（CI 與 Vercel 以 Node 26 LTS 建置）
- **pnpm** `12.31.0`（由 `packageManager` 宣告；環境缺少時可啟用 Corepack）
- 支援 Web Worker、`Backdrop Filter` 與 GBK / Big5 `TextDecoder` 的現代瀏覽器

## 安裝

```bash
pnpm install
```

## 使用方式

```bash
pnpm dev
```

開啟終端機印出的本機網址（預設 `http://localhost:3000`）。

1. **選擇方向** ——「繁體轉簡體」（`t2s`）或「簡體轉繁體」；後者點選 `⌄` 或滑塊主體，選擇通用／臺灣／香港／習慣用語。
2. **新增 EPUB 檔案** —— 拖入上傳區或點選選擇，可一次新增多個檔案。
3. **開始轉換** —— 進度即時更新；可暫停／繼續佇列、取消，或對失敗檔案單獨重試。
4. **下載** —— 單檔下載、下載所選，或打包 ZIP 全部下載。

生產模式建置（伺服器輸出）：

```bash
pnpm build
pnpm start
```

## 專案結構

```text
src/
  pages/                 # Pages Router：_app、_document、index
  components/
    DirectionSelector/   # 兩段玻璃滑塊 + 下拉地區選單
    UploadSection/       # 拖曳區、檔案清單、操作按鈕、進度
    ConvertedSection/    # 結果清單、多選、下載、清空確認
    Home/                # 頁首、版面容器、轉換生命週期副作用
    FaviconThemeSync/    # 主題切換時重建圖示 link
    PwaLanguageSync/     # 依裝置語言改寫 PWA manifest 與 iOS 標題
  store/
    useAppStore.ts       # 單一 Zustand store，由 4 個 slice 組成
    slices/              # ui / files / converted / conversion
  workers/convert.worker.ts  # 背景 EPUB 轉換 Worker
  utils/
    opencc.ts            # 模式 → OpenCC 預設映射與轉換器快取
    zipUtils.ts          # 純函式 convertEpubBuffer / convertEpub / buildConvertedZip
    favicon.ts           # 圖示兩套設計與主題同步
    basePath.ts          # 相容 GitHub Pages basePath 的相對路徑工具
    errorReporter.ts     # 選用錯誤回報
  config/backgroundSchemes.ts  # 15 組明暗漸變方案
  styles/globals.css     # 液態玻璃令牌與字體堆疊
  types/index.ts         # 共用型別（ConversionDirection、Worker 訊息）
patches/next@16.5.3.patch # Next 16 / TypeScript 7 相容補丁
design/                  # 互動式 UI 對比 Demo（獨立 HTML）
e2e/convert.spec.ts      # Playwright 端對端轉換測試
.github/workflows/       # CI 與 GitHub Pages 部署
```

## 設定說明

多數行為由介面控制，以下為程式或環境變數層級的選項：

| 選項 | 位置 | 作用 |
|---|---|---|
| `NEXT_PUBLIC_BASE_PATH` | 環境變數 | GitHub Pages 子路徑（如 `/epub-zh-convert`），由 `actions/configure-pages` 注入；與 `NEXT_EXPORT=1` 一同讓 `next.config.mjs` 切換為靜態匯出。 |
| `NEXT_EXPORT` | 環境變數 | 設為 `1` 強制 `output: "export"` 與 `images.unoptimized`。 |
| `NEXT_PUBLIC_ERROR_REPORTING_ENDPOINT` | 環境變數 | 選用的 JSON POST 錯誤回報端點（未捕獲例外／Worker 崩潰）；未設定時退化為 `console.error`。 |
| `ENABLE_EXPERIMENTAL_COREPACK=1` | Vercel 環境變數 | 讓 Vercel 依 `packageManager: pnpm@12.31.0` 使用 pnpm 12，而非預設 pnpm 9。 |
| `FAVICON_SET` | `src/utils/favicon.ts` | `"a"`（預設，雙頁）或 `"c"`（雙玻璃頁），各有明暗兩版。 |
| 背景方案 | `src/config/backgroundSchemes.ts` | 15 組明暗漸變，每次工作階段隨機選取。 |
| 字體堆疊 | `src/styles/globals.css` 的 `@theme` | 拉丁優先（`SF Pro Display` → `PingFang SC` → `Microsoft YaHei UI`），並啟用 `tabular-nums`。 |

**TypeScript 7 相容**：Next 16.5.3 尚未原生支援 TS 7，因此透過 `pnpm-workspace.yaml` 的 `patchedDependencies` 註冊 `patches/next@16.5.3.patch`。Dependabot 已忽略 `next`；升級 Next 需以 `pnpm patch` 重新產生補丁。建置時出現 `Skipping validation of types` 即補丁生效，型別安全由 `pnpm typecheck` 單獨把關。

## 腳本命令

| 命令 | 說明 |
|---|---|
| `pnpm dev` | Turbopack 開發伺服器 |
| `pnpm build` | 生產建置（依環境變數決定伺服器或靜態匯出） |
| `pnpm start` | 啟動生產服務 |
| `pnpm typecheck` | `tsc --noEmit`（嚴格模式 + `noUnusedLocals`） |
| `pnpm lint` | `oxlint`（基於 Rust，相容 TS 7） |
| `pnpm test` | 單元測試（Vitest） |
| `pnpm test:e2e` | 端對端測試（Playwright） |
| `pnpm format` | Prettier 格式化整個儲存庫 |

## 測試與品質閘門

提交前在本機執行完整閘門：

```bash
pnpm next typegen && pnpm typecheck && pnpm lint && pnpm test && pnpm build
NEXT_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/epub-zh-convert NODE_OPTIONS="" pnpm build
pnpm typecheck && pnpm test:e2e
```

- `pnpm next typegen` 產生乾淨 checkout 中 `typecheck` 所需的 `.next/types/routes.d.ts`。
- `NODE_OPTIONS=""` 避免代理注入的 `--use-system-ca` 導致 Turbopack worker 啟動失敗。
- 靜態匯出後再跑一次 `typecheck`，確保匯出的 `out/_next/static/media/*.d.ts` 不影響型別（`out` 已於 `tsconfig.json` 排除）。
- pre-commit 鉤子：`husky` → `lint-staged` 對暫存檔案執行 `oxlint --fix` 與 `prettier --write`。
- CI（`ci.yml`，Node 26 + pnpm 12）：typegen → typecheck → lint → test → build → Playwright Chromium 安裝 → E2E。

## 部署

- **Vercel**：於 Settings → Environment Variables 新增 `ENABLE_EXPERIMENTAL_COREPACK=1`（Production 與 Preview），使其依 `packageManager` 使用 pnpm 12；`vercel.json` 刻意維持 `{}`。`engines.node: ">=22.12.0"` 對應 Vercel 最新的 26.x 建置執行環境。
- **GitHub Pages**：`.github/workflows/deploy-pages.yml` 透過 `actions/configure-pages` 注入 `NEXT_PUBLIC_BASE_PATH`，以 `NEXT_EXPORT=1` 建置並部署 `out/`。需在儲存庫 **Settings → Pages → Source: GitHub Actions** 手動啟用一次。由於 Turbopack 不會在手寫 `<link>`／`fetch` 中內嵌 `NEXT_PUBLIC_*`，靜態資源路徑統一由 `withBasePath()` 轉為相對路徑。

## 設計 Demo

`design/` 底下兩份獨立 HTML 記錄 UI 設計決策，執行期不會載入：

- `direction-selector-demo.html` —— 方向選擇器與地區選單方案對比
- `typography-demo.html` —— 字體堆疊與排版層級對比

## 貢獻指南

1. Fork 儲存庫並建立功能分支（`git checkout -b feat/your-feature`）。
2. 執行上述完整品質閘門。
3. 使用英文 [Conventional Commits](https://www.conventionalcommits.org/) 撰寫提交訊息（如 `feat: add regional conversion presets`）。
4. 推送至你的 Fork 並發起 Pull Request。

## 授權條款

儲存庫目前尚未附帶 `LICENSE` 檔案；公開再分發前請補充授權條款。

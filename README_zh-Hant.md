[简体中文](README_zh.md) · [English](README.md) · 繁體中文

# EPUB 繁簡轉換器

以 Next.js 16、React 19 與 TypeScript 7 建置的瀏覽器端 EPUB 繁簡互轉工具。轉換全部在瀏覽器內完成，EPUB 檔案不會傳輸至伺服器。

![CI](https://github.com/xlongDev/epub-zh-convert/actions/workflows/ci.yml/badge.svg)
![Node](https://img.shields.io/badge/node-%3E%3D22.12-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-blue)

## 目錄

- [功能](#功能)
- [環境需求](#環境需求)
- [安裝](#安裝)
- [使用](#使用)
- [設定](#設定)
- [腳本命令](#腳本命令)
- [測試](#測試)
- [部署](#部署)
- [貢獻](#貢獻)
- [授權條款](#授權條款)

## 功能

- **5 種 OpenCC 轉換模式**：繁體轉簡體（`t2s`）；簡體轉繁體含通用（`s2t`）、臺灣（`s2tw`）、香港（`s2hk`）、臺灣習慣用語（`s2twp`）。簡體只有一套規範，因此繁體轉簡體方向固定為單一模式。
- **本機執行**：轉換於 Web Worker 中執行，失敗時自動降級至主執行緒；檔案內容不離開裝置。
- **保留 EPUB 結構**：`mimetype` 固定為首個 `STORED` 條目，並保留各條目壓縮設定；轉換 `.html`、`.xhtml`、`.htm`、`.ncx`、`.txt`、`.svg`、`.xml`、`.css` 文字內容、OPF 中繼資料（`dc:title`、`dc:creator`、`dc:subject`、`dc:description`、`dc:publisher`、`dc:contributor`）及輸出檔名。
- **編碼容錯**：優先以 UTF-8 解碼，對不合規的舊版 EPUB 回退至 GBK / Big5。
- **上傳校驗**：檢查 `.epub` 副檔名與 ZIP 本機檔頭（`PK\x03\x04`）；批次中的無效檔案會被略過並提示。
- **批次佇列**：即時進度、檔案間暫停／繼續、取消，以及僅重試失敗檔案。
- **輸出**：單檔、所選或 ZIP 打包下載全部結果；支援多選刪除與二次確認後清空全部。

## 環境需求

- Node.js `>= 22.12.0`（CI 與 Vercel 使用 Node 26 LTS）
- pnpm `12.31.0`（由 `packageManager` 宣告）
- 支援 Web Worker、`Backdrop Filter` 與 GBK / Big5 `TextDecoder` 的現代瀏覽器

## 安裝

```bash
pnpm install
```

## 使用

```bash
pnpm dev
```

開啟 `http://localhost:3000`，選擇轉換方向（簡體轉繁體時可選地區預設），新增一或多個 `.epub` 檔案，開始轉換後下載結果。

伺服器模式生產建置：

```bash
pnpm build
pnpm start
```

## 設定

| 變數 / 位置 | 說明 |
|---|---|
| `NEXT_EXPORT=1` | 啟用 `output: "export"` 與 `images.unoptimized`，用於靜態託管。 |
| `NEXT_PUBLIC_BASE_PATH` | GitHub Pages 子路徑（如 `/epub-zh-convert`），由 `actions/configure-pages` 注入。 |
| `NEXT_PUBLIC_ERROR_REPORTING_ENDPOINT` | 選用的錯誤回報 JSON POST 端點（未捕獲例外／Worker 崩潰）；未設定時退化為 `console.error`。 |
| `ENABLE_EXPERIMENTAL_COREPACK=1` | Vercel 環境變數，使其依 `packageManager` 使用 pnpm 12。 |
| `FAVICON_SET`（`src/utils/favicon.ts`） | `"a"`（預設）或 `"c"` 圖示集，各含明暗兩版。 |
| `src/config/backgroundSchemes.ts` | 15 組背景漸變方案，每次工作階段隨機選取。 |

**TypeScript 7 相容**：Next 16.5.3 未原生支援 TS 7，透過 `pnpm-workspace.yaml` 的 `patchedDependencies` 註冊 `patches/next@16.5.3.patch`。Dependabot 忽略 `next`；升級 Next 需以 `pnpm patch` 重新產生補丁。型別檢查由 `pnpm typecheck` 執行。

## 腳本命令

| 命令 | 說明 |
|---|---|
| `pnpm dev` | Turbopack 開發伺服器 |
| `pnpm build` | 生產建置（依環境變數決定伺服器或靜態匯出） |
| `pnpm start` | 啟動生產服務 |
| `pnpm typecheck` | `tsc --noEmit`（嚴格模式 + `noUnusedLocals`） |
| `pnpm lint` | `oxlint` |
| `pnpm test` | 單元測試（Vitest） |
| `pnpm test:e2e` | 端對端測試（Playwright） |
| `pnpm format` | Prettier 格式化 |

## 測試

```bash
pnpm next typegen && pnpm typecheck && pnpm lint && pnpm test && pnpm build
NEXT_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/epub-zh-convert NODE_OPTIONS="" pnpm build
pnpm typecheck && pnpm test:e2e
```

- `pnpm next typegen` 產生乾淨 checkout 中 `typecheck` 所需的 `.next/types/routes.d.ts`。
- `NODE_OPTIONS=""` 避免代理注入的 `--use-system-ca` 導致 Turbopack worker 啟動失敗。
- `out` 已於 `tsconfig.json` 排除；靜態匯出後再次執行 `typecheck` 用於校驗匯出產物。
- pre-commit 鉤子：`husky` → `lint-staged` 對暫存檔案執行 `oxlint --fix` 與 `prettier --write`。
- CI 執行於 Node 26 + pnpm 12。

## 部署

- **Vercel**：新增環境變數 `ENABLE_EXPERIMENTAL_COREPACK=1`（Production 與 Preview）；`vercel.json` 為 `{}`。`engines.node: ">=22.12.0"` 對應 Vercel 最新的 26.x 執行環境。
- **GitHub Pages**：`.github/workflows/deploy-pages.yml` 注入 `NEXT_PUBLIC_BASE_PATH`，以 `NEXT_EXPORT=1` 建置並部署 `out/`。需在儲存庫 **Settings → Pages → Source: GitHub Actions** 啟用一次。靜態資源路徑透過 `withBasePath()` 使用相對路徑，因為 Turbopack 不會在手寫 `<link>`／`fetch` 中內嵌 `NEXT_PUBLIC_*`。

## 貢獻

Fork 儲存庫、建立功能分支、執行上述測試命令並發起 Pull Request。提交訊息使用英文 [Conventional Commits](https://www.conventionalcommits.org/)。

## 授權條款

MIT 授權條款，詳見 [LICENSE](LICENSE)。

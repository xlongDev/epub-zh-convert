[简体中文](README_zh.md) · [繁體中文](README_zh-Hant.md) · English

# EPUB 繁简转换器

A browser-based EPUB Traditional ⇄ Simplified Chinese converter built with Next.js 16, React 19, and TypeScript 7. **Every conversion happens locally in your browser — your books are never uploaded to a server.**

![CI](https://github.com/xlongDev/epub-zh-convert/actions/workflows/ci.yml/badge.svg)
![Node](https://img.shields.io/badge/node-%3E%3D22.12-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-blue)
![Next.js](https://img.shields.io/badge/Next.js-16.5-black)
![pnpm](https://img.shields.io/badge/pnpm-12.31-orange)

## Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Scripts](#scripts)
- [Testing & Quality Gate](#testing--quality-gate)
- [Deployment](#deployment)
- [Design Demos](#design-demos)
- [Contributing](#contributing)
- [License](#license)

## Features

- **5 conversion modes powered by OpenCC**:
  - Traditional → Simplified (`t2s`) — simplified Chinese has one standard, so this direction is fixed.
  - Simplified → Traditional with 4 regional presets: General (`s2t`), Taiwan (`s2tw`), Hong Kong (`s2hk`), and Taiwanese phrasing (`s2twp`). Click the `⌄` caret or the active **简体转繁体** tab to open the vertical region menu; the chosen region shows as a small badge inside the tab.
- **Local-first & private**: conversion runs in a Web Worker with automatic main-thread fallback. No book content leaves the device.
- **EPUB structure preservation**: keeps `mimetype` as the first `STORED` entry, preserves per-entry compression settings, converts text in `.html` / `.xhtml` / `.htm` / `.ncx` / `.txt` / `.svg` / `.xml` / `.css`, converts OPF metadata (`dc:title`, `dc:creator`, `dc:subject`, `dc:description`, `dc:publisher`, `dc:contributor`), and converts the output filename.
- **Encoding fallback**: decodes as UTF-8 first, then falls back to GBK / Big5 for non-compliant older EPUBs.
- **Upload validation**: checks both the `.epub` extension and the ZIP local file header (`PK\x03\x04`), rejecting fake EPUBs before conversion; invalid files in a batch are skipped with a notice.
- **Batch & queue controls**: drag-and-drop or pick multiple files, live progress, pause / resume between files, cancel, and retry only failed files.
- **Flexible output**: single download, multi-select download, or download all as a ZIP; delete selected results, clear all with confirmation, and copy a shareable link for a converted file.
- **Liquid-glass UI**: translucent glass surfaces in light and dark mode, theme-following favicon and apple-touch-icon, 15 gradient background schemes, device-language-aware installable PWA manifest, completion sound, and accessibility support (`aria-live` status announcer, `role="progressbar"`, keyboard focus rings, reduced-motion and reduced-transparency fallbacks).

## Prerequisites

- **Node.js** `>= 22.12.0` (CI and Vercel build on Node 26 LTS)
- **pnpm** `12.31.0` (declared in `packageManager`; enable Corepack if your environment lacks it)
- A modern browser supporting Web Workers, `Backdrop Filter`, and `TextDecoder` for GBK / Big5

## Installation

```bash
pnpm install
```

## Usage

```bash
pnpm dev
```

Open the local URL printed in the terminal (default `http://localhost:3000`).

1. **Choose a direction** — **繁体转简体** (`t2s`) or **简体转繁体**. For the latter, click the `⌄` caret or the active tab to pick General / Taiwan / Hong Kong / Taiwanese phrasing.
2. **Add EPUB files** — drag files into the dropzone or click to browse. Multiple files are supported.
3. **Start conversion** — progress updates in real time. Use **Pause / Resume** to control the queue or **Cancel** to abort; failed files can be retried individually.
4. **Download** — download single files, selected files, or everything as a ZIP.

Production build (server mode):

```bash
pnpm build
pnpm start
```

## Project Structure

```text
src/
  pages/                 # Pages Router: _app, _document, index
  components/
    DirectionSelector/   # Two-tab glass slider + caret-led regional menu
    UploadSection/       # Dropzone, file list, conversion buttons, progress
    ConvertedSection/    # Result list, multi-select, download, clear confirmation
    Home/                # Header, layout wrapper, conversion lifecycle effects
    FaviconThemeSync/    # Rebuilds icon links on theme change
    PwaLanguageSync/     # PWA manifest & iOS title per device language
  store/
    useAppStore.ts       # Single Zustand store composed of 4 slices
    slices/              # ui / files / converted / conversion
  workers/convert.worker.ts  # Background EPUB conversion worker
  utils/
    opencc.ts            # Direction → OpenCC preset map + memoized converters
    zipUtils.ts          # Pure convertEpubBuffer / convertEpub / buildConvertedZip
    favicon.ts           # Favicon sets and theme-sync helper
    basePath.ts          # Relative path helper for GitHub Pages basePath
    errorReporter.ts     # Optional error reporting hook
  config/backgroundSchemes.ts  # 15 light/dark gradient schemes
  styles/globals.css     # Liquid-glass tokens and typography stack
  types/index.ts         # Shared types (ConversionDirection, Worker messages)
patches/next@16.5.3.patch # Next 16 / TypeScript 7 compatibility patch
design/                  # Interactive UI comparison demos (self-contained HTML)
e2e/convert.spec.ts      # Playwright end-to-end conversion tests
.github/workflows/       # CI and GitHub Pages deployment
```

## Configuration

Most behavior is controlled in the UI. The following are code- or environment-level options:

| Option | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_BASE_PATH` | env | GitHub Pages subpath (e.g. `/epub-zh-convert`); injected by `actions/configure-pages`. Together with `NEXT_EXPORT=1` it switches `next.config.mjs` to static export mode. |
| `NEXT_EXPORT` | env | Set to `1` to force `output: "export"` and `images.unoptimized`. |
| `NEXT_PUBLIC_ERROR_REPORTING_ENDPOINT` | env | Optional JSON POST endpoint for uncaught errors / Worker crashes; falls back to `console.error` when unset. |
| `ENABLE_EXPERIMENTAL_COREPACK=1` | Vercel env | Makes Vercel honor `packageManager: pnpm@12.31.0` instead of pnpm 9. |
| `FAVICON_SET` | `src/utils/favicon.ts` | `"a"` (default, dual-page) or `"c"` (dual glass pages), each with light/dark variants. |
| Background schemes | `src/config/backgroundSchemes.ts` | 15 light/dark gradient pairs, randomly chosen per session. |
| Font stack | `@theme` in `src/styles/globals.css` | Latin-first (`SF Pro Display` → `PingFang SC` → `Microsoft YaHei UI`), plus `tabular-nums`. |

**TypeScript 7 compatibility**: Next 16.5.3 does not natively support TS 7, so `patches/next@16.5.3.patch` is registered under `patchedDependencies` in `pnpm-workspace.yaml`. Dependabot ignores `next`; upgrading Next requires regenerating the patch with `pnpm patch`. `build` shows `Skipping validation of types` when the patch is active — type safety is enforced by `pnpm typecheck`.

## Scripts

| Script | Description |
|---|---|
| `pnpm dev` | Start dev server with Turbopack |
| `pnpm build` | Production build (server or static export depending on env) |
| `pnpm start` | Start the production server |
| `pnpm typecheck` | `tsc --noEmit` (strict, `noUnusedLocals`) |
| `pnpm lint` | `oxlint` (Rust-based linter, TS 7 compatible) |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:e2e` | End-to-end tests (Playwright) |
| `pnpm format` | Format the repository with Prettier |

## Testing & Quality Gate

Run the full gate locally before submitting changes:

```bash
pnpm next typegen && pnpm typecheck && pnpm lint && pnpm test && pnpm build
NEXT_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/epub-zh-convert NODE_OPTIONS="" pnpm build
pnpm typecheck && pnpm test:e2e
```

- `pnpm next typegen` generates `.next/types/routes.d.ts` needed by `typecheck` in a clean checkout.
- `NODE_OPTIONS=""` avoids proxy-injected `--use-system-ca` breaking Turbopack workers.
- Running `typecheck` again after the static export ensures generated `out/_next/static/media/*.d.ts` files do not break types (`out` is excluded in `tsconfig.json`).
- Pre-commit hook: `husky` → `lint-staged` runs `oxlint --fix` and `prettier --write` on staged files.
- CI (`ci.yml`, Node 26, pnpm 12): typegen → typecheck → lint → test → build → Playwright Chromium install → E2E.

## Deployment

- **Vercel**: add `ENABLE_EXPERIMENTAL_COREPACK=1` (Production and Preview) so Vercel uses pnpm 12 per `packageManager`. `vercel.json` is intentionally `{}`. `engines.node: ">=22.12.0"` maps to Vercel's latest 26.x build runtime.
- **GitHub Pages**: `.github/workflows/deploy-pages.yml` runs `actions/configure-pages` (injecting `NEXT_PUBLIC_BASE_PATH`), builds with `NEXT_EXPORT=1`, and deploys `out/`. Enable **Settings → Pages → Source: GitHub Actions** in the repository once. Static asset paths use `withBasePath()` (relative paths) because Turbopack does not inline `NEXT_PUBLIC_*` in hand-written `<link>` / `fetch` calls.

## Design Demos

Two self-contained HTML demos in `design/` document UI decisions and are not used at runtime:

- `direction-selector-demo.html` — direction selector and regional menu variants
- `typography-demo.html` — typography stack and hierarchy comparison

## Contributing

1. Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Run the full quality gate above.
3. Commit using English [Conventional Commits](https://www.conventionalcommits.org/) messages (e.g. `feat: add regional conversion presets`).
4. Push to your fork and open a Pull Request.

## License

No `LICENSE` file is included in this repository yet. Add one before public redistribution.

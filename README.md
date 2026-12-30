[简体中文](README_zh.md) · [繁體中文](README_zh-Hant.md) · English

# EPUB 繁简转换器

Browser-based EPUB Traditional ⇄ Simplified Chinese converter built with Next.js 16, React 19, and TypeScript 7. Conversion runs entirely in the browser; EPUB files are not transmitted to a server.

![CI](https://github.com/xlongDev/epub-zh-convert/actions/workflows/ci.yml/badge.svg)
![Node](https://img.shields.io/badge/node-%3E%3D22.12-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-blue)

## Contents

- [Features](#features)
- [Requirements](#requirements)
- [Installation](#installation)
- [Usage](#usage)
- [Configuration](#configuration)
- [Scripts](#scripts)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## Features

- **Five OpenCC conversion modes**: Traditional → Simplified (`t2s`); Simplified → Traditional in General (`s2t`), Taiwan (`s2tw`), Hong Kong (`s2hk`), and Taiwanese phrasing (`s2twp`). Simplified Chinese has a single standard, so the Traditional → Simplified direction is fixed.
- **Local execution**: conversion runs in a Web Worker with automatic main-thread fallback; no file content leaves the device.
- **EPUB integrity**: `mimetype` is written first as `STORED`, and per-entry compression settings are preserved. Converts text in `.html`, `.xhtml`, `.htm`, `.ncx`, `.txt`, `.svg`, `.xml`, `.css`, OPF metadata (`dc:title`, `dc:creator`, `dc:subject`, `dc:description`, `dc:publisher`, `dc:contributor`), and the output filename.
- **Encoding fallback**: UTF-8 first, then GBK / Big5 for non-compliant older EPUBs.
- **Upload validation**: verifies the `.epub` extension and ZIP local file header (`PK\x03\x04`); invalid files in a batch are skipped with a notice.
- **Batch queue**: progress tracking, pause / resume between files, cancel, and retry of failed files only.
- **Output**: single, selected, or ZIP download of all converted files; multi-select deletion and clear-all with confirmation.

## Requirements

- Node.js `>= 22.12.0` (CI and Vercel build on Node 26 LTS)
- pnpm `12.31.0` (declared in `packageManager`)
- Modern browser with Web Worker, `Backdrop Filter`, and GBK / Big5 `TextDecoder` support

## Installation

```bash
pnpm install
```

## Usage

```bash
pnpm dev
```

Open `http://localhost:3000`. Select a conversion direction (and a regional preset for Simplified → Traditional), add one or more `.epub` files, start conversion, and download the results.

For a server-mode production build:

```bash
pnpm build
pnpm start
```

## Configuration

| Variable / Location | Description |
|---|---|
| `NEXT_EXPORT=1` | Enables `output: "export"` and `images.unoptimized` for static hosting. |
| `NEXT_PUBLIC_BASE_PATH` | GitHub Pages subpath (e.g. `/epub-zh-convert`), injected by `actions/configure-pages`. |
| `NEXT_PUBLIC_ERROR_REPORTING_ENDPOINT` | Optional JSON POST endpoint for uncaught errors and Worker crashes; defaults to `console.error`. |
| `ENABLE_EXPERIMENTAL_COREPACK=1` | Vercel environment variable to use pnpm 12 per `packageManager`. |
| `FAVICON_SET` in `src/utils/favicon.ts` | `"a"` (default) or `"c"` icon set, each with light and dark variants. |
| `src/config/backgroundSchemes.ts` | 15 gradient background schemes, selected randomly per session. |

**TypeScript 7 compatibility**: Next 16.5.3 does not natively support TS 7. `patches/next@16.5.3.patch` is registered under `patchedDependencies` in `pnpm-workspace.yaml`; Dependabot ignores `next`, and upgrading Next requires regenerating the patch with `pnpm patch`. Type checking is enforced by `pnpm typecheck`.

## Scripts

| Script | Description |
|---|---|
| `pnpm dev` | Turbopack development server |
| `pnpm build` | Production build (server or static export depending on env) |
| `pnpm start` | Start production server |
| `pnpm typecheck` | `tsc --noEmit` (strict, `noUnusedLocals`) |
| `pnpm lint` | `oxlint` |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:e2e` | End-to-end tests (Playwright) |
| `pnpm format` | Prettier formatting |

## Testing

```bash
pnpm next typegen && pnpm typecheck && pnpm lint && pnpm test && pnpm build
NEXT_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/epub-zh-convert NODE_OPTIONS="" pnpm build
pnpm typecheck && pnpm test:e2e
```

- `pnpm next typegen` generates `.next/types/routes.d.ts` required by `typecheck` in a clean checkout.
- `NODE_OPTIONS=""` prevents proxy-injected `--use-system-ca` from breaking Turbopack workers.
- `out` is excluded in `tsconfig.json`; the second `typecheck` verifies the static export.
- Pre-commit hook: `husky` → `lint-staged` runs `oxlint --fix` and `prettier --write` on staged files.
- CI runs on Node 26 and pnpm 12.

## Deployment

- **Vercel**: set `ENABLE_EXPERIMENTAL_COREPACK=1` (Production and Preview); `vercel.json` is `{}`. `engines.node: ">=22.12.0"` maps to Vercel's latest 26.x runtime.
- **GitHub Pages**: `.github/workflows/deploy-pages.yml` injects `NEXT_PUBLIC_BASE_PATH`, builds with `NEXT_EXPORT=1`, and deploys `out/`. Enable **Settings → Pages → Source: GitHub Actions** once. Static asset paths use relative URLs via `withBasePath()` because Turbopack does not inline `NEXT_PUBLIC_*` into hand-written `<link>` / `fetch` calls.

## Contributing

Fork the repository, create a feature branch, run the test commands above, and open a Pull Request. Commit messages use English [Conventional Commits](https://www.conventionalcommits.org/).

## License

MIT License. See [LICENSE](LICENSE).

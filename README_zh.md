[English](README.md) · [繁體中文](README_zh-Hant.md) · 简体中文

# EPUB 繁简转换器

基于 Next.js 16、React 19 与 TypeScript 7 的浏览器端 EPUB 繁简互转工具。转换全部在浏览器内完成，EPUB 文件不会传输至服务器。

![CI](https://github.com/xlongDev/epub-zh-convert/actions/workflows/ci.yml/badge.svg)
![Node](https://img.shields.io/badge/node-%3E%3D22.12-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-blue)

## 目录

- [功能](#功能)
- [环境要求](#环境要求)
- [安装](#安装)
- [使用](#使用)
- [配置](#配置)
- [脚本命令](#脚本命令)
- [测试](#测试)
- [部署](#部署)
- [贡献](#贡献)
- [许可证](#许可证)

## 功能

- **5 种 OpenCC 转换模式**：繁体转简体（`t2s`）；简体转繁体含通用（`s2t`）、台湾（`s2tw`）、香港（`s2hk`）、台湾习惯用语（`s2twp`）。简体只有一套规范，因此繁体转简体方向固定为单一模式。
- **本地执行**：转换在 Web Worker 中运行，失败时自动降级至主线程；文件内容不离开设备。
- **EPUB 结构保留**：`mimetype` 固定为首个 `STORED` 条目，并保留各条目压缩设置；转换 `.html`、`.xhtml`、`.htm`、`.ncx`、`.txt`、`.svg`、`.xml`、`.css` 文本内容、OPF 元数据（`dc:title`、`dc:creator`、`dc:subject`、`dc:description`、`dc:publisher`、`dc:contributor`）及输出文件名。
- **编码容错**：优先按 UTF-8 解码，对不合规的老旧 EPUB 回退至 GBK / Big5。
- **上传校验**：校验 `.epub` 扩展名与 ZIP 本地文件头（`PK\x03\x04`）；批次中的无效文件会被跳过并提示。
- **批量队列**：实时进度、文件间暂停 / 继续、取消，以及仅重试失败文件。
- **输出**：单个、所选或 ZIP 打包下载全部结果；支持多选删除与二次确认后清空全部。

## 环境要求

- Node.js `>= 22.12.0`（CI 与 Vercel 使用 Node 26 LTS）
- pnpm `12.31.0`（由 `packageManager` 声明）
- 支持 Web Worker、`Backdrop Filter` 与 GBK / Big5 `TextDecoder` 的现代浏览器

## 安装

```bash
pnpm install
```

## 使用

```bash
pnpm dev
```

打开 `http://localhost:3000`，选择转换方向（简体转繁体时可选地区预设），添加一个或多个 `.epub` 文件，开始转换后下载结果。

服务端生产构建：

```bash
pnpm build
pnpm start
```

## 配置

| 变量 / 位置 | 说明 |
|---|---|
| `NEXT_EXPORT=1` | 启用 `output: "export"` 与 `images.unoptimized`，用于静态托管。 |
| `NEXT_PUBLIC_BASE_PATH` | GitHub Pages 子路径（如 `/epub-zh-convert`），由 `actions/configure-pages` 注入。 |
| `NEXT_PUBLIC_ERROR_REPORTING_ENDPOINT` | 可选的错误上报 JSON POST 端点（未捕获异常 / Worker 崩溃）；未配置时退化为 `console.error`。 |
| `ENABLE_EXPERIMENTAL_COREPACK=1` | Vercel 环境变量，使其按 `packageManager` 使用 pnpm 12。 |
| `FAVICON_SET`（`src/utils/favicon.ts`） | `"a"`（默认）或 `"c"` 图标集，各含明暗两版。 |
| `src/config/backgroundSchemes.ts` | 15 套背景渐变方案，每次会话随机选取。 |

**TypeScript 7 兼容**：Next 16.5.3 未原生支持 TS 7，通过 `pnpm-workspace.yaml` 的 `patchedDependencies` 注册 `patches/next@16.5.3.patch`。Dependabot 忽略 `next`；升级 Next 需用 `pnpm patch` 重新生成补丁。类型检查由 `pnpm typecheck` 执行。

## 脚本命令

| 命令 | 说明 |
|---|---|
| `pnpm dev` | Turbopack 开发服务器 |
| `pnpm build` | 生产构建（依环境变量决定服务端或静态导出） |
| `pnpm start` | 启动生产服务 |
| `pnpm typecheck` | `tsc --noEmit`（严格模式 + `noUnusedLocals`） |
| `pnpm lint` | `oxlint` |
| `pnpm test` | 单元测试（Vitest） |
| `pnpm test:e2e` | 端到端测试（Playwright） |
| `pnpm format` | Prettier 格式化 |

## 测试

```bash
pnpm next typegen && pnpm typecheck && pnpm lint && pnpm test && pnpm build
NEXT_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/epub-zh-convert NODE_OPTIONS="" pnpm build
pnpm typecheck && pnpm test:e2e
```

- `pnpm next typegen` 生成干净 checkout 中 `typecheck` 所需的 `.next/types/routes.d.ts`。
- `NODE_OPTIONS=""` 避免代理注入的 `--use-system-ca` 导致 Turbopack worker 启动失败。
- `out` 已在 `tsconfig.json` 中排除；静态导出后再次执行 `typecheck` 用于校验导出产物。
- pre-commit 钩子：`husky` → `lint-staged` 对暂存文件执行 `oxlint --fix` 与 `prettier --write`。
- CI 运行于 Node 26 + pnpm 12。

## 部署

- **Vercel**：新增环境变量 `ENABLE_EXPERIMENTAL_COREPACK=1`（Production 与 Preview）；`vercel.json` 为 `{}`。`engines.node: ">=22.12.0"` 对应 Vercel 最新的 26.x 运行时。
- **GitHub Pages**：`.github/workflows/deploy-pages.yml` 注入 `NEXT_PUBLIC_BASE_PATH`，以 `NEXT_EXPORT=1` 构建并部署 `out/`。需在仓库 **Settings → Pages → Source: GitHub Actions** 启用一次。静态资源路径通过 `withBasePath()` 使用相对路径，因为 Turbopack 不会在手写 `<link>` / `fetch` 中内联 `NEXT_PUBLIC_*`。

## 贡献

Fork 仓库、创建特性分支、运行上述测试命令并发起 Pull Request。提交信息使用英文 [Conventional Commits](https://www.conventionalcommits.org/)。

## 许可证

MIT 许可证，详见 [LICENSE](LICENSE)。

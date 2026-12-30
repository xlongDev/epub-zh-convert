[English](README.md) · [繁體中文](README_zh-Hant.md) · 简体中文

# EPUB 繁简转换器

基于 Next.js 16、React 19 与 TypeScript 7 的浏览器端 EPUB 繁简互转工具。**所有转换均在你的浏览器本地完成，书籍文件不会上传到任何服务器。**

![CI](https://github.com/xlongDev/epub-zh-convert/actions/workflows/ci.yml/badge.svg)
![Node](https://img.shields.io/badge/node-%3E%3D22.12-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-blue)
![Next.js](https://img.shields.io/badge/Next.js-16.5-black)
![pnpm](https://img.shields.io/badge/pnpm-12.31-orange)

## 目录

- [功能特性](#功能特性)
- [环境要求](#环境要求)
- [安装](#安装)
- [使用方式](#使用方式)
- [项目结构](#项目结构)
- [配置说明](#配置说明)
- [脚本命令](#脚本命令)
- [测试与质量门禁](#测试与质量门禁)
- [部署](#部署)
- [设计 Demo](#设计-demo)
- [贡献指南](#贡献指南)
- [许可证](#许可证)

## 功能特性

- **基于 OpenCC 的 5 种转换模式**：
  - 繁体转简体（`t2s`）：简体只有一套规范，该方向固定为单一模式。
  - 简体转繁体提供 4 种地区 / 用词预设：通用（`s2t`）、台湾（`s2tw`）、香港（`s2hk`）、台湾习惯用语（`s2twp`）。点击滑块上的 `⌄` 或已激活的「简体转繁体」标签即可展开竖排菜单；选中非通用地区时，标签内会显示小徽标。
- **本地优先、隐私安全**：转换优先在 Web Worker 中执行，失败自动降级主线程；书的内容不会离开设备。
- **保留 EPUB 结构**：`mimetype` 固定为首个 `STORED` 条目并保留各条目压缩设置；转换 `.html` / `.xhtml` / `.htm` / `.ncx` / `.txt` / `.svg` / `.xml` / `.css` 文本内容、OPF 元数据（`dc:title`、`dc:creator`、`dc:subject`、`dc:description`、`dc:publisher`、`dc:contributor`）以及输出文件名。
- **编码容错**：优先按 UTF-8 解码，遇到不合规的老旧 EPUB 自动回退 GBK / Big5。
- **上传校验**：同时校验 `.epub` 扩展名与 ZIP 本地文件头（`PK\x03\x04`），在转换前拒绝伪 EPUB；批量上传中的无效文件会被跳过并提示。
- **批量与队列控制**：支持拖拽 / 多选上传、实时进度、文件间暂停 / 继续、取消，以及仅重试失败文件。
- **灵活输出**：单个下载、多选下载或打包 ZIP 全部下载；支持删除所选、二次确认后清空全部，以及复制转换结果的分享链接。
- **液态玻璃界面**：明暗两套半透明玻璃材质、随主题切换的站点图标与 apple-touch-icon、15 套背景渐变、按设备语言选择安装名称的可安装 PWA manifest、完成提示音，以及无障碍支持（`aria-live` 状态播报、`role="progressbar"`、键盘焦点环、减少动态效果 / 减少透明度回退）。

## 环境要求

- **Node.js** `>= 22.12.0`（CI 与 Vercel 构建使用 Node 26 LTS）
- **pnpm** `12.31.0`（由 `packageManager` 声明；环境缺少时可启用 Corepack）
- 支持 Web Worker、`Backdrop Filter` 与 GBK / Big5 `TextDecoder` 的现代浏览器

## 安装

```bash
pnpm install
```

## 使用方式

```bash
pnpm dev
```

打开终端打印的本地地址（默认 `http://localhost:3000`）。

1. **选择方向** ——「繁体转简体」（`t2s`）或「简体转繁体」；后者点击 `⌄` 或滑块主体，选择通用 / 台湾 / 香港 / 习惯用语。
2. **添加 EPUB 文件** —— 拖入上传区或点击选择，支持一次添加多个文件。
3. **开始转换** —— 进度实时更新；可暂停 / 继续队列、取消，或对失败文件单独重试。
4. **下载** —— 单个下载、下载所选，或打包 ZIP 全部下载。

生产模式构建（服务端输出）：

```bash
pnpm build
pnpm start
```

## 项目结构

```text
src/
  pages/                 # Pages Router：_app、_document、index
  components/
    DirectionSelector/   # 两段玻璃滑块 + 下拉地区菜单
    UploadSection/       # 拖拽区、文件列表、操作按钮、进度
    ConvertedSection/    # 结果列表、多选、下载、清空确认
    Home/                # 头部、布局容器、转换生命周期副作用
    FaviconThemeSync/    # 主题切换时重建图标 link
    PwaLanguageSync/     # 按设备语言改写 PWA manifest 与 iOS 标题
  store/
    useAppStore.ts       # 单一 Zustand store，由 4 个 slice 组合
    slices/              # ui / files / converted / conversion
  workers/convert.worker.ts  # 后台 EPUB 转换 Worker
  utils/
    opencc.ts            # 模式 → OpenCC 预设映射与转换器缓存
    zipUtils.ts          # 纯函数 convertEpubBuffer / convertEpub / buildConvertedZip
    favicon.ts           # 图标两套设计与主题同步
    basePath.ts          # 兼容 GitHub Pages basePath 的相对路径工具
    errorReporter.ts     # 可选错误上报
  config/backgroundSchemes.ts  # 15 套明暗渐变方案
  styles/globals.css     # 液态玻璃令牌与字体栈
  types/index.ts         # 共享类型（ConversionDirection、Worker 消息）
patches/next@16.5.3.patch # Next 16 / TypeScript 7 兼容补丁
design/                  # 交互式 UI 对比 Demo（独立 HTML）
e2e/convert.spec.ts      # Playwright 端到端转换测试
.github/workflows/       # CI 与 GitHub Pages 部署
```

## 配置说明

多数行为由界面控制，以下为代码或环境变量级选项：

| 选项 | 位置 | 作用 |
|---|---|---|
| `NEXT_PUBLIC_BASE_PATH` | 环境变量 | GitHub Pages 子路径（如 `/epub-zh-convert`），由 `actions/configure-pages` 注入；与 `NEXT_EXPORT=1` 一起让 `next.config.mjs` 切换为静态导出。 |
| `NEXT_EXPORT` | 环境变量 | 设为 `1` 强制 `output: "export"` 与 `images.unoptimized`。 |
| `NEXT_PUBLIC_ERROR_REPORTING_ENDPOINT` | 环境变量 | 可选的 JSON POST 错误上报端点（未捕获异常 / Worker 崩溃）；未配置时退化为 `console.error`。 |
| `ENABLE_EXPERIMENTAL_COREPACK=1` | Vercel 环境变量 | 让 Vercel 按 `packageManager: pnpm@12.31.0` 使用 pnpm 12，而非默认 pnpm 9。 |
| `FAVICON_SET` | `src/utils/favicon.ts` | `"a"`（默认，双页）或 `"c"`（双玻璃页），各自含明暗两版。 |
| 背景方案 | `src/config/backgroundSchemes.ts` | 15 套明暗渐变，每次会话随机选取。 |
| 字体栈 | `src/styles/globals.css` 的 `@theme` | 拉丁优先（`SF Pro Display` → `PingFang SC` → `Microsoft YaHei UI`），并启用 `tabular-nums`。 |

**TypeScript 7 兼容**：Next 16.5.3 尚未原生支持 TS 7，因此通过 `pnpm-workspace.yaml` 的 `patchedDependencies` 注册 `patches/next@16.5.3.patch`。Dependabot 已忽略 `next`；升级 Next 需用 `pnpm patch` 重新生成补丁。构建时输出 `Skipping validation of types` 即补丁生效，类型安全由 `pnpm typecheck` 单独把关。

## 脚本命令

| 命令 | 说明 |
|---|---|
| `pnpm dev` | Turbopack 开发服务器 |
| `pnpm build` | 生产构建（依环境变量决定服务端或静态导出） |
| `pnpm start` | 启动生产服务 |
| `pnpm typecheck` | `tsc --noEmit`（严格模式 + `noUnusedLocals`） |
| `pnpm lint` | `oxlint`（基于 Rust，兼容 TS 7） |
| `pnpm test` | 单元测试（Vitest） |
| `pnpm test:e2e` | 端到端测试（Playwright） |
| `pnpm format` | Prettier 格式化全仓库 |

## 测试与质量门禁

提交前在本地跑完整门禁：

```bash
pnpm next typegen && pnpm typecheck && pnpm lint && pnpm test && pnpm build
NEXT_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/epub-zh-convert NODE_OPTIONS="" pnpm build
pnpm typecheck && pnpm test:e2e
```

- `pnpm next typegen` 生成干净 checkout 中 `typecheck` 所需的 `.next/types/routes.d.ts`。
- `NODE_OPTIONS=""` 避免代理注入的 `--use-system-ca` 导致 Turbopack worker 启动失败。
- 静态导出后再跑一次 `typecheck`，确保导出的 `out/_next/static/media/*.d.ts` 不影响类型（`out` 已在 `tsconfig.json` 中排除）。
- pre-commit 钩子：`husky` → `lint-staged` 对暂存文件执行 `oxlint --fix` 与 `prettier --write`。
- CI（`ci.yml`，Node 26 + pnpm 12）：typegen → typecheck → lint → test → build → Playwright Chromium 安装 → E2E。

## 部署

- **Vercel**：在 Settings → Environment Variables 新增 `ENABLE_EXPERIMENTAL_COREPACK=1`（Production 与 Preview），使其按 `packageManager` 使用 pnpm 12；`vercel.json` 刻意保持 `{}`。`engines.node: ">=22.12.0"` 对应 Vercel 最新的 26.x 构建运行时。
- **GitHub Pages**：`.github/workflows/deploy-pages.yml` 通过 `actions/configure-pages` 注入 `NEXT_PUBLIC_BASE_PATH`，以 `NEXT_EXPORT=1` 构建并部署 `out/`。需在仓库 **Settings → Pages → Source: GitHub Actions** 手动启用一次。由于 Turbopack 不会在手写 `<link>` / `fetch` 中内联 `NEXT_PUBLIC_*`，静态资源路径统一由 `withBasePath()` 转为相对路径。

## 设计 Demo

`design/` 下两份独立 HTML 记录 UI 设计决策，运行时不会加载：

- `direction-selector-demo.html` —— 方向选择器与地区菜单方案对比
- `typography-demo.html` —— 字体栈与排版层级对比

## 贡献指南

1. Fork 仓库并新建特性分支（`git checkout -b feat/your-feature`）。
2. 运行上述完整质量门禁。
3. 使用英文 [Conventional Commits](https://www.conventionalcommits.org/) 编写提交信息（如 `feat: add regional conversion presets`）。
4. 推送到你的 Fork 并发起 Pull Request。

## 许可证

仓库目前尚未附带 `LICENSE` 文件；公开再分发前请补充许可证。

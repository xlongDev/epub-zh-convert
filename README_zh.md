[English](README.md) · [繁體中文](README_zh-Hant.md) · 简体中文

# EPUB 繁简转换工具

一个基于 React 和 Next.js 的网页工具，可将 EPUB 文件中的中文在繁体与简体之间互转。它提供友好的界面，支持拖拽上传、批量转换、实时进度与单独 / 批量下载。**所有转换都在你的浏览器本地完成，文件不会上传到任何服务器。**

## 简介

这是一个基于 React 和 Next.js 的 EPUB 繁简转换工具，支持将 EPUB 文件中的繁体中文转换为简体中文，或简体中文转换为繁体中文。工具提供了友好的用户界面，支持拖拽上传、批量转换和下载功能。

## 功能

- **繁简互转**：支持繁体转简体，或简体转繁体。
- **拖拽上传**：直接将 EPUB 文件拖入上传区域。
- **批量转换**：一次上传多个 EPUB 文件并批量转换。
- **实时进度**：转换过程中显示实时进度条与动画。
- **灵活下载**：转换完成后可单独或批量下载文件。
- **暂停 / 继续**：转换过程中可暂停队列（当前文件处理完即停），再点击继续从中断处恢复，已转换的结果不会丢失。
- **清空全部**：结果区提供「清空全部」按钮，经二次确认后一次性清空上传列表与转换结果，方便快速开始新一批任务。
- **主题支持**：通过 next-themes 提供浅色 / 深色 / 跟随系统主题。
- **本地私密**：转换在浏览器内完成，文件不会离开你的电脑。下载完成的对象 URL 会立即释放，剪贴板分享的链接在页面卸载时统一回收，内存占用始终有界。
- **上传校验**：上传时即校验 EPUB 合法性（`.epub` 扩展名 + ZIP `PK\x03\x04` 文件头），不合规或非 EPUB 文件会在转换开始前给出清晰提示并拒绝，而非转换中途才报错。
- **失败文件重试**：部分文件失败时，提供「重试失败文件」操作，仅重新转换失败项，已成功的结果不受影响。
- **编码容错**：文本默认按 UTF-8 解码，对不合规的老旧 EPUB 自动回退 GBK / Big5，避免不兼容书籍出现静默乱码。

## 技术栈

- **前端**：React 19、Next.js 16（Pages Router）、TypeScript、Tailwind CSS v4、Framer Motion
- **工具库**：JSZip、opencc-js、Zustand
- **动画**：Framer Motion、react-lottie-player
- **代码检查**：oxlint（基于 Rust，不受 typescript-eslint 与 TypeScript 7 不兼容的影响）
- **测试**：Vitest
- **格式化与 Git 钩子**：Prettier、Husky、lint-staged
- **CI**：GitHub Actions（typecheck → lint → test → build）
- **运行时**：转换优先在 Web Worker 中执行，保证大文件不冻结 UI
- **状态管理**：全局 UI / 文件 / 转换状态集中在一个 Zustand store 中（按 `ui` / `files` / `converted` / `conversion` 四个 slice 拆分，位于 `src/store`），组件通过选择器订阅，不再层层透传 props。

## 安装

```bash
pnpm install
# 或
npm install
# 或
yarn install
```

## 使用方法

1. **启动开发服务器**

   ```bash
   pnpm dev
   ```

   然后打开终端打印的本地地址（默认 http://localhost:3000）。

2. **选择方向** —— 使用选择器切换「繁 → 简」（`t2s`）或「简 → 繁」；后者点 `⌄` 可选通用（`s2t`）、台湾（`s2tw`）、香港（`s2hk`）或台湾习惯用语（`s2twp`）。

3. **添加 EPUB 文件** —— 将 EPUB 文件拖入上传区域，或点击选择。可一次添加多个文件批量转换。

4. **开始转换** —— 点击转换按钮，进度条会实时显示状态。大体积书籍在后台 Web Worker 中处理，界面始终流畅。

5. **下载** —— 单个文件完成后可单独下载，或使用「全部下载」一次获取所有结果。

6. **暂停 / 继续** —— 转换过程中点击「暂停」，当前文件处理完即暂停队列，进度区显示「已暂停」；点击「继续」从中断处恢复。暂停是中性操作，不会丢弃已转换的文件。

7. **清空全部** —— 转换完成后，结果区头部出现「清空全部」按钮（转换中禁用）。点击后弹出确认框，列出将移除的上传列表与结果文件数量；确认后一次性清空两类列表，回到干净的初始状态。

## 配置选项

多数行为由界面控制，但以下几个位置便于在代码中自定义：

- **转换模式** —— `t2s`（繁 → 简）与 `s2t` / `s2tw` / `s2hk` / `s2twp`（简 → 繁的 4 种地区 / 用词）定义在 [`src/utils/opencc.ts`](src/utils/opencc.ts)，当前模式由界面上的 `DirectionSelector` 选择。
- **背景渐变方案** —— 编辑 [`src/config/backgroundSchemes.ts`](src/config/backgroundSchemes.ts)。每个条目是一对 `{ light, dark }` 的 Tailwind 渐变类名字符串，每次会话随机选取（存入 `sessionStorage`）。向数组追加对象即可新增方案。
- **主题** —— 由 `next-themes` 驱动。`ThemeToggle` 组件可切换浅色 / 深色，并自动检测系统偏好；手动选择会存入 `sessionStorage` 的 `theme` 键。
- **转换引擎** —— 核心纯函数 [`convertEpubBuffer(arrayBuffer, direction, onProgress, isCancelled)`](src/utils/zipUtils.ts) 刻意不依赖浏览器 `File` / `FileReader` API，因此可在 Web Worker（[`src/workers/convert.worker.ts`](src/workers/convert.worker.ts)）中运行。若 Worker 创建失败，会自动降级回主线程。它直接返回转换后的 `ArrayBuffer`，便于零拷贝回传主线程。

## 开发与测试

常用脚本：

```bash
pnpm install        # 安装依赖
pnpm dev            # 本地开发（Turbopack）
pnpm build          # 生产构建
pnpm start          # 启动生产服务
pnpm typecheck      # 类型检查（tsc --noEmit，严格模式）
pnpm lint           # 代码检查（oxlint，快速且兼容 TS7）
pnpm format         # 使用 Prettier 格式化
pnpm test           # 单元测试（Vitest）
```

**代码检查**：`pnpm lint` 现在使用 [oxlint](https://oxc.rs)——一个基于 Rust 的 linter，原生解析 TypeScript/TSX，不受 typescript-eslint 与 TypeScript 7 不兼容的影响。它通过 lint-staged 作为 pre-commit 钩子运行，并纳入 CI 门禁（typecheck → lint → test → build）。

**构建环境注意**：若在强制注入 `--use-system-ca` 等 Node 选项的沙箱环境中运行 `pnpm build`，Turbopack 启动 Worker 时可能报 `ERR_WORKER_INVALID_EXEC_ARGV`。请先剥离该选项（仅保留必要的 shim）再构建；普通本地环境无需此操作。

**Vercel 部署**：需在 Vercel 项目 **Settings → Environment Variables** 新增环境变量 `ENABLE_EXPERIMENTAL_COREPACK=1`（作用域选 **Production and Preview**）。这样 Vercel 会读取 `package.json` 的 `packageManager: pnpm@11.15.0`，用 pnpm@11 构建，与提交的 lockfile 及 Next.js 的 TypeScript 7 补丁完全对齐。若不开启，Vercel 默认用 pnpm@9，会因 lockfile / 类型检测不匹配而构建失败。另需确保 `pnpm-workspace.yaml` 含 `packages` 字段。

## 贡献指南

欢迎提交 Issue 或 Pull Request！请确保代码风格一致，并附上详细的改动说明。

## 许可证

本项目采用 MIT 许可证，详情请参阅 [LICENSE](LICENSE) 文件。

## 联系

- 邮箱：byte7956@gmail.com
- GitHub：xlongDev

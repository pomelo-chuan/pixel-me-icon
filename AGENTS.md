# Pixel Icon 协作指南

使用简体中文与贡献者交流。本项目（`pixel-icon`）是面向 **iOS（SwiftUI / UIKit）** 与 **Web（零构建静态站 / 现代前端）** 的统一 `16×16` 纯单色像素图标库，目前收录并统一了 `../pixel-timer` 与 `../pixel-me-website` 的全部界面图标。

## 核心设计规范

- **统一网格与安全区**：全部图标严格绘制在 `16×16` 整数网格内，所有像素必须落在内缩 1px 的 `14×14` 安全区（第 `0`/`15` 行与第 `0`/`15` 列留白）。
- **纯单色体系**：只保留纯单色图标（源数据仅允许 `#` 与 `.`），不引入双色或多色；Web 端通过 `currentColor` 着色，iOS 端通过 `.foregroundStyle(...)` 着色。
- **像素画法纪律**：
  - 严禁混用像素密度（No Mixels），所有点位对齐整数网格。
  - 封闭线框类图标统一 1px 笔触，开放导航符号（`close`、`check`、`chevron-*`、`arrow-up-right`）统一纯净 2px 阶梯笔触，避免 3px 粗块粘连。
  - 保持同源轮廓一致：`clock` 与 `globe` 共用同源 14×14 圆环；`monitor` 与 `screensaver` 共用同源显示器外框；四向 `chevron-*` 为严格 90° 旋转同构。
- **命名规范**：图标文件名与 `name` 字段统一使用 `kebab-case`（如 `chevron-down`、`hours-24`），Swift 枚举与 JS 导出自动转换为 `camelCase`（如 `.chevronDown`、`.hours24`）。

## 设计先行工作流（OpenPencil 强制前置）

**所有图标变更必须先使用 OpenPencil 出设计稿并审阅确认，再动手开发与编译。**

1. **先改设计，再开发**：新增、修改或删除任意图标（或调整尺寸、笔触等视觉规范）时，先更新图标网格源并运行 `npm run design`，通过 OpenPencil 生成主设计稿 `Design/Pixel-Icons.fig` 与高清预览图 `Design/Pixel-Icons.png`。
2. **自检预览图**：每次导图后必须直接打开 `Design/Pixel-Icons.png` 逐项核对像素造型、安全区留白、多倍率清晰度以及文字排版无重叠裁切，再将预览交付需求方审阅。
3. **确认后落地**：收到需求方明确确认后，再执行跨端编译（`npm run build`）、自动化测试与下游集成。若开发中发现需要调整造型，必须先回到 OpenPencil 改稿并重出预览确认。
4. **单一设计稿约束**：默认只维护 `Design/Pixel-Icons.fig` 与 `Design/Pixel-Icons.png` 一份主稿与预览，不按单个图标或迭代轮次另存多余 `.fig` / 预览文件。设计稿由 `Tools/design.mjs` 生成，若需加载系统字体子集依赖 `Tools/local-fonts.mjs`（需 Node.js 20+、OpenPencil CLI 0.16、`fc-match` 与 `hb-subset`）。

## 单一数据源（SSOT）与项目结构

- `icons/*.json`：**唯一数据源**。修改图标只改这里（或配合 `Tools/seed-icons.mjs` 维护）。
- `scripts/`：零外部依赖编译与测试工具链：
  - `validate.mjs` — 校验 `16×16` 网格、`14×14` 安全区、纯单色字符与命名唯一性。
  - `contour.mjs` — 正交边界轮廓追踪算法，抵消相邻像素内部共享边，输出零白缝闭合路径与紧凑 `UInt8` 编码。
  - `build.mjs` — 总编译入口，一次性产出 Swift 代码、独立 SVG、SVG Sprite、Web Component、ESM + TS、元数据 JSON 并触发预览页构建。
  - `gen-preview.mjs` — **严格基于 `dist/web/` 打包产物**构建极简预览网页 `preview/`，不直接读取 `icons/*.json`。
  - `serve-preview.mjs` — 零依赖本地静态预览服务（默认 `http://127.0.0.1:4390/`）。
  - `test.mjs` — 自动化测试，对全部图标的每个像素点做 even-odd 与 non-zero 双规则光栅化回测，保证 100% 逐像素一致。
- `Sources/PixelIcon/`：iOS / macOS Swift Package 源码。`Generated/PixelIconGlyph.swift` 为自动生成文件，**禁止手改**。
- `Tests/PixelIconTests/`：Swift Package 单元测试。
- `dist/`：编译输出的 Web（`dist/web/`）、独立 SVG（`dist/svg/`）、Sprite（`dist/sprite/`）与设计元数据（`dist/meta/icons.json`），**禁止手改**。
- `preview/`：极简纯图标展示页（`index.html` + `pixel-icon.min.js`），由 `dist/web/` 自动生成，**禁止手改**，保持只展示图标本身，不堆砌多余说明模块。
- `Design/` 与 `Tools/`：OpenPencil 设计主稿、导出预览图与生成脚本。

## 构建、预览与验证

任何代码或图标改动后，从仓库根目录运行以下验证：

- `npm run design`：通过 OpenPencil 重新生成 `Design/Pixel-Icons.fig` 与 `Design/Pixel-Icons.png`。
- `npm run verify`：依次执行 `validate` → `build` → `node --test` → `swift test`，全部通过方可交付。
- `xcodebuild -scheme PixelIcon -destination 'generic/platform=iOS Simulator' build`：涉及 `Sources/PixelIcon/`（尤其是 `UIKit` 扩展）变更时，补充验证 iOS 16+ 模拟器编译通过。
- `npm run preview`：启动本地预览服务查看 `preview/index.html`，修改预览脚本后需在浏览器确认渲染正常且无控制台报错。

## 下游关联项目

本图标库服务以下两个关联仓库（默认不在未明确确认前直接修改下游仓库）：

1. **`../pixel-timer`**（iOS 16+ SwiftUI App + Widget）：通过 `project.yml`（XcodeGen）引入本仓库 Swift Package，设计稿脚本（`Tools/native-settings.mjs`、`Tools/design.mjs`）消费 `dist/meta/icons.json`。
2. **`../pixel-me-website`**（零构建纯静态官网，部署于 Cloudflare Pages）：同步 `dist/web/pixel-icon.min.js` 并以 `<pixel-icon name="...">` 替代手写内联 SVG。

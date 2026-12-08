# Pixel Icon

统一 `16×16` 纯单色跨端图标库（**像素锐利版 Pixel** × **现代圆润矢量版 Smooth** 一一对应），面向 **iOS（SwiftUI / UIKit）** 与 **Web（零构建静态站 / 现代前端）** 同源输出，完整收录 **49 枚** 界面图标。

![Pixel Icon 设计稿](Design/Pixel-Icons.png)

## 项目概况

- **双风格 1:1 对应**：全部 49 枚图标同时提供：
  - **Pixel（默认）**：`16×16` 整数像素网格、`14×14` 安全区，经正交轮廓追踪消除内部接缝，整数物理像素对齐、零模糊。
  - **Smooth（平滑版）**：同源 `16×16` 坐标系与 `14×14` 安全区、`1.5px` 圆头圆角描边 + 局部微点实心填充，双风格切换零体积跳动。
- **单一数据源（SSOT）**：所有图标定义在 `icons/*.json`（同文件维护 `pixels` 与 `smooth`），由零依赖 Node.js 编译器一次构建同步产出各端产物。
- **极致轻量**：
  - **iOS**：支持 `iOS 15+` / `macOS 13+` / `watchOS 9+` / `tvOS 16+` 及 Widget Extension，零 Bundle IO。
  - **Web**：零依赖 Web Component 全量内置双风格，同时提供 Tree-shakable ESM + TypeScript 定义、独立 SVG（Pixel / Smooth）与 SVG Symbol Sprite。
- **极简预览页**：`preview/` 直接基于 `dist/web/` 打包产物自动构建，支持搜索、切尺寸（`16/24/32/48`）、切风格（`Pixel / Smooth / 对比`）、切浅深色与点击复制图标名。

### 目录结构

```text
pixel-icon/
├── icons/                              # 35 枚 16×16 单色图标源数据（SSOT：pixel + smooth）
├── Design/                             # OpenPencil 主稿（Pixel-Icons.fig）与高清预览图（.png）
├── Tools/                              # OpenPencil 设计稿生成与字体注入脚本
├── scripts/                            # 校验、正交轮廓合并、平滑矢量编译、测试与预览服务脚本
├── Sources/PixelIcon/                  # Swift Package 源码（SwiftUI View/Shape + UIKit）
├── Tests/PixelIconTests/               # Swift 单元测试
├── dist/
│   ├── web/                            # pixel-icon.min.js / pixel-icon.js / index.mjs / index.d.ts
│   ├── svg/                            # 35 个独立像素版 SVG（fill="currentColor"）
│   ├── svg-smooth/                     # 35 个独立平滑版 SVG（1.5px round stroke）
│   ├── sprite/                         # pixel-icons.svg & smooth-icons.svg
│   └── meta/icons.json                 # 供设计脚本消费的元数据（含 pixel 与 smooth）
└── preview/                            # 基于 dist/web/ 自动生成的极简双风格展示页
```

### 已收录图标（49 枚 · Pixel × Smooth 一一对应）

| 分类 | 图标名（`kebab-case` / Swift 枚举） |
| :--- | :--- |
| **导航与控件（11）** | `close` (`.close`)、`check` (`.check`)、`chevron-left` (`.chevronLeft`)、`chevron-right` (`.chevronRight`)、`chevron-down` (`.chevronDown`)、`chevron-up` (`.chevronUp`)、`arrow-up-right` (`.arrowUpRight`)、`refresh` (`.refresh`)、`swap` (`.swap`)、`search` (`.search`)、`undo` (`.undo`) |
| **主题与系统（5）** | `sun` (`.sun`)、`moon` (`.moon`)、`monitor` (`.monitor`)、`screensaver` (`.screensaver`)、`settings` (`.settings`) |
| **场景与时间（6）** | `scene` (`.scene`)、`paw` (`.paw`)、`location` (`.location`)、`clock` (`.clock`)、`hours-24` (`.hours24`)、`calendar` (`.calendar`) |
| **格式与通用（11）** | `date-format` (`.dateFormat`)、`globe` (`.globe`)、`lightbulb` (`.lightbulb`)、`app-grid` (`.appGrid`)、`license` (`.license`)、`heart` (`.heart`)、`email` (`.email`)、`eye` (`.eye`)、`hash` (`.hash`)、`sparkle` (`.sparkle`)、`help` (`.help`) |
| **海拔与金融（7）** | `mountain` (`.mountain`)、`barometer` (`.barometer`)、`ruler` (`.ruler`)、`altitude` (`.altitude`)、`chart-line` (`.chartLine`)、`coins` (`.coins`)、`percent` (`.percent`) |
| **游戏与音频（9）** | `play` (`.play`)、`pause` (`.pause`)、`layers` (`.layers`)、`star` (`.star`)、`trophy` (`.trophy`)、`shuffle` (`.shuffle`)、`music` (`.music`)、`volume` (`.volume`)、`vibrate` (`.vibrate`) |

---

## 如何集成

### 1. iOS 集成（Swift Package）

支持 **iOS 15+ / macOS 13+ / watchOS 9+ / tvOS 16+**，兼容 WidgetKit 扩展。

#### SwiftUI / UIKit 代码示例

```swift
import SwiftUI
import PixelIcon

// 1. 像素版（默认，向后兼容）：物理像素对齐、零抗锯齿模糊
PixelIcon(.sun, size: 16)
    .foregroundStyle(.primary)

// 2. 平滑版：同源 16×16 / 14×14 安全区、1.5pt 圆头圆角矢量
PixelIcon(.sun, size: 16, style: .smooth)
    .foregroundStyle(.primary)

// 3. 作为 Shape 配合渐变、裁切或动画（双风格均支持）
PixelIconShape(.heart, style: .smooth)
    .fill(.red.gradient)
    .frame(width: 32, height: 32)

// 4. UIKit / Widget 离线光栅化
let pixelImg: UIImage = PixelIconGlyph.settings.uiImage(size: 32, color: .white)
let smoothImg: UIImage = PixelIconGlyph.settings.uiImage(size: 32, color: .white, style: .smooth)
```

---

### 2. Web 集成

#### 方式 A：零构建纯静态站（Web Component）

```html
<script src="assets/js/pixel-icon.min.js" defer></script>

<!-- 像素版（默认） -->
<pixel-icon name="sun" size="16"></pixel-icon>

<!-- 平滑版 -->
<pixel-icon name="sun" variant="smooth" size="16"></pixel-icon>
<pixel-icon name="coins" variant="smooth" size="24" label="币种汇率"></pixel-icon>
```

#### 方式 B：现代前端工程（ESM + TypeScript）

```ts
import { sun, coins, renderSvg, registerPixelIcon, type PixelIconName, type PixelIconVariant } from 'pixel-icon';

// 1. 生成像素版或平滑版 SVG 字符串
const pixelSvg = renderSvg('sun', { size: 16 });
const smoothSvg = renderSvg('coins', { size: 24, variant: 'smooth', label: '币种汇率' });

// 2. 按需注册 Web Component（自动支持 variant="pixel | smooth"）
registerPixelIcon({ sun, coins });
```

#### 方式 C：独立 SVG / SVG Symbol Sprite

- **像素版单文件**：`dist/svg/<name>.svg` / Sprite：`dist/sprite/pixel-icons.svg`
- **平滑版单文件**：`dist/svg-smooth/<name>.svg` / Sprite：`dist/sprite/smooth-icons.svg`

---

## 本地开发与常用命令

> 修改图标请遵循 **先用 OpenPencil 出设计稿确认，再编译开发** 的流程（详见 [AGENTS.md](AGENTS.md)）。

```sh
npm run design         # 通过 OpenPencil 生成 Design/Pixel-Icons.fig 与 .png
npm run validate       # 校验全部 35 枚 icons/*.json（pixel + smooth 安全区与命名）
npm run build          # 编译 Swift / Web / SVG / Sprite / Meta，并基于 dist/web/ 构建 preview/
npm run build:preview  # 仅基于 dist/web/ 重新构建 preview/ 展示页
npm run preview        # 启动本地预览服务（http://127.0.0.1:4390/）
npm test               # 运行 Node.js 自动化测试（含像素双规则光栅化回测与平滑编译校验）
swift test             # 运行 Swift Package 单元测试（覆盖 pixel 与 smooth 全量 35 枚）
npm run verify         # 一键执行 validate + build + test + swift test
```

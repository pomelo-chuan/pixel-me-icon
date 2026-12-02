# Pixel Icon

统一 `16×16` 纯单色像素图标库，面向 **iOS（SwiftUI / UIKit）** 与 **Web（零构建静态站 / 现代前端）** 同源输出，完整收纳 `pixel-timer` 与 `pixel-me-website` 全部 25 枚界面图标。

![Pixel Icon 设计稿](Design/Pixel-Icons.png)

## 项目概况

- **统一规格**：全部图标严格绘制在 `16×16` 整数像素网格、`14×14` 安全区内（四周留 1px 边距），纯单色设计。
- **单一数据源（SSOT）**：所有图标定义在 `icons/*.json`，经由零依赖 Node.js 编译器通过**正交轮廓追踪**消除相邻像素内部边，一次构建同步生成各端产物。
- **极致轻量**：
  - **iOS**：全部 25 枚图标的静态轮廓共 2513 字节，零 Bundle IO，支持 `iOS 15+` / `macOS 13+` 及 Widget Extension。
  - **Web**：零依赖 Web Component 全量压缩仅 **4.5 KB raw（1.6 KB gzip）**，同时提供 Tree-shakable ESM + TypeScript 定义、独立 SVG 与 SVG Sprite。
- **极简预览页**：`preview/` 直接基于 `dist/web/` 打包产物自动构建，打开即可搜索、切尺寸（`16/24/32/48`）、切浅深色并点击复制图标名。

### 目录结构

```text
pixel-icon/
├── icons/                              # 25 枚 16×16 单色图标源数据（SSOT）
├── Design/                             # OpenPencil 原稿（Pixel-Icons.fig）与预览图（.png）
├── Tools/                              # OpenPencil 设计稿生成与字体注入脚本
├── scripts/                            # 校验、正交轮廓合并、多端编译、测试与预览服务脚本
├── Sources/PixelIcon/                  # Swift Package 源码（SwiftUI View/Shape + UIKit）
├── Tests/PixelIconTests/               # Swift 单元测试
├── dist/
│   ├── web/                            # pixel-icon.min.js / pixel-icon.js / index.mjs / index.d.ts
│   ├── svg/                            # 25 个独立优化 SVG（fill="currentColor"）
│   ├── sprite/pixel-icons.svg          # 合并 SVG Symbol Sprite
│   └── meta/icons.json                 # 供设计脚本消费的元数据与合并矩形
└── preview/                            # 基于 dist/web/ 自动生成的极简图标展示页
```

### 已收录图标（25 枚）

| 分类 | 图标名（`kebab-case` / Swift 枚举） |
| :--- | :--- |
| **导航与控件（6）** | `close` (`.close`)、`check` (`.check`)、`chevron-left` (`.chevronLeft`)、`chevron-right` (`.chevronRight`)、`chevron-down` (`.chevronDown`)、`chevron-up` (`.chevronUp`) |
| **主题与系统（6）** | `arrow-up-right` (`.arrowUpRight`)、`sun` (`.sun`)、`moon` (`.moon`)、`monitor` (`.monitor`)、`screensaver` (`.screensaver`)、`settings` (`.settings`) |
| **场景与时间（6）** | `scene` (`.scene`)、`paw` (`.paw`)、`location` (`.location`)、`clock` (`.clock`)、`hours-24` (`.hours24`)、`calendar` (`.calendar`) |
| **格式与通用（7）** | `date-format` (`.dateFormat`)、`globe` (`.globe`)、`lightbulb` (`.lightbulb`)、`app-grid` (`.appGrid`)、`license` (`.license`)、`heart` (`.heart`)、`email` (`.email`) |

---

## 如何集成

### 1. iOS 集成（Swift Package）

支持 **iOS 15+ / macOS 13+ / watchOS 9+ / tvOS 16+**，兼容 WidgetKit 扩展。

#### 方式 A：XcodeGen（`project.yml`，推荐用于 `pixel-timer`）

```yaml
packages:
  PixelIcon:
    path: ../pixel-icon          # 本地联动；发布后可改为 url + from/branch

targets:
  YourApp:
    dependencies:
      - package: PixelIcon
  YourWidget:
    dependencies:
      - package: PixelIcon
```

修改后执行 `xcodegen generate`。

#### 方式 B：Xcode GUI 或 `Package.swift`

- **Xcode**：`File → Add Package Dependencies… → Add Local…` 选择本仓库目录（或输入 Git 仓库地址）。
- **SwiftPM (`Package.swift`)**：
  ```swift
  dependencies: [
      .package(path: "../pixel-icon"),
  ]
  ```

#### SwiftUI / UIKit 代码示例

```swift
import SwiftUI
import PixelIcon

// 1. 基础用法：自动继承 .foregroundStyle 与浅/深色模式，默认按屏幕倍率物理像素对齐
PixelIcon(.sun, size: 16)
    .foregroundStyle(.primary)

// 2. 在 44×44 点击热区内居中渲染 32×32 图标（如首页设置键）
PixelIcon(.settings, size: 32)
    .foregroundStyle(Color(red: 1, green: 0.945, blue: 0.827))
    .frame(width: 44, height: 44)

// 3. 作为 Shape 配合渐变、描边或动画
PixelIconShape(.heart)
    .fill(.red.gradient)
    .frame(width: 32, height: 32)

// 4. UIKit / Widget 离线光栅化（无抗锯齿锐利 UIImage）
let image: UIImage = PixelIconGlyph.settings.uiImage(size: 32, color: .white)
```

---

### 2. Web 集成

#### 方式 A：零构建纯静态站（推荐用于 `pixel-me-website` / Cloudflare Pages）

将 `dist/web/pixel-icon.min.js`（仅 1.6 KB gzip）复制到静态资源目录并在 HTML 中引入：

```html
<script src="assets/js/pixel-icon.min.js" defer></script>

<!-- 单色自动继承 CSS color，默认 shape-rendering="crispEdges" 锐利渲染 -->
<pixel-icon name="sun" size="16"></pixel-icon>
<pixel-icon name="moon" size="16"></pixel-icon>
<pixel-icon name="monitor" size="16"></pixel-icon>
<pixel-icon name="globe" size="16" label="切换语言"></pixel-icon>
<pixel-icon class="lang-menu__chevron" name="chevron-down" size="16"></pixel-icon>
```

建议在公共样式中预先锁定占位，避免脚本加载前出现布局抖动：

```css
pixel-icon {
  display: inline-flex;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}
```

#### 方式 B：现代前端工程（ESM + TypeScript，支持 Tree-shaking）

安装本地包或通过 npm 引入：

```sh
npm install ../pixel-icon
```

```ts
import { sun, chevronDown, renderSvg, registerPixelIcon, type PixelIconName } from 'pixel-icon';

// 1. 直接读取优化后的 SVG path 数据
console.log(sun.path);

// 2. 生成标准 SVG 字符串（适用于 React / Vue / Astro / SSR）
const svgHtml = renderSvg('sun', { size: 16, className: 'icon', label: '浅色模式' });

// 3. 按需仅注册用到的 Web Component
registerPixelIcon({ sun, chevronDown });
```

#### 方式 C：独立 SVG / SVG Symbol Sprite

- **单文件 SVG**：直接使用 `dist/svg/<name>.svg`（内置 `fill="currentColor"` 与 `shape-rendering="crispEdges"`）。
- **SVG Sprite**：引入 `dist/sprite/pixel-icons.svg` 后通过 `<use>` 引用：
  ```html
  <svg width="16" height="16"><use href="assets/pixel-icons.svg#sun"></use></svg>
  ```

---

### 3. 设计稿与外部脚本集成

`dist/meta/icons.json` 导出每枚图标的 `name`、`camelName`、`label`、`path`（SVG 路径）、`rects`（合并后整数矩形）及 `pixels`，可供 OpenPencil / Figma / Canvas 脚本直接 `import` 消费，避免在多处硬编码像素矩阵。

---

## 本地开发与常用命令

> 修改图标请遵循 **先用 OpenPencil 出设计稿确认，再编译开发** 的流程（详见 [AGENTS.md](AGENTS.md)）。

```sh
npm run design         # 通过 OpenPencil 生成 Design/Pixel-Icons.fig 与 .png
npm run validate       # 校验全部 icons/*.json（16×16 / 14×14 安全区 / 命名规范）
npm run build          # 编译 Swift / Web / SVG / Sprite / Meta，并基于 dist/web/ 构建 preview/
npm run build:preview  # 仅基于 dist/web/ 重新构建 preview/ 展示页
npm run preview        # 启动本地预览服务（http://127.0.0.1:4390/）
npm test               # 运行逐像素正交轮廓一致性测试（6,144 像素双规则校验）
swift test             # 运行 Swift Package 单元测试
npm run verify         # 一键执行 validate + build + test + swift test
```

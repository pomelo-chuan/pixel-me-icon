# 迁移指南

## 从 1.3.5 升级到 1.3.6

Pixel 和 Smooth 均在 `holiday` 分类中新增 24 个圣诞节与冬日节日图标，原有名称和导入路径保持不变。使用新图标时，请重新生成自定义 Iconify 子集并更新复制到 Android 项目中的资源。Swift 中穷举 `PixelMeIconGlyph` 的 `switch` 需要处理新增的枚举值。

## 从 1.3.4 升级到 1.3.5

Pixel 和 Smooth 均在 `travel` 分类中新增 36 个出行与交通图标，原有名称和导入路径保持不变。使用新图标时，请重新生成自定义 Iconify 子集并更新复制到 Android 项目中的资源。Swift 中穷举 `PixelMeIconGlyph` 的 `switch` 需要处理新增的枚举值。

## 从 1.3.3 升级到 1.3.4

Pixel 和 Smooth 均新增 77 个天气和生活类图标，原有名称和导入路径保持不变。使用新图标时，请重新生成自定义 Iconify 子集并更新复制到 Android 项目中的资源。Swift 中穷举 `PixelMeIconGlyph` 的 `switch` 需要处理新增的枚举值。

## 从 1.3.2 升级到 1.3.3

Pixel 和 Smooth 均新增 58 个图标，原有名称和导入路径保持不变。使用新图标时，请重新生成自定义 Iconify 子集并更新复制到 Android 项目中的资源。Swift 中穷举 `PixelMeIconGlyph` 的 `switch` 需要处理新增的枚举值。

## 从 1.3.1 升级到 1.3.2

新增 43 个 AI 品牌图标，均提供 Pixel 和 Smooth 两种风格。原有 Iconify 前缀和导入路径保持不变。需要新图标时，请重新生成自定义子集并更新复制到 Android 项目中的资源。Swift 中穷举 `PixelMeIconGlyph` 的 `switch` 需要处理新增的枚举值。

## 从 1.2 升级到 1.3

原有图标名称全部保留。将 `@pixel-me/icon` 或 Swift 包更新到 1.3.0。Android 项目请替换 AAR 或更新用到的 XML 文件。使用自定义 Iconify 子集时，重新生成子集即可加入新图标。

请检查 `eye`、`eye-off`、`key`、`pin-off` 和像素版 `heart` 的视觉快照。闭眼图标已去掉斜线，改用三根睫毛。

## 更新 Web 项目

Web 图标统一由 Iconify 提供。需要在运行时按名称选择图标时，请[注册本地图标集](iconify.md)。如果构建工具能扫描到完整类名，可以使用 [Tailwind CSS](tailwind.md)。先一起部署新资源和模板，再移除旧版脚本。

| 旧版用法 | 迁移步骤 |
| --- | --- |
| `dist/web/pixel-icon.min.js` 和 `<pixel-icon name="home">` | 注册 `pixel.json`，改用 `<iconify-icon icon="pixel-me-icon:home"></iconify-icon>`。静态网站可以自行托管 Iconify 和 JSON 文件。 |
| `variant="smooth"` | 注册 `smooth.json`，使用 `pixel-me-icon-smooth:home`。 |
| `size` 和 `label` 属性 | 用 Iconify 元素的 `width` 设置尺寸，在父控件上设置无障碍名称。 |
| 从包根目录导入 JavaScript、具名导出的字形、`registerPixelIcon`、`renderSvg` 和随包提供的 TypeScript 声明 | 按 [Iconify 指南](iconify.md) 导入 JSON，用 `addCollection` 注册，再用 Iconify 的 API 渲染。将 `chevronDown` 这类驼峰名称改为 `chevron-down`。 |
| `dist/svg/` 和 `dist/svg-smooth/` 中的独立 SVG 文件，或通过 `<use>` 引用的 `dist/sprite/` 资源 | 1.3.2 起可从 `dist/svg/pixel/` 或 `dist/svg/smooth/` 复制单个文件。精灵图引用请改用 Iconify 元素或 Tailwind 图标类。 |

npm 包提供三个导出路径，分别是 `@pixel-me/icon/iconify/pixel.json`、`@pixel-me/icon/iconify/smooth.json` 和 `@pixel-me/icon/tailwind`。

## 更新原生应用

[Swift 包](ios.md)已从 `PixelIcon` 更名为 `PixelMeIcon`。更新依赖和 `import` 语句后，按下表替换类型名。

| 旧类型 | 新类型 |
| --- | --- |
| `PixelIcon` | `PixelMeIcon` |
| `PixelIconGlyph` | `PixelMeIconGlyph` |
| `PixelIconShape` | `PixelMeIconShape` |
| `PixelIconStyle` | `PixelMeIconStyle` |

[Android 图标资源](android.md)的前缀改为 `pixel_me_icon_` 和 `pixel_me_icon_smooth_`。库的命名空间为 `io.github.pomelochuan.pixelmeicon`。

## 图标命名调整

最初的 61 个图标沿用原有标识符和 Swift 枚举成员名。扩充图标库时调整了三个提案名称，使用时请填写最终名称。

| 提案名称 | 最终名称 | 调整原因 |
| --- | --- | --- |
| `x-circle` | `close-circle` | 与 `close` 的命名一致。 |
| `repeat` | `repeat-all` | 与 `repeat-one` 配对，并避开 Swift 关键字。 |
| `radio` | `radio-checked` | 明确表示单选按钮的选中状态。 |

## 元数据变更

如果应用按本地化标签建立索引或按分类筛选图标，请使用当前元数据重建索引。用稳定的 `name` 作为标识符，并根据应用语言和使用场景编写无障碍描述。

### 中文标签

以下 50 个图标的 `label` 已更新。新标签描述图形本身，适用于原应用之外的场景。可通过 `dist/meta/icons.json` 或 Swift 的 `displayLabel` 读取。

`app-grid`, `ellipsis`, `check`, `chevron-left`, `chevron-right`, `chevron-up`, `chevron-down`, `caret-up`, `caret-down`, `arrow-up-right`, `undo`, `layers`, `search`, `eye`, `refresh`, `swap`, `help`, `loading-ring`, `license`, `clock`, `calendar`, `play`, `pause`, `shuffle`, `music`, `volume`, `vibrate`, `settings`, `globe`, `monitor`, `screensaver`, `lightbulb`, `lock`, `scene`, `sun`, `moon`, `location`, `mountain`, `altitude`, `ruler`, `chart-line`, `trending-up`, `coins`, `percent`, `hash`, `heart`, `star`, `sparkle`, `paw`, `trophy`.

### 分类调整

以下 54 个图标的 `group` 已变更。请按下表更新已保存的筛选条件。

| 原分类 | 当前分类 | 图标名 |
| --- | --- | --- |
| `audio` | `media` | `music`, `vibrate`, `volume` |
| `finance` | `navigation` | `caret-down`, `caret-up` |
| `game` | `editing` | `layers` |
| `game` | `marks` | `star` |
| `game` | `media` | `pause`, `play`, `shuffle` |
| `general` | `communication` | `email` |
| `general` | `files` | `license` |
| `general` | `finance` | `hash` |
| `general` | `marks` | `heart`, `sparkle` |
| `general` | `navigation` | `app-grid` |
| `general` | `status` | `help` |
| `general` | `system` | `globe`, `lightbulb`, `lock` |
| `general` | `time` | `date-format` |
| `general` | `view` | `eye` |
| `navigation` | `editing` | `backspace`, `undo` |
| `navigation` | `status` | `loading-ring` |
| `navigation` | `view` | `refresh`, `search`, `swap` |
| `settings` | `appearance` | `scene` |
| `settings` | `data` | `chart-line`, `trending-up` |
| `settings` | `finance` | `coins`, `percent` |
| `settings` | `game` | `paw` |
| `settings` | `nature` | `altitude`, `barometer`, `location`, `mountain`, `ruler` |
| `settings` | `time` | `calendar`, `clock`, `hours-24` |
| `theme` | `appearance` | `moon`, `sun` |
| `theme` | `navigation` | `arrow-up-right` |
| `theme` | `system` | `monitor`, `screensaver`, `settings` |
| `utility` | `editing` | `eraser` |
| `utility` | `finance` | `divide`, `equals`, `minus`, `plus` |
| `utility` | `navigation` | `ellipsis` |

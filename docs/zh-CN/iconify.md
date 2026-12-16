# 在 Web 中使用 Iconify

如果应用需要在运行时按名称选择图标，可以注册本地 Iconify 图标集。如果希望在构建时生成 CSS 类，请参阅 [Iconify + Tailwind CSS](tailwind.md)。

| 风格 | 导入路径 | Iconify 名称 |
| --- | --- | --- |
| Pixel | `@pixel-me/icon/iconify/pixel.json` | `pixel-me-icon:chevron-down` |
| Smooth | `@pixel-me/icon/iconify/smooth.json` | `pixel-me-icon-smooth:chevron-down` |

## 通过 npm 安装

```sh
npm install @pixel-me/icon iconify-icon@^3
```

## 独立 SVG 文件

从 1.3.2 起，每个图标都提供 16×16 的 SVG 文件。可通过支持 SVG 的打包工具导入，也可从安装目录直接复制。

| 风格 | 导入路径 | npm 包内路径 |
| --- | --- | --- |
| Pixel | `@pixel-me/icon/svg/pixel/home.svg` | `dist/svg/pixel/home.svg` |
| Smooth | `@pixel-me/icon/svg/smooth/home.svg` | `dist/svg/smooth/home.svg` |

将 `home` 换成任意图标名。内联 SVG 通过 `currentColor` 继承文字颜色。用 `<img>` 加载的 SVG 不会继承页面的文字颜色。

## 注册图标集

如果打包工具支持导入 JSON，在浏览器入口文件中按需导入图标集，并在渲染界面前注册一次。每套图标集都包含对应风格的全部图标。只用一种风格时，保留对应的导入和注册语句即可。

```js
import { addCollection } from 'iconify-icon'
import pixel from '@pixel-me/icon/iconify/pixel.json'
import smooth from '@pixel-me/icon/iconify/smooth.json'

addCollection(pixel)
addCollection(smooth)
```

在 `icon` 属性中填写完整的 `前缀:名称`。Iconify 会在本地查找已注册的图标。公共 Iconify API 不提供这两套图标集。

```html
<button type="button" aria-label="Home">
  <iconify-icon icon="pixel-me-icon:home" width="32" aria-hidden="true"></iconify-icon>
</button>
<button type="button">
  More
  <iconify-icon icon="pixel-me-icon-smooth:chevron-down" width="16" aria-hidden="true"></iconify-icon>
</button>
```

两种风格都使用 `currentColor`。设置组件或父元素的 CSS `color` 即可调整颜色。为纯图标按钮设置无障碍名称，并用 `aria-hidden="true"` 让屏幕阅读器跳过装饰性图标。

## 提取图标子集

如果在构建时就能确定所需图标，可以在仓库根目录运行以下命令，将子集保存到 `dist/` 以外的目录。命令只向标准输出写入 JSON，遇到未知名称时会报错退出。

```sh
npm run --silent subset -- pixel home clock settings > selected-pixel.json
npm run --silent subset -- smooth home chevron-down > selected-smooth.json
```

用 `addCollection` 注册生成的 JSON。子集保留原始前缀和尺寸，自动去重，并移除未使用的图形数据和目录元数据。请包含应用在运行时可能选用的所有图标。

如果 Web 项目有自己的 Node.js 构建流程，可以将 `@iconify/utils` 安装为开发依赖，在构建时运行以下模块。

```js
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { getIcons } from '@iconify/utils'

const require = createRequire(import.meta.url)
const pixel = require('@pixel-me/icon/iconify/pixel.json')
const selected = getIcons(pixel, ['home', 'clock', 'settings'], true)
if (selected.not_found?.length) throw new Error(selected.not_found.join(', '))
writeFileSync('selected-pixel.json', JSON.stringify(selected))
```

浏览器代码只需导入生成的子集。在浏览器中筛选已导入的完整图标集仍会下载全部数据。

## 在静态网站中使用

静态网站可以自行托管 Iconify。将 `node_modules/iconify-icon/dist/iconify-icon.mjs` 和`node_modules/@pixel-me/icon/dist/iconify/pixel.json` 复制到网站的 `assets/` 目录。通过 HTTP 提供这两个文件，并分别设置正确的 JavaScript 和 JSON MIME 类型。先注册图标集，再设置图标名称。

```html
<button type="button" aria-label="Home">
  <iconify-icon id="home-icon" width="32" aria-hidden="true"></iconify-icon>
</button>
<script type="module">
  import { addCollection } from './assets/iconify-icon.mjs'
  const response = await fetch('./assets/pixel.json')
  if (!response.ok) throw new Error('Could not load Pixel Me Icon')
  addCollection(await response.json())
  document.querySelector('#home-icon').setAttribute('icon', 'pixel-me-icon:home')
</script>
```

如果图标没有显示，请对照 `src/icons/` 检查名称，确认前缀与导入的文件匹配。注册后可调用 `iconify-icon` 导出的 `getIcon('pixel-me-icon:home')`，返回 `null` 表示当前注册表中没有该图标。

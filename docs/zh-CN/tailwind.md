# Iconify + Tailwind CSS

`pixel-me-icon/tailwind` 通过 `@iconify/tailwind` 加载两套本地图标集。Tailwind 在构建时为扫描到的图标类生成 CSS 遮罩，浏览器只需加载编译后的 CSS。

## 安装

在 Pixel Me Icon 仓库根目录依次运行 `npm ci`、`npm run build` 和 `npm pack`。然后在使用图标的项目中安装生成的压缩包和 Iconify 插件。请按实际情况调整压缩包路径。

```sh
npm install -D ../pixel-me-icon/pixel-me-icon-1.1.0.tgz @iconify/tailwind@^1.2.0
```

根据 Tailwind 版本选择下面的配置。示例假设 `index.html` 和 `input.css` 都在项目根目录。已有构建流程的项目可以直接在原配置中注册插件。

## Tailwind CSS 4

新建的命令行项目先运行 `npm install -D tailwindcss@^4 @tailwindcss/cli@^4`，然后在 `input.css` 中加载插件。

```css
@import "tailwindcss";
@plugin "pixel-me-icon/tailwind";
```

将下方的 HTML 示例写入 `index.html` 后，运行 `npx @tailwindcss/cli -i ./input.css -o ./output.css`。

## Tailwind CSS 3.4

新建的命令行项目先运行 `npm install -D tailwindcss@^3.4`。在 `tailwind.config.cjs` 中注册插件，并将所有使用图标类的模板路径加入 `content`。

```js
module.exports = {
  content: ['./index.html', './src/**/*.{html,js,ts}'],
  plugins: [require('pixel-me-icon/tailwind')],
}
```

在 `input.css` 中引入组件层和工具类层。

```css
@tailwind components;
@tailwind utilities;
```

将下方的 HTML 示例写入 `index.html` 后，运行 `npx tailwindcss -i ./input.css -o ./output.css`。

## 使用图标类

```html
<link rel="stylesheet" href="./output.css">
<button type="button" aria-label="Home">
  <span class="icon-[pixel-me-icon--home] text-[32px] text-red-500" aria-hidden="true"></span>
</button>
<button type="button">
  More
  <span class="icon-[pixel-me-icon-smooth--chevron-down] text-[16px]" aria-hidden="true"></span>
</button>
```

- 用**两个连字符**分隔图标集前缀和图标名。例如 `pixel-me-icon:home` 对应 `icon-[pixel-me-icon--home]`。
- 遮罩的宽高均为 `1em`，颜色继承 `currentColor`。用字号控制大小，用文字颜色控制图标颜色。
- 在 Tailwind 扫描的源文件中写出完整类名。切换状态时可以使用 `open ? 'icon-[pixel-me-icon--chevron-up]' : 'icon-[pixel-me-icon--chevron-down]'`。动态拼接类名可能导致生成的 CSS 缺少对应样式。
- 如果图标显示为空白，请确认页面已加载输出样式表，Tailwind 已扫描模板，且网站的内容安全策略允许遮罩使用 SVG 数据 URL。需要在运行时指定任意图标名时，请使用 [Iconify](iconify.md)。

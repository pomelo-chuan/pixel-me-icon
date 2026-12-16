import { defineConfig } from 'astro/config';

const site = process.env.SITE_URL || 'https://icon.pixel-me.cc/';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  output: 'static',
  // Localized text endpoints such as /zh-CN/llms.txt have no trailing slash.
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
});

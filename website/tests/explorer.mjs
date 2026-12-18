import assert from 'node:assert/strict';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import sirv from 'sirv';

const server = createServer(sirv('dist', { dev: true }));
let browser;
let baseURL;

before(async () => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseURL = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' });
});

after(async () => {
  await browser?.close();
  server.close();
});

async function open(t, path, width = 1280) {
  const page = await browser.newPage({ baseURL, viewport: { width, height: 800 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(5000);
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async text => { window.copied = text; } },
    });
  });
  await page.goto(path);
  return page;
}

test('filters, selection and history keep the same rendered cards', async t => {
  const p = await open(t, '/icons/?q=clock&ref=test');
  const home = p.locator('.icon-card[data-name="home"]');
  const original = await home.elementHandle();
  await p.fill('#icon-search', 'home');
  await p.click('.cat-pill[data-group="navigation"]');
  await home.click();
  assert.equal(new URL(p.url()).search, '?q=home&ref=test&group=navigation&icon=home');
  assert.ok(await original.evaluate(el => el.isConnected));
  const grid = await p.locator('#icon-grid').boundingBox();
  const inspector = await p.locator('dialog').boundingBox();
  assert.ok(grid.x + grid.width < inspector.x);
  await p.goBack();
  assert.equal(await p.locator('dialog').isVisible(), false);
  await p.goForward();
  await p.reload();
  assert.equal(await p.locator('.icon-card.selected:visible').getAttribute('data-name'), 'home');
  await p.fill('#icon-search', 'no-results-xyz');
  assert.ok(await p.isVisible('#empty-state'));
  await p.click('#reset-filters');
  assert.equal(new URL(p.url()).search, '?ref=test');
});

test('history keeps the selected card visible across grid reflows', async t => {
  const p = await open(t, '/icons/?icon=clock', 1024);
  const checkPosition = async () => {
    await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const card = await p.locator('[data-name="clock"]').boundingBox();
    const toolbar = await p.locator('.toolbar').boundingBox();
    assert.ok(card.y >= toolbar.y + toolbar.height && card.y + card.height <= p.viewportSize().height + 1);
  };
  await p.waitForSelector('dialog[open]');
  await checkPosition();
  await p.click('#drawer-close');
  await checkPosition();
  await p.goBack();
  await p.waitForSelector('dialog[open]');
  await checkPosition();
  await p.goForward();
  await p.waitForSelector('dialog', { state: 'hidden' });
  await checkPosition();
});

test('switching locales preserves localized filters and selection', async t => {
  const p = await open(t, '/zh-CN/icons/?q=时间&group=time&icon=clock&ref=test');
  const search = new URL(p.url()).search;
  for (const path of ['/icons/', '/ja/icons/', '/zh-TW/icons/', '/zh-CN/icons/']) {
    await p.selectOption('#lang-select', path);
    await p.waitForURL(url => url.pathname === path);
    await p.waitForSelector('dialog[open]');
    assert.equal(new URL(p.url()).search, search);
    assert.equal(await p.inputValue('#icon-search'), '时间');
    assert.equal(await p.locator('.cat-pill.active').getAttribute('data-group'), 'time');
    assert.equal(await p.locator('#insp-name').textContent(), 'clock');
  }
});

test('style, size, highlighted source, clipboard and text endpoint agree', async t => {
  const p = await open(t, '/zh-CN/icons/?icon=clock');
  await p.click('#variant-seg [data-variant="smooth"]');
  await p.click('#size-seg [data-size="20"]');
  assert.equal(await p.locator('.selected .stage:visible svg').evaluate(el => el.getBoundingClientRect().width), 20);
  assert.equal(await p.locator('#insp-style-seg .active').textContent(), 'Smooth');
  const row = p.locator('.snippet-row').nth(1);
  await row.locator('button').click();
  assert.equal(await p.evaluate(() => window.copied), '<iconify-icon icon="pixel-me-icon-smooth:clock" width="20"></iconify-icon>');
  assert.ok(await row.locator('.syntax-value').count());
  await p.click('#insp-copy-svg');
  assert.match(await p.evaluate(() => window.copied), /^<svg .*width="16".*stroke=/s);
  assert.equal(await p.locator('#insp-copy-link span').last().innerText(), '复制 .md');
  await p.click('#insp-copy-link');
  assert.equal(await p.locator('body > #site-toast.show').innerText(), '已复制到剪贴板');
  const link = await p.evaluate(() => window.copied);
  assert.equal(link, baseURL + '/icons/clock.md');
  const res = await p.request.get(link);
  assert.match(res.headers()['content-type'], /^text\/markdown/);
  assert.match(await res.text(), /^# Pixel Me Icon: clock[\s\S]+## Pixel[\s\S]+## Smooth[\s\S]+pixel-me-icon-smooth:clock[\s\S]+```svg[\s\S]+## Documentation/);
});

test('localized mobile controls fit in one row', async t => {
  const p = await open(t, '/icons/', 320);
  for (const locale of ['', 'zh-CN/', 'zh-TW/', 'ja/']) {
    if (locale) await p.goto('/' + locale + 'icons/');
    for (const width of [320, 375, 400]) {
      await p.setViewportSize({ width, height: 800 });
      const fits = await p.locator('.toolbar-controls').evaluate(el =>
        el.scrollWidth <= el.clientWidth && el.firstElementChild.offsetTop === el.lastElementChild.offsetTop);
      assert.ok(fits, locale + width);
    }
  }
});

test('mobile modal preserves scroll, supports dismissal and switches to desktop', async t => {
  const p = await open(t, '/zh-CN/icons/', 375);
  const card = p.locator('.icon-card[data-name="clock"]');
  await card.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const y = await p.evaluate(() => scrollY);
  await card.click();
  await p.waitForSelector('dialog:modal');
  await p.click('#insp-copy-link');
  assert.equal(await p.locator('dialog:modal #site-toast.show').innerText(), '已复制到剪贴板');
  await p.waitForSelector('#site-toast.show', { state: 'detached' });
  await p.mouse.click(4, 120);
  await p.waitForSelector('dialog', { state: 'hidden' });
  assert.equal(await p.evaluate(() => scrollY), y);
  await card.click();
  await p.keyboard.press('Escape');
  await p.waitForSelector('dialog', { state: 'hidden' });
  await card.click();
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.waitForSelector('dialog[open]:not(:modal)');
  assert.equal(await p.locator('#insp-name').textContent(), 'clock');
});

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

test('search aliases lead to localized categories and both published SVGs', async t => {
  const p = await open(t, '/zh-CN/icons/', 375);
  await p.fill('#icon-search', '放大镜');
  await p.click('[data-name="search"]');
  await p.waitForURL('**/icons/search/');
  const graph = async () => JSON.parse(await p.textContent('script[type="application/ld+json"]'))['@graph'];
  const [detail] = await graph();
  assert.match(detail.description, /放大镜/);
  assert.equal(detail.description, await p.getAttribute('meta[name="description"]', 'content'));
  assert.equal(detail.url, await p.getAttribute('link[rel="canonical"]', 'href'));
  assert.equal(detail.image.length, 2);
  for (const [index, image] of detail.image.entries()) {
    const path = new URL(image.contentUrl).pathname;
    assert.equal(path, await p.locator('a[download]').nth(index).getAttribute('href'));
    const response = await p.request.get(path);
    assert.match(response.headers()['content-type'], /^image\/svg\+xml/);
    assert.match(await response.text(), /viewBox="0 0 16 16"/);
  }
  await p.click('.crumbs a:last-child');
  await p.waitForURL('**/zh-CN/categories/view/');
  assert.equal((await graph())[0]['@type'], 'CollectionPage');
  assert.equal(await p.locator('.icon-card:not([data-group="view"])').count(), 0);
  assert.ok(await p.isVisible('[data-name="search"]'));
});

test('localized cards open static details directly', async t => {
  const p = await open(t, '/zh-CN/icons/?q=heart', 375);
  const heart = p.locator('.icon-card[data-name="heart"]');
  const path = '/zh-CN/icons/heart/';
  assert.equal(await heart.getAttribute('href'), path);
  await heart.click();
  await p.waitForURL('**' + path);
  assert.match(await p.textContent('h1'), /爱心/);
  await p.click('[data-md-link]');
  assert.equal(await p.evaluate(() => window.copied), baseURL + '/icons/heart.md');
  assert.equal(p.url(), baseURL + path);
  assert.equal(new URL(await p.getAttribute('link[rel=canonical]', 'href')).pathname, path);
  assert.equal(await p.locator('.preview').count(), 2);
  assert.equal(await p.locator('.example pre code:has(.syntax-value)').count(), 10);
  await p.locator('[data-snippet]').nth(1).click();
  assert.equal(await p.evaluate(() => window.copied), '<iconify-icon icon="pixel-me-icon:heart" width="16"></iconify-icon>');
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.locator('[data-svg]').first().click();
  assert.match(await p.evaluate(() => window.copied), /^<svg .*width="16"/);
  await p.locator('[data-snippet]').last().click();
  assert.equal(await p.evaluate(() => window.copied), 'R.drawable.pixel_me_icon_smooth_heart');
  const download = p.waitForEvent('download');
  await p.locator('a[download]').last().click();
  assert.equal((await download).suggestedFilename(), 'heart-smooth.svg');
});

test('back arrow restores catalog filters', async t => {
  const p = await open(t, '/icons/?q=clock&ref=test');
  await p.fill('#icon-search', 'home');
  await p.click('.cat-pill[data-group="navigation"]');
  const filtered = p.url();
  await p.click('.icon-card[data-name="home"]');
  await p.waitForURL('**/icons/home/');
  await p.click('.crumbs .back');
  await p.waitForURL(filtered);
  assert.equal(await p.inputValue('#icon-search'), 'home');
  assert.equal(await p.locator('.cat-pill.active').getAttribute('data-group'), 'navigation');
  await p.fill('#icon-search', 'no-results-xyz');
  assert.ok(await p.isVisible('#empty-state'));
  await p.click('#reset-filters');
  assert.equal(new URL(p.url()).search, '?ref=test');
});

test('legacy selection links open details and return to the list', async t => {
  const p = await open(t, '/icons/?icon=clock', 1024);
  await p.waitForURL('**/icons/clock/');
  await p.click('.crumbs .back');
  await p.waitForURL('**/icons/');
});

test('switching locales preserves localized filters', async t => {
  const p = await open(t, '/zh-CN/icons/?q=时间&group=time&ref=test');
  const search = new URL(p.url()).search;
  for (const path of ['/icons/', '/ja/icons/', '/zh-TW/icons/', '/zh-CN/icons/']) {
    await p.selectOption('#lang-select', path);
    await p.waitForURL(url => url.pathname === path);
    assert.equal(new URL(p.url()).search, search);
    assert.equal(await p.inputValue('#icon-search'), '时间');
    assert.equal(await p.locator('.cat-pill.active').getAttribute('data-group'), 'time');
    assert.ok(await p.isVisible('[data-name="clock"]'));
  }
});

test('style, size, highlighted source, clipboard and text endpoint agree', async t => {
  const p = await open(t, '/zh-CN/icons/?q=clock');
  await p.click('#variant-seg [data-variant="smooth"]');
  await p.click('#size-seg [data-size="20"]');
  assert.equal(await p.locator('[data-name="clock"] .stage:visible svg').evaluate(el => el.getBoundingClientRect().width), 20);
  await p.click('[data-name="clock"]');
  await p.locator('[data-svg]').last().click();
  assert.match(await p.evaluate(() => window.copied), /^<svg .*width="16".*stroke=/s);
  await p.click('[data-md-link]');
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

test('mobile back arrow works on a direct visit', async t => {
  const p = await open(t, '/zh-CN/icons/alarm-clock/', 375);
  await p.click('.crumbs .back svg');
  await p.waitForURL('**/zh-CN/icons/');
  assert.equal(await p.locator('#inspector-drawer').count(), 0);
});

test('icon string settles while held and after release, then wakes on input', async t => {
  const p = await open(t, 'about:blank');
  await p.clock.install();
  await p.goto('/demo/icon-string/');
  const icons = p.locator('main .draggable');
  await icons.last().waitFor();
  const positions = () => icons.evaluateAll(els => els.map(el => el.style.transform));
  async function expectRest() {
    await p.clock.runFor(5500);
    const resting = await positions();
    await p.clock.runFor(1000);
    assert.deepEqual(await positions(), resting);
    return resting;
  }

  const initial = await expectRest();
  const tail = await icons.last().boundingBox();
  await p.mouse.move(tail.x + tail.width / 2, tail.y + tail.height / 2);
  await p.mouse.down();
  await p.mouse.move(540, 660);
  const held = await expectRest();
  assert.ok(held.length > initial.length);
  await p.mouse.move(620, 610);
  await p.clock.runFor(100);
  const moved = await positions();
  assert.notEqual(moved.at(-1), held.at(-1));
  await p.mouse.up();
  const released = await expectRest();
  assert.notEqual(released.at(-1), moved.at(-1));
  await p.press('main', 'ArrowLeft');
  await p.clock.runFor(100);
  assert.notEqual((await positions()).at(-1), released.at(-1));
});

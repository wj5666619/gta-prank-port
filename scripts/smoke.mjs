/* 冒烟测试：不起真实完整流程（片头 39s 太长），只验证每段的入口与关键控件
   用法：node scripts/smoke.mjs [baseUrl]
   默认 baseUrl 指向线上 Pages；CI 可传 http://127.0.0.1:8099/ 用本地服务 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const BASE = (process.argv[2] || 'https://wj5666619.github.io/gta-prank-port/').replace(/\/?$/, '/');
const OUT = 'smoke';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const fails = [];

const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' · ' + detail : ''}`);
  if (!ok) fails.push(name + (detail ? ' · ' + detail : ''));
};

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('pageerror', (err) => console.log('PAGE ERROR:', err.message));

// 只允许同源请求：仓库里不该再有任何第三方域名（视频、图片、二维码都自托管）
const externals = [];
page.on('request', (req) => {
  const url = req.url();
  if (/^(data|blob|about):/.test(url)) return;
  if (url.startsWith('http://127.0.0.1:8099/') || url.startsWith(BASE)) return;
  externals.push(url);
});

// 1. 加载页：进度条与 START
await page.goto(BASE + '?fast=1', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('#loading', { timeout: 15000 });
await wait(2500);
const loadingVisible = await page.locator('#loading').isVisible();
const hudVisible = (await page.locator('#loading-hud').count()) > 0;
check('加载页可见', loadingVisible);
check('进度条存在', hudVisible);
await page.screenshot({ path: `${OUT}/1-loading.jpg`, quality: 80, type: 'jpeg' });

// 2. 片头 → 设置页首屏（含"这些选项只影响片头"的解释）
await page.goto(BASE + '?phase=menu', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('#menu:not([hidden])', { timeout: 20000 });
await wait(600);
const menuPage = await page.locator('#menu').getAttribute('data-page');
check('设置页首屏', menuPage === 'navigation', 'page=' + menuPage);
check('设置页解释文案', (await page.locator('.setup-note').count()) >= 1);
await page.screenshot({ path: `${OUT}/2-menu.jpg`, quality: 80, type: 'jpeg' });

// 3. 整蛊视频：控制条 / 暂停不自动跳过
await page.goto(BASE + '?phase=prank&fast=1', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('.prank-item video', { timeout: 15000 });
await wait(900);
const ctlCount = await page.locator('.prank-ctl').count();
check('整蛊控制条', ctlCount === 1);
// 自动播放可能被拦：点两次以内一定能落到"暂停"态
let holdState = null;
if (ctlCount === 1) {
  for (let i = 0; i < 2; i += 1) {
    await page.locator('.ctl-toggle').click({ timeout: 8000 }).catch(() => {});
    await wait(500);
    holdState = await page.evaluate(() => {
      const v = document.querySelector('.prank-item video');
      const item = document.querySelector('.prank-item');
      return { paused: !!v && v.paused, hold: item && item.dataset.hold };
    });
    if (holdState.paused && holdState.hold === '1') break;
  }
}
check('暂停生效且不自动跳过', !!holdState && holdState.paused === true && holdState.hold === '1');
await page.screenshot({ path: `${OUT}/3-prank.jpg`, quality: 80, type: 'jpeg' });

// 4. 结局页：分享卡 + 本地二维码（不依赖 api.qrserver.com）
await page.goto(BASE + '?phase=prank&fast=1&to=2', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('#wasted', { timeout: 20000 }).catch(() => {});
const wasting = await page.locator('#wasted h2').first().textContent().catch(() => '');
check('结局页出现', !!wasting, wasting || 'no #wasted');
check('分享卡按钮', (await page.locator('[data-act="card"]').count()) === 1);
check('二维码（本地 SVG）', (await page.locator('.share-qr .qr-code svg').count()) === 1);
const qrLen = await page.evaluate(() => (document.querySelector('.qr-code svg') || {}).innerHTML?.length || 0);
check('二维码有内容', qrLen > 100, 'svgLen=' + qrLen);
await page.screenshot({ path: `${OUT}/4-ending.jpg`, quality: 80, type: 'jpeg' });

// 4.5 快捷键表：? 打开、Esc 关闭
await page.goto(BASE + '?phase=cover&fast=1', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('#cover:not([hidden])', { timeout: 15000 }).catch(() => {});
await page.keyboard.press('Shift+Slash');
await page.waitForSelector('#key-help:not([hidden])', { timeout: 5000 }).catch(() => {});
const helpRows = await page.locator('#key-help li').count();
check('快捷键表可打开（8 条）', helpRows === 8, 'rows=' + helpRows);
await page.keyboard.press('Escape');
check('Esc 关闭快捷键表', await page.locator('#key-help').isHidden().catch(() => true));

// 5. Studio：拖拽区与预设
await page.goto(BASE + 'studio.html', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('#dropzone', { timeout: 15000 });
const presetOptions = await page.locator('#preset-select option').count();
check('Studio 拖拽区', true);
check('主题预设有 4 项', presetOptions === 4, 'options=' + presetOptions);
await page.screenshot({ path: `${OUT}/5-studio.jpg`, quality: 80, type: 'jpeg' });

// 6. 假下载类型（用本机覆盖配置，不动物料）
await page.evaluate(() => {
  localStorage.setItem('prankPort:config', JSON.stringify({ prank: { items: [{ type: 'download', title: 'TEST', duration: 6, stallAt: 99.9 }] } }));
});
await page.goto(BASE + '?phase=prank&fast=1&d=1', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('.prank-download', { timeout: 15000 }).catch(() => {});
const dlFill = await page.locator('.dl-fill').count();
const dlPct = await page.locator('.dl-pct').count();
check('假下载进度条', dlFill === 1 && dlPct === 1, 'fill=' + dlFill);

// 7. 排队类型 + ?mute=1 静音开场
await page.evaluate(() => {
  localStorage.setItem('prankPort:config', JSON.stringify({ prank: { items: [{ type: 'queue', title: 'QUEUE TEST', duration: 6, start: 1284004, rate: 180 }] } }));
});
await page.goto(BASE + '?phase=prank&fast=1&mute=1&q=1', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('.prank-queue', { timeout: 15000 }).catch(() => {});
const qNum = await page.locator('.q-num').textContent().catch(() => '');
const qLabel = await page.locator('.q-label').count();
check('排队位次', qNum.trim().startsWith('#1,28'), qNum);
check('排队标签', qLabel === 1);
const mutedBtn = await page.locator('#mute-toggle').getAttribute('data-muted').catch(() => '');
check('?mute=1 静音开场', mutedBtn === '1', 'muted=' + mutedBtn);

check('零外链（所有请求同源）', externals.length === 0, externals.slice(0, 3).join(' | '));

await browser.close();
if (fails.length) {
  console.log('\n失败项：\n- ' + fails.join('\n- '));
  process.exit(1);
}
console.log('\n全部通过。');

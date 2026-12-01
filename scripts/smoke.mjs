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

// 1. 加载页：进度条与 START
await page.goto(BASE + '?fast=1', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('#loading', { timeout: 15000 });
await wait(3200);
const loadingVisible = await page.locator('#loading').isVisible();
const startVisible = await page.locator('[data-action="start"]').first().isVisible().catch(() => false);
check('加载页可见', loadingVisible);
check('START 按钮可点', startVisible);
await page.screenshot({ path: `${OUT}/1-loading.jpg`, quality: 80, type: 'jpeg' });

// 2. 片头 → 设置页首屏
await page.goto(BASE + '?phase=cinema', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('#menu:not([hidden])', { timeout: 40000 });
await wait(600);
const menuPage = await page.locator('#menu').getAttribute('data-page');
check('设置页首屏', menuPage === 'navigation', 'page=' + menuPage);
await page.screenshot({ path: `${OUT}/2-menu.jpg`, quality: 80, type: 'jpeg' });

// 3. 整蛊直达 + 结局页
await page.goto(BASE + '?phase=prank&fast=1&to=2', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('#wasted', { timeout: 20000 }).catch(() => {});
const wasting = await page.locator('#wasted h2').first().textContent().catch(() => '');
check('结局页出现', !!wasting, wasting || 'no #wasted');
const cardBtn = await page.locator('[data-act="card"]').count();
check('分享卡按钮', cardBtn === 1);
const qrVisible = await page.locator('.share-qr .qr-img').isVisible().catch(() => false);
check('二维码区块', qrVisible);
await page.screenshot({ path: `${OUT}/3-ending.jpg`, quality: 80, type: 'jpeg' });

// 4. Studio：拖拽区与预设
await page.goto(BASE + 'studio.html', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('#dropzone', { timeout: 15000 });
const presetOptions = await page.locator('#preset-select option').count();
check('Studio 拖拽区', true);
check('主题预设有 4 项', presetOptions === 4, 'options=' + presetOptions);
await page.screenshot({ path: `${OUT}/4-studio.jpg`, quality: 80, type: 'jpeg' });

await browser.close();
if (fails.length) {
  console.log('\n失败项：\n- ' + fails.join('\n- '));
  process.exit(1);
}
console.log('\n全部通过。');

/* 外链巡检：读取 config.js，把 media.base + 相对路径拼成真实地址，逐个 HEAD 探测。
   用法：node scripts/check-links.mjs          全部检查，有失败则退出码 1
        node scripts/check-links.mjs --warn   只报告，不失败
*/
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
globalThis.window = globalThis.window || {};
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem: () => {}, removeItem: () => {} };
await import(pathToFileURL(join(root, 'config.js')).href);

const CFG = globalThis.window.PRANK_CONFIG || {};
const base = (CFG.media && CFG.media.base) || '';
const urls = new Set();
const walk = (node, key) => {
  if (typeof node === 'string') {
    if (/^https?:\/\//.test(node)) urls.add(node);
    else if (key !== 'base' && /^[/.]/.test(node) && base) urls.add(base.replace(/\/$/, '') + node);
    return;
  }
  if (Array.isArray(node)) return node.forEach((v) => walk(v, key));
  if (node && typeof node === 'object') Object.entries(node).forEach(([k, v]) => walk(v, k));
};
walk(CFG.media || {}, 'media');

for (const extra of [CFG.brand && CFG.brand.followUrl, (CFG.options && CFG.options.shareUrl) || ''].filter(Boolean)) {
  if (/^https?:\/\//.test(extra)) urls.add(extra);
}

const warnOnly = process.argv.includes('--warn');
const probe = async (url) => {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    let res = await fetch(url, { method: 'HEAD', signal: ctrl.signal, redirect: 'follow' });
    if (res.status === 405 || res.status === 501) {
      res = await fetch(url, { method: 'GET', headers: { Range: 'bytes=0-0' }, signal: ctrl.signal, redirect: 'follow' });
    }
    return { url, status: res.status, ok: res.status < 400 };
  } catch (err) {
    return { url, status: 0, ok: false, error: String((err && err.message) || err) };
  } finally {
    clearTimeout(timer);
  }
};

const results = await Promise.all([...urls].map(probe));
let bad = 0;
for (const r of results) {
  if (!r.ok) bad += 1;
  console.log(`${r.ok ? 'OK  ' : 'FAIL'} ${r.status || '-'} ${r.url}${r.error ? ' · ' + r.error : ''}`);
}
console.log(`\n共 ${results.length} 条，失败 ${bad} 条。`);
process.exit(bad && !warnOnly ? 1 : 0);

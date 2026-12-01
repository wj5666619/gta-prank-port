#!/usr/bin/env node
/**
 * 把站点地址从默认的 GitHub Pages 子路径，改成你自己的独立域名。
 *
 *   node scripts/set-site-url.mjs https://prank.example.com
 *   node scripts/set-site-url.mjs https://prank.example.com --dry
 *
 * 会改写：index.html 的 og:url / og:image / twitter:image / canonical、
 *        studio.html 的分享链接、robots.txt 的 Sitemap、sitemap.xml 的 loc、
 *        site.webmanifest 的 start_url/scope、README 里的演示地址，
 *        并写入 CNAME（GitHub Pages 认这个文件来绑定自定义域名）。
 *
 * 用完后记得把改动提交上去；GitHub 仓库 Settings → Pages → Custom domain
 * 里填同一个域名，并勾上 Enforce HTTPS。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

// 旧地址从 index.html 的 canonical 里读，换过几次域名也能继续用
const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const canonical = idx.match(/<link rel="canonical" href="([^"]+)"/);
const OLD = canonical ? new URL(canonical[1]).origin + new URL(canonical[1]).pathname.replace(/\/$/, '') : '';
if (!OLD) {
  console.error('index.html 里找不到 canonical，无法判断旧地址；请先手动确认。');
  process.exit(1);
}

const raw = process.argv[2];
const dry = process.argv.includes('--dry');
if (!raw) {
  console.error('用法: node scripts/set-site-url.mjs https://你的域名 [--dry]');
  process.exit(1);
}

let site;
try {
  site = new URL(raw);
} catch {
  console.error(`不是合法地址: ${raw}`);
  process.exit(1);
}
if (!/^https?:$/.test(site.protocol)) {
  console.error('只支持 http/https 地址');
  process.exit(1);
}
if (site.pathname !== '/' || site.search || site.hash) {
  console.error('只填协议加域名，不要带路径或参数，例如 https://prank.example.com');
  process.exit(1);
}

const origin = site.origin;
const host = site.host;

/** 只替换 URL 前缀，保留后面的路径 */
const swap = (text) => text.split(OLD).join(origin);

const targets = ['index.html', 'studio.html', 'robots.txt', 'sitemap.xml', 'site.webmanifest', 'README.md', 'README.en.md', 'docs/DEPLOY.md'];
let touched = 0;

for (const file of targets) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) continue;
  const before = fs.readFileSync(full, 'utf8');
  let after = swap(before);

  // manifest 的 start_url / scope 用相对路径 "/"，换域名不用改

  if (after !== before) {
    touched++;
    const changed = before.split('\n').length;
    if (!dry) fs.writeFileSync(full, after);
    console.log(`${dry ? '将改' : '已改'} ${file}${dry ? `（约 ${changed} 行）` : ''}`);
  }
}

const cname = path.join(ROOT, 'CNAME');
if (process.argv.includes('--no-cname')) {
  console.log('跳过 CNAME（部署到 Cloudflare Pages / Netlify 时不需要它）');
} else if (!dry) {
  fs.writeFileSync(cname, host + '\n');
  console.log(`已写 CNAME → ${host}`);
} else {
  console.log(`将写 CNAME → ${host}`);
}

console.log(`\n完成：站点地址 ${OLD} → ${origin}`);
if (touched === 0) console.log('（没有文件命中旧地址，请确认之前没有手动改过）');
console.log('下一步：git add -A && git commit -m "chore: 绑定自定义域名"，然后推送。');
console.log('DNS：GitHub Pages 指向 CNAME → <用户名>.github.io；Cloudflare Pages 在面板里加自定义域名即可。');

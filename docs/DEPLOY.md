# 部署与域名

站点地址：**https://www.enqwq.cc.cd/**（Cloudflare Pages，绑定 GitHub `wj5666619/gta-prank-port` 的 `main`，push 自动构建）。

换域名只需要一条命令：

```bash
node scripts/set-site-url.mjs https://你的域名        # 加 --no-cname 表示不写 CNAME（Pages / 自有服务器）
node scripts/set-site-url.mjs https://你的域名 --dry  # 先看要改哪些文件
```

它会用 `index.html` 当前的 `canonical` 当旧地址，改写 `og:url` / `og:image` / `twitter:image` / `canonical` / `robots.txt` / `sitemap.xml` / 中英文 README / 本文档。

---

## A. Cloudflare Pages（当前方案）

| 项 | 值 |
| --- | --- |
| 项目 | `gta-prank-port` |
| 生产地址 | https://www.enqwq.cc.cd/ （备用 https://gta-prank-port.pages.dev/） |
| 源 | GitHub `wj5666619/gta-prank-port` `main`，build 命令留空、输出目录 `/` |
| DNS | Cloudflare Zone `enqwq.cc.cd`（NS `fred/magali.ns.cloudflare.com`），记录 `CNAME www → gta-prank-port.pages.dev`，橙云代理 |
| 证书 | Google Trust Services `WE1`，CN `www.enqwq.cc.cd`，有效期至 2027-03-01 |
| 缓存/安全 | 根目录 `_headers` 生效：`assets/` 一年 immutable，HTML 与 `sw.js` 必须回源，附 `nosniff` / `X-Frame-Options` / `Referrer-Policy` / `Permissions-Policy` |

**加一个新域名**（域名在 Cloudflare 托管时）：

1. Pages 项目 → **自定义域** → 输入域名，按提示点「激活域」，Cloudflare 会自动建 `CNAME <域> → gta-prank-port.pages.dev`（橙云）。
2. 等状态变 `活动`、`SSL 已启用`（通常 1–2 分钟）。
3. 跑一遍 `node scripts/set-site-url.mjs https://该域名` 并推送，让 `canonical` / `og` / `sitemap` 对齐。

**域名不在 Cloudflare 托管时**：Pages 会给出 CNAME 目标，去域名商那边删掉 A/AAAA、加 `CNAME → gta-prank-port.pages.dev`；或者把整段子域的 NS 委托给 Cloudflare 分配的两个 NS（Cloudflare 概览页可见），激活后记录由 Cloudflare 自己管。

> Pages 直连仓库，所以推送即发布；`pages.yml`（GitHub Pages）已改为手动触发，只作镜像备用。

---

## B. 自己的服务器

```bash
git clone https://github.com/wj5666619/gta-prank-port.git /var/www/prank
```

Caddy（自动签证书）：

```caddyfile
prank.example.com {
  root * /var/www/prank
  file_server
  try_files {path} /404.html
  header /assets/* Cache-Control "public, max-age=31536000, immutable"
  header /* Cache-Control "public, max-age=0, must-revalidate"
}
```

Nginx：

```nginx
server {
  listen 443 ssl http2;
  server_name prank.example.com;
  root /var/www/prank;
  index index.html;

  location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
  location = /sw.js { add_header Cache-Control "public, max-age=0, must-revalidate"; }
  location / { try_files $uri $uri/ /404.html; }
}
```

纯静态，不需要 Node，也不需要反向代理到某个端口；`80/443` 放行、证书覆盖域名即可。

---

## C. GitHub Pages（备用）

1. 仓库 **Settings → Pages → Source: GitHub Actions**，手动跑一次 `pages` 工作流。
2. 自定义域名：先在 DNS 侧把 `CNAME <子域> → wj5666619.github.io` 生效，再跑 `node scripts/set-site-url.mjs https://你的域名`（**不带** `--no-cname`）生成 `CNAME` 并推送，最后在 Pages 设置里填域名、勾 Enforce HTTPS。

> 顺序必须是先改 DNS 再推 `CNAME`，反了会把 `*.github.io` 一起弄挂。

---

## 上线自检

```bash
curl -I https://www.enqwq.cc.cd/                        # 200 + text/html
curl -s https://www.enqwq.cc.cd/config.js | head -3     # 配置能取到
curl -I https://www.enqwq.cc.cd/assets/css/app.css      # immutable + nosniff
node scripts/smoke.mjs https://www.enqwq.cc.cd/         # 五段流程 + 暂停断言 + 同源断言
```

再手刷一次：加载页进度条走到底 → `READY TO START` → PLAY → 片头 → 七步设置 → 整蛊 → WASTED + 二维码。

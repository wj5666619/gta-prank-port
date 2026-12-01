# 部署与域名

站点地址已经统一改成 `https://minitoolbox.ipv64.de/`（`index.html` 的 `og:url` / `og:image` / `canonical`、`robots.txt`、`sitemap.xml`、`site.webmanifest`）。换别的域名只需一条命令：

```bash
node scripts/set-site-url.mjs https://你的域名      # 加 --no-cname 表示不写 CNAME
```

下面三条路选一条，**只选一条**，别让同一个域名同时绑两个地方。

---

## A. Cloudflare Pages（推荐，免服务器、免费 HTTPS）

1. Cloudflare 控制台 → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，授权后选 `gta-prank-port`。
2. 构建设置全留默认即可，因为这是纯静态仓库：
   - Framework preset：`None`
   - Build command：**留空**
   - Build output directory：`/`
3. **Custom domains** → 填 `minitoolbox.ipv64.de`。
   - 如果这个域名已在 Cloudflare 托管（NS 指向 Cloudflare），一键就会签好证书。
   - 如果域名还在 ipv64 的 DNS 里，需要在 ipv64 面板把这条记录的 NS/委托改成 Cloudflare，或者直接把整段子域 CNAME 到 Pages 给的 `<项目>.pages.dev`。
4. 仓库里的 `_headers` 会被 Cloudflare Pages 自动识别：`assets/` 长缓存、HTML 与 `sw.js` 回源、附基础安全头。`404.html` 也会被当成自定义 404 页。

> 这条路**不需要** `CNAME` 文件，也不需要 GitHub Pages 的工作流；`pages.yml` 可以不管它（继续给 `*.github.io` 兜底）。

---

## B. 自己的服务器（当前 `minitoolbox.ipv64.de` 解析到 `144.76.85.238`）

```bash
git clone https://github.com/wj5666619/gta-prank-port.git /var/www/prank
```

Caddy（最省事，自动签证书）：

```caddyfile
minitoolbox.ipv64.de {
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
  server_name minitoolbox.ipv64.de;
  root /var/www/prank;
  index index.html;

  location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
  location = /sw.js { add_header Cache-Control "public, max-age=0, must-revalidate"; }
  location / { try_files $uri $uri/ /404.html; }
}
```

要求：`80/443` 放行、证书覆盖这个域名（Caddy 自动，Nginx 用 `certbot`）。站点是纯静态，不需要 Node、不需要反向代理到 8099。

---

## C. GitHub Pages 自定义域名

1. 在 ipv64 的 DNS 面板把 `minitoolbox` 这条记录从 A `144.76.85.238` 改成：

   | 类型 | 名称 | 值 |
   | --- | --- | --- |
   | CNAME | `minitoolbox` | `wj5666619.github.io` |

2. 跑 `node scripts/set-site-url.mjs https://minitoolbox.ipv64.de`（**不带** `--no-cname`）生成 `CNAME`，推送。
3. 仓库 **Settings → Pages → Custom domain** 填 `minitoolbox.ipv64.de`，勾 **Enforce HTTPS**，等证书签发（通常几分钟）。

> 顺序很重要：**先改 DNS，再推 `CNAME`**。反过来的话 GitHub Pages 会立刻切到自定义域名，而解析还没生效，两边都打不开。

---

## 上线后自检

```bash
curl -I https://minitoolbox.ipv64.de/                     # 200 + text/html
curl -s https://minitoolbox.ipv64.de/config.js | head -3   # 配置能取到
node scripts/smoke.mjs https://minitoolbox.ipv64.de/      # 五段流程 + 暂停 + 同源断言
```

再手刷一次：加载页进度条走到底 → `READY TO START` → PLAY → 片头 → 七步设置 → 整蛊 → WASTED + 二维码。

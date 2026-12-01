# 部署与域名

站点地址已经统一改成 `https://minitoolbox.ipv64.de/`（`index.html` 的 `og:url` / `og:image` / `canonical`、`robots.txt`、`sitemap.xml`、`site.webmanifest`）。换别的域名只需一条命令：

```bash
node scripts/set-site-url.mjs https://你的域名      # 加 --no-cname 表示不写 CNAME
```

下面三条路选一条，**只选一条**，别让同一个域名同时绑两个地方。

---

## A. Cloudflare Pages（主站，已上线）

当前状态：

| 项 | 值 |
| --- | --- |
| Pages 项目 | `gta-prank-port` |
| 生产地址 | https://gta-prank-port.pages.dev/ |
| 源 | GitHub `wj5666619/gta-prank-port` 的 `main`，push 自动构建（build 命令留空、输出目录 `/`） |
| 自定义域名 | `minitoolbox.ipv64.de`，状态 `pending`，错误信息 `CNAME record not set` |

只剩 DNS 一步，二选一：

**A-a. 在 Cloudflare 激活这个子域（最省事）**
把 `minitoolbox.ipv64.de` 这个子域在 ipv64 的 NS 委托到 Cloudflare 给的两个 NS（Cloudflare 概览页可见）。激活后 Pages 会自动把 CNAME 记录建进 Zone，证书自动签。

**A-b. 直接在 ipv64 加一条 CNAME**
在 ipv64 的 DNS 面板删掉 `minitoolbox` / `www` / `*` 三条 AAAA，再加：

| 类型 | 名称 | 值 | TTL |
| --- | --- | --- | --- |
| CNAME | `minitoolbox` | `gta-prank-port.pages.dev` | 300 |

等 Pages 里域名状态从 `pending` 变 `active`（通常几分钟），再签发 Google Trust Services 证书。

> 想换项目名或换域名：`PATCH /accounts/{account}/pages/projects/gta-prank-port/domains` 删旧的加新的，或直接在面板里改。

### A1. 面板连仓库（最省事）

1. Cloudflare 控制台 → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，授权后选 `gta-prank-port`。
2. 构建设置全留默认即可，因为这是纯静态仓库：
   - Framework preset：`None`
   - Build command：**留空**
   - Build output directory：`/`
3. **Custom domains** → 填 `minitoolbox.ipv64.de`。

### A2. 直接上传（不想连仓库）

**Workers & Pages → Create → Pages → Upload assets**，把 Release 里的 `gta-prank-port-v1.0.0.zip` 解压后整目录拖进去（或直接上传 zip），项目名填 `gta-prank-port`。之后要更新，重新传一次即可。

### A3. GitHub Actions 部署（推荐长期用）

仓库带了 `.github/workflows/cloudflare-pages.yml`，手动触发、不会因为缺密钥把每次 push 弄红：

1. Cloudflare → **My Profile → API Tokens → Create Token**，权限给 `Cloudflare Pages: Edit`，复制 token。
2. Cloudflare 控制台首页右侧或 URL 里可以看到 **Account ID**。
3. 仓库 **Settings → Secrets and variables → Actions** 加两个 Secret：
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
4. **Actions → Deploy to Cloudflare Pages → Run workflow**（项目名默认 `gta-prank-port`，分支 `main`）。

### 自定义域与 DNS

- 如果这个域名已经**激活**在 Cloudflare（NS 已指向 Cloudflare），Custom domains 里填上就会自动签证书，缺的 DNS 记录由 Cloudflare 自己建。
- 如果域名还在 ipv64 的 DNS（`dig` 结果与 Cloudflare 面板不一致，就是这种情况），Pages 会告诉你要加的 CNAME 目标（形如 `<项目>.pages.dev`），这时去 ipv64 面板：删掉 `minitoolbox` / `www` / `*` 的 AAAA，加一条 `CNAME minitoolbox → <项目>.pages.dev`，等验证通过即可。

> 这条路**不需要** `CNAME` 文件，也不需要 GitHub Pages 的工作流；`pages.yml` 可以留着给 `*.github.io` 兜底。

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

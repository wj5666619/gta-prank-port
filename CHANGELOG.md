# Changelog

版本号遵循 [SemVer](https://semver.org/lang/zh-CN/)；只发静态站点，所以打 tag 即视为一次发布。

## [1.3.0] — 2026-12-02

再加一个零素材玩法，并把“安静地整蛊”补齐。

- **新类型 `queue`**：位次从 `start` 往下走，到 `bumpAt` 时被插队弹回 1.55 倍，配 `QUEUE REBUILT · PRIORITY PASS REQUIRED`；`rate / bumpedTo / bumpedNote` 可调，Studio 类型下拉已加「排队中」。
- **`?mute=1`**：静音开场（`?mute=0` 强制有声），不改本机记住的静音状态，适合教室和办公室。
- **切后台自动暂停**：`visibilitychange` 时暂停整蛊段里正在播的视频/音频，回来只恢复被自动暂停的，不覆盖观众手动按的暂停。
- 版本号升 `20261202e`，Service Worker 缓存名升 `prank-port-v7`。
- Smoke 增加排队类型与 `?mute=1` 断言。

## [1.2.0] — 2026-12-02

整蛊段新增一个不用素材的玩法，补上弱网与无障碍降级，分享卡可换配色。

- **新类型 `download`**：假下载进度条爬到 `stallAt`（默认 99.9%）卡住，配 `CONNECTION LOST`，`RETRY` 可重演；`duration` 到点自动进下一段，比黑屏稳、比纯字卡有戏。Studio 类型下拉已加「假下载」，可调 `stallAt`。
- **省流模式**：`?lite=1`，浏览器开了省流或处在 2G 时自动生效，跳过加载页与封面的大视频，`?lite=0` 强制关。
- **减少动态**：`?motion=0` 与系统「减少动态效果」同等生效，关掉加载页换焦点、glitch 和大部分入场动画；另补 `.reduced` 样式块。
- **分享卡配色**：`ending.card = { bg: [三色], accent, accent2, footer }`，能换背景渐变、字标渐变与底部落款；默认紫粉不变。
- 版本号升 `20261202d`，Service Worker 缓存名升 `prank-port-v6`。
- Smoke 增加假下载断言（`.prank-download` 与进度条存在）。

## [1.1.0] — 2026-12-02

功能更新：补上主机式输入与更顺的分享链路，前段画面不变。

- **手柄支持**：原生 Gamepad API 轮询（零依赖），`A` 确认、`B` 返回、十字键或左摇杆导航；接上/断开都有提示。`options.gamepad: false` 可关。
- **快捷键表**：任意界面按 `?` 弹出，列出 `Enter/Space`、`Esc`、`←/→`、`M`、`X/A`、`F` 与手柄映射；`options.helpKeys: false` 可关。`F` 是新加的全屏快捷键。
- **封面视频**：`cover.video` 可把静态 key art 换成静音循环 mp4，加载失败自动回落到 `cover.art`；Studio 的「封面视频（可选）」支持本地选片并导出。
- **系统分享**：结局 `SHARE` 在支持 `navigator.share` 的设备上直接拉起系统分享面板，不支持时回落 X 网页分享；二维码与 `COPY LINK` 不变。
- 版本号升 `20261202c`（CSS / JS / 封面 / 视频全带），Service Worker 缓存名升 `prank-port-v5`，避免发版后继续吃旧脚本。
- `?` 同时接受 `Shift+/` 的底层键值（Playwright / 部分键盘布局），Smoke 里能直接断言快捷键表。

## [1.0.2] — 2026-12-01

官网与仓库内容补齐，站点功能与画面不变。

- 新增站内说明页 `about.html`（玩法、可改项、页面索引、素材与版权、FAQ、联系方式），带独立 canonical / og / twitter 卡，已进 `sitemap.xml`。
- 新增 `SECURITY.md`（私密报告渠道、已知风险表、支持范围）与 `.github/ISSUE_TEMPLATE/config.yml`（关掉空白 Issue，把说明页 / 部署文档 / 群 / 安全报告摆到入口）。
- `LICENSE-ASSETS.md` 重写为四张清单（代码 MIT / 自制 CC0 / 沿用参考站画面 / 第三方库），修掉加载插画此前"既算 CC0 又算沿用画面"的自相矛盾。
- README 补「项目信息」「文档索引」「常见问题」三节，同步封面 1920×1080、`loading.mp4` 3.0 MB、全站 10.9 MB 等真实数字；目录树补 `about.html`、`sw.js`、`scripts/`、`vendor/zip`、`.github/`。
- README.en 与中文版对齐：项目信息表、四张实拍截图、文档索引与 FAQ，徽章补 `Smoke` 与版本号，演示徽章指向 `www.enqwq.cc.cd`。
- `CONTRIBUTING.md` 增加安全与咨询渠道。

## [1.0.1] — 2026-12-01

上线后整体巡检的修正：所有页面与素材在自定义域 `www.enqwq.cc.cd` 上逐文件比对齐全，本次只补细节。

- 封面 key art 从 1600×900 换成参考站同尺寸 1920×1080（1080p 全屏不再被拉伸 1.2×），体积 409 KB。
- `loading.mp4` 换成参考站 411 kbps 版本（原先是 309 kbps 的轻量版），片头清晰度与参考站一致。
- 补根目录 `favicon.ico`（16/32/48 三种尺寸，5.9 KB），直接请求 `/favicon.ico` 不再 404。
- 设置页 `?phase=menu` 时收起底部 HUD（计数 / Share on X / JOIN TELEGRAM），`CONTINUE` 不再和页脚撞在一起；参考站在设置流程里也是不显示页脚的。
- 法律页底部的 `SELECT` 按钮改成和键盘 `Enter` 同样的语义：先选中当前条目，选满两条再进 `Terms`（原先鼠标点它没有任何反馈）。

## [1.0.0] — 2026-12-01

首个完整版本：一个纯静态、零依赖、零第三方请求的假 3A 启动器整蛊模板。

### 前段（复刻）

- 加载页：假加载阶段日志、6px 进度条、`READY TO START`（36% 解锁，与参考站一致）、12s 换焦点的 4K→720p 自托管视频。
- 封面：key art + `PLAY PRANK`、页脚 `Share on X` / `JOIN TELEGRAM` 键帽、假访客计数。
- 片头：`studio.mp4`（15s）→ `opening.mp4`（0–39s，37s 切 PRESENTS），四段视频重压到 720p / 30fps，总计 5.8 MB。
- 七步首次设置页：navigation / type / subtitles / brightness / finish / legal / terms，支持方向键、`Enter`、`Esc`，`R` 复位亮度，Photosensitivity 5 秒倒计时；背景 scenery 按同一组元素名与坐标自绘，不引用参考站 CSS。

### 尾段（自定义）

- `prank.items` 支持 `text` / `image` / `video` / `audio` / `embed`，可配 `duration`、`caption`、`loop`、`keepMuted`、`fallbackTitle/Body`（素材缺失时退化成字卡，不黑屏）。
- `ending.title`、`ending.links`、`SAVE SHARE CARD`（canvas 1200×630）、本地二维码（MIT 库在仓库里算 SVG，不请求第三方）。
- 出厂内容为 Rickroll 位：`rickroll.mp4` + 同名 `rickroll.webm`（VP9/Opus，开源 Chromium 也能播）+ 9:16 竖版，全部由本项目生成（CC0 占位），同名覆盖即可换成自己的剪辑。

### 音效

- `assets/js/sfx.js` 用 WebAudio 实时合成 13 条 UI cue 与 3 套底音，仓库内零音频文件；`M` 静音、状态存 `localStorage`，整蛊段有声时底音自动 duck。
- 想用自己的声音：`sound.files` 填 cue → WAV 地址即可逐条覆盖。

### 工程

- **Studio**：可视化改文案/素材/时长，主题预设（office / campus / couple）、拖拽上传、预览、下载 `config.js`、**导出 ZIP**（`fflate` 打包配置 + 已拖入素材，只带仍被引用的文件）。
- **PWA**：`sw.js` 缓存首屏；带 `?v=` 的请求网络优先，发版后不会卡在旧代码（v1.0.0 修）。
- **CI**：`pages.yml` 发布、`smoke.yml`（Playwright 五段 + 暂停断言 + 全站同源断言）、`link-check.yml`（每周 + 配置改动时巡检外链）。
- **细节**：`sitemap.xml` / `robots.txt` / `404.html`、微信内打开提示、`prefers-reduced-motion`、字体 base64 内嵌、整蛊段迷你控制条（暂停/继续 + 可拖进度 + 空格/`→` 快捷键，且与卡死看门狗互不干扰）。
- **移动端**：竖屏弹 `ROTATE TO LANDSCAPE`（可「仍然竖屏继续」，记在 `localStorage`，`?rotate=0` 直接跳过）；横屏按 `min(宽,高)` 等比缩放整套 1920×1080 画布，不再被裁。
- **自定义域名**：`scripts/set-site-url.mjs` 一条命令改完 `og:url`/`canonical`/`sitemap`/`robots`/`manifest`/README 并写 `CNAME`。

### 文档与合规

- 中文 `README.md` + 英文 `README.en.md`、`DISCLAIMER.md`、`CONTRIBUTING.md`、`CODE_OF_CONDUCT.md`、Issue / PR 模板。
- 双许可：代码 MIT，自制素材 CC0；沿用的参考站画面（四段前段视频 + 封面）单独标注、不纳入 CC0，商用前请替换。

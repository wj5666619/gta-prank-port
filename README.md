# Prank Port · 假 3A 启动器整蛊模板

[![在线演示](https://img.shields.io/badge/demo-live-brightgreen?style=flat-square)](https://www.enqwq.cc.cd/)
[![GitHub Pages](https://github.com/wj5666619/gta-prank-port/actions/workflows/pages.yml/badge.svg)](https://github.com/wj5666619/gta-prank-port/actions/workflows/pages.yml)
[![Smoke](https://github.com/wj5666619/gta-prank-port/actions/workflows/smoke.yml/badge.svg)](https://github.com/wj5666619/gta-prank-port/actions/workflows/smoke.yml)
[![Link Check](https://github.com/wj5666619/gta-prank-port/actions/workflows/link-check.yml/badge.svg)](https://github.com/wj5666619/gta-prank-port/actions/workflows/link-check.yml)
[![Version](https://img.shields.io/badge/version-1.3.0-informational?style=flat-square)](CHANGELOG.md)
[![Stars](https://img.shields.io/github/stars/wj5666619/gta-prank-port?style=flat-square)](https://github.com/wj5666619/gta-prank-port/stargazers)
[![License: MIT](https://img.shields.io/badge/code-MIT-blue?style=flat-square)](LICENSE)
[![Assets: CC0](https://img.shields.io/badge/assets-CC0-lightgrey?style=flat-square)](LICENSE-ASSETS.md)
[![Telegram](https://img.shields.io/badge/Telegram-join-2CA5E0?style=flat-square&logo=telegram)](https://t.me/wj5666619gta)
> 线上演示：https://www.enqwq.cc.cd/
>
> 项目交流群（Telegram）：https://t.me/wj5666619gta
>
> English: [README.en.md](README.en.md) · 版本记录：[CHANGELOG.md](CHANGELOG.md)

一个纯静态、零依赖、**零外链**的整蛊网站模板：**前段（加载页 / 封面 / 片头 / 七步首次设置页）使用与参考站同一批画面素材、并按量出的数值复刻版式；尾段（整蛊内容）完全由你的图片、视频、音频和文字卡驱动。** 全流程带一套 WebAudio 实时合成的音效层，仓库里没有任何音频文件；结局二维码由仓库内置的 MIT 库本地生成，断网也能扫。

## 项目信息

| 项 | 值 |
| --- | --- |
| 在线演示 | https://www.enqwq.cc.cd/ （Cloudflare Pages，绑定本仓库 `main`，push 自动发布） |
| 项目说明页 | https://www.enqwq.cc.cd/about |
| 仓库 | https://github.com/wj5666619/gta-prank-port |
| 版本 | `v1.3.0`，改动见 [`CHANGELOG.md`](CHANGELOG.md)，压缩包见 [Releases](https://github.com/wj5666619/gta-prank-port/releases) |
| 技术栈 | 纯 HTML/CSS/JS，无框架、无包管理器、无构建步骤 |
| 首屏体积 | HTML + CSS + JS 原始 231 KB（字体 base64 内嵌，gzip 后约 90 KB）；前段视频按需加载，全站素材合计 10.9 MB |
| 浏览器 | Chrome / Edge / Safari 15+ / Firefox 100+；iOS 需横屏 |
| 依赖 | 运行时零依赖；仓库内自带二维码、ZIP 两个 MIT 库 |
| 许可 | 代码 MIT，自制素材 CC0，参考站画面不在授权范围内（见 [`LICENSE-ASSETS.md`](LICENSE-ASSETS.md)） |
| 交流 | Telegram 项目群 https://t.me/wj5666619gta |

> **复刻边界**：加载页、封面动态标题、PLAY 后的 studio 与片头四段视频已按参考站同码率转存成 720p / 30fps、自托管在 `assets/media/cinema/`（总计 6.6MB，片头只保留 0–39s），字标 `logo.svg`、亮度校准图 `calibration.svg` 是仓库自制文件，封面 key art 沿用参考站画面（版权见 `LICENSE-ASSETS.md`）。版式、字号、间距、动画节奏按页面量出的数值还原。整蛊段和结局不抄内容，只借用同样的排版语言——图片、视频、音频、字卡都是你自己的。
>
> 片头按参考站节奏只走前 39 秒（37s 切 PRESENTS 字幕场、39s 收片），不会播完那段 4 分钟的主档。
>
> 片头之前插了一段**七步首次设置页**（navigation / type / subtitles / brightness / finish / legal / terms），文案、结构、键盘提示与参考站一致；选项结果只记在本地（`localStorage`），不改任何画面参数——它只是整蛊的一部分。不想要这段，地址加 `?nosetup=1` 即可跳过。

默认的尾段就是 Rickroll：`assets/media/rickroll.mp4` + 一张 `RICKROLLED` 字卡。仓库自带一段 **8 秒原创占位片**（代码绘制的 80s 合成器风格字卡动画 + 程序合成的原创音轨，1280×720 / H.264 + AAC，CC0 可自由分发），开箱就能跑；换成你自己的二创剪辑时同名覆盖即可（见 [`assets/media/README.md`](assets/media/README.md)），文件缺失时仍会自动退化成文字卡，不会黑屏。

浏览器打开就是这张脸 —— 加载视频 + 左上角字标 + 假加载阶段 + 6px 进度条 + `READY TO START`：

![加载页](docs/shot-loading.jpg)

加载完给你一张封面，中间一个 `PLAY`，两边写着"反向工程的浏览器移植版"和"与 Rockstar 无关"：

![封面](docs/shot-cover.jpg)

按下 PLAY 先播参考站同一段片头视频（studio → opening），页脚的 Share on X、FOLLOW 和假访客数同时亮起：

![片头](docs/shot-cinema.jpg)

studio 播完会弹出复刻的七步设置页——选完才真正开片：

![设置页](docs/shot-menu.jpg)


然后 —— 到你自己的整蛊内容：

![整蛊内容](docs/shot-prank.jpg)

最后落到可换标题的结局页：

![结局](docs/shot-ending.jpg)

六屏连播（加载 → 封面 → 片头 → 设置页 → 整蛊 → 结局）：

![全流程演示](docs/demo.gif)

想改什么，用 `studio.html` 图形化编辑，改完导出 `config.js`：

![Studio](docs/shot-studio.jpg)

站上还有一页项目说明 [`/about.html`](https://www.enqwq.cc.cd/about)：玩法、能改什么、素材来源与版权边界一次讲完，适合直接发给被整蛊的人看。

音效不用准备任何素材，默认就是实时合成的；`studio.html` 里可以逐条试听、调音量、换成自己的 WAV：

![音效面板](docs/shot-sound.jpg)

键盘和手柄都能走完整条链路：`?` 随时弹出快捷键表，手柄 `A / B` 确认与返回，封面也可以换成循环视频（`cover.video`）。

---

## 快速开始

```bash
# 方式一：直接双击 index.html（字体已内嵌，file:// 下也能正常显示）
# 方式二：本地静态服务器（推荐，预览/分享更接近线上）
python -m http.server 8080
# 然后打开 http://localhost:8080
```

改内容有三种方式，从轻到重：

1. 直接编辑根目录 `config.js`，刷新页面。
2. 打开 `studio.html`，可视化改文案/素材/时长，点「预览」看效果，点「下载 config.js」导出文件替换。
3. 把图片视频丢进 `assets/media/`，在配置里写相对路径。

---

## 目录结构

```
prank-port/
├── index.html              # 启动流程（加载 → 封面 → 过场 → 整蛊 → 结局）
├── studio.html             # 配置编辑器
├── about.html              # 项目说明页（玩法 / 素材来源 / 常见问题）
├── 404.html                # 未命中时自动回启动器
├── config.js               # 唯一配置入口
├── sw.js                   # Service Worker（离线 + 版本切换）
├── site.webmanifest        # PWA 清单
├── _headers                # Cloudflare Pages 长缓存与安全头
├── assets/
│   ├── css/
│   │   ├── app.css         # 复刻外壳 + 整蛊舞台 + 结局
│   │   ├── setup.css       # 七步首次设置页（#menu）
│   │   ├── fonts.css       # Barlow Condensed / Kumbh Sans（base64 内嵌）
│   │   └── studio.css
│   ├── js/
│   │   ├── launch.js       # 流程状态机
│   │   ├── setup.js        # 设置页（7 步、键盘/鼠标、localStorage）
│   │   ├── sfx.js          # 音效层（WebAudio 实时合成，无音频文件）
│   │   └── studio.js       # 编辑器逻辑（含拖拽、ZIP 导出）
│   ├── fonts/              # 字体源文件（保留，方便替换）
│   ├── img/                # 字标 / 封面 / 加载图 / 校准图 / 图标全套 / og-cover
│   ├── vendor/qr/          # 本地二维码库（MIT，qrcode-generator 1.4.4）
│   ├── vendor/zip/         # 本地 ZIP 库（MIT，fflate 0.8.2）
│   └── media/
│       ├── cinema/         # 前段四段视频（720p，见 LICENSE-ASSETS）
│       ├── rickroll.*      # 原创占位整蛊片（mp4 / webm / 竖版 / mp3）
│       └── README.md       # 放你自己的整蛊素材
├── docs/                   # 部署说明与 README 截图
│   ├── DEPLOY.md           # Cloudflare Pages / 自有服务器 / GitHub Pages
│   └── shot-*.jpg, demo.gif
├── scripts/                # 发版与巡检脚本（node，构建不需要）
│   ├── set-site-url.mjs    # 一条命令换域名
│   ├── smoke.mjs           # 五段流程 + 同源断言
│   └── check-links.mjs     # 外链巡检
└── .github/
    ├── workflows/          # smoke / link-check / pages / cloudflare-pages
    ├── ISSUE_TEMPLATE/     # Bug 与功能建议表单
    └── pull_request_template.md
```

---

## 快捷键与手柄

不想用鼠标也能走完整条链路。`?` 随时弹出这张表，`config.options.helpKeys` 可关。

| 输入 | 作用 |
| --- | --- |
| `Enter` / `Space` | 确认、开始、暂停/继续当前整蛊视频 |
| `Esc` | 返回上一步；整蛊段跳过当前内容 |
| `←` / `→` | 设置页切选项；整蛊视频里拖动进度 |
| `M` | 静音开关（记住本机选择） |
| `X` / `A` | 打开页脚分享 / 关注链接 |
| `F` | 全屏切换 |
| `?` | 快捷键表 |

接上手柄（Xbox / DualShock / Switch Pro 都行）会自动识别并提示：`A` 确认、`B` 返回、十字键或左摇杆导航；`options.gamepad: false` 可关。实现是原生 Gamepad API 轮询，没有引入任何库，手柄断开也会提示。

---

## 配置速查

### `brand` 文案与署名

| 字段 | 作用 | 默认 |
| --- | --- | --- |
| `title` | 浏览器标题 | `Prank Port` |
| `line1 / line2` | 左上角字标两行 | `Prank` / `PORT` |
| `portNote` | 启动条左侧小字 | `Reverse-engineered browser port` |
| `playLabel` | 封面主按钮 | `PLAY PRANK` |
| `affiliation` | 右下角免责小字 | `Unaffiliated with Rockstar Games` |
| `followLabel / followUrl` | 页脚 handle 文案与链接 | `JOIN TELEGRAM` + 项目群 |
| `countLabel` | 假访客计数标签 | `PRANK'S COUNT` |

### `media` 前段素材（全部自托管，零外链）

四段视频重压到 720p / 30fps 放在 `assets/media/cinema/`，字标、封面、校准图都在 `assets/img/`，仓库自带、离线可跑：

| 字段 | 用途 | 默认 |
| --- | --- | --- |
| `loading` | 加载页全屏视频 | `assets/media/cinema/loading.mp4?v=…`（3.0MB，与参考站同码率） |
| `title` | 封面上的动态标题层 | `assets/media/cinema/title.mp4`（0.35MB） |
| `film.studio` | PLAY 之后第一段 | `assets/media/cinema/studio.mp4`（2.6MB，15.2s） |
| `film.opening` | 片头（只留前 `openingStop` 秒） | `assets/media/cinema/opening.mp4`（0.66MB，39s） |
| `openingStop` | 收片时间点，对齐参考站 37s 切场、39s 收片 | `39` |
| `poster` | 视频首帧海报（弱网先出图） | `assets/img/loading-1.jpg` |
| `logo` / `cover` | 左上角字标（自制） / 封面 key art（1920×1080，沿用参考站画面） | `assets/img/logo.svg` / `cover.jpg?v=…` |
| `localPoster` / `localCover` | 兜底图（保留字段，默认与上面一致） | `assets/img/loading-1.jpg` / `cover.jpg` |

想整段替换成自己的片子，直接把同名 mp4 丢进 `assets/media/cinema/`，或在 `config.js` 里改成任意相对/绝对地址。

### `cover` 封面

| 字段 | 作用 | 默认 |
| --- | --- | --- |
| `art` | 静态 key art，也是 `media.cover` 加载失败时的兜底 | `assets/img/cover.jpg` |
| `video` | 可选：用静音循环视频替代静态图；加载失败自动回落到 `art` | 空 |

`cover.video` 适合放一段 8–15 秒的城市空镜或标题动效，1080p 以内、不带音轨最省流量。Studio 的「封面视频（可选）」一栏可以本地选片后导出。

### `setup` 首次设置页

| 字段 | 说明 | 默认 |
| --- | --- | --- |
| `enabled` | 是否在 studio 播完后弹出七步设置页 | `true` |
| `remember` | 把选项结果存进 `localStorage`（键 `prankPort:setup`） | `true` |

七步依次是 `navigation / type / subtitles / brightness / finish / legal / terms`，全部支持方向键、`Enter`、`Esc`；亮度页 `R` 恢复默认 15，legal 的 Photosensitivity 一行有 5 秒倒计时才能继续。这些选项目前**只记录、不改画面**——保留它的意义是整蛊链路和参考站一致。

### `loading` 加载页

| 字段 | 说明 |
| --- | --- |
| `art[]` | 断网兜底用的加载插画，自动轮播 + 缓慢推近（16:9，≤2000px 宽） |
| `focus` | 裁切焦点，默认 `65%`；`media.loading` 生效时改由视频按 12s 换焦点 |
| `duration` | 进度跑满所需秒数，默认 16 |
| `readyAt` | 到多少 % 就允许提前 `Start`，默认 36（复刻参考站行为） |
| `stages[]` | 左下角假加载阶段文案，循环播放 |

### `cinema` 过场字卡

只在前段视频加载失败时作为降级使用：`{ type:'text', title, subtitle, duration }` 数组，`title` 里可用 `{brand}` 占位。

### `prank` 整蛊内容

```js
prank: {
  bgm: 'assets/media/bgm.mp3',   // 可留空
  bgmVolume: 0.8,
  items: [
    { type: 'text',  title: 'GOTCHA', body: '……', duration: 3 },
    { type: 'image', src: 'assets/media/cat.jpg', caption: '字幕', duration: 4 },
    { type: 'video', src: 'assets/media/rickroll.mp4', loop: false }, // 不写 duration = 等播完
    { type: 'audio', src: 'assets/media/laugh.mp3', title: '听', duration: 5 },
    { type: 'embed', src: 'https://…' },
    { type: 'download', title: 'PRELOAD', duration: 14, stallAt: 99.9 },
    { type: 'queue', title: 'SESSION QUEUE', duration: 14, start: 1284004 },
  ],
}
```

| 字段 | 适用 | 说明 |
| --- | --- | --- |
| `type` | 全部 | `text` / `image` / `video` / `audio` / `embed` / `download` / `queue` |
| `src` | image、video、audio、embed | 相对路径或 `https://` 外链 |
| `title / body` | text、audio | 大字标题与说明 |
| `caption` | image、video | 左下角字幕 |
| `duration` | 全部 | 停留秒数；视频留空则播完自动前进 |
| `loop` | video、audio | 循环播放 |
| `keepMuted` | video | 强制静音（避免浏览器拦截） |
| `fallbackTitle / fallbackBody` | image、video | 素材 404 或解码失败时显示的文字卡，避免黑屏 |

出厂默认只放两段：`assets/media/rickroll.mp4`（等播完自动前进）+ 一张 `RICKROLLED` 字卡。仓库已带一段 8 秒原创占位（见上），替换成你自己的剪辑时同名覆盖即可；文件缺失时会显示 `fallbackTitle / fallbackBody` 的那张卡，不会出现黑屏或白屏。

`download` 是内置的“假下载”类型，不需要任何素材：进度条爬到 `stallAt`（默认 99.9%）就卡住，配一句 `CONNECTION LOST`，`RETRY` 可以再演一遍，播完 `duration` 秒自动进下一段。字段：`title / body / note / stalledNote / speed / duration / stallAt`。

`queue` 是内置的“排队中”类型，也不需要素材：位次从 `start`（默认 1284004）按 `rate`（默认 180 位/秒）往下走，走到 `bumpAt`（默认 62%）那一刻被“插队”弹回 1.55 倍，配一句 `QUEUE REBUILT · PRIORITY PASS REQUIRED`，比单纯卡住更损。字段：`title / body / label / start / rate / bumpAt / bumpedTo / note / bumpedNote / duration`。

### `ending` 结局与 `options`

`ending.title` 默认 `WASTED`，可改成 `PRANKED` / `GG` 等；`options` 控制默认静音、20:9 画框留白、假访客数显示、分享链接、手柄（`gamepad`）与快捷键表（`helpKeys`）。

结局的 `SHARE` 按钮在支持 `navigator.share` 的设备上直接拉起系统分享面板（手机发给微信/Telegram 好友更顺），桌面或不支持时回落到 X 的网页分享；旁边的二维码和 `COPY LINK` 始终可用。

分享卡可以换配色：`ending.card = { bg: ['#0d1b2a','#14283c','#07111c'], accent: '#59e6ff', accent2: '#ff4fd8', footer: '…' }`，`bg` 是三段渐变、`accent / accent2` 是字标渐变起止，`footer` 是底部那行免责小字。

### `sound` 音效

全流程声音由 `assets/js/sfx.js` 用 WebAudio 实时合成，仓库里没有一个音频文件，所以不牵扯任何素材授权；想换成自己的声音，填 `sound.files` 的同名地址即可覆盖。

| 字段 | 说明 | 默认 |
| --- | --- | --- |
| `enabled` | 总开关 | `true` |
| `master` | 总音量 0–1 | `0.85` |
| `ui` | 界面音效音量 | `0.7` |
| `beds` | 环境底音音量 | `0.55` |
| `loadingBed` | 加载页底音：`boot` / `none` | `boot` |
| `menuBed` | 封面与过场底音：`pad` / `none` | `pad` |
| `files` | cue → 音频地址，覆盖合成音 | 空 |
| `volumes` | 例 `{ confirm: 0.8 }`，单条音量 | 空 |

触发点（cue 命名与参考站的 UI 音一一对应）：

| cue | 什么时候响 |
| --- | --- |
| `ready` | 进度到 `readyAt`，`READY TO START` 亮起 |
| `confirm` | 点 START / PLAY / 页脚链接 |
| `whoosh` | 加载→封面、PLAY→过场、过场→整蛊 |
| `sting` / `glitch` | 第一张字卡、第一段整蛊内容 |
| `tab` | 字卡切换、文字卡与网页段 |
| `option` / `adjust` | 图片与视频段 / 音频段与全屏 |
| `down` | Esc 跳过当前段 |
| `impact` | 落到 WASTED |
| `up` | 悬停按钮、页脚链接 |
| `tick` | 预留节拍音，默认不触发 |

换成自己的音效：

```js
sound: {
  enabled: true,
  files: {
    confirm: 'assets/media/ui/confirm.wav',
    impact: 'assets/media/ui/boom.wav',
  },
  volumes: { confirm: 0.8 },
}
```

- 文件放 `assets/media/ui/`，按 cue 同名对应；没填的回落到合成音。
- 建议 44.1kHz 单声道 WAV、单条 ≤ 200KB；`file://` 下浏览器会拦本地 `fetch`，试听请走本地服务器或线上环境。
- **浏览器要求先有用户手势才能出声**：第一次点击/按键解锁音频后，加载页低频轰鸣才开始。页面上刻意不放任何额外控件——前段要和参考站一模一样，所以没有喇叭按钮；不想听就按 `M`（整蛊段右上角另有静音键）。
- 静音状态记在 `localStorage`（`prankPort:muted`），重播、刷新都保持；`options.muted` 只管默认值。
- 整蛊段的 `prank.bgm` 或视频/音频一开始播，底音会自动 duck 压低，避免两层声音打架。

---

## 复刻对照

外壳的每一个关键数值都是按参考站点量出来的，方便你继续微调：

| 元素 | 取值 |
| --- | --- |
| 画框比例 | `width: min(100%, 100dvh*20/9)` / `height: min(100%, 100vw*2/3)` |
| 加载底色 | `#29273c`，页面底色 `#15101c`，画框底色 `#211f2a` |
| 进度条 | 底部齐平，高 6px，`#ffffff30` 槽 + 白色 `scaleX` |
| `READY TO START` | `left: 36%`，贴在进度条上方，`column-reverse` 小三角 |
| 启动条 | `linear-gradient(to top, #120a19c7, transparent 165px)`，基线 43px |
| PLAY 按钮 | 水平中心 `47.6%`，`font: 500 28px/1`，`padding 14px 24px`，`gap 15px`，`2px #fff8` 边框 |
| 页脚快捷键 | `Share on X` 后跟 `X` 键帽、`FOLLOW` 后跟 `A` 键帽（`31×28`、2px 黑边），`X` / `A` 直接触发 |
| 全屏键 | 按参考站的做法只在 `pointer: coarse` 显示，右上 44px |
| 左上字标 | 参考站原图 `download-logo.png`（`clamp(86px,12vw,210px)`，`translate(-.586%,-12.4%)`，无旋转） |
| 加载页视频 | `object-fit: cover`、`object-position: var(--focus) 5%`，`--focus` 按 12s 在 65/59/45/41/65% 循环 |
| 封面 | `cover.webp` 垫底 + `title.mp4` 叠放（4.06s，播完隐藏），DOM 顺序决定层级 |
| 片头 | `studio.mp4`（15.17s）→ `opening.mp4` 0→39s（37s 切 PRESENTS、39s 收片） |
| 设置页 | 1920×1080 画布按画框宽度等比缩放居中；标题 `top: 444px`、`font: 500 68px/80px`，choices `top: 539px`、`612×72`，箭头 34px 圆、`#302035e6`，dots `top: 606px`，minimap `left: 30px; bottom: 75px; 344×202`，动作条 `right: 38px; bottom: 23px` |
| 字体 | Barlow Condensed 500（`size-adjust: 115.7%`）+ Kumbh Sans 可变字重 |
| 描边质感 | 关键小字统一 `-webkit-text-stroke: .12em #000` |
| 页脚 | 左侧假访客数 `-webkit-text-stroke: .13em #000`，右侧 Share on X / FOLLOW |

---

## 与参考站的已知差异

为了不把整蛊项目变成"另一个网站的原样拷贝"，下面几处是有意简化的，其余画面与节奏对齐：

| 位置 | 参考站 | 本项目 |
| --- | --- | --- |
| 设置页背景 | `scenery.css` 95KB 纯 CSS 画的室外插画（pool / boulevard / waterway） | 按同一组元素名与像素坐标自绘的 CSS 插画（泳池：池砖/水面线/钢梯/浮鸭三体+双层阴影；林荫道：楼体轮廓/亮窗/石材/竖鳍），不引用对方 CSS 文件 |
| 片头长度 | 完整 4 分钟主档 | 只播 0–39s（37s 切 PRESENTS、39s 收片），避免几百 MB 空转 |
| `wasted` 收尾 | 独立的 `wasted.mp4` | 自绘的 `WASTED` 结局页，带重播/分享/自定义出口 |
| 整蛊内容 | 站点自带 | 完全由你的 `prank.items` 决定（默认 Rickroll 位） |
| 设置项生效 | 真的改按键、字幕、亮度 | 只记录选项，不改画面（这是整蛊模板，不是游戏） |

> 参考站当前版本已不再出现 `Pass it on` / `Y` 提示（线上 HTML 匹配 0 次），页脚只剩 `Share on X`；本项目不虚构这个交互，分享仍走页脚 `X` 键 + 结局页分享卡。

---

## 部署到 GitHub Pages

1. 新建仓库，把整个目录推到 `main`。
2. 仓库 **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `/`**。
3. 等一分钟，`https://<用户名>.github.io/<仓库名>/` 就是你的整蛊站。

仓库里同时带了 `.github/workflows/pages.yml`，如果你更习惯 Actions 部署，把 Pages 的来源改成 **GitHub Actions** 即可。

想换成自己的域名（Cloudflare Pages / 自有服务器 / GitHub Pages 自定义域名三种做法），看 [`docs/DEPLOY.md`](docs/DEPLOY.md)：`node scripts/set-site-url.mjs https://你的域名` 会一次改完 `og:url`、`canonical`、`sitemap`、`robots`、`manifest` 与 README 里的地址，并可选生成 `CNAME`；仓库根目录的 `_headers` 给 Cloudflare Pages 备好了长缓存与安全头。

> 建议同时把仓库根目录的 `docs/shot-cover.jpg` 换成你自己的封面图，`index.html` 的 `og:image` 指向 `assets/img/cover.jpg`，分享到社交平台时就带预览卡了。

---

## Fork 一键部署

1. 右上角 **Fork** 这个仓库（想保留 Pages 就勾上 Copy the `main` branch）。
2. 进你 fork 后的仓库 **Settings → Pages → Source 选 GitHub Actions**，回 **Actions** 页把 `Pages` 工作流点一下 **Run workflow**（不改代码也会自动跑一次）。
3. 一分钟后访问 `https://<你的用户名>.github.io/gta-prank-port/`。
4. 域名想换自定义的，在 **Settings → Pages → Custom domain** 填域名并开 HTTPS；仓库里 `.nojekyll` 已就位，不用改任何构建配置。

> 部署只需要 Pages 权限，无需任何密钥；`scripts/check-links.mjs` 会每周一自动跑一次外链巡检（`Actions → Link Check`），外链挂了会亮红。

---

## 移动端与体验细节

- 竖屏手机会弹「Rotate to landscape」提示页，转横屏自动消失。
- 小屏把 `PLAY` 按钮居中，整块封面也可点击（避免按钮太小）。
- `Esc` 跳过当前一段内容，`M` 静音；整蛊段右上角有静音 / SKIP；全屏键按参考站的做法只在触屏设备出现（左上角 44px）。
- 设置页只在首次出现，结果记在 `localStorage`；想跳过整段设置直接在地址后加 `?nosetup=1`，其余流程不变。
- 页脚两个快捷键跟参考站一致：`X` 打开分享，`A` 打开关注。
- 尊重 `prefers-reduced-motion`：关闭推近、脉冲与动画。
- 切到后台（锁屏、开会、换标签）会自动暂停整蛊段的视频/音频，回来只恢复被自动暂停的那些，不会把音乐一路放到底。
- 尊重浏览器的自动播放策略，不抢着出声：点一下才开启音效，页面不会因为静默自动播放被拦。
- 字体走 Base64 内嵌，浏览器拦截 CDN / `file://` 打开时也不会掉字；页面底部有字体加载失败提示兜底。

---

## 合规与边界

这个仓库只提供**外壳和机制**，代码与自制素材开源；沿用参考站的画面素材仅作整蛊演示：

- 前段四段视频（loading / title / studio / opening 前 39s）已重压转存到 `assets/media/cinema/` 作为**自托管**素材，避免外链失效；这些画面内容的权利归原站，仓库只作整蛊演示用途，商用或再分发前请务必替换为你自己的素材。
- 左上角字标 `assets/img/logo.svg`、亮度校准 `assets/img/calibration.svg`、图标全套、`og-cover.jpg`、原创 Rickroll 占位都是本项目自制文件，以 CC0 释出，可自由替换。
- 加载兜底插画 `loading-1..3.jpg` 取自前段视频画面、封面 `cover.jpg` 沿用参考站位图，两者与四段 `cinema/*.mp4` 一样**权利归原站**，不属于 CC0；想彻底规避，同名覆盖成你自己的图即可（`config.media.cover`、`config.media.localCover` 都指向同一个文件）。
- `assets/media/rickroll.mp4` / `rickroll.mp3` 默认是本项目生成的原创占位素材（纯代码绘制画面 + 程序合成音轨，CC0），不含任何第三方片段；换成你自己的剪辑时同名覆盖，版权仍归你。同时带一份同名的 `rickroll.webm`（VP9 + Opus）：Chrome / Safari 取 mp4，开源 Chromium（如 CI 里的 Playwright）取 webm，两边都能播、都能测。
- 默认文案保留了 `Unaffiliated with Rockstar Games` 之类的免责句和「MAKE YOUR OWN」出口，请按你的实际用途调整，别把它说成官方产品。
- 整蛊内容请避开恐吓、诈骗、骚扰、违法与未成年人不宜内容；不要用他人的真实照片/隐私信息做梗。
- 字体 Barlow Condensed、Kumbh Sans 来自 Google Fonts，遵循 SIL Open Font License 1.1。
- 完整免责声明见 [`DISCLAIMER.md`](DISCLAIMER.md)；素材许可拆分见 [`LICENSE-ASSETS.md`](LICENSE-ASSETS.md)。

---

## Roadmap

- [ ] 手柄（Gamepad API）与键盘绑定设置页
- [ ] 视频封面（`cover.art` 支持 mp4）
- [ ] 多语言文案包
- [x] 一键生成分享卡（canvas，结局页 `SAVE SHARE CARD`）
- [x] 结局页自定义出口（`ending.links`）
- [x] Studio 里一键开关七步设置页 / 分享卡

## 交流与反馈

- Telegram 交流群：https://t.me/wj5666619gta
- 问题、想法、自己改出来的整蛊素材，都欢迎丢进群里；也可以直接在仓库开 Issue。

## 文档索引

| 文档 | 内容 |
| --- | --- |
| [`README.en.md`](README.en.md) | 英文说明（功能、部署、许可） |
| [`CHANGELOG.md`](CHANGELOG.md) | 版本记录（含每轮修正的细节） |
| [`docs/DEPLOY.md`](docs/DEPLOY.md) | 三种部署路径：Cloudflare Pages / 自有服务器 / GitHub Pages |
| [`LICENSE-ASSETS.md`](LICENSE-ASSETS.md) | 素材许可拆分：MIT / CC0 / 参考站画面 / 第三方库 |
| [`DISCLAIMER.md`](DISCLAIMER.md) | 免责声明与使用边界 |
| [`SECURITY.md`](SECURITY.md) | 安全问题怎么报、这个项目承认哪些风险 |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | 提 Issue / PR 的约定与自查清单 |
| [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) | 社区行为准则 |
| `.github/ISSUE_TEMPLATE/` | Bug 与功能建议表单，提 Issue 时自动带出必填项 |

### 仓库设置（维护者）

| 项 | 当前值 |
| --- | --- |
| Description | 假 3A 游戏启动器整蛊模板（中英一句话） |
| Homepage | https://www.enqwq.cc.cd/ |
| Topics | `gta` `prank` `rickroll` `website-template` `static-site` `vanilla-js` `no-dependencies` `pwa` `github-pages` `cloudflare-pages` `meme` `creative-coding` `game-launcher` `april-fools` |
| Discussions | 已开启（玩法交流、素材分享） |
| Social preview | 仓库里备好 `docs/social-preview.jpg`（1280×640），在 **Settings → Social preview** 手动上传一次即可 |
| Releases | `v1.0.2` 带 `gta-prank-port-v1.0.2.zip` |

## 常见问题

- **打开没声音？** 浏览器要先有一次点击/按键才解锁音频，按一下 START / PLAY 就行；整蛊段右上角有静音键，`M` 也能切。
- **能双击 `index.html` 打开吗？** 可以，字体内嵌。但 `file://` 下浏览器拦本地 fetch，试听自定义音效与拖拽素材请用本地静态服务器。
- **片头为什么只有 39 秒？** 按参考站节奏取到 PRESENTS 字幕场就收片；想播完整版把 `media.openingStop` 改成 `0`。
- **换域名改哪些？** `node scripts/set-site-url.mjs https://你的域名` 一条命令改完 canonical / og / sitemap / robots / README，具体见 [`docs/DEPLOY.md`](docs/DEPLOY.md)。
- **能商用吗？** 代码 MIT、自制素材 CC0 可以；沿用参考站的画面（四段视频、封面、加载插画）不行，商用前必须替换成自己的素材。

## License

**双许可**：代码 MIT（`LICENSE`），本项目自制的图标 / 兜底插画 / 占位音视频 / 截图 CC0（`LICENSE-ASSETS.md`）。

外链的前段素材版权归原站，不在本仓库授权范围内；使用前请先读 [`DISCLAIMER.md`](DISCLAIMER.md)。





## 直达与角标

- `?lite=1`：省流模式，跳过加载页与封面的大视频（浏览器开了省流或 2G 时也会自动进入）；`?lite=0` 可强制关。
- `?motion=0`：减少动态效果，关掉换焦点、glitch 与大部分入场动画（系统开了「减少动态」时自动生效）。
- `?mute=1`：静音开场，适合学校/办公室；`?mute=0` 强制有声。它只影响本次打开，不改本机记住的静音状态。
- `?to=2`：跳过前面所有段落，直接从第 2 段整蛊内容开始（1 起算，越界自动夹到首/尾），适合把某个梗单独发给朋友。
- `options.jokeBadge`：整蛊段左上角 `JUST A PRANK` 角标，默认开；关掉它画面更"像真的"，但对方更容易当真，慎用。
- 仓库已带 Issue 表单（Bug / 功能建议）、PR 自查清单与 `CODE_OF_CONDUCT.md`；外链巡检除了每周一，改到 `config.js` 或巡检脚本时也会自动跑。

## 预设、拖拽与分享

- **主题预设**：地址加 `?preset=office`（公司年会）/ `campus`（校园社团）/ `couple`（情侣互整），整蛊段文案直接换成对应骨架；Studio 顶部「主题预设」下拉可一键套用到 `prank.items`。
- **假下载**：`prank.items` 里放 `{ type: 'download', title: '…', duration: 14 }`，就有一段自带进度条、卡在 99.9% 的“装包失败”戏，不用任何素材；`stallAt` 控制卡住的百分比，`RETRY` 可重演。
- **排队中**：`{ type: 'queue', title: '…', duration: 14 }` 会演一段“位次缓慢前进、突然被插队弹回”的排队戏，同样不用素材；`start / rate / bumpAt` 控制起始位次、下降速度和反弹时点。
- **拖拽上传**：Studio 顶部虚线框把图片 / 视频 / 音频拖进去，会自动追加到整蛊段并在左侧预览；导出 `config.js` 后把同名文件放进 `assets/media/` 就生效。
- **导出 ZIP**：Studio 右上角「导出 ZIP」会把当前 `config.js` 和你拖进来的素材打进一个 `prank-port-media.zip`——只打包配置里还在用的文件，解压后按目录覆盖到仓库根即可，不用再手动搬素材。
- **二维码分享**：结局页自动生成二维码，内容就是当前地址（带 `?to=` 时也会一起带上），旁边有 `COPY LINK`。二维码由 `assets/vendor/qr/`（MIT，qrcode-generator 1.4.4）在本地画成 SVG，不请求 `api.qrserver.com` 之类的第三方服务，内网、断网、被墙环境都能扫。
- **竖屏素材**：`assets/media/rickroll-vertical.mp4` 是 9:16 版本；不换文件也行，窄屏下 `.prank-media` 已改为 `object-fit: cover`，不会留黑边。
- **整蛊段控制条**：视频段落右下角有迷你控制条——暂停 / 继续、可点可拖的进度条、`当前 / 总时长`；按空格暂停、按 `→` 跳过当前段。暂停时不会触发自动推进或卡死看门狗，关掉它就设 `options.prankControls: false`。

## 离线与工程

- **PWA 离线**：`sw.js` 缓存首屏静态资源，四段前段视频首次请求后入库，二次打开基本秒开；更新 HTML 仍是网络优先，不会卡在旧版本。
- **冒烟测试**：`.github/workflows/smoke.yml` 用 Playwright 在每次 push 跑一遍「加载页 / 设置页（含解释文案）/ 整蛊控制条与暂停 / 结局 + 分享卡 + 本地二维码 / Studio 拖拽区」，并额外断言**所有网络请求同源**：仓库里一旦有人塞了第三方图片、字体或二维码服务，CI 立刻变红。截图作为 artifact 上传，坏了直接看红。
- **细节**：`sitemap.xml`、`robots.txt`、`404.html`（自动回首页）；微信内打开会在底部提示「点右上角用浏览器打开」。
- **换独立域名**：`node scripts/set-site-url.mjs https://你的域名` 会把 `og:url` / `og:image` / `canonical` / `robots.txt` / `sitemap.xml` / `site.webmanifest` / README 里的演示地址一次改完，并写好 `CNAME`；加 `--dry` 可以先看要改哪些文件，加 `--no-cname` 则用于 Cloudflare Pages / 自有服务器。具体三种部署方式见 [`docs/DEPLOY.md`](docs/DEPLOY.md)。
- **发版记录**：改动都记在 [`CHANGELOG.md`](CHANGELOG.md)；英文说明见 [`README.en.md`](README.en.md)。

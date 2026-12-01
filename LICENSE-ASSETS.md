# 素材许可 / Asset License

站点由三部分组成：**代码**（MIT）、**本项目自制素材**（CC0）、**沿用参考站画面的素材**（权利归原站，不在本仓库授权范围内）。混用前请先读完这张表。

## 1. 代码：MIT

根目录 `LICENSE` 适用于 `*.html`、`assets/css/*`、`assets/js/*`、`scripts/*`、`sw.js`、`config.js` 等全部代码与构建脚本。

## 2. 本项目自制素材：CC0 1.0

可自由复制、修改、商用，无需署名：

| 文件 | 说明 |
| --- | --- |
| `assets/img/icon.svg`、`icon-192.png`、`icon-512.png`、`maskable-512.png` | 应用图标 |
| `assets/img/favicon.svg`、`favicon-16/32/48.png`、`favicon.ico`、`apple-touch-icon.png` | 站点图标（含根目录 `favicon.ico`） |
| `assets/img/logo.svg` | 左上角字标 |
| `assets/img/calibration.svg` | 亮度校准符号 |
| `assets/img/og-cover.jpg` | 1200×630 社交分享封面（站点模板合成） |
| `assets/media/rickroll.mp4`、`rickroll.webm`、`rickroll-vertical.mp4/-vertical.webm` | 原创占位影片（代码绘制的 80s 字卡动画 + H.264 / VP9 双编码） |
| `assets/media/rickroll.mp3` | 原创占位音轨（程序合成） |
| `docs/demo.gif`、`docs/*.jpg` | 本项目界面截图 |

## 3. 沿用参考站画面的素材（**不属于 CC0**）

为了让前段与参考站一致而沿用的画面，权利归原权利人（Rockstar Games / Take-Two 及原站）。仓库只按整蛊演示用途分发，**不在本仓库授权范围内**；商用、二次分发或公开发布前，请替换为你自己的素材：

| 文件 | 说明 | 怎么替换 |
| --- | --- | --- |
| `assets/media/cinema/loading.mp4`、`title.mp4`、`studio.mp4`、`opening.mp4` | 加载页 / 封面标题层 / 片头两段（720p，码率与参考站一致） | 同名覆盖，或改 `config.js` 的 `media.*` |
| `assets/img/cover.jpg` | 封面 key art（1920×1080） | 同名覆盖，`media.cover` 与 `media.localCover` 同时指向它 |
| `assets/img/loading-1.jpg`、`loading-2.jpg`、`loading-3.jpg` | 加载页兜底插画（取自前段视频的画面） | 同名覆盖即可 |

> 这三类素材会在 `LICENSE-ASSETS` 之外单独标注；如果你把 `rickroll.*` 换成自己的剪辑，那部分版权归你，同样不再属于 CC0。

## 4. 第三方依赖

| 资源 | 位置 | 许可 |
| --- | --- | --- |
| qrcode-generator 1.4.4 | `assets/vendor/qr/` | MIT（见该目录 `LICENSE.txt`） |
| fflate 0.8.2 | `assets/vendor/zip/` | MIT（见该目录 `LICENSE`） |
| Barlow Condensed | `assets/fonts/`、`assets/css/fonts.css`（base64 内嵌） | SIL Open Font License 1.1 |
| Kumbh Sans | 同上 | SIL Open Font License 1.1 |

## 5. 免责

本站是整蛊模板，与 Rockstar Games、Take-Two Interactive 及任何游戏发行商无关，也不是官方产品。完整条款见 [`DISCLAIMER.md`](DISCLAIMER.md)。

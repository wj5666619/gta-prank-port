# 贡献指南

感谢你愿意参与。这个项目的定位是「外壳复刻 + 内容自定义」，因此改动分两类：

## 1. 改外壳（复刻段）

加载页、封面、过场属于**高保真区域**，任何视觉改动都要保持参考站点的量纲：

- 画框比例 `20:9`，进度条 6px，`READY TO START` 位于 36%。
- 字体只用 Barlow Condensed 500 / Kumbh Sans，关键小字保留 `-webkit-text-stroke: .12em #000`。
- 修改前请先在 `1440×900` 和 `844×390` 两个尺寸截图对比，确认没有破坏版式。

## 2. 改机制（自定义段）

欢迎扩展整蛊内容类型：

- 新增 `type` 时，需要同步改三处：`assets/js/launch.js` 的 `buildItem`、`assets/js/studio.js` 的 `TYPES` 与 `rowItem`、README 的类型表。
- 新类型必须支持 `duration` 和 `Esc` 跳过，不能出现"卡死无法退出"的情况。
- 视频/音频一律在用户手势之后才播放，不要试图绕过浏览器的自动播放策略。

## 提交前自检

```bash
# 语法
node --check assets/js/launch.js
node --check assets/js/studio.js
node --check config.js

# 视觉（需要本机 Chrome）
# 打开 index.html?phase=loading / ?phase=cover / ?phase=prank，截图确认
```

调试参数：`?phase=loading|cover|cinema|prank|ending` 直接跳到对应阶段，`?fast=1` 让加载进度瞬间走满，`?reset=1` 清除 Studio 的本机预览配置。

## 不要提交

- 任何第三方商标、角色、影视素材（包括从参考站点扒下来的 CSS/视频/图片）。
- 隐私信息：真实姓名、手机号、聊天记录截图等。
- 大体积媒体文件（单个 > 20MB 请用外链或 Git LFS）。

## 其他渠道

- 安全类问题（XSS、缓存投毒、依赖漏洞）不要开公开 Issue，走 [`SECURITY.md`](SECURITY.md) 里的私密报告渠道。
- 不确定怎么改、想先问清楚，去项目说明页 https://www.enqwq.cc.cd/about.html 或 Telegram 群 https://t.me/wj5666619gta。

## 授权

提交即表示你同意以 MIT 协议授权你的代码贡献。

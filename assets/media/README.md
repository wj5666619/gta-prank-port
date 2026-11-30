# 你的整蛊素材放这里

`config.js` 里所有 `src` 都可以直接指到本目录，例如：

```js
{ type: 'video', src: 'assets/media/rickroll.mp4' }
```

## 默认整蛊位（Rickroll）

模板出厂就接好了两个文件，放进去即生效，不放也不会黑屏（会退化成文字卡）：

| 文件名 | 用途 | 说明 |
| --- | --- | --- |
| `rickroll.mp4` | 整蛊主视频（带音轨更好） | 你自己的二创剪辑，H.264 + AAC |
| `rickroll.mp3` | 可选：纯音频版 / 背景音乐 | 只想放歌时把 `prank.bgm` 指向它 |

这两个文件名在 `.gitignore` 的白名单里，加进仓库就会随 GitHub Pages 一起发布；其它 `assets/media/*` 默认不入库，避免误提交大文件或私密素材。

只想放音乐、不要视频：把 `config.js` 的 `prank.items` 换成一条 `type: 'audio'`，或清空 `items`、把 `prank.bgm` 设成 `assets/media/rickroll.mp3`。

## 建议

| 类型 | 格式 | 建议规格 |
| --- | --- | --- |
| 视频 | H.264 MP4（`yuv420p`，有音频轨道 AAC） | 1080p 以内，单个 ≤ 15MB，时长 3–15 秒最稳 |
| 图片 | JPG / WebP / PNG | 2000px 宽以内，单张 ≤ 500KB |
| 音频 | MP3 / M4A | 128kbps 足够，≤ 20 秒 |
| 背景音乐 | MP3 | 先确认你有使用授权 |

## 注意

- 视频必须能被浏览器直接解码（Chrome 支持 H.264/AAC、VP8/VP9/Opus）。HEVC、AVI、MKV 在很多设备上放不出来。
- 想直接塞进仓库：单个文件控制在 50MB 以内（GitHub 单文件硬上限 100MB，Pages 建议更小）；更大的走外链或 Git LFS。
- iOS Safari 需要 `playsinline`（模板已设置），并且首次播放发生在用户点击 `PLAY` 之后。
- 如果视频没有音轨，自动播放策略更宽松；带音轨时请确保用户已经有过手势。
- 不要提交他人隐私、真实人脸敲诈材料、违法内容。整蛊的底线是"对方笑了"，不是"对方报警"。
- 大文件建议走外链（自己的对象存储）或 Git LFS，避免仓库膨胀。

## 自托管前段素材（可选）

前段（加载视频、字标、封面、片头）默认外链参考站 CDN，仓库不存文件。想把它们搬到自己这里，新建 `assets/media/site/`，把下载到的 mp4/webp/png 放进去，再把 `config.js → media` 的对应字段改成 `assets/media/site/...` 即可；片头主档很大（300MB+），建议只下 720p 档或自己剪短。

## 删掉这个文件可以吗

可以 —— 只要 `config.js` 里的路径还存在。这里仅作占位与说明。

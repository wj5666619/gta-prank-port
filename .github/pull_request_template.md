## 这个 PR 做了什么

<!-- 一句话说清改动；涉及画面请附前后对比截图 -->

## 改了哪些文件

- [ ] `config.js`（配置默认值）
- [ ] `assets/js/*`（逻辑）
- [ ] `assets/css/*`（样式）
- [ ] `assets/media/*`（素材，确认版权可分发）
- [ ] README / 文档

## 自查

- [ ] `node --check assets/js/launch.js`、`setup.js`、`sfx.js`、`studio.js` 全过
- [ ] `node scripts/check-links.mjs --warn` 没有新增失败项
- [ ] 线上/本地跑过一遍：加载 → 封面 → 片头 → 设置页 → 整蛊 → 结局
- [ ] 手机横屏（≈844×390）没有溢出
- [ ] 没有把第三方素材整包塞进仓库

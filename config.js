/* ============================================================
   Prank Port · 唯一配置入口
   ------------------------------------------------------------
   整个demo只读这一个文件：改这里，刷新页面即可生效。
   也可以用 studio.html 可视化编辑后导出本文件。
   所有媒体路径都支持「相对路径」或「https 外链」。
   ============================================================ */

window.PRANK_CONFIG = {
  /* ---------- 品牌 / 文案 ---------- */
  brand: {
    title: 'Prank Port',            // 浏览器标题
    line1: 'Prank',                 // 左上角 logo 第一行
    line2: 'PORT',                  // 左上角 logo 第二行（大字）
    portNote: 'Reverse-engineered browser port',
    affiliation: 'Unaffiliated with Rockstar Games',
    playLabel: 'PLAY PRANK',
    followLabel: 'JOIN TELEGRAM',
    followUrl: 'https://t.me/wj5666619gta',
    countLabel: "PRANK'S COUNT",
    countStart: 1284000,            // 访客数起始值（会缓慢自增）
    onlineStart: 42,
  },

  /* ---------- 前段素材（全部自托管，零外链、可离线） ---------- */
  // 4 段视频已重压到 720p / 30fps 放在 assets/media/cinema/（总计 6.6MB，码率与参考站一致），
  // 字标 logo.svg 为自制；封面 key art 沿用参考站画面，版权归属见 LICENSE-ASSETS.md。
  media: {
    base: '',
    loading: 'assets/media/cinema/loading.mp4?v=20261202e',   // 加载页全屏视频 · 3.0MB，与参考站同码率
    title: 'assets/media/cinema/title.mp4',                   // 封面动态标题层 · 0.35MB
    film: {
      studio: 'assets/media/cinema/studio.mp4',               // PLAY 后第一段 · 2.6MB
      opening: 'assets/media/cinema/opening.mp4',             // 只切 0–39s · 0.66MB
    },
    openingStop: 39,                                          // 37s 切 PRESENTS、39s 收片
    poster: 'assets/img/loading-1.jpg',                       // 视频首帧海报，弱网先出图
    logo: 'assets/img/logo.svg',                              // 左上角字标（自制）
    cover: 'assets/img/cover.jpg?v=20261202e',                // 封面 key art · 1920×1080（沿用参考站画面，见 LICENSE-ASSETS.md）
    localPoster: 'assets/img/loading-1.jpg',
    localCover: 'assets/img/cover.jpg?v=20261202e',
  },

  /* ---------- PLAY 之后的首次设置（复刻段） ---------- */
  setup: {
    enabled: true,     // 关掉就直接从 studio 进片头
    remember: true,    // 把导航/字号/字幕/亮度记到 localStorage
  },

  /* ---------- 加载页（复刻段） ---------- */
  loading: {
    // 加载插画：多张轮播，模拟参考站的多场景 loading 视频（断网/降级时使用）
    art: [
      'assets/img/loading-1.jpg',
      'assets/img/loading-2.jpg',
      'assets/img/loading-3.jpg',
    ],
    focus: '65%',        // 插画裁切焦点（水平）
    duration: 16,        // 无 milestones 时：进度从 0 跑到 100% 的秒数
    // 参考站真实的下载节奏：[秒, 完成百分比]，带停顿与回冲，整段约 60s
    milestones: [
      [0, 0], [3.4, 1], [7, 3], [10.5, 6], [13.3, 12], [15.8, 13],
      [19, 18], [22.3, 26], [24.8, 27], [29, 36], [32, 45], [34.6, 46],
      [39, 59], [42, 69], [44.4, 70], [49.2, 81], [52.1, 90], [55, 94],
      [57.3, 95], [59.1, 99], [60, 100],
    ],
    readyAt: 36,         // 到 36% 就允许提前开始（复刻参考站行为）
    stages: [            // 左下角的假加载阶段文案（与参考站同一份资产清单）
      'Compiled world shaders (.fxc)',
      'Street collision bounds (.ybn)',
      'Vehicle physics fragments (.yft)',
      'Engine audio wave packs (.awc)',
      'Footstep and impact sounds (.awc)',
      'Downtown map placements (.ymap)',
      'Building models and LODs (.ydr)',
      'Road texture dictionaries (.ytd)',
      'Vehicle handling data (handling.meta)',
      'Traffic paths (.ynd)',
      'Pedestrian navigation meshes (.ynv)',
      'Pedestrian animation clips (.ycd)',
      'Interior ambience wave packs (.awc)',
      'Dialogue wave packs (.awc)',
      'Distant skyline models (.ydr)',
    ],
  },

  /* ---------- 封面（复刻段） ---------- */
  cover: {
    art: 'assets/img/cover.jpg?v=20261202e',   // 远程封面加载失败时的兜底；正常走 media.cover
    video: '',                                  // 可选：封面换成循环视频，例如 'assets/media/cover.mp4'；空则用静态 key art
  },

  /* ---------- 过场（复刻段：黑场字卡） ---------- */
  cinema: [
    { type: 'text', title: '{brand}', subtitle: 'PRESENTS', duration: 2.2 },
    { type: 'text', title: 'A BROWSER PORT', subtitle: 'NO INSTALL · NO FILES · NO GAME', duration: 2.0 },
  ],

  /* ---------- 整蛊环节（自定义段） ---------- */
  // 这里的素材由你自己提供：assets/media/ 下的视频/音频不随仓库分发。
  // 默认走 Rickroll：视频有音轨就直接出声；文件不存在时自动换成文字卡，不会出现黑屏。
  prank: {
    bgm: '',            // 背景音乐，例如 'assets/media/rickroll.mp3'；留空则不播（视频自带音轨）
    bgmVolume: 0.8,
    items: [
      {
        type: 'video',
        src: 'assets/media/rickroll.mp4',
        caption: '',
        fallbackTitle: 'RICKROLLED',
        fallbackBody: '你等的那款 3A 大作，其实是我自己剪的整蛊片。',
      },
      {
        type: 'text',
        title: 'RICKROLLED',
        body: '别生气 —— 这一段是我自己剪的。',
        duration: 3.2,
      },
      // 假下载也是内置类型：进度条爬到 99.x% 卡住，按 RETRY 重来，播完自动进下一段
      // { type: 'download', title: 'GRAND THEFT AUTO VI · PRELOAD', body: '正在校验 3.1 GB 安装包…', duration: 14, stallAt: 99.9 },
      // 排队中：位次往下走，中途被“插队”弹回去，也不用素材（start 起始位次 / rate 每秒减少 / bumpAt 反弹时点 %）
      // { type: 'queue', title: 'GTA ONLINE · SESSION QUEUE', body: '正在为你匹配公开战局…', start: 1284004, rate: 180, bumpAt: 62, duration: 14 },
    ],
  },

  /* ---------- 结尾（自定义段） ---------- */
  ending: {
    title: 'WASTED',
    subtitle: 'You have been pranked.',
    replayLabel: 'PLAY AGAIN',
    shareLabel: 'SHARE THE PRANK',
    shareCard: true,   // 结局页生成 1200×630 分享卡（纯 canvas，无依赖）
    shareQr: true,     // 结局页显示二维码 + 复制链接（本地生成，不需要外网）
    // 自定义出口：加多少条就渲染多少个按钮，例如
    // links: [{ label: 'JOIN TELEGRAM', url: 'https://t.me/wj5666619gta' }],
    links: [],
    note: 'Unofficial parody project · not affiliated with any game publisher.',
    // 分享卡配色（可留空，默认紫粉）：bg 三色渐变、accent 字标渐变起止
    // card: { bg: ['#0d1b2a', '#14283c', '#07111c'], accent: '#59e6ff', accent2: '#ff4fd8' },
  },

  /* ---------- 音效（复刻段与自定义段共用一套） ---------- */
  sound: {
    enabled: true,          // 总开关
    master: 0.85,           // 总音量 0–1
    ui: 0.7,                // 界面音效：点击 / 悬停 / 转场
    beds: 0.55,             // 环境底音：加载轰鸣、菜单氛围、整蛊房间底噪
    loadingBed: 'boot',     // 加载页底音：boot / none
    menuBed: 'pad',         // 封面与过场底音：pad / none
    // 想换成自己的音效文件：放进 assets/media/ 后在这里同名填地址，即可覆盖合成音
    files: {
      confirm: '', up: '', down: '', option: '', adjust: '', tab: '', back: '',
      whoosh: '', sting: '', glitch: '', impact: '', ready: '', tick: '',
    },
    volumes: {},            // 例：{ confirm: 0.8 }，单独调某一条的音量
  },

  /* ---------- 体验开关 ---------- */
  options: {
    letterbox: true,        // 20:9 画框外的深色留白
    muted: false,           // 默认有声；用户按 M 的静音选择会记在本机
    showVisitorCount: true, // 页脚假访客数
    jokeBadge: true,        // 整蛊段左上角 JUST A PRANK 角标（避免对方当真）
    prankControls: true,    // 整蛊视频的暂停/进度条（空格暂停，→ 跳过，也可关掉）
    shareUrl: '',           // 分享链接，留空则用当前地址
    gamepad: true,          // 手柄支持：A 确认、B 返回、方向键/摇杆导航（接上自动提示）
    helpKeys: true,         // 按 ? 弹出快捷键表（Enter / Esc / M / X / A / F）
  },
};

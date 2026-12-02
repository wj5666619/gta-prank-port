/* ============================================================
   Prank Port Studio · 编辑器逻辑
   单一数据源：window.PRANK_CONFIG（config.js）
   编辑 → 自动写入 localStorage（本机预览） → 可导出 config.js
   ============================================================ */
(() => {
  'use strict';

  const KEY = 'prankPort:config';
  const PREVIEW_KEY = 'prankPort:preview';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const DEFAULTS = {
    brand: {}, loading: { art: [], stages: [] }, cover: { art: '', video: '' }, cinema: [],
    prank: { bgm: '', bgmVolume: .8, items: [] },
    sound: { enabled: true, master: .85, ui: .7, beds: .55, loadingBed: 'boot', menuBed: 'pad', files: {}, volumes: {} },
    ending: {}, options: {},
  };

  const deep = (a, b) => {
    if (!b || typeof b !== 'object') return a;
    const out = Array.isArray(a) ? [...(a || [])] : { ...(a || {}) };
    Object.keys(b).forEach((k) => {
      const av = out[k];
      const bv = b[k];
      out[k] = (av && typeof av === 'object' && !Array.isArray(av) && bv && typeof bv === 'object')
        ? deep(av, bv) : bv;
    });
    return out;
  };

  const base = window.PRANK_CONFIG || {};
  let state = deep(DEFAULTS, base);

  try {
    const saved = localStorage.getItem(KEY);
    if (saved) state = deep(state, JSON.parse(saved));
  } catch { /* 忽略：localStorage 可能被禁用 */ }

  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- 路径读写 ---------- */
  const toPath = (p) => p.split('.').map((k) => (/^\d+$/.test(k) ? Number(k) : k));

  const get = (path) => toPath(path).reduce((o, k) => (o == null ? undefined : o[k]), state);

  const set = (path, value) => {
    const parts = toPath(path);
    let node = state;
    parts.forEach((k, i) => {
      if (i === parts.length - 1) { node[k] = value; return; }
      if (node[k] == null || typeof node[k] !== 'object') node[k] = typeof parts[i + 1] === 'number' ? [] : {};
      node = node[k];
    });
  };

  /* ---------- 提示 ---------- */
  let toastTimer = 0;
  const toast = (msg) => {
    const node = $('#toast');
    node.textContent = msg;
    node.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { node.hidden = true; }, 2400);
  };

  /* ---------- 标量字段 ---------- */
  const readValue = (input) => {
    const kind = input.dataset.kind || 'text';
    if (kind === 'bool') return input.checked;
    if (kind === 'number') return Number(input.value) || 0;
    if (kind === 'lines') return input.value.split('\n').map((s) => s.trim()).filter(Boolean);
    return input.value;
  };

  const hydrateScalars = () => {
    $$('[data-path]').forEach((input) => {
      const v = get(input.dataset.path);
      const kind = input.dataset.kind || 'text';
      if (kind === 'bool') input.checked = !!v;
      else if (kind === 'lines') input.value = Array.isArray(v) ? v.join('\n') : (v || '');
      else input.value = v == null ? '' : v;
    });
  };

  document.addEventListener('input', (e) => {
    const input = e.target.closest('[data-path]');
    if (!input) return;
    set(input.dataset.path, readValue(input));
    if (input.dataset.path.indexOf('sound.') === 0) syncSound();
    scheduleSave();
    paint();
  });

  /* ---------- 列表渲染 ---------- */
  const listArt = $('#list-art');
  const listCover = $('#list-cover');
  const listCinema = $('#list-cinema');
  const listItems = $('#list-items');

  const rowArt = (src, i) => `
    <div class="row-item" data-list="art" data-i="${i}">
      <div class="row-head">
        <span class="idx">插画 ${i + 1}</span>
        <div class="thumbline" style="${src ? `background-image:url('${esc(src)}')` : ''}"></div>
        <div class="dur" style="margin-left:auto;display:flex;gap:6px">
          <button type="button" class="mini" data-act="up" title="上移">↑</button>
          <button type="button" class="mini" data-act="down" title="下移">↓</button>
          <button type="button" class="mini" data-act="del" title="删除">✕</button>
        </div>
      </div>
      <div class="src-field">
        <input data-key="src" value="${esc(src)}" placeholder="assets/img/loading-1.jpg">
        <button type="button" data-act="pick">本地选图</button>
      </div>
    </div>`;

  const rowCinema = (card, i) => `
    <div class="row-item" data-list="cinema" data-i="${i}">
      <div class="row-head">
        <span class="idx">字卡 ${i + 1}</span>
        <input data-key="title" value="${esc(card.title || '')}" placeholder="标题，可用 {brand}" style="max-width:260px">
        <input data-key="subtitle" value="${esc(card.subtitle || '')}" placeholder="副标题" style="max-width:220px">
        <input data-key="duration" data-kind="number" type="number" step="0.1" value="${card.duration || 2}" class="dur" title="秒">
        <div style="display:flex;gap:6px;margin-left:auto">
          <button type="button" class="mini" data-act="up">↑</button>
          <button type="button" class="mini" data-act="down">↓</button>
          <button type="button" class="mini" data-act="del" title="删除">✕</button>
        </div>
      </div>
    </div>`;

  const TYPES = [
    ['text', '文字卡'], ['image', '图片'], ['video', '视频'], ['audio', '音频'], ['embed', '网页嵌入'], ['download', '假下载'], ['queue', '排队中'],
  ];

  const rowItem = (item, i) => {
    const type = item.type || 'text';
    const needSrc = !['text', 'download', 'queue'].includes(type);
    const canLoop = ['video', 'audio'].includes(type);
    return `
    <div class="row-item" data-list="items" data-i="${i}" data-type="${type}">
      <div class="row-head">
        <span class="idx">${i + 1}</span>
        <select data-key="type" data-kind="type">
          ${TYPES.map(([v, label]) => `<option value="${v}"${v === type ? ' selected' : ''}>${label}</option>`).join('')}
        </select>
        ${canLoop ? `<label class="check"><input type="checkbox" data-key="loop" data-kind="bool"${item.loop ? ' checked' : ''}><span>循环</span></label>` : ''}
        <input data-key="duration" data-kind="number" type="number" step="0.5" min="0" value="${item.duration == null ? '' : item.duration}" class="dur" placeholder="秒" title="停留秒数（留空=等视频播完）">
        <div style="display:flex;gap:6px;margin-left:auto">
          <button type="button" class="mini" data-act="up">↑</button>
          <button type="button" class="mini" data-act="down">↓</button>
          <button type="button" class="mini" data-act="del" title="删除">✕</button>
        </div>
      </div>
      <div class="row-grid">
        ${needSrc ? `<div class="field wide"><span>素材地址</span><div class="src-field">
          <input data-key="src" value="${esc(item.src || '')}" placeholder="assets/media/your-file.mp4 或 https://…">
          <button type="button" data-act="pick">本地选择</button>
        </div></div>` : ''}
        <div class="field"><span>标题</span><input data-key="title" value="${esc(item.title || '')}"></div>
        <div class="field wide"><span>正文 / 说明</span><input data-key="body" value="${esc(item.body || '')}"></div>
        <div class="field"><span>角标字幕</span><input data-key="caption" value="${esc(item.caption || '')}" placeholder="图片/视频底部字幕"></div>
        ${type === 'download' ? `<div class="field"><span>卡在 %</span><input data-key="stallAt" data-kind="number" type="number" step="0.1" min="10" max="99.9" value="${item.stallAt || ''}" placeholder="99.9"></div>` : ''}
        ${type === 'queue' ? `<div class="field"><span>起始位次</span><input data-key="start" data-kind="number" type="number" min="1" value="${item.start || ''}" placeholder="1284004"></div>
        <div class="field"><span>每秒减少</span><input data-key="rate" data-kind="number" type="number" min="1" value="${item.rate || ''}" placeholder="180"></div>
        <div class="field"><span>插队反弹 %</span><input data-key="bumpAt" data-kind="number" type="number" min="5" max="95" value="${item.bumpAt || ''}" placeholder="62"></div>` : ''}
      </div>
    </div>`;
  };

  const renderLists = () => {
    if (listArt) {
      const art = state.loading.art || [];
      listArt.innerHTML = art.map((src, i) => rowArt(src, i)).join('') ||
        `<div class="note">还没有插画，点下面的按钮添加。</div>`;
    }
    if (listCover) {
      const art = (state.cover && state.cover.art) || '';
      const video = (state.cover && state.cover.video) || '';
      listCover.innerHTML = `
        <div class="row-item">
          <div class="row-head">
            <span class="idx">封面主视觉</span>
            <div class="thumbline" style="${art ? `background-image:url('${esc(art)}')` : ''}"></div>
          </div>
          <div class="src-field">
            <input data-path="cover.art" value="${esc(art)}" placeholder="assets/img/cover.jpg">
            <button type="button" data-act="pick-cover">本地选图</button>
          </div>
        </div>
        <div class="row-item">
          <div class="row-head">
            <span class="idx">封面视频（可选）</span>
            <span class="note">填了就替代静态图，静音循环播放</span>
          </div>
          <div class="src-field">
            <input data-path="cover.video" value="${esc(video)}" placeholder="assets/media/cover.mp4">
            <button type="button" data-act="pick-cover-video">本地选视频</button>
          </div>
        </div>`;
    }
    if (listCinema) {
      const cards = state.cinema || [];
      listCinema.innerHTML = cards.map((c, i) => rowCinema(c, i)).join('') ||
        `<div class="note">没有字卡，点击 PLAY 后会直接进入整蛊。</div>`;
    }
    if (listItems) {
      const items = state.prank.items || [];
      listItems.innerHTML = items.map((it, i) => rowItem(it, i)).join('') ||
        `<div class="note">还没有整蛊内容，加一段文字卡先试试。</div>`;
    }
  };

  /* ---------- 列表事件 ---------- */
  const move = (arr, from, to) => {
    if (to < 0 || to >= arr.length) return;
    const [item] = arr.splice(from, 1);
    arr.splice(to, 0, item);
  };

  document.addEventListener('click', (e) => {
    const cueBtn = e.target.closest('[data-cue]');
    if (cueBtn) {
      syncSound();
      if (SFX) SFX.play(cueBtn.dataset.cue);
      toast('试听 ' + cueBtn.dataset.cue);
      return;
    }

    const btn = e.target.closest('[data-act]');
    if (btn) {
      const act = btn.dataset.act;
      if (act === 'pick' || act === 'pick-cover' || act === 'pick-cover-video') {
        const row = btn.closest('.row-item');
        if (act === 'pick-cover') pickFile('cover.art', 'image/*');
        else if (act === 'pick-cover-video') pickFile('cover.video', 'video/*');
        else pickFile(rowPath(row, 'src'), 'image/*,video/*,audio/*');
        return;
      }
      const row = btn.closest('[data-list]');
      if (!row) return;
      const listName = row.dataset.list;
      const i = Number(row.dataset.i);
      const arr = listName === 'art' ? state.loading.art
        : listName === 'cinema' ? state.cinema
        : state.prank.items;
      if (!arr) return;
      if (act === 'del') { arr.splice(i, 1); renderLists(); }
      if (act === 'up') { move(arr, i, i - 1); renderLists(); }
      if (act === 'down') { move(arr, i, i + 1); renderLists(); }
      scheduleSave(); paint();
      return;
    }

    const add = e.target.closest('[data-add]');
    if (add) {
      const kind = add.dataset.add;
      if (kind === 'art') (state.loading.art = state.loading.art || []).push('');
      if (kind === 'cinema') (state.cinema = state.cinema || []).push({ type: 'text', title: 'NEW CARD', subtitle: '', duration: 2 });
      if (kind === 'items') (state.prank.items = state.prank.items || []).push({ type: 'text', title: 'NEW PRANK', body: '在这里写你的梗。', duration: 3 });
      renderLists(); scheduleSave(); paint();
    }
  });

  const rowPath = (row, key) => {
    const listName = row.dataset.list;
    const i = row.dataset.i;
    if (listName === 'art') return `loading.art.${i}`;
    if (listName === 'cinema') return `cinema.${i}.${key}`;
    return `prank.items.${i}.${key}`;
  };

  document.addEventListener('input', (e) => {
    const row = e.target.closest('[data-list]');
    if (!row || !e.target.dataset.key) return;
    const key = e.target.dataset.key;
    const kind = e.target.dataset.kind || 'text';
    let value = kind === 'bool' ? e.target.checked : kind === 'number' ? Number(e.target.value) || 0 : e.target.value;
    if (key === 'type') {
      const i = Number(row.dataset.i);
      state.prank.items[i].type = value;
      renderLists();
    } else if (row.dataset.list === 'art') {
      state.loading.art[Number(row.dataset.i)] = value;
    } else {
      set(rowPath(row, key), value);
    }
    scheduleSave(); paint();
  });

  document.addEventListener('change', (e) => {
    if (e.target.dataset.key === 'type') {
      const row = e.target.closest('[data-list]');
      if (row) {
        state.prank.items[Number(row.dataset.i)].type = e.target.value;
        renderLists(); scheduleSave(); paint();
      }
    }
  });

  /* ---------- 本地文件 ---------- */
  const picker = $('#file-pick');
  let pickTarget = null;

  const pickFile = (path, accept) => {
    pickTarget = path;
    picker.accept = accept || 'image/*';
    picker.value = '';
    picker.click();
  };

  picker.addEventListener('change', () => {
    const file = picker.files && picker.files[0];
    if (!file || !pickTarget) return;
    if (file.size > 3 * 1024 * 1024) {
      toast('文件超过 3MB，建议先压缩再放进 assets/media');
    }
    const reader = new FileReader();
    reader.onload = () => {
      set(pickTarget, String(reader.result));
      renderLists(); hydrateScalars(); scheduleSave(); paint();
      toast('已内嵌到配置（预览可用，正式发布建议改用文件路径）');
    };
    reader.readAsDataURL(file);
  });

  /* ---------- 保存 ---------- */
  let saveTimer = 0;
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      localStorage.setItem(PREVIEW_KEY, '1');
      return true;
    } catch {
      toast('本机存储不可用，请用本地服务器（python -m http.server）打开后再预览');
      return false;
    }
  };
  const scheduleSave = () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 350); };

  /* ---------- 音效 ---------- */
  const SFX = window.PRANK_SFX || null;
  const CUE_META = [
    ['confirm', '确认 / 点击'], ['up', '悬停 / 上移'], ['down', '下移 / 跳过'],
    ['option', '选项'], ['adjust', '调节 / 全屏'], ['tab', '切换字卡'], ['back', '返回'],
    ['whoosh', '转场'], ['sting', '进段落强音'], ['glitch', '故障电流'], ['impact', '结局落地'],
    ['ready', '可开始提示'], ['tick', '节拍'],
  ];

  const listCues = $('#list-cues');
  const renderCues = () => {
    if (!listCues) return;
    listCues.innerHTML = CUE_META.map(([name, label]) => `
      <div class="row-item">
        <div class="row-head">
          <span class="idx">${name}</span>
          <span style="font-size:13px;color:#bdb0c4">${label}</span>
          <button type="button" class="mini" data-cue="${name}" style="margin-left:auto">试听</button>
        </div>
        <div class="src-field">
          <input data-path="sound.files.${name}" value="${esc(get('sound.files.' + name) || '')}" placeholder="留空=用合成音，或填 assets/media/ui/${name}.wav">
        </div>
      </div>`).join('');
  };

  const syncSound = () => { if (SFX) SFX.configure(state.sound || {}); };

  if (SFX) SFX.init(state.sound || {});

  /* ---------- 侧栏摘要 ---------- */
  const paint = () => {
    const art = (state.prank.items || []);
    const total = Number(state.loading.duration || 0)
      + (state.cinema || []).reduce((n, c) => n + (Number(c.duration) || 0), 0)
      + art.reduce((n, it) => n + (Number(it.duration) || (it.type === 'text' ? 3.5 : it.type === 'queue' ? 14 : 5)), 0);
    const thumb = $('#cover-thumb');
    if (thumb) thumb.style.backgroundImage = state.cover && state.cover.art ? `url("${state.cover.art}")` : 'none';
    const summary = $('#summary');
    if (summary) {
      summary.innerHTML = `
        <dt>加载插画</dt><dd>${(state.loading.art || []).length} 张</dd>
        <dt>过场字卡</dt><dd>${(state.cinema || []).length} 张</dd>
        <dt>整蛊段落</dt><dd>${art.length} 段</dd>
        <dt>总体时长</dt><dd>约 ${Math.round(total)} 秒</dd>
        <dt>背景音乐</dt><dd>${state.prank.bgm ? '已设置' : '无'}</dd>
        <dt>音效</dt><dd>${state.sound && state.sound.enabled === false ? '关闭' : '开启（合成）'}</dd>
      `;
    }
  };

  /* ---------- 导入 / 导出 ---------- */
  const configText = () => {
    const body = JSON.stringify(state, null, 2);
    return `/* Prank Port · config（由 studio 导出，直接替换根目录 config.js 即可） */\nwindow.PRANK_CONFIG = ${body};\n`;
  };

  const download = (blob, name) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };

  const exportConfig = () => {
    download(new Blob([configText()], { type: 'text/javascript;charset=utf-8' }), 'config.js');
    toast('已导出 config.js');
  };

  /* 导出 ZIP：config.js + 拖进来的素材，解压覆盖仓库根目录就能用 */
  const exportZip = async () => {
    const ff = window.fflate;
    if (!ff) { toast('ZIP 库未加载，请用「下载 config.js」'); return; }
    const files = { 'config.js': ff.strToU8(configText()) };
    const notice = [];
    for (const [name, file] of droppedFiles) {
      const path = 'assets/media/' + name;
      const hits = JSON.stringify(state).includes(path);
      if (!hits) { notice.push(name); continue; }
      try {
        files[path] = new Uint8Array(await file.arrayBuffer());
      } catch {
        toast('读取失败：' + name);
      }
    }
    const zipped = ff.zipSync(files, { level: 0 });
    download(new Blob([zipped], { type: 'application/zip' }), 'prank-port-media.zip');
    const n = Object.keys(files).length - 1;
    toast(n ? `已导出 ZIP：config.js + ${n} 个素材` : '已导出 ZIP（只含 config.js，先拖素材进来才会带文件）');
    if (notice.length) console.info('这些拖入的文件已不在配置里，未打包：', notice.join(', '));
  };

  const importFile = async (file) => {
    if (!file) return;
    const text = await file.text();
    let parsed = null;
    try { parsed = JSON.parse(text); } catch {
      const start = text.indexOf('{');
      const end = text.lastIndexOf('}');
      if (start >= 0 && end > start) {
        try { parsed = JSON.parse(text.slice(start, end + 1)); } catch { parsed = null; }
      }
    }
    if (!parsed) { toast('解析失败：需要 config.js 或 JSON'); return; }
    state = deep(DEFAULTS, deep(base, parsed));
    renderCues(); renderLists(); hydrateScalars(); save(); paint();
    toast('已导入配置');
  };

  /* ---------- 按钮 ---------- */
  const btnPreview = $('#btn-preview');
  if (btnPreview) btnPreview.addEventListener('click', () => {
    if (!save()) return;
    const w = window.open('index.html', '_blank');
    if (!w) location.href = 'index.html';
  });

  const btnExport = $('#btn-export');
  if (btnExport) btnExport.addEventListener('click', exportConfig);

  const btnZip = $('#btn-zip');
  if (btnZip) btnZip.addEventListener('click', exportZip);

  const fileImport = $('#file-import');
  if (fileImport) fileImport.addEventListener('change', () => importFile(fileImport.files[0]));

  const btnClear = $('#btn-clear');
  if (btnClear) btnClear.addEventListener('click', () => {
    try {
      localStorage.removeItem(KEY);
      localStorage.removeItem(PREVIEW_KEY);
    } catch {}
    toast('已清除本机预览配置，首页将回到 config.js 的内容');
  });

  /* ---------- 拖拽素材 + 主题预设 ---------- */
  const dz = $('#dropzone');
  const dzPreview = $('#drop-preview');
  /* 拖进来的原始文件留着，导出 ZIP 时一起打包 */
  const droppedFiles = new Map();
  const slugName = (n) => String(n || 'clip').toLowerCase()
    .replace(/[^\w.\-]+/g, '-').replace(/^-+|-+$/g, '') || 'clip';

  if (dz) {
    const over = (on) => dz.classList.toggle('is-over', on);
    ['dragenter', 'dragover'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); over(true); }));
    ['dragleave', 'dragend'].forEach((ev) => dz.addEventListener(ev, () => over(false)));
    dz.addEventListener('drop', (e) => {
      e.preventDefault();
      over(false);
      const files = Array.from((e.dataTransfer && e.dataTransfer.files) || []);
      if (!files.length) return;
      files.forEach((file) => {
        const kind = String(file.type || '').split('/')[0];
        const type = ({ image: 'image', video: 'video', audio: 'audio' })[kind];
        if (!type) { toast('只支持图片 / 视频 / 音频：' + file.name); return; }
        const name = slugName(file.name);
        droppedFiles.set(name, file);
        const item = { type, src: 'assets/media/' + name, caption: '' };
        if (!state.prank) state.prank = { items: [] };
        if (!Array.isArray(state.prank.items)) state.prank.items = [];
        state.prank.items.push(item);
        const url = URL.createObjectURL(file);
        if (dzPreview) {
          const fig = document.createElement('figure');
          if (type === 'video') {
            fig.innerHTML = '<video src="' + url + '" muted playsinline preload="metadata"></video><figcaption></figcaption>';
          } else if (type === 'audio') {
            fig.innerHTML = '<figcaption class="audio-chip">♪ </figcaption>';
          } else {
            fig.innerHTML = '<img alt="" src="' + url + '"><figcaption></figcaption>';
          }
          fig.querySelector('figcaption').textContent = name;
          dzPreview.appendChild(fig);
        }
      });
      renderLists();
      scheduleSave();
      paint();
      toast('已加入整蛊段，点「导出 ZIP」会连素材一起打包');
    });
  }

  const presetSel = $('#preset-select');
  if (presetSel) presetSel.addEventListener('change', () => {
    const key = presetSel.value;
    const pack = key && window.PRANK_PRESETS ? window.PRANK_PRESETS[key] : null;
    if (!pack) { toast('未选择预设'); return; }
    state.prank = state.prank || {};
    state.prank.items = JSON.parse(JSON.stringify(pack.items));
    renderLists();
    scheduleSave();
    paint();
    toast('已套用「' + pack.label + '」文案骨架，素材可继续替换');
  });

  /* ---------- 初始化 ---------- */
  const cueAll = $('#cue-all');
  if (cueAll) cueAll.addEventListener('click', () => {
    syncSound();
    CUE_META.forEach(([name], i) => {
      setTimeout(() => { if (SFX) SFX.play(name); }, i * 480);
    });
  });

  renderCues();
  hydrateScalars();
  renderLists();
  paint();
})();

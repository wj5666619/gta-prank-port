/* ============================================================
   Prank Port · 流程引擎
   加载页 → 封面 → 过场字卡 → 整蛊内容 → 结局
   前半段严格复刻参考站的节奏与版式，整蛊段完全由 config.js 驱动。
   ============================================================ */
(() => {
  'use strict';

  /* ---------------- 配置合并 ---------------- */
  const DEFAULTS = {
    brand: {
      title: 'Prank Port', line1: 'Prank', line2: 'PORT',
      portNote: 'Reverse-engineered browser port',
      affiliation: 'Unaffiliated with Rockstar Games',
      playLabel: 'PLAY PRANK', followLabel: 'FOLLOW @YOURNAME',
      followUrl: 'https://x.com/yourname', countLabel: "PRANK'S COUNT",
      countStart: 1284000, onlineStart: 42,
    },
    loading: { art: [], focus: '65%', duration: 16, readyAt: 55, stages: ['Loading assets (.pak)'] },
    cover: { art: '' },
    cinema: [],
    prank: { bgm: '', bgmVolume: 0.8, items: [] },
    ending: { title: 'WASTED', subtitle: '', replayLabel: 'PLAY AGAIN', shareLabel: 'SHARE', note: '' },
    sound: { enabled: true, master: .85, ui: .7, beds: .55, loadingBed: 'boot', menuBed: 'pad', files: {}, volumes: {} },
    options: { letterbox: true, muted: false, showVisitorCount: true, shareUrl: '' },
  };

  const deep = (a, b) => {
    if (!b || typeof b !== 'object') return a;
    const out = Array.isArray(a) ? [...a] : { ...a };
    Object.keys(b).forEach((k) => {
      const av = a ? a[k] : undefined;
      const bv = b[k];
      out[k] = (av && typeof av === 'object' && !Array.isArray(av) && bv && typeof bv === 'object')
        ? deep(av, bv)
        : bv;
    });
    return out;
  };

  const readOverride = () => {
    try {
      const raw = localStorage.getItem('prankPort:config');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  };

  const CFG = deep(DEFAULTS, deep(window.PRANK_CONFIG || {}, readOverride() || {}));

  /* ---------------- 工具 ---------------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const bag = new Set();
  const after = (ms, fn) => { const id = setTimeout(() => { bag.delete(id); fn(); }, ms); bag.add(id); return id; };
  const clearAll = () => { bag.forEach(clearTimeout); bag.clear(); };

  const el = (tag, cls, html) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html != null) node.innerHTML = html;
    return node;
  };

  const text = (v) => String(v == null ? '' : v).replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));

  const announce = (msg) => {
    const status = $('#status');
    if (status) status.textContent = msg;
  };

  const toast = (msg) => {
    const node = $('#toast');
    if (!node) return;
    node.textContent = msg;
    node.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { node.hidden = true; }, 2600);
  };

  const isTouch = matchMedia('(pointer: coarse)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const params = new URLSearchParams(location.search);
  const forcePhase = params.get('phase');
  const fast = params.get('fast') === '1';

  /* ---------------- 外观注入 ---------------- */
  const brand = CFG.brand;
  document.title = brand.title || 'Prank Port';
  const setText = (sel, value) => { const n = $(sel); if (n && value != null) n.textContent = value; };
  setText('#logo-line1', brand.line1);
  setText('#logo-line2', brand.line2);
  setText('#port-note', brand.portNote);
  setText('#play-label', brand.playLabel);
  setText('#affiliation-note', brand.affiliation);
  setText('#follow-label', brand.followLabel);
  setText('#count-label', brand.countLabel);

  const follow = $('#x-follow-link');
  if (follow) { follow.href = brand.followUrl || '#'; follow.setAttribute('aria-label', 'Follow ' + (brand.followLabel || '')); }

  const shareUrl = CFG.options.shareUrl || location.href.split('?')[0];
  const share = $('#x-share-link');
  if (share) {
    const body = encodeURIComponent(brand.title + ' — ' + (brand.portNote || ''));
    share.href = 'https://x.com/intent/tweet?url=' + encodeURIComponent(shareUrl) + '&text=' + body;
  }

  const keyArt = $('#key-art');
  if (keyArt && CFG.cover.art) keyArt.src = CFG.cover.art;

  /* ---------------- 参考站素材（外链 + 本地兜底） ---------------- */
  const MEDIA = CFG.media || {};
  // 省流：?lite=1 或浏览器开了省流模式 / 2G 网络时，跳过加载页与封面的大视频
  const CONN = navigator.connection || navigator.mozConnection || {};
  const liteParam = params.get('lite');
  const LITE = liteParam === '1' || (liteParam !== '0' && !!(CONN.saveData || /(^|-)2g/.test(String(CONN.effectiveType || ''))));
  // 减少动态：?motion=0 或系统开启了「减少动态效果」
  const motionParam = params.get('motion');
  const REDUCED = motionParam === '0' || (motionParam !== '1' && !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches));
  if (LITE) document.body.classList.add('is-lite');
  const remote = (p) => {
    if (!p) return '';
    if (/^(https?:|\.\/|assets\/)/.test(p)) return p;
    return (MEDIA.base || '') + p;
  };
  const loadingVideo = $('#loading-video');
  const setupOn = !!(CFG.setup && CFG.setup.enabled !== false) && !params.get('nosetup');
  const logoImg = $('#download-logo-img');
  const titleMotion = $('#title-motion');
  const filmEl = $('#film');
  const loadingSection = $('#loading');

  const wireMedia = () => {
    // 加载页：参考站的全屏 loading 视频
    if (loadingVideo && MEDIA.loading && !LITE) {
      loadingVideo.src = remote(MEDIA.loading);
      if (MEDIA.poster) loadingVideo.poster = MEDIA.poster;
      loadingVideo.addEventListener('error', () => {
        loadingVideo.hidden = true;
        if (loadingSection) loadingSection.classList.remove('has-video');
      }, { once: true });
      loadingVideo.addEventListener('loadeddata', () => {
        loadingVideo.hidden = false;
        if (loadingSection) loadingSection.classList.add('has-video');
      }, { once: true });
      loadingVideo.hidden = false;
    }
    // 左上角字标：参考站原图，失败回落文字字标
    if (logoImg && MEDIA.logo) {
      logoImg.addEventListener('load', () => {
        logoImg.hidden = false;
        if (loadingSection) loadingSection.classList.add('has-logo');
      }, { once: true });
      logoImg.addEventListener('error', () => { logoImg.hidden = true; }, { once: true });
      logoImg.src = MEDIA.logo;
    }
    // 封面：参考站 key art，失败回落本地
    if (keyArt && MEDIA.cover) {
      keyArt.addEventListener('error', () => { if (CFG.cover.art) keyArt.src = CFG.cover.art; }, { once: true });
      keyArt.src = MEDIA.cover;
    }
    if (titleMotion && MEDIA.title) titleMotion.src = remote(MEDIA.title);
    // 封面视频：可选，用循环 mp4 替代静态 key art（失败自动回落到 key art）
    const coverSection = $('#cover');
    if (coverSection && CFG.cover && CFG.cover.video && !LITE) {
      const v = document.createElement('video');
      v.id = 'cover-video';
      v.className = 'cover-video';
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.setAttribute('aria-hidden', 'true');
      v.setAttribute('muted', '');
      v.preload = 'auto';
      v.src = remote(CFG.cover.video);
      v.addEventListener('error', () => { v.remove(); }, { once: true });
      v.addEventListener('loadeddata', () => {
        coverSection.classList.add('has-cover-video');
        const p = v.play();
        if (p && p.catch) p.catch(() => {});
      }, { once: true });
      if (titleMotion && titleMotion.parentNode === coverSection) coverSection.insertBefore(v, titleMotion);
      else coverSection.appendChild(v);
    }
  };
  wireMedia();

  // 加载页视频按参考站逻辑换焦点：每 12s 在 65/59/45/41/65% 间循环
  const FOCUS_STEPS = ['65%', '59%', '45%', '41%', '65%'];
  let focusTimer = 0;
  const startFocusCycle = () => {
    if (REDUCED || !loadingVideo || loadingVideo.hidden) return;
    let i = 0;
    const tick = () => {
      loadingSection && loadingSection.style.setProperty('--focus', FOCUS_STEPS[i % FOCUS_STEPS.length]);
      i += 1;
      focusTimer = setTimeout(tick, 12000);
    };
    tick();
  };
  const stopFocusCycle = () => { if (focusTimer) { clearTimeout(focusTimer); focusTimer = 0; } };
  startFocusCycle();

  /* ---------------- 声音 ---------------- */
  const SFX = window.PRANK_SFX || null;
  const soundCfg = CFG.sound || {};
  const soundOn = () => !!soundCfg.enabled;
  if (SFX) SFX.init(soundCfg);

  const MUTE_KEY = 'prankPort:muted';
  const readMuted = () => {
    try {
      const stored = localStorage.getItem(MUTE_KEY);
      if (stored === '1') return true;
      if (stored === '0') return false;
    } catch { /* 忽略 */ }
    return !!CFG.options.muted;
  };

  let muted = readMuted();
  // ?mute=1 直接静音开场（学校/办公室场景），?mute=0 反过来强制有声
  const muteParam = params.get('mute');
  if (muteParam === '1') muted = true;
  else if (muteParam === '0') muted = false;

  const bgm = new Audio();
  bgm.loop = true;
  bgm.preload = 'auto';
  if (CFG.prank.bgm) bgm.src = CFG.prank.bgm;
  bgm.volume = clamp(Number(CFG.prank.bgmVolume) || 0.8, 0, 1);

  const paintMute = () => {
    ['#mute-toggle', '#sound-toggle'].forEach((sel) => {
      const btn = $(sel);
      if (!btn) return;
      btn.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
      btn.title = muted ? 'Unmute (M)' : 'Mute (M)';
      btn.dataset.muted = muted ? '1' : '0';
    });
  };

  const applyMute = () => {
    bgm.muted = muted;
    $$('video, audio').forEach((v) => { if (v !== bgm) v.muted = muted ? true : v.dataset.keepMuted === '1'; });
    paintMute();
    if (SFX) SFX.mute(muted);
  };
  applyMute();

  const cue = (name, gain) => {
    if (!SFX || !soundOn() || muted) return;
    SFX.play(name, gain);
  };

  const persistMute = () => {
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch { /* 忽略 */ }
  };

  const toggleMute = () => {
    muted = !muted;
    applyMute();
    persistMute();
    if (!muted) cue('confirm', .6);
    toast(muted ? '已静音' : '已开启声音');
  };

  const bed = (name) => {
    if (!SFX || !soundOn()) return;
    SFX.bed(name || 'none');
  };

  const startBgm = () => {
    if (!CFG.prank.bgm || muted) return;
    bgm.play().then(() => { if (SFX) SFX.duck(6); }).catch(() => {});
  };

  /* ---------------- 阶段 ---------------- */
  const loading = $('#loading');
  const hud = $('#loading-hud');
  const cover = $('#cover');
  const strip = $('#launch-strip');
  const cinema = $('#cinema');
  const cinemaCard = $('#cinema-card');
  const prank = $('#prank');
  const prankStage = $('#prank-stage');
  const footer = $('#cinema-footer');
  const tools = $('#prank-tools');

  let phaseToken = 0;
  let progressTimer = 0;
  let currentPrankIndex = -1;
  let endingShown = false;
  let filmActive = false;
  let filmSkip = null;

  /* ---------------- 加载页 ---------------- */
  const artHost = $('#download-art');
  const artList = (CFG.loading.art || []).filter(Boolean);
  const detail = $('#download-detail');
  const percentNode = $('#loading-percent');
  const track = $('.loading-track');
  const trackFill = track ? track.querySelector('div') : null;
  const mark = $('#download-mark');
  const startBtn = $('#start-button');

  const buildArt = () => {
    if (!artHost) return [];
    artHost.innerHTML = '';
    if (!artList.length) {
      artHost.style.background = 'linear-gradient(160deg,#3a2a4a,#191325 60%,#0d0a14)';
      return [];
    }
    const imgs = artList.slice(0, 5).map((src, i) => {
      const img = el('img');
      img.src = src;
      img.alt = '';
      img.decoding = 'async';
      img.draggable = false;
      if (i === 0) img.classList.add('is-live');
      artHost.appendChild(img);
      return img;
    });
    return imgs;
  };

  const artImgs = buildArt();
  let artIndex = 0;
  const cycleArt = () => {
    if (artImgs.length < 2) return;
    const next = (artIndex + 1) % artImgs.length;
    artImgs[artIndex].classList.remove('is-live');
    artImgs[next].classList.add('is-live');
    artIndex = next;
  };

  const stages = CFG.loading.stages && CFG.loading.stages.length ? CFG.loading.stages : DEFAULTS.loading.stages;
  let stageIndex = -1;
  const nextStage = () => {
    if (!detail) return;
    const next = stageIndex + 1 >= stages.length ? 0 : stageIndex + 1;
    stageIndex = next;
    detail.style.opacity = '0';
    after(160, () => {
      detail.textContent = stages[next];
      detail.classList.add('is-on');
      detail.style.opacity = '';
    });
  };

  let ready = false;
  const setProgress = (value) => {
    const v = clamp(value, 0, 100);
    if (trackFill) trackFill.style.setProperty('--progress', String(v / 100));
    if (track) track.setAttribute('aria-valuenow', String(Math.round(v)));
    if (percentNode) percentNode.textContent = '(' + Math.round(v) + '%)';
    if (!ready && v >= CFG.loading.readyAt) becomeReady();
    if (v >= 100) {
      if (percentNode) percentNode.textContent = '(100%)';
    }
  };

  const becomeReady = () => {
    ready = true;
    if (mark) mark.hidden = false;
    if (startBtn) startBtn.hidden = false;
    if (hud) hud.dataset.ready = '1';
    announce('Ready to start');
    cue('ready');
  };

  const runLoading = () => {
    const duration = fast || forcePhase ? 0.001 : clamp(Number(CFG.loading.duration) || 16, 3, 120), secs = duration * 1000;
    const milestones = (!fast && !forcePhase && Array.isArray(CFG.loading.milestones) && CFG.loading.milestones.length > 1)
      ? CFG.loading.milestones : null;
    const t0 = performance.now();
    if (percentNode) percentNode.textContent = '(0%)';
    const artTimer = setInterval(cycleArt, 3800);
    bag.add(artTimer);

    const progressAt = (elapsed) => {
      if (!milestones) return (elapsed / secs) * 100;
      const t = elapsed / 1000;
      let prev = milestones[0];
      for (let i = 1; i < milestones.length; i += 1) {
        const next = milestones[i];
        if (t <= next[0]) {
          const span = next[0] - prev[0] || 1;
          const f = clamp((t - prev[0]) / span, 0, 1);
          return prev[1] + (next[1] - prev[1]) * f;
        }
        prev = next;
      }
      return 100;
    };

    let stageIdx = -1;
    const tick = (now) => {
      if (phaseToken !== 0) return;
      const p = progressAt(now - t0);
      setProgress(p);
      // 阶段文案跟随进度，而不是固定间隔硬切（参考站就是按资产包推进）
      const idx = clamp(Math.floor((p / 100) * stages.length), 0, stages.length - 1);
      if (idx !== stageIdx) { stageIdx = idx; nextStage(); }
      if (p < 100) progressTimer = requestAnimationFrame(tick);
    };
    progressTimer = requestAnimationFrame(tick);
  };

  const stopLoading = () => {
    cancelAnimationFrame(progressTimer);
    clearAll();
  };

  /* ---------------- 阶段切换 ---------------- */
  const showPhase = (name) => {
    const is = {
      loading: name === 'loading',
      cover: name === 'cover',
    };
    loading.hidden = false;
    loading.classList.toggle('is-out', !is.loading);
    hud.classList.toggle('is-out', !is.loading);
    hud.hidden = !is.loading;
    cover.hidden = !is.cover;
  };

  const playTitleMotion = () => {
    if (!titleMotion || !MEDIA.title) return;
    titleMotion.hidden = false;
    const hideTitle = () => { titleMotion.hidden = true; };
    titleMotion.addEventListener('ended', hideTitle, { once: true });
    titleMotion.addEventListener('error', hideTitle, { once: true });
    const p = titleMotion.play();
    if (p && p.catch) p.catch(hideTitle);
  };

  const toCover = () => {
    if (phaseToken !== 0) return;
    phaseToken = 1;
    stopLoading();
    stopFocusCycle();
    if (loadingVideo) { try { loadingVideo.pause(); } catch { /* 忽略 */ } }
    showPhase('cover');
    announce('Launch screen');
    cue('confirm');
    cue('whoosh', .8);
    bed(soundCfg.menuBed || 'pad');
    after(120, () => { strip.hidden = false; requestAnimationFrame(() => strip.classList.add('is-on')); });
    // 参考站封面上的动态标题层：与 key art 叠放，播完自动隐藏
    playTitleMotion();
    const art = new Image();
    art.src = CFG.cover.art || '';
    after(900, () => { if (!cover.hidden) strip.classList.add('is-on'); });
  };

  /* ---------------- 过场字卡 ---------------- */
  const renderCard = (card) => {
    if (!cinemaCard) return;
    cinemaCard.innerHTML = '';
    if (!card) return;
    if (card.type === 'image' && card.src) {
      const img = el('img');
      img.src = card.src;
      img.alt = card.alt || '';
      cinemaCard.appendChild(img);
      if (card.caption) cinemaCard.appendChild(el('p', null, text(card.caption)));
      return;
    }
    const fill = (s) => String(s || '').replace(/\{brand\}/g, brand.line1 + ' ' + brand.line2).replace(/\{title\}/g, brand.title || '');
    if (card.title) cinemaCard.appendChild(el('h2', null, text(fill(card.title))));
    if (card.subtitle) cinemaCard.appendChild(el('p', null, text(fill(card.subtitle))));
  };

  const runCinema = (token) => {
    const scenes = MEDIA.film ? ['studio', 'opening'].filter((k) => MEDIA.film[k]) : [];
    if (!scenes.length || !filmEl) { playCards(token); return; }
    cinema.hidden = false;
    footer.hidden = false;
    toolsStatus(false);
    filmEl.hidden = false;
    if (cinemaCard) cinemaCard.hidden = true;
    let index = 0;
    let closed = false;

    const finish = () => {
      if (closed) return;
      closed = true;
      filmActive = false;
      filmSkip = null;
      try { filmEl.pause(); } catch { /* 忽略 */ }
      cinema.classList.add('is-out');
      cue('whoosh', .7);
      after(560, () => {
        cinema.hidden = true;
        cinema.classList.remove('is-out');
        filmEl.hidden = true;
        filmEl.removeAttribute('src');
        if (cinemaCard) cinemaCard.hidden = false;
        if (token === phaseToken) runPrank(token);
      });
    };

    const playScene = () => {
      if (closed || token !== phaseToken) return;
      if (index >= scenes.length) { finish(); return; }
      const key = scenes[index];
      index += 1;
      const src = remote(MEDIA.film[key]);
      filmEl.src = src;
      filmEl.currentTime = 0;
      filmEl.muted = muted || !soundOn();
      filmEl.volume = Math.min(1, Math.max(0, Number(soundCfg.filmVolume ?? .9)));
      let settled = false;
      const once = (why) => {
        if (settled) return;
        settled = true;
        if (why === 'error') {
          closed = true;
          filmActive = false;
          filmSkip = null;
          filmEl.hidden = true;
          filmEl.removeAttribute('src');
          if (cinemaCard) cinemaCard.hidden = false;
          playCards(token);
          return;
        }
        // studio 播完 → 首次设置（参考站就是这段进 #menu），设置完继续片头
        if (key === 'studio' && setupOn && window.PRANK_SETUP) {
          try { filmEl.pause(); } catch { /* 忽略 */ }
          cue('tab');
          cinema.hidden = true;
          if (footer) footer.hidden = true;
          window.PRANK_SETUP.open({
            onDone: () => {
              if (closed || token !== phaseToken) return;
              cinema.hidden = false;
              if (footer) footer.hidden = false;
              filmEl.currentTime = 0;
              playScene();
            },
          });
          return;
        }
        cue('whoosh', .65);
        playScene();
      };
      filmEl.addEventListener('ended', () => once('ended'), { once: true });
      filmEl.addEventListener('error', () => once('error'), { once: true });
      // 参考站的片头只取前 39 秒（37s 切 PRESENTS、39s 收片），主档本身有 4 分钟
      if (key === 'opening' && Number(MEDIA.openingStop) > 0) {
        const stopAt = Number(MEDIA.openingStop);
        const onTime = () => {
          if (filmEl.currentTime >= stopAt) {
            filmEl.removeEventListener('timeupdate', onTime);
            try { filmEl.pause(); } catch { /* 忽略 */ }
            once('ended');
          }
        };
        filmEl.addEventListener('timeupdate', onTime);
      }
      cue(key === 'studio' ? 'sting' : 'whoosh', .9);
      const p = filmEl.play();
      if (p && p.catch) p.catch(() => once('error'));
    };

    filmActive = true;
    filmSkip = finish;
    playScene();
  };

  /* 视频外链不可用时的降级：回到原来的黑场字卡序列 */
  const playCards = (token) => {
    const cards = CFG.cinema || [];
    if (!cards.length) { runPrank(token); return; }
    cinema.hidden = false;
    footer.hidden = false;
    toolsStatus(false);
    if (cinemaCard) cinemaCard.hidden = false;
    let i = 0;
    const step = () => {
      if (token !== phaseToken) return;
      if (i >= cards.length) {
        cinema.classList.add('is-out');
        cue('whoosh', .7);
        after(560, () => { cinema.hidden = true; cinema.classList.remove('is-out'); runPrank(token); });
        return;
      }
      const card = cards[i];
      if (i === 0) { renderCard(card); cue('sting', .8); }
      else {
        cinemaCard.classList.add('is-swap');
        cue('tab');
        after(320, () => { renderCard(card); cinemaCard.classList.remove('is-swap'); });
      }
      i += 1;
      after((Number(card.duration) || 2.2) * 1000, step);
    };
    step();
  };

  const startExperience = () => {
    if (phaseToken !== 1) return;
    phaseToken = 2;
    strip.classList.remove('is-on');
    after(320, () => { cover.hidden = true; strip.hidden = true; });
    applyMute();
    cue('confirm');
    cue('whoosh', .9);
    bed('room');
    startBgm();
    runCinema(2);
    announce('Cinematic');
  };

  /* ---------------- 整蛊 ---------------- */
  const toolsStatus = (on) => {
    if (tools) tools.hidden = !on;
  };

  const clearStage = () => {
    if (!prankStage) return;
    $$('.prank-item').forEach((n) => {
      const v = n.querySelector('video, audio');
      if (v) { try { v.pause(); } catch {} }
      n.classList.add('is-out');
    });
    prankStage.innerHTML = '';
  };

  // ?preset=office|campus|couple 用预设主题包替换整蛊段文案（素材仍可自己换）
  const presetKey = params.get('preset');
  const preset = presetKey && window.PRANK_PRESETS ? window.PRANK_PRESETS[presetKey] : null;
  const items = (preset && Array.isArray(preset.items) ? preset.items : (CFG.prank.items || [])).slice();

  /* 素材缺失时的优雅回落：不显示空白/黑屏，换成可读的文字卡 */
  const fallback = (node, item) => {
    if (node.dataset.fallback) return;
    node.dataset.fallback = '1';
    node.dataset.type = 'text';
    node.textContent = '';
    const wrap = el('div', 'prank-text');
    const title = item.fallbackTitle || item.title;
    const body = item.fallbackBody || item.body || item.caption;
    if (title) wrap.appendChild(el('h2', null, text(title)));
    if (body) wrap.appendChild(el('p', null, text(body)));
    node.appendChild(wrap);
  };

  const buildItem = (item) => {
    const node = el('div', 'prank-item');
    node.dataset.type = item.type || 'text';
    const type = item.type || 'text';

    if (type === 'image') {
      const img = el('img', 'prank-media');
      img.src = item.src || '';
      img.alt = item.alt || '';
      img.draggable = false;
      img.addEventListener('error', () => fallback(node, item), { once: true });
      node.appendChild(img);
      const tint = el('div');
      tint.style.cssText = 'position:absolute;inset:0;background:radial-gradient(110% 80% at 50% 45%,transparent 45%,rgba(0,0,0,.55));';
      node.appendChild(tint);
      if (item.caption) node.appendChild(el('p', 'prank-caption', text(item.caption)));
      return node;
    }

    if (type === 'video') {
      const video = el('video', 'prank-media');
      const src = item.src || '';
      video.playsInline = true;
      video.loop = !!item.loop;
      video.muted = muted;
      video.dataset.keepMuted = item.keepMuted ? '1' : '0';
      video.preload = 'auto';
      if (item.controls) video.setAttribute('controls', '');
      // 同目录同名 .webm 作为并行源：Chrome / Safari 取 mp4，开源 Chromium（CI 冒烟）取 webm
      if (/\.mp4(\?|$)/.test(src)) {
        const webm = document.createElement('source');
        webm.src = src.replace(/\.mp4(\?|$)/, '.webm$1');
        webm.type = 'video/webm';
        video.appendChild(webm);
        const mp4 = document.createElement('source');
        mp4.src = src;
        mp4.type = 'video/mp4';
        video.appendChild(mp4);
      } else {
        video.src = src;
      }
      video.addEventListener('error', () => fallback(node, item), { once: true });
      node.appendChild(video);
      if (item.caption) node.appendChild(el('p', 'prank-caption', text(item.caption)));
      return node;
    }

    if (type === 'audio') {
      const wrap = el('div', 'prank-text');
      if (item.title) wrap.appendChild(el('h2', null, text(item.title)));
      if (item.body) wrap.appendChild(el('p', null, text(item.body)));
      const audio = el('audio');
      audio.src = item.src || '';
      audio.controls = true;
      audio.loop = !!item.loop;
      audio.dataset.keepMuted = '0';
      wrap.appendChild(audio);
      node.appendChild(wrap);
      return node;
    }

    if (type === 'embed') {
      const frame = el('iframe');
      frame.src = item.src || '';
      frame.loading = 'lazy';
      frame.allow = 'autoplay; fullscreen; encrypted-media';
      frame.setAttribute('referrerpolicy', 'no-referrer');
      node.appendChild(frame);
      return node;
    }

    // 假下载：进度条爬到 99.x% 卡住，配一句连接失败，笑点比黑屏稳
    if (type === 'download') {
      const wrap = el('div', 'prank-text prank-download');
      if (item.title) wrap.appendChild(el('h2', null, text(item.title)));
      if (item.body) wrap.appendChild(el('p', null, text(item.body)));
      const bar = el('div', 'dl-bar');
      const fill = el('i', 'dl-fill');
      bar.appendChild(fill);
      const meta = el('div', 'dl-meta');
      const pct = el('span', 'dl-pct', '0.0%');
      const speed = el('span', 'dl-speed', text(item.speed || '12.4 MB/s · 3.1 GB / 3.1 GB'));
      meta.appendChild(pct);
      meta.appendChild(speed);
      wrap.appendChild(bar);
      wrap.appendChild(meta);
      const note = el('p', 'dl-note', text(item.note || 'CONNECTING TO CDN…'));
      wrap.appendChild(note);
      const retry = el('button', 'dl-retry');
      retry.type = 'button';
      retry.textContent = text(item.retryLabel || 'RETRY');
      wrap.appendChild(retry);

      const total = Math.max(2000, Number(item.duration || 12) * 1000);
      const cap = Math.min(99.9, Math.max(10, Number(item.stallAt || 99.9)));
      const stalledNote = text(item.stalledNote || 'CONNECTION LOST · 校验失败，请重试');
      let start = Date.now();
      const reset = () => {
        start = Date.now();
        note.textContent = text(item.note || 'CONNECTING TO CDN…');
        note.classList.remove('is-stalled');
        cue('tab', .4);
      };
      retry.addEventListener('click', (e) => { e.stopPropagation(); reset(); });
      const tick = () => {
        if (!wrap.isConnected) return;
        const p = Date.now() - start;
        const value = Math.min(cap, (p / (total * 0.8)) * cap);
        fill.style.width = value.toFixed(2) + '%';
        pct.textContent = value.toFixed(1) + '%';
        if (value >= cap - 0.05) {
          note.textContent = stalledNote;
          note.classList.add('is-stalled');
        } else {
          const left = Math.max(0, total - p) / 1000;
          const head = item.note || 'CONNECTING TO CDN…';
          note.textContent = head + ' · ' + (left > 1 ? Math.ceil(left) + 's' : 'VERIFYING');
        }
        if (wrap.isConnected) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      node.appendChild(wrap);
      return node;
    }

    // 排队中：位次缓慢减少，中途被“插队”弹回更后面，讽刺拉满，同样不需要素材
    if (type === 'queue') {
      const wrap = el('div', 'prank-text prank-queue');
      if (item.title) wrap.appendChild(el('h2', null, text(item.title)));
      if (item.body) wrap.appendChild(el('p', null, text(item.body)));
      const start = Math.max(1, Number(item.start) || 1284004);
      const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      const pos = el('div', 'q-pos');
      const num = el('span', 'q-num', '#' + fmt(start));
      const label = el('span', 'q-label', text(item.label || 'PLAYERS AHEAD'));
      pos.appendChild(num);
      pos.appendChild(label);
      wrap.appendChild(pos);
      const bar = el('div', 'q-bar');
      bar.appendChild(el('i', 'q-fill'));
      wrap.appendChild(bar);
      const note = el('p', 'q-note');
      wrap.appendChild(note);

      const total = Math.max(2000, Number(item.duration || 14) * 1000);
      const rate = Math.max(1, Number(item.rate) || 180);
      const bumpAt = clamp(Number(item.bumpAt) || 62, 5, 95);
      const bumpTo = Math.max(start, Number(item.bumpedTo) || Math.round(start * 1.55));
      const noteBase = item.note || 'ESTIMATED WAIT';
      const bumpedNote = item.bumpedNote || 'QUEUE REBUILT · PRIORITY PASS REQUIRED';
      const t0 = Date.now();
      let bumped = false;
      let bumpedAt = 0;
      const tick = () => {
        if (!wrap.isConnected) return;
        const p = Math.min(total, Date.now() - t0);
        let n;
        if (bumped) {
          n = Math.max(1, bumpTo - rate * ((p - bumpedAt) / 1000));
        } else {
          n = Math.max(1, start - rate * (p / 1000));
          if ((p / total) * 100 >= bumpAt) {
            bumped = true;
            bumpedAt = p;
            n = Math.max(n, bumpTo);
            wrap.classList.add('is-bumped');
            cue('glitch', .5);
          }
        }
        num.textContent = '#' + fmt(n);
        const left = Math.max(0, total - p) / 1000;
        note.textContent = (bumped ? bumpedNote : noteBase) + ' · ' + (left > 1 ? Math.ceil(left) + 's' : 'CHECKING SESSION');
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      node.appendChild(wrap);
      return node;
    }

    const wrap = el('div', 'prank-text');
    if (item.title) wrap.appendChild(el('h2', null, text(item.title)));
    if (item.body) wrap.appendChild(el('p', null, text(item.body)));
    node.appendChild(wrap);
    return node;
  };

  /* 整蛊视频的迷你控制条：暂停/继续 + 进度条 + 时间码
     空格键暂停，→ 跳过当前段；暂停时不会触发自动推进（不打断观众的耐心） */
  const wireControls = (node, video) => {
    if (CFG.options && CFG.options.prankControls === false) return;
    const bar = el('div', 'prank-ctl');
    const toggle = el('button', 'ctl-toggle');
    toggle.type = 'button';
    toggle.setAttribute('aria-label', '暂停 / 继续');
    toggle.textContent = '❚❚';
    const track = el('div', 'ctl-track');
    const fill = el('i', 'ctl-fill');
    track.appendChild(fill);
    const time = el('span', 'ctl-time', '0:00 / 0:00');
    bar.appendChild(toggle);
    bar.appendChild(track);
    bar.appendChild(time);
    node.appendChild(bar);

    const fmt = (s) => {
      if (!Number.isFinite(s) || s < 0) return '0:00';
      const m = Math.floor(s / 60);
      const ss = Math.floor(s % 60);
      return m + ':' + String(ss).padStart(2, '0');
    };
    const paint = () => {
      const d = video.duration || 0;
      const t = video.currentTime || 0;
      fill.style.width = (d ? Math.min(100, (t / d) * 100) : 0).toFixed(2) + '%';
      time.textContent = fmt(t) + ' / ' + fmt(d);
    };
    video.addEventListener('timeupdate', paint);
    video.addEventListener('loadedmetadata', paint);
    video.addEventListener('durationchange', paint);

    const hold = (on) => {
      node.dataset.hold = on ? '1' : '0';
      toggle.textContent = on ? '▶' : '❚❚';
      toggle.setAttribute('aria-label', on ? '继续播放' : '暂停');
    };
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (video.paused) {
        const p = video.play();
        if (p && p.catch) p.catch(() => {});
        hold(false);
        cue('tab', .35);
      } else {
        video.pause();
        hold(true);
        cue('down', .35);
      }
    });
    track.addEventListener('click', (e) => {
      e.stopPropagation();
      const r = track.getBoundingClientRect();
      if (!r.width || !Number.isFinite(video.duration)) return;
      const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      video.currentTime = video.duration * ratio;
      paint();
    });
    const onKey = (e) => {
      if (prank.hidden || !node.isConnected) return;
      const menuNode = $('#menu');
      if (menuNode && !menuNode.hidden) return;
      if (e.code === 'Space') { e.preventDefault(); toggle.click(); }
      else if (e.code === 'ArrowRight') { e.preventDefault(); skipItem(); }
    };
    document.addEventListener('keydown', onKey);
    const mo = new MutationObserver(() => {
      if (node.isConnected) return;
      document.removeEventListener('keydown', onKey);
      mo.disconnect();
    });
    mo.observe(prankStage, { childList: true });
  };

  const runPrank = (token) => {
    prank.hidden = false;
    phaseToken = token;
    // ?to=2 可直接从第 2 段整蛊内容开始（1 起算，方便分享指定梗）
    const to = Number(params.get('to'));
    const start = Number.isFinite(to) && to >= 1 ? Math.min(items.length - 1, Math.floor(to) - 1) : 0;
    currentPrankIndex = start;
    toolsStatus(true);
    footer.hidden = false;
    if (CFG.options && CFG.options.jokeBadge === false) {
      const old = $('#joke-badge');
      if (old) old.remove();
    } else if (!$('#joke-badge')) {
      const badge = document.createElement('div');
      badge.id = 'joke-badge';
      badge.className = 'joke-badge';
      badge.textContent = 'JUST A PRANK';
      prank.appendChild(badge);
    }
    if (items.length === 0) { showEnding(); return; }
    playItem(start, token);
  };

  const playItem = (index, token) => {
    if (token !== phaseToken) return;
    clearStage();
    if (index >= items.length) { showEnding(); return; }
    currentPrankIndex = index;
    const item = items[index] || {};
    const node = buildItem(item);
    prankStage.appendChild(node);
    requestAnimationFrame(() => node.classList.add('is-live'));
    const vidNode = node.querySelector('video');
    if (vidNode) wireControls(node, vidNode);

    const reveal = { text: 'tab', image: 'option', video: 'option', audio: 'adjust', embed: 'tab', download: 'adjust', queue: 'adjust' };
    if (index === 0) {
      cue('sting', .9);
      if (!REDUCED) after(110, () => cue('glitch', .7));
    } else {
      cue(reveal[item.type] || 'tab', .75);
    }

    const media = node.querySelector('video, audio');
    if (media) {
      media.muted = media.dataset.keepMuted === '1' ? true : muted;
      const p = media.play();
      if (p && p.then) p.then(() => { if (SFX) SFX.duck(8); }).catch(() => {});
    }

    const dur = Number(item.duration) || (item.type === 'text' ? 3.5 : item.type === 'download' ? 12 : item.type === 'queue' ? 14 : 5);
    if (item.type === 'video' && !item.duration && media) {
      let settled = false;
      const advance = () => {
        if (settled || token !== phaseToken) return;
        // 观众手动暂停了：不推进，等他按继续
        if (node.dataset.hold === '1') { after(900, advance); return; }
        settled = true;
        playItem(index + 1, token);
      };
      media.addEventListener('ended', advance, { once: true });
      // 自动播放被浏览器拦截（停在 0 秒且 paused）：2.5 秒后退回文字卡继续往下走
      after(2500, () => {
        if (settled || token !== phaseToken) return;
        if (node.dataset.hold === '1') return;
        if (!media.paused || media.currentTime > 0.2) return;
        node.dataset.fallback = '1';
        const note = el('h3');
        note.textContent = item.fallbackTitle || 'PLAYBACK BLOCKED · 点任意处继续';
        node.appendChild(note);
        if (media.tagName === 'AUDIO') media.remove();
        after(4200, advance);
      });
      // 素材缺失 / 解码失败：回落文字卡已经出现，留几秒阅读就往下走
      const t0 = Date.now();
      let blocked = 0;
      const watch = () => {
        if (settled || token !== phaseToken) return;
        if (node.dataset.hold === '1') { after(300, watch); return; }
        if (node.dataset.fallback) { if (media.tagName === 'AUDIO') media.remove(); after(4200, advance); return; }
        // 自动播放被浏览器拦截：3 秒内停在 0 秒且暂停，就退回文字卡往下走
        if (media.paused && media.currentTime === 0) {
          blocked += 1;
          if (blocked > 15) {
            node.dataset.fallback = '1';
            const t = el('h3');
            t.textContent = item.fallbackTitle || 'PLAYBACK BLOCKED';
            node.appendChild(t);
            after(4200, advance);
            return;
          }
        } else {
          blocked = 0;
        }
        if (Date.now() - t0 < 4000) { after(200, watch); return; }
        // 兜底：视频过长时最多 90 秒
        after(90000, advance);
      };
      after(200, watch);
      return;
    }
    // 假下载/排队多停 1.2s，让「卡住/被插队」那一帧被看见
    const holdMs = item.type === 'download' || item.type === 'queue' ? 1200 : 0;
    after(dur * 1000 + holdMs, () => { if (token === phaseToken) playItem(index + 1, token); });
  };

  /* 卡死看门狗：视频因自动播放被拦或 token 被抢占停在 0 秒时，4 秒后强推下一段 */
  let stallAt = 0;
  let stallIdx = -1;
  setInterval(() => {
    if (prank.hidden || !prankStage) { stallAt = 0; stallIdx = -1; return; }
    const v = prankStage.querySelector('video');
    if (!v) { stallAt = 0; stallIdx = -1; return; }
    // 手动按了暂停：不算卡死
    if (v.closest('.prank-item') && v.closest('.prank-item').dataset.hold === '1') { stallAt = 0; return; }
    if (!(v.paused && v.currentTime < 0.2)) { stallAt = 0; return; }
    if (!stallAt || stallIdx !== currentPrankIndex) { stallAt = Date.now(); stallIdx = currentPrankIndex; return; }
    if (Date.now() - stallAt > 4000) {
      stallAt = 0;
      playItem(currentPrankIndex + 1, phaseToken);
    }
  }, 1000);

  const skipItem = () => {
    // 首次设置页打开时，Esc 归它自己处理（返回上一步）
    const menuNode = $('#menu');
    if (menuNode && !menuNode.hidden) return;
    // 片头视频还在播：跳过整段片头，直接进整蛊
    if (filmActive && filmSkip) {
      const fn = filmSkip;
      filmSkip = null;
      fn();
      return;
    }
    if (phaseToken < 2 && prank.hidden) return;
    const token = ++phaseToken;
    clearAll();
    cue('down');
    playItem(currentPrankIndex + 1, token);
  };

  /* ---------------- 结局 ---------------- */
  /* 结局页分享卡：纯 canvas 生成 1200×630 PNG，无需任何外部依赖 */
  const saveShareCard = (ending) => {
    const brand = (CFG.brand && CFG.brand.name) || 'PRANK PORT';
    const url = (CFG.options && CFG.options.shareUrl) || location.href.split('?')[0];
    // 分享卡配色 / 落款可在 ending.card 里换
    const card = (ending && ending.card) || {};
    const stops = Array.isArray(card.bg) && card.bg.length >= 3 ? card.bg : ['#1b0f2a', '#3a1230', '#120a18'];
    const accent = card.accent || '#59e6ff';
    const accent2 = card.accent2 || '#ff4fd8';
    const cvs = document.createElement('canvas');
    cvs.width = 1200;
    cvs.height = 630;
    const g = cvs.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 1200, 630);
    bg.addColorStop(0, stops[0]);
    bg.addColorStop(0.55, stops[1]);
    bg.addColorStop(1, stops[2]);
    g.fillStyle = bg;
    g.fillRect(0, 0, 1200, 630);
    g.strokeStyle = 'rgba(255,255,255,.10)';
    g.lineWidth = 2;
    for (let i = -180; i < 1400; i += 46) {
      g.beginPath();
      g.moveTo(i, 630);
      g.lineTo(i + 220, 360);
      g.stroke();
    }
    const grad = g.createLinearGradient(80, 0, 520, 0);
    grad.addColorStop(0, accent);
    grad.addColorStop(1, accent2);
    g.fillStyle = grad;
    g.font = '700 84px "Barlow Condensed", Impact, sans-serif';
    g.fillText(brand.toUpperCase(), 80, 150);
    g.fillStyle = '#ffffff';
    g.font = '700 96px "Barlow Condensed", Impact, sans-serif';
    g.fillText(String(ending.title || 'WASTED').toUpperCase(), 80, 330);
    g.fillStyle = 'rgba(255,255,255,.72)';
    g.font = '400 34px "Kumbh Sans", system-ui, sans-serif';
    g.fillText(String(ending.subtitle || 'You have been pranked.'), 80, 400);
    g.fillStyle = card.urlColor || '#ffd7f6';
    g.font = '600 30px "Kumbh Sans", system-ui, sans-serif';
    g.fillText(url.replace(/^https?:\/\//, ''), 80, 500);
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.font = '400 22px "Kumbh Sans", system-ui, sans-serif';
    g.fillText(card.footer || 'UNOFFICIAL PARODY · NOT AFFILIATED WITH ANY GAME PUBLISHER', 80, 570);
    cvs.toBlob((blob) => {
      if (!blob) { toast('分享卡生成失败，可尝试截图'); return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'prank-share-card.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      if (typeof toast === 'function') toast('已保存分享卡');
    }, 'image/png');
  };

  /* 本地二维码：assets/vendor/qr/qrcode.js（MIT）现算现画，不发任何外网请求 */
  const localQrSvg = (data) => {
    const q = window.qrcode;
    if (typeof q !== 'function') return '';
    try {
      const code = q(0, 'M');
      code.addData(data);
      code.make();
      return code.createSvgTag({ cellSize: 3, margin: 3, scalable: true });
    } catch {
      return '';
    }
  };

  const showEnding = () => {
    if (endingShown) return;
    endingShown = true;
    const token = ++phaseToken;
    const badgeNode = $('#joke-badge');
    if (badgeNode) badgeNode.remove();
    clearAll();
    clearStage();
    prank.hidden = false;
    footer.hidden = false;
    toolsStatus(false);
    cue('impact');
    if (SFX) SFX.stopBeds();

    const ending = CFG.ending || {};
    const exits = Array.isArray(ending.links) ? ending.links.filter((l) => l && l.url) : [];
    const wrap = el('div');
    wrap.id = 'wasted';
    wrap.innerHTML = `
      <h2 class="wasted-title"><span>${text(ending.title || 'WASTED')}</span></h2>
      ${ending.subtitle ? `<p class="wasted-sub">${text(ending.subtitle)}</p>` : ''}
      <div class="wasted-actions">
        <button type="button" data-act="replay">${text(ending.replayLabel || 'PLAY AGAIN')}</button>
        <a href="${share ? share.href : '#'}" data-act="share" target="_blank" rel="noopener noreferrer">${text(ending.shareLabel || 'SHARE')}</a>
        ${ending.shareCard === false ? '' : '<button type="button" data-act="card">SAVE SHARE CARD</button>'}
        ${exits.map((l) => `<a href="${text(l.url)}" target="_blank" rel="noopener noreferrer">${text(l.label || 'OPEN')}</a>`).join('')}
        <a href="studio.html">MAKE YOUR OWN</a>
      </div>
      ${ending.note ? `<p class="wasted-note">${text(ending.note)}</p>` : ''}
    `;
    prankStage.appendChild(wrap);

    wrap.querySelector('[data-act="replay"]').addEventListener('click', () => {
      location.href = location.href.split('?')[0].split('#')[0];
    });

    const cardBtn = wrap.querySelector('[data-act="card"]');
    if (cardBtn) cardBtn.addEventListener('click', () => saveShareCard(ending));

    // 分享按钮：手机/新浏览器优先走系统分享面板，桌面回落 X 网页
    const shareBtn = wrap.querySelector('[data-act="share"]');
    if (shareBtn && navigator.share) {
      shareBtn.addEventListener('click', (e) => {
        const payload = {
          title: brand.title || 'Prank Port',
          text: (ending.title || 'WASTED') + ' — ' + (ending.subtitle || 'You have been pranked.'),
          url: shareUrl,
        };
        e.preventDefault();
        navigator.share(payload).catch(() => {
          if (shareBtn.href && shareBtn.href !== '#') window.open(shareBtn.href, '_blank', 'noopener');
        });
      });
    }

    // 结局页二维码：扫码即可把同一条梗发给朋友（?to= 直达会一起带过去）
    if (ending.shareQr !== false) {
      const target = (CFG.options && CFG.options.shareUrl) || location.href.split('#')[0];
      const qr = document.createElement('div');
      qr.className = 'share-qr';
      qr.innerHTML = `
        <div class="qr-head">扫码直达 · 把这条梗发给朋友</div>
        <div class="qr-code" role="img" aria-label="分享二维码"></div>
        <code class="qr-url">${text(target.replace(/^https?:\/\//, ''))}</code>
        <button type="button" class="qr-copy" data-act="copy">COPY LINK</button>
      `;
      wrap.appendChild(qr);
      const host = qr.querySelector('.qr-code');
      const markup = localQrSvg(target);
      if (markup) host.innerHTML = markup;
      else qr.classList.add('is-failed');
      qr.querySelector('.qr-copy').addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(target);
          toast('链接已复制');
        } catch {
          toast('复制失败，请手动选中');
        }
      });
    }

    announce('Ending');
    if (token !== phaseToken) return;
  };

  /* ---------------- 交互 ---------------- */
  const bindStart = () => {
    $$('[data-action="start"]').forEach((btn) => {
      btn.addEventListener('pointerenter', () => { if (!isTouch) cue('up', .7); });
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (btn === startBtn) { toCover(); return; }
        startExperience();
      });
    });
  };
  bindStart();

  /* 音频解锁：浏览器要求先有一次用户手势 */
  let primed = false;
  const primeAudio = () => {
    if (primed) return;
    primed = true;
    if (!SFX || !soundOn()) return;
    SFX.unlock();
    if (phaseToken === 0) bed(soundCfg.loadingBed || 'boot');
    else if (phaseToken === 1) bed(soundCfg.menuBed || 'pad');
    else bed('room');
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach((evt) => {
    document.addEventListener(evt, primeAudio, { capture: true, passive: true });
  });

  const onKey = (e) => {
    if (e.repeat) return;
    const key = e.key;
    if (key === 'Enter' || key === ' ') {
      if (!loading.hidden && ready) { e.preventDefault(); toCover(); }
      else if (!cover.hidden) { e.preventDefault(); startExperience(); }
      return;
    }
    if (key === 'Escape') {
      if (phaseToken >= 2) { skipItem(); toast('已跳过当前内容'); }
      return;
    }
    if (key === 'm' || key === 'M') {
      muted = !muted;
      applyMute();
      persistMute();
      if (!muted) cue('confirm', .6);
      toast(muted ? '已静音' : '已开启声音');
      return;
    }
    if (key === 'f' || key === 'F') {
      const fs = $('#fullscreen-toggle');
      if (fs) { e.preventDefault(); fs.click(); }
      return;
    }
    // 参考站：页脚两个快捷键 X / A
    const hint = key.toLowerCase();
    if ((hint === 'x' || hint === 'a') && footer && !footer.hidden) {
      const link = $(hint === 'x' ? '#x-share-link' : '#x-follow-link');
      const href = link && link.getAttribute('href');
      if (href && href !== '#') {
        e.preventDefault();
        cue('confirm', .55);
        window.open(href, '_blank', 'noopener');
      }
    }
  };
  document.addEventListener('keydown', onKey);

  /* ---------------- 手柄（Gamepad API） ---------------- */
  // 不用第三方库：A 确认 / B 返回 / 十字键与左摇杆导航，接上自动提示
  const pressKey = (key, code) => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key, code: code || key, bubbles: true, cancelable: true }));
  };
  const initGamepad = () => {
    if (!(navigator.getGamepads && CFG.options && CFG.options.gamepad !== false)) return;
    const DEAD = 0.65;
    const MAP = {
      0: ['Enter', 'Enter'],        // A
      1: ['Escape', 'Escape'],      // B
      9: ['Enter', 'Enter'],        // Start
      12: ['ArrowUp', 'ArrowUp'],   // 十字键上
      13: ['ArrowDown', 'ArrowDown'],
      14: ['ArrowLeft', 'ArrowLeft'],
      15: ['ArrowRight', 'ArrowRight'],
    };
    const held = new Map();
    let connected = false;
    let raf = 0;
    const pressed = (b) => !!(b && (typeof b === 'object' ? b.pressed || b.value > 0.5 : b));
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const pads = navigator.getGamepads() || [];
      let pad = null;
      for (let i = 0; i < pads.length; i += 1) { if (pads[i] && pads[i].connected) { pad = pads[i]; break; } }
      if (!pad) {
        if (connected) { connected = false; toast('手柄已断开'); }
        return;
      }
      if (!connected) { connected = true; toast('手柄已连接'); cue('confirm', .5); }
      const prev = held.get(pad.index) || {};
      const now = {};
      Object.keys(MAP).forEach((i) => { now[i] = pressed(pad.buttons[Number(i)]); });
      const ax = pad.axes[0] || 0;
      const ay = pad.axes[1] || 0;
      if (Math.abs(ay) > DEAD) now[ay < 0 ? '12' : '13'] = true;
      if (Math.abs(ax) > DEAD) now[ax < 0 ? '14' : '15'] = true;
      Object.keys(now).forEach((i) => {
        if (now[i] && !prev[i]) { pressKey(MAP[i][0], MAP[i][1]); }
      });
      held.set(pad.index, now);
    };
    raf = requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
      else if (!raf) raf = requestAnimationFrame(tick);
    });
  };
  initGamepad();

  /* 切到后台自动暂停整蛊段媒体，回来只恢复被自动暂停的那些：
     避免锁屏/开会时背景里继续放歌，也不覆盖观众自己按下的暂停 */
  document.addEventListener('visibilitychange', () => {
    if (!prankStage) return;
    const media = Array.from(prankStage.querySelectorAll('video, audio'));
    if (document.hidden) {
      media.forEach((m) => {
        if (m.paused) return;
        m.dataset.autoPaused = '1';
        m.pause();
      });
      return;
    }
    media.forEach((m) => {
      if (m.dataset.autoPaused !== '1') return;
      delete m.dataset.autoPaused;
      if (!m.isConnected || !prank || prank.hidden) return;
      const item = m.closest('.prank-item');
      if (item && item.dataset.hold === '1') return;
      const p = m.play();
      if (p && p.catch) p.catch(() => {});
    });
  });

  /* ---------------- 快捷键表（? 键） ---------------- */
  const HELP_ROWS = [
    ['Enter / Space', '确认 · 开始 · 暂停/继续当前视频'],
    ['Esc', '返回上一步 · 跳过当前整蛊内容'],
    ['← / →', '设置页切换选项 · 拖动视频进度'],
    ['M', '静音开关'],
    ['X / A', '打开页脚分享 / 关注链接'],
    ['F', '全屏切换'],
    ['?', '打开这张快捷键表'],
    ['手柄 A / B', '确认 / 返回（十字键或左摇杆导航）'],
  ];
  let helpBox = null;
  const closeHelp = () => { if (helpBox) helpBox.hidden = true; };
  const toggleHelp = () => {
    if (!(CFG.options && CFG.options.helpKeys !== false)) return;
    if (!helpBox) {
      helpBox = document.createElement('div');
      helpBox.id = 'key-help';
      helpBox.hidden = true;
      helpBox.setAttribute('role', 'dialog');
      helpBox.setAttribute('aria-label', '快捷键');
      helpBox.innerHTML = `
        <div class="key-help-panel">
          <div class="key-help-head">
            <span>快捷键</span>
            <span class="key-help-tip">按 ? 或 Esc 关闭</span>
            <button type="button" class="key-help-close" data-close aria-label="关闭">✕</button>
          </div>
          <ul>
            ${HELP_ROWS.map(([k, d]) => `<li><kbd>${k}</kbd><span>${d}</span></li>`).join('')}
          </ul>
        </div>`;
      document.body.appendChild(helpBox);
      helpBox.addEventListener('click', (e) => {
        if (e.target === helpBox || e.target.closest('[data-close]')) closeHelp();
      });
    }
    helpBox.hidden = !helpBox.hidden;
    if (!helpBox.hidden) cue('tab', .5);
  };
  const isHelpKey = (e) => e.key === '?' || (e.key === '/' && e.shiftKey);
  document.addEventListener('keydown', (e) => {
    if (!isHelpKey(e)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    toggleHelp();
  }, true);
  document.addEventListener('keydown', (e) => {
    if (!helpBox || helpBox.hidden) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.key === 'Escape' || e.key === '?') closeHelp();
  }, true);

  const gradientHit = () => {
    // 移动端：整块封面可点，避免小屏按钮太小
    if (!isTouch) return;
    cover && cover.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      if (phaseToken === 1 && !strip.hidden) startExperience();
    });
  };
  gradientHit();

  /* 跳过 / 静音按钮 */
  const skipBtn = $('#skip-button');
  if (skipBtn) skipBtn.addEventListener('click', () => { skipItem(); toast('已跳过当前内容'); });
  ['#mute-toggle'].forEach((sel) => {
    const btn = $(sel);
    if (btn) btn.addEventListener('click', toggleMute);
  });

  /* 页脚链接的点击反馈 */
  ['#x-share-link', '#x-follow-link'].forEach((sel) => {
    const link = $(sel);
    if (!link) return;
    link.addEventListener('pointerenter', () => { if (!isTouch) cue('up', .5); });
    link.addEventListener('click', () => cue('confirm', .6));
  });

  /* 全屏 */
  const fsBtn = $('#fullscreen-toggle');
  const fsTools = $('#fullscreen-tools');
  if (fsBtn && fsTools) {
    fsTools.hidden = false;
    fsBtn.addEventListener('click', () => {
      cue('adjust', .8);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {});
    });
    document.addEventListener('fullscreenchange', () => {
      document.body.classList.toggle('is-fullscreen', !!document.fullscreenElement);
    });
  }

  /* 竖屏提示：默认弹全屏提示劝横屏，可以「仍然竖屏继续」，选择记在本机 */
  const rotate = $('#rotate-screen');
  const ROTATE_KEY = 'prankPort:portraitOk';
  const rotateSkipped = () => {
    if (params.get('rotate') === '0') return true;
    try { return localStorage.getItem(ROTATE_KEY) === '1'; } catch { return false; }
  };
  const checkOrientation = () => {
    if (!rotate) return;
    const needs = innerWidth < 820 && innerHeight > innerWidth && !rotateSkipped();
    if (needs && !rotate.open) { try { rotate.showModal(); } catch {} }
    else if (!needs && rotate.open) rotate.close();
  };
  const skipRotate = $('#rotate-skip');
  if (skipRotate) skipRotate.addEventListener('click', () => {
    try { localStorage.setItem(ROTATE_KEY, '1'); } catch { /* 忽略 */ }
    if (rotate && rotate.open) rotate.close();
  });
  window.addEventListener('resize', checkOrientation);
  window.addEventListener('orientationchange', checkOrientation);
  window.addEventListener('pageshow', checkOrientation);
  checkOrientation();
  // 有些内置浏览器首帧拿到的尺寸是 0 或旧值，半秒后再核对一次
  setTimeout(checkOrientation, 600);

  /* 字体 */
  if (document.fonts && document.fonts.load) {
    Promise.all([
      document.fonts.load('500 20px "Barlow Condensed"'),
      document.fonts.load('400 16px "Kumbh Sans"'),
    ]).then(() => {
      const err = $('#font-error');
      if (err) err.hidden = true;
    }).catch(() => {
      const err = $('#font-error');
      if (err) err.hidden = false;
    });
  }

  /* 假访客数 */
  const visitorTotal = $('#visitor-total');
  const visitorOnline = $('#visitor-online');
  if (visitorTotal && CFG.options.showVisitorCount) {
    let total = Number(brand.countStart) || 1284000;
    let online = Number(brand.onlineStart) || 42;
    const paint = () => {
      visitorTotal.textContent = total.toLocaleString('en-US');
      if (visitorOnline) visitorOnline.textContent = online.toLocaleString('en-US');
    };
    paint();
    setInterval(() => {
      total += Math.floor(Math.random() * 7) + 1;
      online = clamp(online + Math.floor(Math.random() * 5) - 2, 7, 900);
      paint();
    }, 3200);
  } else {
    const count = $('#visitor-count');
    if (count) count.hidden = true;
  }

  /* ---------------- PWA 离线缓存 ---------------- */
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => { /* 忽略：file:// 或不支持时不影响主流程 */ });
    });
  }

  /* ---------------- 微信内提示 ---------------- */
  if (/MicroMessenger/i.test(navigator.userAgent)) {
    const tip = el('div', 'wechat-tip');
    tip.id = 'wechat-tip';
    tip.innerHTML = '微信内无法全屏播放，点右上角 ··· 选择「在浏览器打开」';
    document.body.appendChild(tip);
    setTimeout(() => tip.classList.add('is-out'), 9000);
  }

  /* ---------------- 调试入口 ---------------- */
  const jump = () => {
    if (!forcePhase) { runLoading(); return; }
    switch (forcePhase) {
      case 'loading': runLoading(); break;
      case 'cover': {
        clearAll(); phaseToken = 1;
        stopFocusCycle();
        if (loadingVideo) { try { loadingVideo.pause(); } catch { /* 忽略 */ } }
        setProgress(100);
        loading.classList.add('is-out'); hud.classList.add('is-out'); hud.hidden = true;
        cover.hidden = false; strip.hidden = false;
        requestAnimationFrame(() => strip.classList.add('is-on'));
        playTitleMotion();
        break;
      }
      case 'menu': {
        phaseToken = 2; loading.classList.add('is-out'); hud.hidden = true;
        stopFocusCycle();
        if (loadingVideo) { try { loadingVideo.pause(); } catch { /* 忽略 */ } }
        // 参考站进设置页时底部 HUD（计数 / 分享）是收起的，免得和 CONTINUE 撞在一起
        cover.hidden = true; footer.hidden = true;
        if (window.PRANK_SETUP) window.PRANK_SETUP.open(); else runCinema(2);
        break;
      }
      case 'prank': {
        phaseToken = 2;
        loading.classList.add('is-out');
        hud.hidden = true;
        cover.hidden = true;
        footer.hidden = false;
        runPrank(2);
        break;
      }
      default:
        loading.classList.add('is-out'); hud.hidden = true; cover.hidden = true;
        prank.hidden = false; footer.hidden = false;
        showEnding();
    }
  };

  /* ---------------- 启动 ---------------- */
  const boot = () => {
    if (reduced || REDUCED) document.documentElement.classList.add('reduced');
    if (!CFG.options.letterbox) $('#frame').style.background = 'transparent';
    if (hud) hud.style.setProperty('--ready-at', clamp(Number(CFG.loading.readyAt) || 55, 5, 100) + '%');
    if (!soundOn()) {
      const mit = $('#mute-toggle');
      if (mit) mit.hidden = true;
    }
    if (/^https?:/.test(location.protocol) && !document.querySelector('link[rel="manifest"]')) {
      const link = document.createElement('link');
      link.rel = 'manifest';
      link.href = 'site.webmanifest';
      document.head.appendChild(link);
    }
    try {
      if (params.get('reset') === '1') {
        const had = localStorage.getItem('prankPort:config');
        localStorage.removeItem('prankPort:config');
        localStorage.removeItem('prankPort:preview');
        if (had) toast('已清除本机预览配置');
      } else if (localStorage.getItem('prankPort:preview') === '1') {
        toast('正在使用 Studio 本机预览配置');
      }
    } catch {}
    const d = $('#download-detail');
    if (d) { d.textContent = stages[0]; d.classList.add('is-on'); }
    // 加载页视频：muted 自动播放；被浏览器拦下时静默降级到自制插画
    if (loadingVideo && MEDIA.loading && !LITE) {
      const p = loadingVideo.play();
      if (p && p.catch) {
        p.catch(() => {
          loadingVideo.hidden = true;
          if (loadingSection) loadingSection.classList.remove('has-video');
        });
      }
    }
    jump();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ============================================================
   Prank Port · 音效层
   ------------------------------------------------------------
   所有声音都由 WebAudio 实时合成，仓库里没有一个音频文件，
   所以不存在第三方素材授权问题；想换成自己的素材，
   在 config.js 的 sound.files 里填地址即可同名覆盖。

   cue 命名与参考站的 UI 音一一对应：
     confirm / up / down / option / adjust / tab / back
   另外补了 whoosh（转场）、sting（强音）、glitch（故障）、
   impact（落地）、ready（可开始）、tick（节拍）。
   ============================================================ */
(() => {
  'use strict';

  const CUES = ['confirm', 'up', 'down', 'option', 'adjust', 'tab', 'back', 'whoosh', 'sting', 'glitch', 'impact', 'ready', 'tick'];

  const DEFAULTS = {
    enabled: true,
    master: 0.85,        // 总音量
    ui: 0.7,             // 界面音效
    beds: 0.55,          // 环境底音
    loadingBed: 'boot',  // 加载页底音：boot | none
    menuBed: 'pad',      // 封面/过场底音：pad | none
    files: {},           // cue -> 音频地址（覆盖合成音）
    volumes: {},         // cue -> 0–1 单独音量
  };

  let cfg = { ...DEFAULTS };
  let ctx = null;
  let out = null;
  let comp = null;
  let uiBus = null;
  let bedBus = null;
  let noise = null;

  let muted = false;
  let unlocked = false;
  let bedName = 'none';
  let bedNode = null;
  let bedSources = [];
  let bedRequest = 'none';
  let duckTimer = 0;
  let resumePending = null;

  const fileBuf = new Map();
  const fileLoads = new Map();
  const queued = [];
  const played = [];

  const now = () => (ctx ? ctx.currentTime : 0);
  const api = { CUES };

  /* ---------------- 基础设施 ---------------- */

  const build = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch { return null; }

    out = ctx.createGain();
    out.gain.value = muted ? 0 : cfg.master;

    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 18;
    comp.ratio.value = 6;
    comp.attack.value = 0.004;
    comp.release.value = 0.24;

    comp.connect(out);
    out.connect(ctx.destination);

    uiBus = ctx.createGain();
    uiBus.gain.value = cfg.ui;
    uiBus.connect(comp);

    bedBus = ctx.createGain();
    bedBus.gain.value = cfg.beds;
    bedBus.connect(comp);

    const len = Math.floor(ctx.sampleRate * 2.4);
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;

    ctx.onstatechange = () => {
      if (!ctx) return;
      if (ctx.state === 'running') {
        unlocked = true;
        if (bedRequest !== 'none' && bedRequest !== bedName) startBed(bedRequest);
        flush();
      }
    };
    return ctx;
  };

  const flush = () => {
    const at = performance.now();
    while (queued.length && at - queued[0].at < 260) {
      const q = queued.shift();
      signal(q.cue, q.gain);
    }
    queued.length = 0;
  };

  /* ---------------- 音色积木 ---------------- */

  const tone = (v, o) => {
    const at = now() + (o.at || 0);
    const dur = o.dur || .1;
    const osc = ctx.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(24, o.freq), at);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(24, o.to), at + dur);
    const g = ctx.createGain();
    const peak = Math.max(.0003, (o.gain || .3) * v);
    g.gain.setValueAtTime(.0003, at);
    g.gain.exponentialRampToValueAtTime(peak, at + Math.min(.02, dur * .3));
    g.gain.exponentialRampToValueAtTime(.0003, at + dur);
    osc.connect(g);
    g.connect(uiBus);
    osc.start(at);
    osc.stop(at + dur + .02);
  };

  const hiss = (v, o) => {
    if (!noise) return;
    const at = now() + (o.at || 0);
    const dur = o.dur || .1;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = o.type || 'bandpass';
    f.frequency.setValueAtTime(o.freq || 1200, at);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, at + dur);
    f.Q.value = o.q == null ? 1 : o.q;
    const g = ctx.createGain();
    const peak = Math.max(.0003, (o.gain || .18) * v);
    g.gain.setValueAtTime(.0003, at);
    g.gain.exponentialRampToValueAtTime(peak, at + Math.min(.03, dur * .35));
    g.gain.exponentialRampToValueAtTime(.0003, at + dur);
    src.connect(f);
    f.connect(g);
    g.connect(uiBus);
    src.start(at, Math.random() * 1.8);
    src.stop(at + dur + .03);
  };

  const RECIPES = {
    confirm(v) {
      hiss(v, { dur: .055, gain: .16, type: 'lowpass', freq: 1400 });
      tone(v, { freq: 520, to: 690, dur: .09, gain: .32 });
    },
    up(v) {
      tone(v, { freq: 640, to: 900, dur: .07, gain: .26 });
      hiss(v, { dur: .035, gain: .07, type: 'highpass', freq: 2600 });
    },
    down(v) {
      tone(v, { freq: 900, to: 560, dur: .075, gain: .26 });
    },
    option(v) {
      tone(v, { freq: 470, dur: .05, gain: .26 });
      tone(v, { freq: 620, dur: .06, at: .045, gain: .19 });
    },
    adjust(v) {
      tone(v, { freq: 1250, dur: .022, gain: .2 });
      tone(v, { freq: 1150, dur: .022, at: .055, gain: .16 });
    },
    tab(v) {
      hiss(v, { dur: .13, gain: .14, type: 'bandpass', freq: 500, to: 1800, q: 1.2 });
      tone(v, { freq: 700, to: 520, dur: .1, gain: .18 });
    },
    back(v) {
      tone(v, { freq: 760, to: 430, dur: .11, gain: .26 });
      hiss(v, { dur: .06, gain: .1, type: 'lowpass', freq: 900 });
    },
    whoosh(v) {
      hiss(v, { dur: .3, gain: .12, type: 'bandpass', freq: 240, to: 2600, q: .9 });
      hiss(v, { dur: .34, at: .26, gain: .1, type: 'bandpass', freq: 2600, to: 180, q: .9 });
      tone(v, { freq: 120, to: 70, dur: .42, gain: .08, type: 'triangle' });
    },
    sting(v) {
      tone(v, { freq: 66, to: 52, dur: .5, gain: .3, type: 'triangle' });
      hiss(v, { dur: .34, gain: .12, type: 'lowpass', freq: 1800 });
      tone(v, { freq: 132, to: 118, dur: .3, gain: .1 });
    },
    glitch(v) {
      for (let i = 0; i < 4; i += 1) {
        hiss(v, { dur: .022, at: i * .045, gain: .18, type: 'bandpass', freq: 1400 + i * 350, q: 3 });
      }
      tone(v, { freq: 220, dur: .06, gain: .12, type: 'square' });
    },
    impact(v) {
      tone(v, { freq: 52, to: 36, dur: .38, gain: .42 });
      hiss(v, { dur: .2, gain: .2, type: 'lowpass', freq: 1200 });
      tone(v, { freq: 104, to: 80, dur: .22, gain: .12, type: 'triangle' });
    },
    ready(v) {
      tone(v, { freq: 880, dur: .18, gain: .15 });
      tone(v, { freq: 1320, dur: .24, at: .07, gain: .13 });
    },
    tick(v) {
      tone(v, { freq: 1500, dur: .016, gain: .08 });
    },
  };

  /* ---------------- 底音 ---------------- */

  const bedOsc = (o) => {
    const node = ctx.createOscillator();
    node.type = o.type || 'sine';
    node.frequency.value = o.freq;
    node.detune.value = o.detune || 0;
    const g = ctx.createGain();
    g.gain.value = o.gain || .05;
    node.connect(g);
    node.start();
    bedSources.push(node);
    return g;
  };

  const bedNoise = (o) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = o.type || 'lowpass';
    f.frequency.value = o.freq || 400;
    f.Q.value = o.q == null ? .7 : o.q;
    const g = ctx.createGain();
    g.gain.value = o.gain || .1;
    src.connect(f);
    f.connect(g);
    src.start();
    bedSources.push(src);
    return g;
  };

  const swell = (g, rate, depth) => {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = rate;
    const d = ctx.createGain();
    d.gain.value = depth;
    lfo.connect(d);
    d.connect(g.gain);
    lfo.start();
    bedSources.push(lfo);
  };

  const stopBeds = (fade = .4) => {
    if (!ctx) { bedName = 'none'; return; }
    const at = now();
    if (bedNode) {
      try {
        bedNode.gain.cancelScheduledValues(at);
        bedNode.gain.setValueAtTime(bedNode.gain.value, at);
        bedNode.gain.linearRampToValueAtTime(0, at + fade);
      } catch { /* 忽略 */ }
    }
    bedSources.forEach((s) => { try { s.stop(at + fade + .05); } catch { /* 忽略 */ } });
    bedSources = [];
    bedNode = null;
    bedName = 'none';
  };

  const startBed = (name) => {
    if (!cfg.enabled || !name || name === 'none') { stopBeds(); return; }
    if (!ctx && !build()) return;
    if (ctx.state !== 'running') { bedRequest = name; api.unlock(); return; }
    if (bedName === name && bedNode) return;

    stopBeds(.35);
    const at = now();
    const g = ctx.createGain();
    g.gain.setValueAtTime(.0001, at);
    g.gain.linearRampToValueAtTime(1, at + .9);
    g.connect(bedBus);
    bedNode = g;
    bedName = name;

    if (name === 'boot') {
      bedOsc({ freq: 52, gain: .1 }).connect(g);
      bedOsc({ freq: 78, gain: .035, detune: 7 }).connect(g);
      bedNoise({ freq: 260, gain: .15 }).connect(g);
      swell(g, .06, .12);
    } else if (name === 'pad') {
      bedOsc({ freq: 108, gain: .07 }).connect(g);
      bedOsc({ freq: 138, gain: .05, detune: -5 }).connect(g);
      bedOsc({ freq: 216, gain: .018, type: 'triangle' }).connect(g);
      bedNoise({ freq: 620, gain: .09 }).connect(g);
      swell(g, .09, .1);
    } else if (name === 'room') {
      bedNoise({ freq: 700, gain: .08 }).connect(g);
      bedOsc({ freq: 60, gain: .05 }).connect(g);
      swell(g, .07, .08);
    }
  };

  /* ---------------- 文件覆盖 ---------------- */

  const loadFile = (cue, url) => {
    if (!url || fileLoads.has(cue)) return;
    const request = fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error('bad response'))))
      .then((bytes) => (ctx || build()).decodeAudioData(bytes))
      .then((buffer) => { fileBuf.set(cue, buffer); })
      .catch(() => { /* 用合成音兜底 */ });
    fileLoads.set(cue, request);
  };

  const playFile = (cue, v) => {
    const buffer = fileBuf.get(cue);
    if (!buffer) return false;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const g = ctx.createGain();
    g.gain.value = Math.max(0, Math.min(1, v));
    src.connect(g);
    g.connect(uiBus);
    src.start();
    return true;
  };

  /* ---------------- 对外接口 ---------------- */

  const signal = (cue, gain) => {
    if (!ctx || ctx.state !== 'running') return;
    if (muted) return;
    const v = Math.max(0, Math.min(2, (cfg.volumes[cue] == null ? 1 : Number(cfg.volumes[cue])) * (gain == null ? 1 : gain)));
    if (!v) return;
    const url = cfg.files && cfg.files[cue];
    if (url && !fileBuf.has(cue)) {
      loadFile(cue, url);
      RECIPES[cue] && RECIPES[cue](v);
    } else if (!(url && playFile(cue, v)) && RECIPES[cue]) {
      RECIPES[cue](v);
    }
    played.push(cue);
    if (played.length > 60) played.shift();
  };

  api.unlock = () => {
    if (!cfg.enabled) return null;
    if (!ctx && !build()) return null;
    if (ctx.state === 'running') { unlocked = true; flush(); return null; }
    if (!resumePending) {
      resumePending = ctx.resume()
        .then(() => { if (ctx && ctx.state === 'running') { unlocked = true; flush(); } })
        .catch(() => {})
        .finally(() => { resumePending = null; });
    }
    return resumePending;
  };

  api.play = (cue, gain) => {
    if (!cfg.enabled || !RECIPES[cue]) return;
    if (!ctx && !build()) return;
    if (ctx.state !== 'running') {
      queued.push({ cue, at: performance.now(), gain });
      if (queued.length > 4) queued.shift();
      api.unlock();
      return;
    }
    unlocked = true;
    signal(cue, gain);
  };

  api.bed = (name) => {
    bedRequest = name || 'none';
    if (!cfg.enabled || muted) { stopBeds(); return; }
    startBed(bedRequest);
  };

  api.stopBeds = () => { bedRequest = 'none'; stopBeds(); };

  api.mute = (flag) => {
    muted = !!flag;
    if (!ctx) return;
    const at = now();
    out.gain.cancelScheduledValues(at);
    out.gain.setValueAtTime(out.gain.value, at);
    out.gain.linearRampToValueAtTime(muted ? 0 : cfg.master, at + .12);
    if (muted) stopBeds(.2);
    else if (bedRequest !== 'none') startBed(bedRequest);
  };

  api.duck = (seconds = 3) => {
    if (!ctx || !bedBus) return;
    const at = now();
    bedBus.gain.cancelScheduledValues(at);
    bedBus.gain.setValueAtTime(bedBus.gain.value, at);
    bedBus.gain.linearRampToValueAtTime(cfg.beds * .32, at + .25);
    clearTimeout(duckTimer);
    duckTimer = setTimeout(() => {
      duckTimer = 0;
      if (!bedBus) return;
      bedBus.gain.linearRampToValueAtTime(cfg.beds, now() + .5);
    }, Math.max(600, seconds * 1000));
  };

  api.configure = (patch) => {
    const next = patch || {};
    cfg = {
      ...cfg,
      ...next,
      files: { ...cfg.files, ...(next.files || {}) },
      volumes: { ...cfg.volumes, ...(next.volumes || {}) },
    };
    if (ctx) {
      uiBus.gain.value = cfg.ui;
      if (!duckTimer) bedBus.gain.value = cfg.beds;
      out.gain.value = muted ? 0 : cfg.master;
    }
    CUES.forEach((cue) => { if (cfg.files[cue]) loadFile(cue, cfg.files[cue]); });
    if (!cfg.enabled) { stopBeds(); bedRequest = 'none'; }
  };

  api.init = (patch) => {
    api.configure(patch);
    return api;
  };

  api.state = () => ({
    enabled: cfg.enabled,
    muted,
    unlocked,
    context: ctx ? ctx.state : 'none',
    bed: bedName,
    played: played.slice(-8),
    files: [...fileBuf.keys()],
  });

  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) stopBeds(.2);
    else if (!muted && bedRequest !== 'none') startBed(bedRequest);
  });

  window.PRANK_SFX = api;
})();

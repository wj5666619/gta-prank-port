/* ============================================================
   Prank Port · PLAY 之后的首次设置流程
   7 步：navigation / type / subtitles / brightness / finish /
   legal / terms，版式对齐参考站，选项与文案同源。
   ============================================================ */
(function () {
  const menu = document.getElementById('menu');
  if (!menu) return; // 没这段 DOM 就不注册，老页面照常跑

  const CFG = window.PRANK_CONFIG || {};
  const SETUP = CFG.setup || {};
  const STORE_KEY = 'prankPort:setup';
  const steps = ['navigation', 'type', 'subtitles', 'brightness', 'finish', 'legal', 'terms'];

  const OPTIONS = {
    navigation: {
      title: 'Navigation Experience',
      items: ['Minimap (Dynamic)', 'Minimap & Compass (Dynamic)', 'Minimap Always On'],
      help: [
        'Minimap displays dynamically or on demand.',
        'Compass and minimap display dynamically or on demand.',
        'Minimap remains visible at all times.',
      ],
    },
    type: {
      title: 'UI Text Size',
      items: ['Small (Default)', 'Medium', 'Large', 'Largest'],
      help: [
        'Text and icons are balanced in size.',
        'Text and icons are medium in size.',
        'Some text is larger in size.',
        'Some text is shown at its largest size.',
      ],
    },
    subtitles: {
      title: 'Subtitles',
      items: ['Off', 'Small (Default)', 'Medium', 'Large'],
      help: [
        'Subtitles are not shown.',
        'Subtitles use the smallest readable size.',
        'Subtitles use a medium size.',
        'Subtitles use the largest size.',
      ],
    },
  };

  const LEGAL = [
    {
      label: 'Copyright',
      title: 'Copyright',
      body: [
        'The Grand Theft Auto names and logos, characters, artwork and game footage are the property of Rockstar Games, Take-Two Interactive Software, Inc., or their respective licensors. All rights reserved.',
        'This browser port is an independent fan-style recreation for parody purposes. It is unaffiliated with Rockstar Games and Take-Two Interactive.',
      ],
    },
    {
      label: 'Photosensitivity Health Warning',
      title: 'Photosensitivity Health Warning',
      body: [
        'IMPORTANT HEALTH WARNING: READ BEFORE PLAYING',
        'A very small percentage of individuals may experience epileptic seizures when exposed to certain light patterns or flashing lights, including some of the visual effects that appear in certain video games. Symptoms may even be experienced by individuals with no history of epilepsy or photosensitivity.',
        'If you or anyone in your family have an epileptic or photosensitivity condition, please consult your physician before playing.',
        'If you experience any of the following symptoms while playing, immediately discontinue use and consult your physician before resuming play: dizziness, altered vision, eye or muscle twitches, loss of awareness, disorientation, any involuntary movement, or convulsions.',
      ],
    },
  ];

  let prefs = { navigation: 0, type: 0, subtitles: 1, brightness: 15 };
  let step = 0;
  let legalRow = 0;
  let read = [false, false];
  let warningUntil = 0;
  let timers = [];
  let open = false;
  let onDone = null;
  let lastFocus = null;

  const readStore = () => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) prefs = Object.assign(prefs, JSON.parse(raw));
    } catch { /* 忽略 */ }
  };

  const saveStore = () => {
    if (SETUP.remember === false) return;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(prefs)); } catch { /* 忽略 */ }
  };

  const esc = (s) => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const keycap = (label) => '<kbd class="pc-key" aria-hidden="true"><span>' + label + '</span></kbd>';
  const promptBtn = (action, label, key, extra) => '<button class="prompt" data-action="' + action + '"' + (extra || '') + '>'
    + '<span class="button-label">' + label + '</span>' + (key ? keycap(key) : '') + '</button>';

  const fit = () => {
    const frame = document.getElementById('frame');
    if (!frame) return;
    const box = frame.getBoundingClientRect();
    // 同时受宽高约束：手机横屏（844×390）按高度缩，不然 1080 的画布会上下被裁掉
    const s = Math.min(box.width / 1920, box.height / 1080);
    menu.style.setProperty('--menu-scale', String(s));
    menu.style.setProperty('--menu-x', ((box.width - 1920 * s) / 2).toFixed(1) + 'px');
    menu.style.setProperty('--menu-y', ((box.height - 1080 * s) / 2).toFixed(1) + 'px');
  };

  const SCENERY = {
    violet: [],
    pool: ['ladder-steel', 'water-edge', 'pool-tiles', 'pool-chrome', 'float-wash', 'float-body', 'float-neck', 'float-beak', 'float-shadow', 'float-shadow-deep'],
    boulevard: ['facade-outline', 'facade-windows', 'facade-stone', 'facade-fins'],
  };

  const scenery = (theme) => {
    const kids = (SCENERY[theme] || []).map((k) => '<i class="scene-' + k + '"></i>').join('');
    return '<div class="scenery scenery--' + theme + '" aria-hidden="true">' + kids + '</div>';
  };

  const optionPage = (key) => {
    const opt = OPTIONS[key];
    const idx = prefs[key] || 0;
    const dots = opt.items.map((it, i) => '<button class="dot" data-option="' + i + '" aria-label="' + esc(it) + '" aria-pressed="' + (i === idx) + '"></button>').join('');
    const back = step > 0 ? promptBtn('back', 'Back', 'Esc') : '';
    return '<div class="menu-layout">'
      + '<h1 class="title">' + esc(opt.title) + '</h1>'
      + '<div class="choices">'
      + '<button class="arrow prev" data-action="decrease" aria-label="Previous option"><b aria-hidden="true"></b></button>'
      + '<span class="choice-value">' + esc(opt.items[idx]) + '</span>'
      + '<button class="arrow" data-action="increase" aria-label="Next option"><b aria-hidden="true"></b></button>'
      + '</div>'
      + '<div class="dots">' + dots + '</div>'
      + (key === 'navigation' ? '<div class="minimap"><span class="map-pin">▲</span></div>' : '')
      + '<p class="help">' + esc(opt.help[idx]) + '</p>'
      + '<p class="setup-note">' + esc(SETUP.note || '这几项只影响片头画面与字幕的观感，不影响结局，也不影响你在整蛊段放的内容。') + '</p>'
      + '<div class="game-actions">' + promptBtn('continue', 'Continue', 'Enter ↵') + back + '</div>'
      + '</div>';
  };

  const brightnessPage = () => {
    const v = Number(prefs.brightness);
    const fill = (v / 30) * 100;
    return '<div class="menu-layout">'
      + '<img class="calibration" alt="" draggable="false" src="assets/img/calibration.svg" style="filter:brightness(' + (0.6 + v / 30 * 0.8).toFixed(2) + ')">'
      + '<section class="brightness-box">'
      + '<h1 class="small-title">Brightness</h1>'
      + '<div class="range-panel">'
      + '<label for="brightness" class="range-caption">Brightness Level <output id="level">' + v + '</output></label>'
      + '<input id="brightness" type="range" min="0" max="30" value="' + v + '" style="--fill:' + fill + '%">'
      + '</div>'
      + '<p>Adjust the value until the symbol is barely visible.</p>'
      + '<p class="setup-note setup-note--left">亮度只影响片头画面，不会改你系统的屏幕亮度。</p>'
      + '</section>'
      + '<div class="game-actions stack">'
      + '<span class="brightness-adjust"><span class="button-label">Adjust</span>'
      + '<button data-action="decrease" aria-label="Decrease brightness">' + keycap('←') + '</button>'
      + '<button data-action="increase" aria-label="Increase brightness">' + keycap('→') + '</button></span>'
      + promptBtn('reset', 'Restore default', 'R', v === 15 ? ' disabled' : '')
      + promptBtn('continue', 'Continue', 'Enter ↵')
      + promptBtn('back', 'Back', 'Esc')
      + '</div></div>';
  };

  const finishPage = () => '<div class="menu-layout">'
    + '<div class="finish-copy">'
    + '<h1>Finish setup?</h1>'
    + '<p>The <strong>controls</strong> for this browser port use ↑ and ↓ to navigate and Enter ↵ to select.</p>'
    + '<p>The UI and subtitles are <strong>customizable</strong> to suit your preferences.</p>'
    + '<p>Press ' + keycap('Enter ↵') + ' to start the opening sequence.</p>'
    + '</div>'
    + '<div class="game-actions">'
    + promptBtn('continue', 'Continue', 'Enter ↵')
    + promptBtn('back', 'Back', 'Esc')
    + '</div></div>';

  const legalPage = () => {
    const nextReady = read[0] && read[1] && performance.now() >= warningUntil;
    const rows = LEGAL.map((row, i) => '<button class="control-row' + (i === legalRow ? ' is-active' : '') + '" data-row="' + i + '"'
      + (i === 1 && !read[0] ? ' disabled' : '') + '><span class="row-label">' + esc(row.label) + '</span></button>').join('');
    const info = LEGAL[legalRow] || LEGAL[LEGAL.length - 1];
    const reading = '<section class="reading"><h2>' + esc(info.title) + '</h2>'
      + info.body.map((p) => '<p>' + esc(p) + '</p>').join('') + '</section>';
    const timer = (legalRow === 1 && performance.now() < warningUntil)
      ? '<span class="notice-timer" role="timer"><span class="notice-seconds">5</span></span>' : '';
    return '<div class="menu-layout">'
      + '<h1 class="legal-heading">Legal Notices</h1>'
      + '<div class="left-list">' + rows
      + '<button class="next-row' + (nextReady ? ' is-active' : '') + '" data-row="2"' + (nextReady ? '' : ' disabled') + '><span class="row-label">Next</span></button>'
      + '</div>' + reading
      + '<div class="game-actions">' + timer
      + promptBtn('continue', 'Select', 'Enter ↵')
      + promptBtn('back', 'Back', 'Esc') + '</div>'
      + '</div>';
  };

  const termsPage = () => '<div class="menu-layout">'
    + '<h1 class="legal-heading">Terms</h1>'
    + '<section class="reading" style="left:32px;right:44px;top:181px;max-height:730px">'
    + '<h2>Terms of Service</h2>'
    + '<p>This software is provided “as is”, without warranty of any kind. You are responsible for the media you load into it and for how you share the result.</p>'
    + '<p>The prank section is yours: any image, video, audio or text you place there must be content you have the right to use. Do not use this template for harassment, deception for financial gain, or content that is illegal where it is received.</p>'
    + '<p>All third-party names and artwork remain the property of their owners. This port is unaffiliated with Rockstar Games and Take-Two Interactive.</p>'
    + '</section>'
    + '<div class="game-actions">'
    + promptBtn('continue', 'Continue', 'Enter ↵')
    + promptBtn('back', 'Back', 'Esc')
    + '</div></div>';

  const themeFor = (key) => ({ finish: 'pool', legal: 'boulevard', terms: 'boulevard' })[key] || 'violet';

  const pageHTML = () => {
    const key = steps[step];
    if (OPTIONS[key]) return optionPage(key);
    if (key === 'brightness') return brightnessPage();
    if (key === 'finish') return finishPage();
    if (key === 'legal') return legalPage();
    return termsPage();
  };

  const clearTimers = () => { timers.forEach((t) => clearInterval(t)); timers = []; };

  const render = () => {
    clearTimers();
    const key = steps[step];
    menu.dataset.page = key;
    menu.innerHTML = scenery(themeFor(key)) + pageHTML();
    fit();
    bindTimer();
    const focusTarget = menu.querySelector('.arrow, .prompt, .control-row');
    if (focusTarget && document.activeElement === document.body) {
      try { focusTarget.focus({ preventScroll: true }); } catch { /* 忽略 */ }
    }
  };

  const bindTimer = () => {
    if (steps[step] !== 'legal' || legalRow !== 1 || performance.now() >= warningUntil) return;
    const node = menu.querySelector('.notice-seconds');
    if (!node) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((warningUntil - performance.now()) / 1000));
      node.textContent = String(left);
      if (left <= 0) { clearTimers(); render(); }
    };
    tick();
    timers.push(setInterval(tick, 500));
  };

  const commit = () => {
    saveStore();
    const cb = onDone;
    close();
    if (cb) cb(prefs);
  };

  const next = () => {
    if (steps[step] === 'legal') {
      if (!read[0] || !read[1] || performance.now() < warningUntil) return;
      step = steps.indexOf('terms');
      render();
      return;
    }
    if (step >= steps.length - 1) { commit(); return; }
    step += 1;
    render();
  };

  const back = () => {
    if (step === 0) return;
    step -= 1;
    legalRow = 0;
    render();
  };

  const change = (dir) => {
    const key = steps[step];
    if (OPTIONS[key]) {
      const count = OPTIONS[key].items.length;
      prefs[key] = ((prefs[key] || 0) + dir + count) % count;
      render();
      return;
    }
    if (key === 'brightness') {
      const v = Math.max(0, Math.min(30, Number(prefs.brightness) + dir));
      if (v === Number(prefs.brightness)) return;
      prefs.brightness = v;
      render();
    }
  };

  const selectRow = (index) => {
    if (index === 2) { next(); return; }
    legalRow = index;
    if (index === 1) {
      if (!read[0]) return;
      read[1] = true;
      if (!warningUntil || performance.now() < warningUntil) warningUntil = performance.now() + 5000;
    } else {
      read[0] = true;
    }
    render();
  };

  const onKey = (e) => {
    if (!open) return;
    const key = e.key;
    const page = steps[step];
    if (key === 'Escape') { e.preventDefault(); back(); return; }
    if (key === 'Enter' || key === ' ') {
      e.preventDefault();
      if (page === 'legal') {
        if (legalRow === 2) next();
        else selectRow(legalRow);
      } else next();
      return;
    }
    if (page === 'legal') {
      if (key === 'ArrowDown') { e.preventDefault(); legalRow = Math.min(2, legalRow + 1); render(); }
      if (key === 'ArrowUp') { e.preventDefault(); legalRow = Math.max(0, legalRow - 1); render(); }
      return;
    }
    if (key === 'ArrowRight' || key === 'ArrowUp') { e.preventDefault(); change(1); return; }
    if (key === 'ArrowLeft' || key === 'ArrowDown') { e.preventDefault(); change(-1); return; }
    if (key === 'r' || key === 'R') {
      if (page === 'brightness' && Number(prefs.brightness) !== 15) { prefs.brightness = 15; render(); }
    }
  };

  const onClick = (e) => {
    const t = e.target.closest('button, .arrow, .dot, .control-row, .next-row');
    if (!t || !open) return;
    if (t.dataset.option !== undefined) {
      const key = steps[step];
      prefs[key] = Number(t.dataset.option);
      render();
      return;
    }
    if (t.dataset.row !== undefined) { selectRow(Number(t.dataset.row)); return; }
    switch (t.dataset.action) {
      case 'increase': change(1); break;
      case 'decrease': change(-1); break;
      case 'continue':
        // 法律页底部的 SELECT 按钮要和键盘 Enter 一致：先选中当前条目，选满两条再进下一步
        if (steps[step] === 'legal') {
          if (legalRow === 2) next(); else selectRow(legalRow);
        } else next();
        break;
      case 'back': back(); break;
      case 'reset': prefs.brightness = 15; render(); break;
      default: break;
    }
  };

  const onInput = (e) => {
    if (!open || e.target.id !== 'brightness') return;
    const v = Number(e.target.value);
    prefs.brightness = v;
    const level = menu.querySelector('#level');
    if (level) level.textContent = String(v);
    e.target.style.setProperty('--fill', (v / 30 * 100) + '%');
    const cal = menu.querySelector('.calibration');
    if (cal) cal.style.filter = 'brightness(' + (0.6 + v / 30 * 0.8).toFixed(2) + ')';
    const reset = menu.querySelector('[data-action="reset"]');
    if (reset) reset.disabled = v === 15;
  };

  const openSetup = (opts) => {
    readStore();
    step = 0;
    legalRow = 0;
    read = [false, false];
    warningUntil = 0;
    onDone = (opts && opts.onDone) || null;
    lastFocus = document.activeElement;
    open = true;
    menu.hidden = false;
    fit();
    render();
    document.addEventListener('keydown', onKey, true);
    menu.addEventListener('click', onClick);
    menu.addEventListener('input', onInput);
    window.addEventListener('resize', fit);
  };

  function close() {
    open = false;
    clearTimers();
    document.removeEventListener('keydown', onKey, true);
    menu.removeEventListener('click', onClick);
    menu.removeEventListener('input', onInput);
    window.removeEventListener('resize', fit);
    menu.hidden = true;
    menu.innerHTML = '';
    onDone = null;
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch { /* 忽略 */ } }
  }

  window.PRANK_SETUP = { open: openSetup, close, prefs: () => Object.assign({}, prefs) };
})();

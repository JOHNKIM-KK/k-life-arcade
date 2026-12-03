// Shared mini-kit for the "awkward everyday moment" games.
// Plain script (no modules) so every game opens via file:// with a double-click.
// Exposes a single global: Kit.
(function () {
  const W = 960, H = 600;

  // ---------- math ----------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ease = {
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    inOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    outBack: (t) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  };

  // ---------- stage: fixed 960x600 logical canvas, letterboxed, DPR-sharp ----------
  function createStage(opts = {}) {
    const root = document.createElement('div');
    root.className = 'kit-root';
    const canvas = document.createElement('canvas');
    const overlay = document.createElement('div');
    overlay.className = 'kit-overlay';
    root.append(canvas, overlay);
    document.body.appendChild(root);
    const ctx = canvas.getContext('2d');
    const stage = { canvas, ctx, overlay, root, W, H, scale: 1 };

    function fit() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const s = Math.min(window.innerWidth / W, window.innerHeight / H);
      stage.scale = s;
      root.style.width = W * s + 'px';
      root.style.height = H * s + 'px';
      canvas.width = Math.round(W * s * dpr);
      canvas.height = Math.round(H * s * dpr);
      canvas.style.width = W * s + 'px';
      canvas.style.height = H * s + 'px';
      overlay.style.fontSize = 16 * s + 'px';
      ctx.setTransform(s * dpr, 0, 0, s * dpr, 0, 0);
    }
    window.addEventListener('resize', fit);
    fit();

    // Home link back to the hub.
    if (opts.home !== false) {
      const a = document.createElement('a');
      a.href = '../index.html'; a.className = 'kit-home'; a.textContent = '← 게임 목록';
      document.body.appendChild(a);
    }
    return stage;
  }

  // ---------- loop ----------
  function loop(update, draw) {
    let last = performance.now();
    let running = true;
    function frame(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(dt, now / 1000);
      draw();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return { stop: () => { running = false; } };
  }

  // ---------- pointer: stage coords + velocity from recent samples ----------
  function pointer(stage) {
    const p = { x: 0, y: 0, down: false, startX: 0, startY: 0, startT: 0, history: [], onDown: null, onMove: null, onUp: null };
    const toStage = (e) => {
      const r = stage.canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
    };
    const push = (pt) => {
      const t = performance.now();
      p.history.push({ x: pt.x, y: pt.y, t });
      while (p.history.length && t - p.history[0].t > 100) p.history.shift();
    };
    // Velocity in stage px/sec over the last ~100ms.
    p.velocity = () => {
      const h = p.history;
      if (h.length < 2) return { vx: 0, vy: 0 };
      const a = h[0], b = h[h.length - 1];
      const dt = Math.max(0.001, (b.t - a.t) / 1000);
      return { vx: (b.x - a.x) / dt, vy: (b.y - a.y) / dt };
    };
    stage.canvas.addEventListener('pointerdown', (e) => {
      const pt = toStage(e); Object.assign(p, pt);
      p.down = true; p.startX = pt.x; p.startY = pt.y; p.startT = performance.now(); p.history = [];
      push(pt); stage.canvas.setPointerCapture(e.pointerId);
      p.onDown && p.onDown(p);
    });
    stage.canvas.addEventListener('pointermove', (e) => {
      const pt = toStage(e); Object.assign(p, pt); push(pt);
      p.onMove && p.onMove(p);
    });
    const up = (e) => {
      if (!p.down) return;
      const pt = toStage(e); Object.assign(p, pt); push(pt);
      p.down = false;
      p.onUp && p.onUp(p);
    };
    stage.canvas.addEventListener('pointerup', up);
    stage.canvas.addEventListener('pointercancel', up);
    return p;
  }

  // ---------- drawing helpers ----------
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
  }

  // Darken/lighten a #rrggbb color by amt in [-1, 1].
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16), f = (c) => clamp(Math.round(c + (amt < 0 ? c : 255 - c) * amt), 0, 255);
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('');
  }

  // Sticker-style person: thick white outline pass, then colored fill pass.
  // Origin (x, y) is between the feet. Height ≈ 230 * scale.
  // mood: neutral | annoyed | happy | shocked | smirk | sad | angry
  // arms: down | crossed | hips | up | reach | wave | point | holding
  function drawPerson(ctx, o) {
    const s = o.scale ?? 1;
    const skin = o.skin ?? '#f1c7a1', shirt = o.shirt ?? '#3b6fb6', pants = o.pants ?? '#2b2f3a';
    const hair = o.hair ?? '#2a1d15', shoes = o.shoes ?? '#222';
    const mood = o.mood ?? 'neutral', arms = o.arms ?? 'down';
    const walk = o.walk ?? 0; // phase in radians; 0 = standing
    const bob = o.walk ? Math.abs(Math.sin(walk)) * 4 : 0;
    // Photo-cutout override: o.images = { neutral: img, annoyed: img, ... } (transparent PNGs).
    // Falls back to the illustrated person when no loaded image exists for this mood.
    const photo = o.images && (o.images[mood] || o.images.neutral);
    if (photo && photo.complete && photo.naturalWidth) {
      const h = 230 * s, w = h * photo.naturalWidth / photo.naturalHeight;
      ctx.save();
      ctx.translate(o.x, o.y - bob * s);
      if (o.flip) ctx.scale(-1, 1);
      ctx.drawImage(photo, -w / 2, -h, w, h);
      ctx.restore();
      return;
    }
    const legSwing = Math.sin(walk) * 10;
    ctx.save();
    ctx.translate(o.x, o.y - bob * s);
    ctx.scale(s * (o.flip ? -1 : 1), s);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    const shoulderY = -165, armLen = 70;
    const armPts = (side) => { // side: -1 left, 1 right
      const sx = side * 30, sy = shoulderY;
      switch (arms) {
        case 'crossed': return [[sx, sy], [side * 8, sy + 40], [-side * 22, sy + 38]];
        case 'hips': return [[sx, sy], [side * 52, sy + 35], [side * 30, sy + 68]];
        case 'up': return [[sx, sy], [side * 45, sy - 40], [side * 50, sy - 85]];
        case 'reach': return side === 1 ? [[sx, sy], [side * 70, sy + 5], [side * 110, sy + 10]] : [[sx, sy], [side * 36, sy + 40], [side * 38, sy + armLen]];
        case 'wave': return side === 1 ? [[sx, sy], [side * 60, sy - 20], [side * 62 + Math.sin(performance.now() / 120) * 12, sy - 70]] : [[sx, sy], [side * 36, sy + 40], [side * 38, sy + armLen]];
        case 'point': return side === 1 ? [[sx, sy], [side * 75, sy - 5], [side * 115, sy - 15]] : [[sx, sy], [side * 36, sy + 40], [side * 38, sy + armLen]];
        case 'holding': return [[sx, sy], [side * 34, sy + 35], [side * 12, sy + 45]];
        default: return [[sx, sy], [side * 36 + (o.walk ? -side * Math.sin(walk) * 6 : 0), sy + 38], [side * 38 + (o.walk ? side * Math.sin(walk) * 14 : 0), sy + armLen]];
      }
    };

    const parts = (outline) => {
      const k = outline ? 7 : 0; // extra stroke width for the white sticker edge
      const stroke = (pts, w, color) => {
        ctx.strokeStyle = outline ? '#fff' : color; ctx.lineWidth = w + k * 2;
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      };
      const fillShape = (fn, color) => {
        fn();
        if (outline) { ctx.strokeStyle = '#fff'; ctx.lineWidth = k * 2; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fill(); }
        else { ctx.fillStyle = color; ctx.fill(); }
      };
      // legs
      stroke([[-12, -88], [-12 - legSwing, -6]], 20, pants);
      stroke([[12, -88], [12 + legSwing, -6]], 20, pants);
      // shoes
      fillShape(() => { ctx.beginPath(); ctx.ellipse(-14 - legSwing, -4, 15, 8, 0, 0, Math.PI * 2); }, shoes);
      fillShape(() => { ctx.beginPath(); ctx.ellipse(14 + legSwing, -4, 15, 8, 0, 0, Math.PI * 2); }, shoes);
      // back arm (crossed arms draw both after torso)
      if (arms !== 'crossed' && arms !== 'holding') { stroke(armPts(-1), 15, shirt); stroke(armPts(1), 15, shirt); }
      // torso
      fillShape(() => roundRect(ctx, -32, -178, 64, 96, 18), shirt);
      if (arms === 'crossed' || arms === 'holding') { const dark = shade(shirt, -0.18); stroke(armPts(-1), 15, dark); stroke(armPts(1), 15, dark); }
      // hands
      for (const side of [-1, 1]) { const h = armPts(side).at(-1); fillShape(() => { ctx.beginPath(); ctx.arc(h[0], h[1], 8, 0, Math.PI * 2); }, skin); }
      // neck + head
      fillShape(() => roundRect(ctx, -8, -192, 16, 18, 4), skin);
      fillShape(() => { ctx.beginPath(); ctx.arc(0, -212, 27, 0, Math.PI * 2); }, skin);
      // hair cap
      if (!outline) {
        ctx.fillStyle = hair;
        ctx.beginPath(); ctx.arc(0, -216, 28, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill();
        if (o.longHair) { roundRect(ctx, -30, -222, 12, 46, 6); ctx.fill(); roundRect(ctx, 18, -222, 12, 46, 6); ctx.fill(); }
      }
    };
    parts(true);
    parts(false);
    if (o.accessory) o.accessory(ctx); // drawn in person-local coords, after body
    drawFace(ctx, mood, o.lookX ?? 0);
    ctx.restore();
  }

  function drawFace(ctx, mood, lookX) {
    const ey = -214, ex = 10, lx = clamp(lookX, -1, 1) * 3;
    ctx.fillStyle = '#1b1b1b'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 2.6;
    // eyes
    const eyeR = mood === 'shocked' ? 4.2 : 3;
    for (const sx of [-ex, ex]) {
      ctx.beginPath();
      if (mood === 'happy') { ctx.arc(sx, ey + 2, 4, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      else if (mood === 'annoyed') { ctx.moveTo(sx - 5 + lx, ey); ctx.lineTo(sx + 5 + lx, ey); ctx.stroke(); }
      else { ctx.arc(sx + lx, ey, eyeR, 0, Math.PI * 2); ctx.fill(); }
    }
    // brows
    ctx.beginPath();
    if (mood === 'angry' || mood === 'annoyed') { ctx.moveTo(-15, ey - 11); ctx.lineTo(-5, ey - 7); ctx.moveTo(15, ey - 11); ctx.lineTo(5, ey - 7); }
    else if (mood === 'sad') { ctx.moveTo(-15, ey - 7); ctx.lineTo(-5, ey - 11); ctx.moveTo(15, ey - 7); ctx.lineTo(5, ey - 11); }
    else if (mood === 'shocked') { ctx.moveTo(-15, ey - 13); ctx.lineTo(-5, ey - 13); ctx.moveTo(15, ey - 13); ctx.lineTo(5, ey - 13); }
    else if (mood === 'smirk') { ctx.moveTo(-15, ey - 9); ctx.lineTo(-5, ey - 9); ctx.moveTo(15, ey - 13); ctx.lineTo(5, ey - 10); }
    ctx.stroke();
    // mouth
    const my = -198;
    ctx.beginPath();
    switch (mood) {
      case 'happy': ctx.arc(0, my - 4, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); break;
      case 'shocked': ctx.ellipse(0, my, 5, 7, 0, 0, Math.PI * 2); ctx.fill(); break;
      case 'sad': case 'angry': ctx.arc(0, my + 6, 7, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); break;
      case 'smirk': ctx.moveTo(-6, my); ctx.quadraticCurveTo(2, my + 2, 8, my - 4); ctx.stroke(); break;
      case 'annoyed': ctx.moveTo(-7, my + 1); ctx.lineTo(7, my - 1); ctx.stroke(); break;
      default: ctx.moveTo(-6, my); ctx.lineTo(6, my); ctx.stroke();
    }
  }

  // Speech bubble anchored with its tail at (x, y). Wraps on '\n'.
  function bubble(ctx, x, y, text, o = {}) {
    const size = o.size ?? 20;
    ctx.save();
    ctx.font = `800 ${size}px ${FONT}`;
    const lines = String(text).split('\n');
    const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + size * 1.4;
    const h = lines.length * size * 1.3 + size * 0.9;
    const bx = clamp(x - w / 2, 8, W - w - 8), by = y - h - 14;
    ctx.fillStyle = o.bg ?? '#fff'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 3;
    roundRect(ctx, bx, by, w, h, 14); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 9, by + h - 1.5); ctx.lineTo(x, y); ctx.lineTo(x + 9, by + h - 1.5);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = o.color ?? '#1b1b1b'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    lines.forEach((l, i) => ctx.fillText(l, bx + w / 2, by + size * 0.5 + i * size * 1.3));
    ctx.restore();
  }

  // Big outlined caption, e.g. "아직 기다리는 중".
  function caption(ctx, text, x, y, o = {}) {
    ctx.save();
    ctx.font = `900 ${o.size ?? 44}px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = (o.size ?? 44) / 5; ctx.strokeStyle = o.stroke ?? '#fff';
    ctx.strokeText(text, x, y); ctx.fillStyle = o.color ?? '#e63946'; ctx.fillText(text, x, y);
    ctx.restore();
  }

  // ---------- DOM overlay screens ----------
  const FONT = '"Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", system-ui, sans-serif';

  function clearOverlay(stage) { stage.overlay.innerHTML = ''; stage.overlay.classList.remove('show'); }

  // Title screen. Resolves when the player presses the button (unlocks audio too).
  function titleScreen(stage, { hook, title, desc, button = '시작하기' }) {
    return new Promise((resolve) => {
      stage.overlay.innerHTML = `
        <div class="kit-panel kit-title">
          ${hook ? `<div class="kit-hook">${hook}</div>` : ''}
          <h1>${title}</h1>
          ${desc ? `<p>${desc}</p>` : ''}
          <button class="kit-btn">${button}</button>
        </div>`;
      stage.overlay.classList.add('show');
      stage.overlay.querySelector('button').onclick = () => { sfx.unlock(); clearOverlay(stage); resolve(); };
    });
  }

  // Result card. stats: [{label, value}], resolves 'retry' when replay pressed.
  function resultScreen(stage, { headline, sub, stats = [], shareText }) {
    return new Promise((resolve) => {
      stage.overlay.innerHTML = `
        <div class="kit-panel kit-result">
          <h2>${headline}</h2>
          ${sub ? `<p>${sub}</p>` : ''}
          <div class="kit-stats">${stats.map((s) => `<div><b>${s.value}</b><span>${s.label}</span></div>`).join('')}</div>
          <div class="kit-row">
            <button class="kit-btn" data-a="retry">다시 하기</button>
            ${shareText ? '<button class="kit-btn ghost" data-a="share">결과 복사</button>' : ''}
          </div>
          <a class="kit-link" href="../index.html">다른 게임 하기</a>
        </div>`;
      stage.overlay.classList.add('show');
      stage.overlay.querySelectorAll('button').forEach((b) => {
        b.onclick = async () => {
          if (b.dataset.a === 'share') {
            try { await navigator.clipboard.writeText(shareText + '\n' + location.href); b.textContent = '복사됨!'; } catch { b.textContent = '복사 실패'; }
            return;
          }
          clearOverlay(stage); resolve('retry');
        };
      });
    });
  }

  // Small transient toast at top of stage.
  function toast(stage, text, ms = 1400) {
    const el = document.createElement('div');
    el.className = 'kit-toast'; el.textContent = text;
    stage.root.appendChild(el);
    setTimeout(() => el.classList.add('out'), ms);
    setTimeout(() => el.remove(), ms + 400);
  }

  // ---------- synthesized sfx (no asset files) ----------
  const sfx = (() => {
    let ac = null, muted = false;
    const unlock = () => { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); };
    function tone(freq, dur, type = 'sine', vol = 0.2, slide = 0) {
      if (!ac || muted) return;
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
    }
    function noise(dur, vol = 0.2, hp = 800) {
      if (!ac || muted) return;
      const len = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      f.type = 'highpass'; f.frequency.value = hp; g.gain.value = vol;
      src.buffer = buf; src.connect(f).connect(g).connect(ac.destination); src.start();
    }
    const presets = {
      pop: () => tone(600, 0.08, 'triangle', 0.25, 400),
      thud: () => { tone(120, 0.18, 'sine', 0.4, -60); noise(0.06, 0.15, 200); },
      whoosh: () => noise(0.25, 0.18, 1500),
      ding: () => { tone(880, 0.35, 'sine', 0.2); setTimeout(() => tone(1320, 0.4, 'sine', 0.15), 90); },
      good: () => { tone(523, 0.12, 'triangle', 0.2); setTimeout(() => tone(659, 0.12, 'triangle', 0.2), 100); setTimeout(() => tone(784, 0.2, 'triangle', 0.2), 200); },
      bad: () => { tone(220, 0.25, 'sawtooth', 0.12, -80); setTimeout(() => tone(165, 0.35, 'sawtooth', 0.12, -60), 180); },
      tick: () => tone(1400, 0.03, 'square', 0.06),
      splash: () => { noise(0.35, 0.25, 600); tone(300, 0.2, 'sine', 0.1, -150); },
      click: () => tone(2000, 0.02, 'square', 0.08),
    };
    return { unlock, play: (name) => presets[name] && presets[name](), tone, noise, toggle: () => (muted = !muted) };
  })();

  // Load an optional image; resolves to the <img> or null if missing (so art can be dropped in later).
  function loadImage(src) {
    return new Promise((resolve) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = src; });
  }

  window.Kit = { W, H, FONT, loadImage, shade, clamp, lerp, rand, randInt, pick, shuffle, ease, createStage, loop, pointer, roundRect, drawPerson, drawFace, bubble, caption, titleScreen, resultScreen, toast, clearOverlay, sfx };
})();

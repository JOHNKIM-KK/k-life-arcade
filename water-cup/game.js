// 식당 물컵 돌리기 (합석) — flick a filled cup across a shared 김밥천국 table.
(function () {
  'use strict';
  const { W, H, clamp, lerp, rand, pick, shuffle, ease } = Kit;

  // ---------- cast: swap in photo cutouts later via images: { neutral, shocked, ... } ----------
  const CAST = [
    { name: '등산복 아저씨', skin: '#e8b98f', shirt: '#d9482b', pants: '#3a3f4a', hair: '#3b3b3b', longHair: false, images: null },
    { name: '넥타이 부장님', skin: '#f0c39c', shirt: '#2f4d7a', pants: '#22252c', hair: '#1d1d1d', longHair: false, images: null },
    { name: '과잠 입은 대학생', skin: '#f3cfae', shirt: '#6b2d8f', pants: '#2b2f3a', hair: '#2a1d15', longHair: false, images: null },
    { name: '뽀글머리 할머니', skin: '#ecc19a', shirt: '#c76b98', pants: '#4a3b52', hair: '#a3a3a3', longHair: false, images: null },
    { name: '헬스장 형님', skin: '#d9a27a', shirt: '#262626', pants: '#2b2f3a', hair: '#111111', longHair: false, images: null },
    { name: '점심시간 직장인', skin: '#f6d2b5', shirt: '#e9e4d8', pants: '#333333', hair: '#3a2418', longHair: true, images: null },
    { name: '배달 끝난 라이더', skin: '#e2b48c', shirt: '#2c8a5a', pants: '#26302b', hair: '#1b1b1b', longHair: false, images: null },
    { name: '혼밥 고수 아주머니', skin: '#efc6a0', shirt: '#e0a526', pants: '#3d3529', hair: '#4a2c1a', longHair: true, images: null },
  ];

  // ---------- lines ----------
  const INTRO = ['(사장님: 합석 좀 할게요~)', '여기 앉아도 되죠?', '…안녕하세요', '(꾸벅)', '실례합니다…', '아 네 합석이요', '(말없이 착석)', '저 여기 국밥 하나요'];

  const OUT = {
    perfect: { ok: true, mood: 'neutral', cap: '(정적)', capColor: '#8a8a8a', sfx: 'ding',
      lines: ['아 네 감사합니다', '아 넵 감사합니다', '아… 네. 감사합니다', '(꾸벅) 감사합니다', '아 네네 감사합니다'] },
    bullseye: { ok: true, mood: 'shocked', cap: '너무 정확해서 무서움', capColor: '#6c3483', sfx: 'good',
      lines: ['…혹시 이거 연습하세요?', '와… 좀 무서워요', '식당 컬링 선수세요?', '(정확히 제 자리네요…)', '…어디서 배우셨어요?', '이 정도면 직업병이신데'] },
    short: { mood: 'annoyed', cap: '팔 뻗게 만듦', sfx: 'bad',
      lines: ['……', '(말없이 손 뻗는 중)', '아… 네, 제가 가져갈게요', '…여기까지 오라는 거죠?', '반만 오셨네요', '저 팔 짧은데요…', '컵이 중간에서 쉬고 있네요', '이건 그냥 테이블에 둔 거 아닌가요', '…수고하셨어요(?)'] },
    side: { mood: 'annoyed', cap: '엉뚱한 배송', sfx: 'bad',
      lines: ['…저 여기 있는데요', '그쪽은 빈자린데요', '어디로 보내신 거예요', '이거… 저 주신 거 맞죠?', '방향 감각 무슨 일', '(조용히 손 뻗음)', '제 자리 아닌데…', '컵이 산책 갔네요'] },
    lap: { wet: true, mood: 'shocked', cap: '무릎 침수', sfx: 'splash',
      lines: ['아 차가!!', '바지…', '아… 괜찮아요… (안 괜찮음)', '무릎으로 받으라는 거였어요?', '저 오늘 면접인데요', '이거 새로 산 바지예요', '(말잇못)', '…물수건 좀 주세요', '사장님 여기 휴지 좀요!'] },
    floor: { mood: 'shocked', cap: '쨍그랑', sfx: 'thud',
      lines: ['…', '(식당 전체가 쳐다봄)', '사장님이 보고 계세요', '컵이 탈출했네요', '저는 못 본 걸로 할게요', '…스테인리스라 다행이네요', '바닥도 목말랐나 봐요', '(조용히 발 치움)'] },
    kkak: { mood: 'sad', cap: '깍두기 대참사', sfx: 'bad',
      lines: ['제 깍두기…', '깍두기 국물이 저한테 와요', '그거 리필 안 해준다던데', '(깍두기 줍는 중)', '깍두기 스트라이크네요', '국밥엔 깍두기인데…', '괜찮아요 깍두기 싫어해요 (거짓말)', '빨간 국물이… 흰 셔츠에…'] },
    empty: { mood: 'smirk', cap: '물 증발', sfx: 'bad',
      lines: ['…반 컵이네요', '물이 오다가 다 내렸나 봐요', '감사합니다…? (한 모금)', '테이블이 더 많이 마셨네요', '(컵 바닥 확인 중)', '이건 물 맛보기인가요', '이 정도면 가글용', '…목만 축이라는 거죠?'] },
    poured: { mood: 'smirk', cap: '이미 따름', sfx: 'bad',
      lines: ['아 저 이미 따랐는데…', '(물 두 잔 생김)', '아… 네… 두 잔 마실게요', '제가 셀프로 했어요…', '아 그럼 이건… 예비용?', '(어색한 컵 두 개)', '…감사합니다 (이미 마심)', '눈치싸움 둘 다 졌네요'] },
    clash: { wet: true, mood: 'shocked', cap: '정면충돌', sfx: 'splash',
      lines: ['아 저도 드리려고…', '(챙그랑) …건배?', '아 저도 같은 생각을…', '서로 배려하다 다 젖었네요', '이게 무슨 컵 컬링이에요', '…다시 따르실래요? 제가요?', '동시에 하면 안 되는 거였네요', '(물 폭탄 중앙에서 터짐)'] },
  };

  // ---------- layout & physics constants ----------
  const ROUNDS = 6;
  const TB = { L: 60, R: 900, T: 230, B: 600 };   // table rect (extends below the screen)
  const PX = 480, PY = 522;                        // your cup's start spot
  const HZ = 445;                                  // hand-zone line: cup auto-releases above it
  const CUP_R = 19, ZONE_R = 44, ZONE_DY = 52;
  const PERSON_Y = 380, PERSON_S = 0.95;
  const FA = 60, FB = 1.6;                         // decel = FA + FB * speed  (px/s²)
  const STICKY_MUL = 3;
  const FLICK_SCALE = 0.5, MAX_V = 1500, MIN_V = 140;
  const SLOSH_K = 160, SLOSH_DAMP = 3.2, SLOSH_C = 0.026;
  const CUP_ML = 200;

  const travel = (v) => v / FB - FA / (FB * FB) * Math.log(1 + FB * v / FA);
  function speedFor(d) { let a = 0, b = 4000; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (travel(m) < d) a = m; else b = m; } return (a + b) / 2; }

  // ---------- stage (created once) ----------
  const stage = Kit.createStage();
  const ctx = stage.ctx;
  const ptr = Kit.pointer(stage);
  const F = (w, s) => `${w} ${s}px ${Kit.FONT}`;

  // ---------- particles (pooled) & puddles ----------
  const POOL = [];
  for (let i = 0; i < 420; i++) POOL.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, kind: 0, c: '' });
  const K_DROP = 0, K_AIR = 1, K_CUBE = 2;
  function spawn(kind, x, y, vx, vy, vz, c) {
    for (let i = 0; i < POOL.length; i++) {
      const p = POOL[i];
      if (p.on) continue;
      p.on = true; p.kind = kind; p.x = x; p.y = y; p.z = kind === K_AIR ? 0 : 6; p.vx = vx; p.vy = vy; p.vz = vz; p.life = 2.5; p.c = c || '';
      return;
    }
  }
  let puddles = [];
  function addPuddle(x, y, r, c, sq) {
    if (puddles.length > 220) puddles.shift();
    puddles.push({ x, y, r, c, sq: !!sq, rot: rand(0, 3) });
  }
  function onTable(x, y) { return x > TB.L && x < TB.R && y > TB.T && y < TB.B; }

  // ---------- state ----------
  let S = null;
  let order = [], twists = [], results = [];
  let stats = null, onGameOver = null;

  function makeCup(x, y, water) {
    return { x, y, r: CUP_R, vx: 0, vy: 0, pvx: 0, pvy: 0, ox: 0, oy: 0, ovx: 0, ovy: 0, water, fall: null, fallT: 0, stillT: 0, hitCd: 0, active: false };
  }

  function newGame() {
    order = shuffle(CAST).slice(0, ROUNDS);
    const tw = shuffle(['sticky', 'poured', 'clash']);
    twists = ['none', 'none', tw[0], tw[1], tw[2], pick(['sticky', 'poured', 'clash'])];
    results = [];
    stats = { ok: 0, wet: 0, kkak: 0, spilled: 0 };
    setupRound(0);
  }

  function setupRound(i) {
    const who = order[i];
    const sx = rand(260, 700);
    const target = { x: sx, y: TB.T + ZONE_DY };
    const twist = twists[i];
    S = {
      round: i, who, twist, sx, target, phase: 'intro', t: 0,
      introLine: pick(INTRO), fromX: sx < 480 ? -120 : W + 120,
      cup: makeCup(PX, PY, 0), scup: null, obstacles: [], sticky: null,
      dragging: false, dragT: 0, outcome: null, line: '', stop: null,
      clashed: false, kkakDown: false, judgeT: 0, slideT: 0, mood: 'neutral', jump: 0, bobT: -1,
      pour: null, clashPlan: null, hintShown: i === 0,
    };
    puddles = [];
    for (const p of POOL) p.on = false;

    const obs = S.obstacles;
    // fixed furniture: your 물통 and cup stack, 수저통, 휴지
    obs.push({ kind: 'bottle', shape: 'c', x: TB.L + 72, y: 515, r: 27, mass: 0, vx: 0, vy: 0 });
    obs.push({ kind: 'stack', shape: 'c', x: TB.R - 72, y: 528, r: 22, mass: 0, vx: 0, vy: 0 });
    const sujeoLeft = Math.random() < 0.5;
    obs.push({ kind: 'sujeo', shape: 'r', x: sujeoLeft ? TB.L + 40 : TB.R - 40, y: rand(300, 400), w: 44, h: 64, mass: 0, vx: 0, vy: 0 });
    obs.push({ kind: 'tissue', shape: 'r', x: sujeoLeft ? TB.R - 55 : TB.L + 55, y: rand(300, 400), w: 72, h: 50, mass: 0, vx: 0, vy: 0 });

    // twist props
    if (twist === 'poured') {
      obs.push({ kind: 'mycup', shape: 'c', x: sx + 68, y: TB.T + 46, r: CUP_R, mass: 0, vx: 0, vy: 0, fill: 0 });
      const bx = sx - 100;
      const bottle = { kind: 'bottle', shape: 'c', x: bx, y: TB.T + 56, r: 27, mass: 0, vx: 0, vy: 0, hx: bx, hy: TB.T + 56, lifted: false };
      obs.push(bottle);
      S.pour = { at: rand(1.6, 2.8), clock: 0, stage: 'wait', st: 0, bottle, cup: obs[obs.length - 2], done: false, frozen: false, sounded: false };
    }
    if (twist === 'clash') {
      S.clashPlan = { x: sx + (sx < 480 ? 68 : -68), y: TB.T + 48, delay: rand(0.05, 0.35), launched: false, t: 0 };
      obs.push({ kind: 'held', shape: 'c', x: S.clashPlan.x, y: S.clashPlan.y, r: CUP_R, mass: 0, vx: 0, vy: 0, ghost: true });
    }
    const dx = target.x - PX, dy = target.y - PY, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
    if (twist === 'sticky' || (i === ROUNDS - 1 && Math.random() < 0.5)) {
      const t = rand(0.42, 0.62);
      S.sticky = { x: PX + dx * t + nx * rand(-25, 25), y: PY + dy * t, rx: rand(85, 110), ry: rand(48, 60) };
    }

    // 반찬 dishes: more clutter each round; 깍두기 always flirts with the path
    const n = [2, 3, 4, 5, 6, 7][i];
    const kinds = shuffle(['kimchi', 'danmuji', 'kong', 'eomuk', 'myeolchi', 'gim', 'kimchi']);
    for (let k = 0; k < n; k++) {
      const kind = k === 0 ? 'kkak' : kinds[k % kinds.length];
      const r = kind === 'kkak' ? 28 : rand(25, 32);
      for (let tries = 0; tries < 300; tries++) {
        let x, y;
        if (k === 0 || Math.random() < 0.45) {
          const t = rand(0.3, 0.75), off = (Math.random() < 0.5 ? -1 : 1) * rand(k === 0 ? 60 : 66, k === 0 ? 88 : 110);
          x = PX + dx * t + nx * off; y = PY + dy * t + ny * off;
        } else { x = rand(TB.L + 40, TB.R - 40); y = rand(TB.T + 40, TB.B - 70); }
        if (free(x, y, r)) { obs.push(makeDish(kind, x, y, r)); break; }
      }
    }
  }

  function free(x, y, r) {
    if (x < TB.L + r + 8 || x > TB.R - r - 8 || y < TB.T + r + 8 || y > TB.B - r - 30) return false;
    if (Math.hypot(x - S.target.x, y - S.target.y) < r + ZONE_R + 12) return false;
    if (Math.hypot(x - PX, y - PY) < r + CUP_R + 60) return false;
    for (const o of S.obstacles) {
      const orr = o.shape === 'c' ? o.r : Math.max(o.w, o.h) / 2;
      if (Math.hypot(x - o.x, y - o.y) < r + orr + 10) return false;
    }
    return true;
  }

  const FOOD = {
    kkak: { n: 9, w: 9, h: 9, c: ['#d8452e', '#e25a3a', '#c93b25'], base: '#e7a08c' },
    kimchi: { n: 7, w: 16, h: 8, c: ['#d9502f', '#e8743a', '#f0d9a8'], base: '#e9907a' },
    danmuji: { n: 5, w: 16, h: 6, c: ['#f4d433', '#f7e05c'], base: '#f6ecb2' },
    kong: { n: 12, w: 15, h: 3, c: ['#f3ecc8', '#e8dc9c'], base: '#d9d2b0' },
    eomuk: { n: 6, w: 17, h: 6, c: ['#b0703a', '#c48649'], base: '#d6a777' },
    myeolchi: { n: 14, w: 8, h: 2.5, c: ['#c9a36b', '#b38b55'], base: '#e4cf9f' },
    gim: { n: 3, w: 18, h: 13, c: ['#1f2a1e', '#2b3a29'], base: '#cfd5db' },
  };
  function makeDish(kind, x, y, r) {
    const f = FOOD[kind], pieces = [];
    for (let i = 0; i < f.n; i++) {
      const a = rand(0, Math.PI * 2), d = rand(0, r * 0.5);
      pieces.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, rot: rand(0, Math.PI), c: pick(f.c) });
    }
    return { kind, shape: 'c', x, y, r, mass: kind === 'kkak' ? 1.6 : 2.4, vx: 0, vy: 0, pieces, food: f, knocked: false, tilt: 0 };
  }

  // ---------- physics ----------
  function inSticky(x, y) {
    const s = S.sticky; if (!s) return false;
    const a = (x - s.x) / s.rx, b = (y - s.y) / s.ry; return a * a + b * b < 1;
  }
  function friction(b, dt, fa, fb, sticky) {
    const v = Math.hypot(b.vx, b.vy); if (v <= 0) return;
    const mul = sticky && inSticky(b.x, b.y) ? STICKY_MUL : 1;
    let nv = v - (fa + fb * v) * mul * dt;
    if (nv < 3) nv = 0;
    b.vx *= nv / v; b.vy *= nv / v;
  }

  // circle b vs obstacle o; returns impact speed (0 if none)
  function collide(b, o) {
    let nx, ny, pen;
    if (o.shape === 'c') {
      const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy), m = b.r + o.r;
      if (d >= m || d === 0) return 0;
      nx = dx / d; ny = dy / d; pen = m - d;
    } else {
      const cx = clamp(b.x, o.x - o.w / 2, o.x + o.w / 2), cy = clamp(b.y, o.y - o.h / 2, o.y + o.h / 2);
      const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
      if (d >= b.r) return 0;
      if (d === 0) { nx = 0; ny = 1; pen = b.r; } else { nx = dx / d; ny = dy / d; pen = b.r - d; }
    }
    const im = o.mass ? 1 / o.mass : 0, tot = 1 + im;
    b.x += nx * pen * (1 / tot); b.y += ny * pen * (1 / tot);
    if (im) { o.x -= nx * pen * (im / tot); o.y -= ny * pen * (im / tot); }
    const rv = (b.vx - o.vx) * nx + (b.vy - o.vy) * ny;
    if (rv >= 0) return 0;
    const e = o.kind === 'tissue' ? 0.25 : 0.5;
    const j = -(1 + e) * rv / tot;
    b.vx += j * nx; b.vy += j * ny;
    if (im) { o.vx -= j * nx * im; o.vy -= j * ny * im; }
    // a little tangential scrub
    b.vx *= 0.93; b.vy *= 0.93;
    return -rv;
  }

  function impact(b, o, speed) {
    if (b.hitCd <= 0) { Kit.sfx.play(speed > 260 ? 'thud' : 'click'); b.hitCd = 0.1; }
    if (o && o.kind === 'kkak' && !o.knocked && speed > 230 && b === S.cup) knockKkak(o, b);
  }

  function knockKkak(o, b) {
    o.knocked = true; S.kkakDown = true; o.tilt = 1;
    const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy) || 1;
    for (let i = 0; i < 16; i++) {
      const a = Math.atan2(dy, dx) + rand(-0.9, 0.9), sp = rand(60, 260);
      spawn(K_CUBE, o.x + rand(-8, 8), o.y + rand(-8, 8), Math.cos(a) * sp, Math.sin(a) * sp, rand(80, 260), pick(o.food.c));
    }
    for (let i = 0; i < 6; i++) addPuddle(o.x + dx / d * rand(10, 40) + rand(-10, 10), o.y + dy / d * rand(10, 40) + rand(-10, 10), rand(6, 13), 'rgba(205,70,40,0.35)');
    Kit.sfx.play('thud');
    Kit.toast(stage, '깍두기가 쓰러졌다…', 1200);
  }

  function slosh(b, dt, factor) {
    const dvx = b.vx - b.pvx, dvy = b.vy - b.pvy;
    b.pvx = b.vx; b.pvy = b.vy;
    b.ovx += -dvx * SLOSH_C * factor; b.ovy += -dvy * SLOSH_C * factor;
    b.ovx += (-SLOSH_K * b.ox - SLOSH_DAMP * b.ovx) * dt;
    b.ovy += (-SLOSH_K * b.oy - SLOSH_DAMP * b.ovy) * dt;
    b.ox += b.ovx * dt; b.oy += b.ovy * dt;
    const m = Math.hypot(b.ox, b.oy);
    if (m > 1) {
      const nx = b.ox / m, ny = b.oy / m;
      if (b.water > 0) {
        const lost = Math.min(b.water, (m - 1) * 2.2 + 0.03);
        b.water -= lost;
        if (b === S.cup) stats.spilled += lost * CUP_ML;
        const cnt = Math.ceil(lost * 70) + 1;
        for (let i = 0; i < cnt; i++) {
          const sp = rand(50, 190);
          spawn(K_DROP, b.x + nx * b.r, b.y + ny * b.r, b.vx * 0.75 + (nx + rand(-0.5, 0.5)) * sp, b.vy * 0.75 + (ny + rand(-0.5, 0.5)) * sp, rand(60, 200));
        }
      }
      b.ox = nx * 0.98; b.oy = ny * 0.98; b.ovx *= 0.35; b.ovy *= 0.35;
    }
  }

  function splashBurst(b, n, upward) {
    const amt = Math.min(b.water, n / 60);
    b.water -= amt;
    if (b === S.cup) stats.spilled += amt * CUP_ML;
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(40, 240);
      spawn(upward ? K_AIR : K_DROP, b.x + rand(-6, 6), b.y + rand(-6, 6), Math.cos(a) * sp, Math.sin(a) * sp * (upward ? 0.5 : 1), upward ? rand(150, 380) : rand(80, 260));
    }
  }

  function stepBody(b, dt) {
    friction(b, dt, FA, FB, true);
    b.x += b.vx * dt; b.y += b.vy * dt;
    for (const o of S.obstacles) {
      if (o.ghost || o.lifted) continue;
      const sp = collide(b, o);
      if (sp > 0) impact(b, o, sp);
    }
  }

  function stepDishes(dt) {
    const obs = S.obstacles;
    for (const o of obs) {
      if (!o.mass) continue;
      friction(o, dt, 900, 5, false);
      o.x += o.vx * dt; o.y += o.vy * dt;
      o.x = clamp(o.x, TB.L + o.r, TB.R - o.r); o.y = clamp(o.y, TB.T + o.r, TB.B - o.r);
      for (const p of obs) {
        if (p === o || p.ghost || p.lifted) continue;
        if (p.mass && p.shape === 'c') {
          const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy), m = o.r + p.r;
          if (d < m && d > 0) { const k = (m - d) / 2 / d; o.x += dx * k; o.y += dy * k; p.x -= dx * k; p.y -= dy * k; }
        } else if (!p.mass) {
          // push the dish out of furniture (treat dish as a body against a static obstacle)
          collide(o, p);
        }
      }
    }
  }

  function cupVsCup(a, b) {
    const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy), m = a.r + b.r;
    if (d >= m || d === 0) return;
    const nx = dx / d, ny = dy / d, pen = m - d;
    a.x += nx * pen / 2; a.y += ny * pen / 2; b.x -= nx * pen / 2; b.y -= ny * pen / 2;
    const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (rv >= 0) return;
    const j = -(1 + 0.6) * rv / 2;
    a.vx += j * nx; a.vy += j * ny; b.vx -= j * nx; b.vy -= j * ny;
    if (-rv > 60 && !S.clashed) {
      S.clashed = true;
      Kit.sfx.play('splash'); Kit.sfx.play('thud');
      splashBurst(a, 26, false); splashBurst(b, 26, false);
      for (let i = 0; i < 14; i++) spawn(K_AIR, (a.x + b.x) / 2, (a.y + b.y) / 2, rand(-160, 160), rand(-120, 80), rand(200, 420));
      S.mood = 'shocked';
    }
  }

  function checkEdges(b, isMine) {
    if (b.fall) return;
    let type = null;
    if (b.y < TB.T - 2) type = isMine ? 'lap' : 'floor';
    else if (b.x < TB.L || b.x > TB.R) type = 'floor';
    else if (b.y > TB.B - 6) type = isMine ? 'floor' : 'mylap';
    if (!type) return;
    b.fall = type; b.fallT = 0;
    if (type === 'lap') {
      Kit.sfx.play('splash');
      for (let i = 0; i < 40; i++) spawn(K_AIR, b.x + rand(-14, 14), TB.T - 4, rand(-170, 170), rand(-90, -10), rand(180, 460));
      S.jump = 1; S.mood = 'shocked';
    } else if (type === 'mylap') {
      Kit.sfx.play('splash');
      Kit.toast(stage, '내 무릎도 젖음', 1200);
    } else {
      Kit.sfx.play('whoosh');
      setTimeout(() => Kit.sfx.play('thud'), 220);
    }
  }

  // ---------- input ----------
  ptr.onDown = (p) => {
    if (!S) return;
    if (S.phase === 'aim' && !S.dragging && p.y > HZ - 50 && Math.hypot(p.x - S.cup.x, p.y - S.cup.y) < 90) {
      S.dragging = true; S.dragT = 0; Kit.sfx.play('click');
    } else if (S.phase === 'react' && S.t > 1.6) {
      nextRound();
    }
  };
  ptr.onUp = () => { if (S && S.dragging) release(); };

  function release() {
    S.dragging = false;
    const c = S.cup, v = ptr.velocity();
    let vx = v.vx * FLICK_SCALE, vy = v.vy * FLICK_SCALE;
    let sp = Math.hypot(vx, vy);
    if (sp < MIN_V || vy > -40) {
      Kit.toast(stage, '휙! 하고 위로 밀어야 가요', 1200);
      c.vx = c.vy = 0;
      return;
    }
    if (sp > MAX_V) { vx *= MAX_V / sp; vy *= MAX_V / sp; sp = MAX_V; }
    c.vx = vx; c.vy = vy; c.pvx = 0; c.pvy = 0; c.active = true;
    S.phase = 'slide'; S.slideT = 0;
    Kit.sfx.play('whoosh');
  }

  // ---------- round flow ----------
  function launchStrangerCup() {
    const pl = S.clashPlan; pl.launched = true;
    const held = S.obstacles.find((o) => o.kind === 'held');
    if (held) S.obstacles.splice(S.obstacles.indexOf(held), 1);
    const b = makeCup(pl.x, pl.y, 1); b.active = true;
    const tx = PX + rand(-30, 30), ty = PY - 10, dx = tx - pl.x, dy = ty - pl.y, d = Math.hypot(dx, dy);
    const v = speedFor(d) * rand(0.96, 1.04);
    b.vx = dx / d * v; b.vy = dy / d * v;
    S.scup = b;
    Kit.sfx.play('whoosh');
  }

  function judge() {
    const c = S.cup;
    let type;
    if (c.fall === 'lap') type = 'lap';
    else if (c.fall) type = 'floor';
    else if (S.clashed) type = 'clash';
    else if (S.kkakDown) type = 'kkak';
    else if (S.pour && S.pour.done) type = 'poured';
    else {
      const d = Math.hypot(c.x - S.target.x, c.y - S.target.y);
      if (d <= ZONE_R) type = c.water < 0.45 ? 'empty' : d < 6 ? 'bullseye' : 'perfect';
      else type = c.y > S.target.y + ZONE_R * 0.5 ? 'short' : 'side';
    }
    const o = OUT[type];
    S.outcome = type; S.line = pick(o.lines); S.mood = o.mood;
    S.phase = 'react'; S.t = 0; S.stop = { x: c.x, y: c.y };
    if (S.pour) S.pour.frozen = true;
    if (type === 'perfect' || type === 'bullseye') S.bobT = 0;
    results.push(type);
    if (o.ok) stats.ok++;
    if (o.wet) stats.wet++;
    if (S.kkakDown) stats.kkak++;
    Kit.sfx.play(o.sfx);
  }

  function nextRound() {
    if (S.round + 1 >= ROUNDS) { S.phase = 'over'; finish(); return; }
    setupRound(S.round + 1);
  }

  function finish() {
    const ok = stats.ok, wet = stats.wet;
    let headline, sub;
    if (wet >= 3) { headline = '인간 스프링클러 💦'; sub = '당신과 합석하면 우산이 필요합니다.'; }
    else if (ok >= 6) { headline = '물컵 컬링 국가대표 🥌'; sub = '완벽하게 전달했고, 완벽하게 아무 대화도 없었다.'; }
    else if (ok >= 4) { headline = '국밥집 고인물'; sub = '"아 네 감사합니다"를 가장 많이 들은 사람.'; }
    else if (ok >= 2) { headline = '합석 견습생'; sub = '컵은 갔는데 마음은 안 갔다.'; }
    else { headline = '눈치 레벨: 엎질러진 물'; sub = '다음엔 그냥 "물 드릴까요?" 하고 손으로 주세요.'; }
    const ml = Math.round(stats.spilled);
    let share = `합석한 ${ROUNDS}명 중 ${wet}명 젖음 🥛 · 깔끔 전달 ${ok}번`;
    if (stats.kkak) share += ` · 깍두기 ${stats.kkak}접시 사망`;
    if (onGameOver) {
      const cb = onGameOver; onGameOver = null;
      cb({ headline, sub, stats: [
        { label: '깔끔 전달', value: `${ok}/${ROUNDS}` },
        { label: '젖은 사람', value: `${wet}명` },
        { label: '쓰러진 깍두기', value: `${stats.kkak}접시` },
        { label: '흘린 물', value: `${ml}ml` },
      ], shareText: share });
    }
  }

  // ---------- update ----------
  function update(dt) {
    if (!S || S.phase === 'over' || S.phase === 'title') return;
    S.t += dt;
    const c = S.cup;
    c.hitCd -= dt;
    if (S.scup) S.scup.hitCd -= dt;
    if (S.jump > 0) S.jump = Math.max(0, S.jump - dt * 1.6);
    if (S.bobT >= 0) S.bobT += dt;

    if (S.phase === 'intro') {
      if (S.t > 1.3) { S.phase = 'fill'; S.t = 0; Kit.sfx.noise(0.6, 0.05, 2500); }
    } else if (S.phase === 'fill') {
      c.water = Math.min(1, S.t / 0.65);
      if (S.t > 0.8) { S.phase = 'aim'; S.t = 0; }
    } else if (S.phase === 'aim') {
      if (S.dragging) {
        S.dragT += dt;
        const tx = clamp(ptr.x, TB.L + 40, TB.R - 40), ty = clamp(ptr.y, HZ, TB.B - 30);
        const k = Math.min(1, dt * 28), nx = lerp(c.x, tx, k), ny = lerp(c.y, ty, k);
        c.vx = (nx - c.x) / dt; c.vy = (ny - c.y) / dt; c.x = nx; c.y = ny;
        slosh(c, dt, 0.3);
        if (ptr.y < HZ - 4) release();
      } else {
        c.vx = c.vy = 0;
        slosh(c, dt, 0.3);
      }
    } else if (S.phase === 'slide') {
      S.slideT += dt;
      const steps = 3, h = dt / steps;
      for (let s = 0; s < steps; s++) {
        if (!c.fall) { stepBody(c, h); checkEdges(c, true); }
        if (S.scup && !S.scup.fall) { stepBody(S.scup, h); checkEdges(S.scup, false); }
        if (S.scup && !c.fall && !S.scup.fall) cupVsCup(c, S.scup);
        stepDishes(h);
      }
      if (!c.fall) slosh(c, dt, 1);
      if (S.scup && !S.scup.fall) slosh(S.scup, dt, 1);
      if (S.clashPlan && !S.clashPlan.launched) { S.clashPlan.t += dt; if (S.clashPlan.t > S.clashPlan.delay) launchStrangerCup(); }
      const sp = Math.hypot(c.vx, c.vy);
      if (!c.fall && sp > 700 && c.y < 420) S.mood = 'shocked';
      else if (!S.clashed && !c.fall) S.mood = 'neutral';
      if (c.fall) { c.fallT += dt; if (c.fallT > 0.55) judge(); }
      else {
        c.stillT = sp === 0 ? c.stillT + dt : 0;
        const s2 = S.scup, otherDone = !s2 || s2.fall || Math.hypot(s2.vx, s2.vy) === 0 || S.slideT > 5;
        if (c.stillT > 0.3 && otherDone) judge();
      }
    } else if (S.phase === 'react') {
      if (c.fall) c.fallT += dt;
      // stranger reaches out and drags a badly placed cup home
      if ((S.outcome === 'short' || S.outcome === 'side' || S.outcome === 'empty') && S.t > 0.8) {
        const p = ease.inOutQuad(clamp((S.t - 0.8) / 0.9, 0, 1));
        c.x = lerp(S.stop.x, S.target.x, p); c.y = lerp(S.stop.y, S.target.y, p);
      }
      if (S.t > 6) nextRound();
    }
    if (S.scup && S.scup.fall) S.scup.fallT += dt;

    // stranger pours their own water (twist)
    const pr = S.pour;
    if (pr && !pr.frozen && (S.phase === 'aim' || S.phase === 'slide')) {
      pr.clock += dt;
      if (pr.stage === 'wait' && pr.clock > pr.at) { pr.stage = 'reach'; pr.st = 0; }
      else if (pr.stage !== 'wait') pr.st += dt;
      if (pr.stage === 'reach' && pr.st > 0.7) { pr.stage = 'lift'; pr.st = 0; pr.bottle.lifted = true; }
      if (pr.stage === 'lift' && pr.st > 0.4) { pr.stage = 'pour'; pr.st = 0; Kit.sfx.noise(1.1, 0.06, 2200); }
      if (pr.stage === 'pour') { pr.cup.fill = Math.min(1, pr.st / 1.1); if (pr.st > 1.2) { pr.stage = 'back'; pr.st = 0; pr.done = true; } }
      if (pr.stage === 'back' && pr.st > 0.4) { pr.stage = 'rest'; pr.bottle.lifted = false; }
    }
    if (pr && pr.frozen && pr.bottle.lifted && !pr.done) pr.bottle.lifted = false;

    // particles
    for (const p of POOL) {
      if (!p.on) continue;
      p.life -= dt;
      p.vz -= 900 * dt; p.z += p.vz * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.z <= 0) {
        p.on = false;
        if (p.kind === K_DROP && onTable(p.x, p.y)) addPuddle(p.x, p.y, rand(2.5, 6), 'rgba(140,200,240,0.45)');
        else if (p.kind === K_CUBE && onTable(p.x, p.y)) addPuddle(p.x, p.y, 4.5, p.c, true);
      }
      if (p.life <= 0) p.on = false;
    }
  }

  // ---------- drawing ----------
  function drawBackground(g) {
    // restaurant wall
    g.fillStyle = '#f3dfb6'; g.fillRect(0, 0, W, TB.T);
    g.fillStyle = '#e8cf9f'; for (let x = 0; x < W; x += 48) g.fillRect(x, 0, 3, TB.T);
    g.fillStyle = '#c9a26b'; g.fillRect(0, TB.T - 70, W, 6);
    // menu board
    g.fillStyle = '#2f5040'; Kit.roundRect(g, 150, 12, 640, 52, 8); g.fill();
    g.strokeStyle = '#c9a26b'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#fff'; g.font = F(800, 17); g.textAlign = 'center'; g.textBaseline = 'middle';
    const menu = ['김밥 3,500', '라면 5,000', '제육덮밥 9,000', '순대국 10,000', '물은 셀프'];
    menu.forEach((m, i) => { g.fillStyle = i === 4 ? '#ffd23f' : '#fff'; g.fillText(m, 220 + i * 125, 38); });
    // little sign
    g.fillStyle = '#fff'; Kit.roundRect(g, 820, 80, 110, 56, 6); g.fill();
    g.strokeStyle = '#d33'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#d33'; g.font = F(900, 15); g.fillText('합석 부탁', 875, 100); g.fillText('드립니다', 875, 120);
  }

  function drawTable(g) {
    g.fillStyle = '#d9a86c'; g.fillRect(TB.L, TB.T, TB.R - TB.L, TB.B - TB.T);
    g.strokeStyle = 'rgba(150,95,40,0.18)'; g.lineWidth = 2;
    for (let y = TB.T + 18; y < TB.B; y += 26) { g.beginPath(); g.moveTo(TB.L, y); g.bezierCurveTo(300, y + 6, 600, y - 6, TB.R, y + 3); g.stroke(); }
    g.fillStyle = '#9c6532'; g.fillRect(TB.L - 10, TB.T - 8, TB.R - TB.L + 20, 10);
    g.fillRect(TB.L - 10, TB.T, 10, TB.B - TB.T); g.fillRect(TB.R, TB.T, 10, TB.B - TB.T);
    // sticky zone
    const s = S.sticky;
    if (s) {
      g.save();
      g.fillStyle = 'rgba(140,80,20,0.33)'; g.beginPath(); g.ellipse(s.x, s.y, s.rx, s.ry, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(110,60,10,0.3)'; g.beginPath(); g.ellipse(s.x - 20, s.y + 8, s.rx * 0.6, s.ry * 0.55, 0.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(s.x + s.rx * 0.3, s.y - s.ry * 0.4, 22, 6, -0.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(90,50,10,0.75)'; g.font = F(800, 14); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('(끈적끈적…)', s.x, s.y + 2);
      g.restore();
    }
    // puddles & spilled 깍두기
    for (const p of puddles) {
      g.fillStyle = p.c;
      if (p.sq) { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-p.r, -p.r, p.r * 2, p.r * 2); g.restore(); }
      else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill(); }
    }
    // stranger's spot: napkin + 수저
    const t = S.target;
    g.save();
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.save(); g.translate(t.x + 58, t.y + 8); g.rotate(0.12); g.fillRect(-12, -30, 24, 60); g.restore();
    g.strokeStyle = '#9aa1a8'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(t.x + 53, t.y - 22); g.lineTo(t.x + 56, t.y + 34); g.moveTo(t.x + 62, t.y - 22); g.lineTo(t.x + 65, t.y + 34); g.stroke();
    g.setLineDash([7, 7]); g.lineWidth = 2.5;
    g.strokeStyle = S.phase === 'aim' || S.phase === 'slide' ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.35)';
    g.beginPath(); g.arc(t.x, t.y, ZONE_R, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);
    g.restore();
  }

  function drawObstacle(g, o) {
    if (o.kind === 'bottle') {
      let x = o.x, y = o.y;
      const pr = S.pour;
      if (pr && pr.bottle === o && o.lifted) {
        const p = pr.stage === 'lift' ? ease.outCubic(clamp(pr.st / 0.4, 0, 1)) : pr.stage === 'back' ? 1 - clamp(pr.st / 0.4, 0, 1) : 1;
        x = lerp(o.hx, pr.cup.x - 24, p); y = lerp(o.hy, pr.cup.y - 20, p);
        g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.arc(o.hx + 4, o.hy + 6, 27, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = 'rgba(0,0,0,0.15)'; g.beginPath(); g.arc(x + 4, y + 5, o.r, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#b9c0c7'; g.beginPath(); g.arc(x, y, o.r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#7d858d'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#dfe4e8'; g.beginPath(); g.arc(x - 2, y - 2, o.r * 0.62, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#8f979f'; g.fillRect(x + o.r - 4, y - 5, 14, 10); // handle
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 8, y - 9, 4, 0, Math.PI * 2); g.fill();
      if (pr && pr.bottle === o && pr.stage === 'pour') {
        g.strokeStyle = 'rgba(120,190,240,0.9)'; g.lineWidth = 4;
        g.beginPath(); g.moveTo(x + 12, y + 10); g.lineTo(pr.cup.x, pr.cup.y); g.stroke();
      }
      return;
    }
    if (o.kind === 'stack') {
      g.fillStyle = 'rgba(0,0,0,0.15)'; g.beginPath(); g.arc(o.x + 4, o.y + 5, o.r, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#cdd3d9' : '#aab2ba'; g.beginPath(); g.arc(o.x, o.y, o.r - i * 4, 0, Math.PI * 2); g.fill(); }
      return;
    }
    if (o.kind === 'mycup' || o.kind === 'held') { drawCupAt(g, o.x, o.y, o.kind === 'held' ? 1 : o.fill, 0, 0, 1); return; }
    if (o.kind === 'sujeo') {
      g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(o.x - o.w / 2 + 4, o.y - o.h / 2 + 5, o.w, o.h);
      g.fillStyle = '#c2c8ce'; Kit.roundRect(g, o.x - o.w / 2, o.y - o.h / 2, o.w, o.h, 6); g.fill();
      g.strokeStyle = '#7d858d'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#8e969e';
      for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(o.x - 10 + (i % 2) * 20, o.y - 20 + Math.floor(i / 2) * 18, 7, 5, 0, 0, Math.PI * 2); g.fill(); }
      return;
    }
    if (o.kind === 'tissue') {
      g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(o.x - o.w / 2 + 4, o.y - o.h / 2 + 5, o.w, o.h);
      g.fillStyle = '#f2f2f2'; Kit.roundRect(g, o.x - o.w / 2, o.y - o.h / 2, o.w, o.h, 5); g.fill();
      g.strokeStyle = '#9db7d6'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#9db7d6'; g.fillRect(o.x - o.w / 2 + 6, o.y + o.h / 2 - 10, o.w - 12, 4);
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(o.x - 16, o.y + 2); g.quadraticCurveTo(o.x, o.y - 24, o.x + 16, o.y + 2); g.quadraticCurveTo(o.x, o.y - 6, o.x - 16, o.y + 2); g.fill();
      g.strokeStyle = '#ccc'; g.lineWidth = 1.5; g.stroke();
      return;
    }
    // 반찬 dish
    g.fillStyle = 'rgba(0,0,0,0.16)'; g.beginPath(); g.arc(o.x + 4, o.y + 5, o.r, 0, Math.PI * 2); g.fill();
    if (o.knocked) {
      g.save(); g.translate(o.x, o.y); g.scale(1, 0.62);
      g.fillStyle = '#aab1b8'; g.beginPath(); g.arc(0, 0, o.r, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#d4d9de'; g.beginPath(); g.arc(0, -4, o.r * 0.8, 0, Math.PI * 2); g.fill();
      g.restore();
      return;
    }
    g.fillStyle = '#d4d9de'; g.beginPath(); g.arc(o.x, o.y, o.r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#9aa1a8'; g.lineWidth = 2; g.stroke();
    g.fillStyle = o.food.base; g.beginPath(); g.arc(o.x, o.y, o.r * 0.74, 0, Math.PI * 2); g.fill();
    const f = o.food;
    for (const pc of o.pieces) {
      g.save(); g.translate(o.x + pc.x, o.y + pc.y); g.rotate(pc.rot);
      g.fillStyle = pc.c; Kit.roundRect(g, -f.w / 2, -f.h / 2, f.w, f.h, Math.min(3, f.h / 2)); g.fill();
      g.restore();
    }
  }

  function drawCupAt(g, x, y, water, ox, oy, scale) {
    const r = CUP_R * scale;
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.arc(x + 4 * scale, y + 5 * scale, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#aeb6be'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#6f7880'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#e4e8ec'; g.beginPath(); g.arc(x, y, r - 3.5 * scale, 0, Math.PI * 2); g.fill();
    if (water > 0.02) {
      const wr = (r - 4 * scale) * (0.55 + 0.45 * water);
      g.save(); g.beginPath(); g.arc(x, y, r - 3.5 * scale, 0, Math.PI * 2); g.clip();
      g.fillStyle = `rgba(110,180,235,${0.45 + 0.45 * water})`;
      g.beginPath(); g.arc(x + ox * 6 * scale, y + oy * 6 * scale, wr, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.7)';
      g.beginPath(); g.ellipse(x + ox * 9 * scale - 4, y + oy * 9 * scale - 5, 4 * scale, 2 * scale, -0.5, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  }

  function drawCup(g, b) {
    if (!b) return;
    if (b.fall) {
      const p = clamp(b.fallT / 0.5, 0, 1);
      if (p >= 1) return;
      g.save();
      if (b.fall === 'lap') { g.beginPath(); g.rect(0, TB.T, W, H); g.clip(); }
      g.globalAlpha = 1 - p;
      const dirx = b.vx * 0.12, diry = b.vy * 0.12;
      drawCupAt(g, b.x + dirx * p, b.y + diry * p + (b.fall === 'lap' ? -20 * p : 0), b.water, b.ox, b.oy, 1 - p * 0.4);
      g.restore();
      return;
    }
    drawCupAt(g, b.x, b.y, b.water, b.ox, b.oy, 1);
  }

  function drawArm(g, x0, y0, x1, y1, sleeve, skin, w) {
    g.lineCap = 'round';
    const mx = lerp(x0, x1, 0.72), my = lerp(y0, y1, 0.72);
    g.strokeStyle = '#fff'; g.lineWidth = w + 8;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.beginPath(); g.arc(x1, y1, w * 0.75 + 4, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
    g.strokeStyle = sleeve; g.lineWidth = w;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(mx, my); g.stroke();
    g.strokeStyle = skin; g.lineWidth = w * 0.75;
    g.beginPath(); g.moveTo(mx, my); g.lineTo(x1, y1); g.stroke();
    g.fillStyle = skin; g.beginPath(); g.arc(x1, y1, w * 0.75, 0, Math.PI * 2); g.fill();
  }

  function strangerX() {
    if (S.phase !== 'intro') return S.sx;
    return lerp(S.fromX, S.sx, ease.outCubic(clamp(S.t / 0.9, 0, 1)));
  }

  function drawStranger(g) {
    const w = S.who, x = strangerX();
    let y = PERSON_Y - S.jump * 26 * Math.abs(Math.sin(S.jump * 9));
    if (S.bobT >= 0 && S.bobT < 0.7) y += Math.abs(Math.sin(S.bobT * 9)) * 6;
    const walk = S.phase === 'intro' && S.t < 0.9 ? S.t * 14 : 0;
    const look = S.cup ? (S.cup.x - x) / 220 : 0;
    Kit.drawPerson(g, { x, y, scale: PERSON_S, mood: S.mood, arms: 'down', walk, skin: w.skin, shirt: w.shirt, pants: w.pants, hair: w.hair, longHair: w.longHair, images: w.images, lookX: look });
  }

  function drawStrangerArms(g) {
    const w = S.who, sh = { x: S.sx + 26, y: TB.T - 4 };
    // reaching for a badly delivered cup
    if (S.phase === 'react' && (S.outcome === 'short' || S.outcome === 'side' || S.outcome === 'empty')) {
      const c = S.cup, p = ease.outCubic(clamp(S.t / 0.8, 0, 1));
      drawArm(g, sh.x, sh.y, lerp(sh.x, c.x + 6, p), lerp(sh.y, c.y - 8, p), w.shirt, w.skin, 16);
    }
    // grabbing their own water
    const pr = S.pour;
    if (pr && !pr.frozen && (pr.stage === 'reach' || pr.stage === 'lift' || pr.stage === 'pour' || pr.stage === 'back')) {
      const lsh = { x: S.sx - 26, y: TB.T - 4 }, b = pr.bottle;
      let tx = b.hx, ty = b.hy;
      if (pr.stage === 'reach') { const p = ease.outCubic(clamp(pr.st / 0.7, 0, 1)); tx = lerp(lsh.x, b.hx, p); ty = lerp(lsh.y, b.hy, p); }
      else { const p = pr.stage === 'lift' ? ease.outCubic(clamp(pr.st / 0.4, 0, 1)) : pr.stage === 'back' ? 1 - clamp(pr.st / 0.4, 0, 1) : 1; tx = lerp(b.hx, pr.cup.x - 24, p); ty = lerp(b.hy, pr.cup.y - 20, p); }
      drawArm(g, lsh.x, lsh.y, tx + 10, ty - 6, w.shirt, w.skin, 16);
    }
    // clash: hand on their cup until they shove it
    if (S.clashPlan && !S.clashPlan.launched) {
      const pl = S.clashPlan, side = pl.x > S.sx ? 1 : -1;
      drawArm(g, S.sx + side * 26, TB.T - 4, pl.x, pl.y - 12, w.shirt, w.skin, 16);
    } else if (S.clashPlan && S.clashPlan.launched && S.slideT < 0.6 && S.phase === 'slide') {
      const pl = S.clashPlan, side = pl.x > S.sx ? 1 : -1, p = clamp(S.slideT / 0.25, 0, 1);
      drawArm(g, S.sx + side * 26, TB.T - 4, pl.x + (PX - pl.x) * 0.15 * p, pl.y + 40 * p, w.shirt, w.skin, 16);
    }
  }

  function drawMyHand(g) {
    const c = S.cup;
    if (S.phase === 'aim' && S.dragging) drawArm(g, c.x + 70, H + 20, c.x + 14, c.y + 12, '#4a6fa5', '#f1c7a1', 20);
    else if (S.phase === 'aim' || S.phase === 'fill' || S.phase === 'intro') drawArm(g, PX + 120, H + 20, PX + 70, H - 40, '#4a6fa5', '#f1c7a1', 20);
  }

  function drawAimLine(g) {
    if (!(S.phase === 'aim' && S.dragging)) return;
    const c = S.cup, v = ptr.velocity(), sp = Math.hypot(v.vx, v.vy);
    let dx, dy;
    if (sp > 60) { dx = v.vx / sp; dy = v.vy / sp; } else { dx = S.target.x - c.x; dy = S.target.y - c.y; const d = Math.hypot(dx, dy); dx /= d; dy /= d; }
    const len = clamp(sp * 0.18, 40, 260);
    g.save();
    g.strokeStyle = `rgba(255,255,255,${sp > 60 ? 0.45 : 0.2})`; g.lineWidth = 3; g.setLineDash([6, 9]);
    g.beginPath(); g.moveTo(c.x + dx * 26, c.y + dy * 26); g.lineTo(c.x + dx * (26 + len), c.y + dy * (26 + len)); g.stroke();
    g.restore();
  }

  function drawParticles(g) {
    for (const p of POOL) {
      if (!p.on) continue;
      if (p.kind === K_CUBE) { g.fillStyle = p.c; g.fillRect(p.x - 4, p.y - p.z * 0.5 - 4, 8, 8); continue; }
      g.fillStyle = p.kind === K_AIR ? 'rgba(130,195,245,0.9)' : 'rgba(120,190,240,0.85)';
      g.beginPath(); g.arc(p.x, p.y - p.z * 0.5, p.kind === K_AIR ? 3.5 : 2.6, 0, Math.PI * 2); g.fill();
    }
  }

  function drawHUD(g) {
    g.save();
    g.font = F(900, 18); g.textAlign = 'right'; g.textBaseline = 'top';
    g.lineWidth = 5; g.strokeStyle = '#fff'; g.lineJoin = 'round';
    const t1 = `합석 ${S.round + 1} / ${ROUNDS}`, t2 = `맞은편: ${S.who.name}`;
    g.strokeText(t1, W - 16, 150); g.fillStyle = '#1b1b1b'; g.fillText(t1, W - 16, 150);
    g.font = F(700, 14); g.strokeText(t2, W - 16, 174); g.fillStyle = '#444'; g.fillText(t2, W - 16, 174);
    let tag = '';
    if (S.sticky) tag = '테이블 끈적 구역 있음';
    if (S.twist === 'clash') tag = '상대도 컵을 들었다…?';
    if (tag) {
      g.font = F(800, 14); const tw = g.measureText(tag).width + 20;
      g.fillStyle = '#e63946'; Kit.roundRect(g, W - 16 - tw, 196, tw, 24, 12); g.fill();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(tag, W - 16 - tw / 2, 201);
    }
    g.restore();

    // water gauge by the cup
    const c = S.cup;
    if ((S.phase === 'aim' || S.phase === 'fill' || S.phase === 'slide') && !c.fall) {
      g.save(); g.font = F(800, 13); g.textAlign = 'center'; g.textBaseline = 'middle';
      const txt = `물 ${Math.round(c.water * 100)}%`;
      g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.strokeText(txt, c.x, c.y + 34);
      g.fillStyle = c.water < 0.45 ? '#e63946' : '#1d5f99'; g.fillText(txt, c.x, c.y + 34);
      g.restore();
    }
    if (S.phase === 'aim' && !S.dragging && (S.round === 0 || S.t > 4)) {
      const a = 0.6 + 0.4 * Math.sin(S.t * 5);
      g.save(); g.globalAlpha = a;
      Kit.caption(g, '컵을 잡고 위로 휙! 밀어서 놓기', 480, 470, { size: 24, color: '#1b1b1b' });
      g.restore();
    }
    if (S.phase === 'fill') Kit.caption(g, '졸졸졸…', c.x - 70, c.y - 30, { size: 20, color: '#1d5f99' });
  }

  function drawBubbles(g) {
    const bx = strangerX(), by = 140;
    if (S.phase === 'intro' && S.t > 0.5) Kit.bubble(g, bx, by, S.introLine, { size: 18 });
    if (S.phase === 'intro') Kit.caption(g, `합석 #${S.round + 1}`, 480, 400, { size: 52, color: '#1b1b1b' });
    if (S.phase === 'aim' && S.clashPlan && S.t > 0.6) Kit.bubble(g, bx, by, '(…컵 하나 드려야 하나)', { size: 15, bg: '#f3f4f6', color: '#666' });
    if (S.phase === 'aim' && S.pour && S.pour.stage !== 'wait') Kit.bubble(g, bx, by, S.pour.done ? '(벌컥벌컥)' : '아 제가 따를게요~', { size: 16 });
    if (S.phase === 'react') {
      const o = OUT[S.outcome];
      if (S.outcome === 'perfect') {
        if (S.t < 1.6) Kit.bubble(g, bx, by, S.line, { size: 20 });
        else {
          Kit.bubble(g, bx, by, '……', { size: 20, bg: '#f3f4f6', color: '#777' });
          Kit.caption(g, o.cap, 480, 400, { size: 46, color: o.capColor });
          g.save(); g.font = F(700, 16); g.fillStyle = 'rgba(40,30,20,0.7)'; g.textAlign = 'center';
          g.fillText('(성공. 그리고 다시는 눈이 마주치지 않았다)', 480, 440); g.restore();
        }
      } else {
        if (S.t > 0.25) Kit.bubble(g, bx, by, S.line, { size: 20 });
        if (S.t > 0.4) {
          const k = ease.outBack(clamp((S.t - 0.4) / 0.35, 0, 1));
          Kit.caption(g, o.cap, 480, 400, { size: 50 * k + 1, color: o.capColor || (o.ok ? '#2a9d8f' : '#e63946') });
        }
      }
      if (S.t > 1.6) {
        g.save(); g.globalAlpha = 0.6 + 0.4 * Math.sin(S.t * 4);
        g.font = F(800, 15); g.fillStyle = '#1b1b1b'; g.textAlign = 'center';
        g.fillText(S.round + 1 >= ROUNDS ? '탭하면 결과 보기 →' : '탭하면 다음 합석 →', 480, 575);
        g.restore();
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (!S) { drawBackground(ctx); return; }
    drawBackground(ctx);
    drawStranger(ctx);
    // splash on the stranger stays behind the table edge visually
    drawTable(ctx);
    for (const o of S.obstacles) if (o.kind !== 'bottle' || !o.lifted) drawObstacle(ctx, o);
    drawCup(ctx, S.scup);
    drawCup(ctx, S.cup);
    for (const o of S.obstacles) if (o.kind === 'bottle' && o.lifted) drawObstacle(ctx, o);
    drawStrangerArms(ctx);
    drawMyHand(ctx);
    drawAimLine(ctx);
    drawParticles(ctx);
    drawHUD(ctx);
    drawBubbles(ctx);
  }

  Kit.loop(update, draw);

  // ---------- main flow ----------
  async function main() {
    await Kit.titleScreen(stage, {
      hook: '저기요… 물 좀…',
      title: '식당 물컵 돌리기',
      desc: '처음 보는 사람과 합석했다. 물 채운 컵을 잡고 위로 휙! 밀어서\n상대 앞 점선 안에 딱 세워라. 세면 무릎 침수, 약하면 "…"',
      button: '물 따르기',
    });
    for (;;) {
      const res = await new Promise((resolve) => { onGameOver = resolve; newGame(); });
      await Kit.resultScreen(stage, res);
    }
  }
  main();
})();

'use strict';

// ─── 대사 ───────────────────────────────────────────────────────────────
// 주문한 상사가 결과를 보고 하는 말. 밴드마다 랜덤(셔플 백)으로 나온다.
const LINES = {
  overflow: [
    '수도세 아깝다',
    '…나한테 사과해',
    '나 때는 말이야, 쟁반에 열 잔 들고도 안 흘렸어',
    '요즘 애들은 물 붓는 것도 학원 다녀야 되나?',
    '미스김은 눈 감고 타도 안 흘렸는데',
    '센스가 없어, 센스가',
    '이래서 요즘 애들은 안 돼',
  ],
  toolittle: [
    '씹어 먹어?',
    '그것도 몰라? 사회생활 처음 해?',
    '반만 타 온 거야? 일도 반만 하겠다는 거지?',
    '김비서였으면 벌써 한 잔 더 들고 왔어',
    '나 때는 커피도 정 담아서 가득 줬어',
  ],
  strong: [
    '한약이야?',
    '나 오늘 야근하라는 거지? 다 같이 남자',
    '센스 있으면 알아서 물 더 넣지',
    '나 때는 막내가 맛 보고 갖다 줬어',
  ],
  weak: [
    '보리차 시킨 적 없는데?',
    '이걸로 잠 깨면 사표 쓴다',
    '라떼는 말이야, 커피에서 커피 맛이 났어',
    '알아서 잘 타랬지, 알아서 물 타랬나?',
    '미스김 커피 맛이 아니야… 미스김 보고 싶다',
  ],
  lumpy: [
    '자네 일 처리랑 똑같네',
    '씹어 먹어?',
    '젓는 것까지 내가 하나하나 알려 줘야 돼?',
    '대충 하는 거 다 보여. 일도 이렇게 하지?',
    '시키는 것만 하지 말고 알아서 좀 해',
  ],
  cold: [
    '커피 젓다 정년퇴직하겠어',
    '그 정성으로 일하면 벌써 과장 달았지',
    '미지근한 게 꼭 자네 열정 같네',
    '칼퇴할 때는 그렇게 빠르더니',
  ],
  good: [
    '커피는 괜찮은데 표정이 좀 그렇다?',
    '됐어, 가 봐',
    '음… 먹을 만하네. 칭찬은 아니고',
    '거봐, 시키는 대로 하니까 되잖아',
    '이제 좀 사회생활 하는구만',
  ],
  perfect: [
    '오늘부터 자네가 커피 담당이야',
    '앞으로 자네가 미스김이야',
    '김비서 은퇴하고 드디어 후계자가 나왔네',
    '이 센스로 보고서도 좀 써 봐',
    '손님 오면 무조건 자네 부른다. 휴가는… 나중에 얘기하고',
  ],
};

// 주문 취향과 정반대로 탔을 때, 주문자 전용 대사가 섞여 나온다.
const MISS = {
  boss: {
    weak: ['내가 진하게라고 했지, 보리차라고 했나?'],
    strong: ['진하게랬다고 진짜 한약을 달여 오냐'],
  },
  chief: {
    weak: ['보통이 제일 어렵다니까. 그래서 아직 막내지'],
    strong: ['보통이라고 했지. 귀는 장식이야?'],
  },
  manager: {
    strong: ['위 안 좋다고 했잖아… 나 죽으라고?'],
    weak: ['연하게랬다고 진짜 물을 주냐'],
  },
};

// 옆자리 동료들의 속닥속닥 (요즘 사원 시점).
const ASIDE = {
  overflow: ['(속닥) 또 \'나 때는\' 시작이다', '(속닥) 행주 어딨어 행주', '(속닥) 블라인드에 올라가겠다'],
  toolittle: ['(속닥) 용기 있다 진짜', '(속닥) 커피 타러 입사한 거 아닌데…', '(속닥) 일부러 저렇게 타면 당번 빠진대'],
  strong: ['(속닥) 우리 오늘 야근각이다', '(속닥) 그냥 캡슐 머신 사 주세요…', '(속닥) 저거 드시면 오늘 퇴근 안 하신다'],
  weak: ['(속닥) 미스김이 누군데…', '(속닥) 라떼 나왔다 라떼', '(속닥) 그냥 본인이 타 드시면…'],
  lumpy: ['(속닥) 휘 한 번 하더라', '(속닥) 알아서 하라며…', '(속닥) 이거 직장 내 괴롭힘 신고 되나?'],
  cold: ['(속닥) 젓다가 잠든 줄', '(속닥) 칼퇴 얘기는 왜 나와…', '(속닥) 커피 하나로 인성 평가 중'],
  good: ['(속닥) 휴, 살았다', '(속닥) 저게 저분 최대 칭찬이야', '(속닥) 표정 관리 해, 표정'],
  perfect: ['(속닥) 축하해, 평생 커피 당번 당첨', '(속닥) 적당히 했어야지…', '(속닥) 미스김 2대 취임식이네', '(속닥) 커피 잘 탄다고 승진은 안 시켜 줘'],
};

const STAMP = {
  overflow: '시말서',
  toolittle: '재작성',
  strong: '반려<small>너무 진함</small>',
  weak: '반려<small>너무 연함</small>',
  lumpy: '보완<small>덜 저음</small>',
  cold: '재검토<small>식었음</small>',
  good: '승인',
  perfect: '승인<small>커피 담당 임명</small>',
};

// ─── 등장인물 (사진 속 얼굴 위치, 0~1) ────────────────────────────────
const CAST = {
  boss: { name: '부장님', x: .75, y: .39, pref: 'strong' },
  chief: { name: '김 대리', x: .184, y: .35, pref: 'normal' },
  manager: { name: '과장님', x: .456, y: .39, pref: 'weak' },
  kim: { name: '옆자리 박 사원', x: .05, y: .6 },
  buddy: { name: '입사 동기', x: .05, y: .6 },
};
const ORDERS = {
  boss: ['미스김 없으니까 막내가 타 와. 진~하게.', '나 때는 막내가 알아서 타 왔어~ 진하게.', '어이, 커피. 진하게. 말 안 해도 알지?'],
  chief: ['막내야, 나도 한 잔. 보통으로. 센스 있게.', '부장님 거 타는 김에 내 것도. 보통.', '나는 보통. 딱 종이컵 선까지. 알지?'],
  manager: ['나 위 안 좋은 거 알지? 연~하게.', '연하게. 근데 알아서 잘.', '김비서가 타 주던 그 맛으로. 연하게.'],
};
const PREFS = {
  strong: { label: '진하게', target: .47, hint: '안쪽 선보다 살짝 아래까지' },
  normal: { label: '보통', target: .60, hint: '종이컵 안쪽 선까지 딱' },
  weak: { label: '연하게', target: .73, hint: '안쪽 선보다 살짝 위까지' },
};
const RIDGE = .60;
const LIVE = {
  more: ['buddy', ['더 더', '아직이야 아직', '눈치 보지 말고 부어']],
  close: ['buddy', ['어어 거기!', '지금이야 지금!', '멈춰!!']],
  over: ['kim', ['선 넘었다 선!', '그만그만그만', '아 망했다…']],
  danger: ['kim', ['넘친다 넘쳐!!', '행주! 행주!']],
};

// ─── 기본 세팅 ─────────────────────────────────────────────────────────
const { clamp, lerp, rand, ease } = Kit;
const TAU = Math.PI * 2;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const scene = document.querySelector('#scene');
const canvas = scene.querySelector('canvas');
const ctx = canvas.getContext('2d');
const action = document.querySelector('#action');
const help = document.querySelector('#help');
const speaker = document.querySelector('#speaker');
const line = document.querySelector('#line');
const aside = document.querySelector('#aside');
const stamp = document.querySelector('#stamp');
const photo = new Image();
photo.src = 'k-office.jpg';

const S = { phase: 'powder', time: 0 };
const G = {};
const bags = new Map();
const clumps = Array.from({ length: 16 }, (_, i) => ({ u: rand(-.8, .8), v: rand(-.8, .8), r: rand(1.2, 3.2), c: i % 3 }));
let width = 960;
let input = null;
let queue = [];
let lastWho = '';

function nextLine(lines) {
  let bag = bags.get(lines);
  if (!bag?.length) { bag = Kit.shuffle(lines); bags.set(lines, bag); }
  return bag.pop();
}

function say(who, message) {
  speaker.dataset.who = who;
  speaker.textContent = CAST[who].name;
  line.textContent = message;
}

function setButton(label, kind, disabled = false) {
  action.textContent = label;
  action.dataset.kind = kind;
  action.disabled = disabled;
}

function nextOrderer() {
  if (!queue.length) {
    queue = Kit.shuffle(['boss', 'chief', 'manager']);
    if (queue[queue.length - 1] === lastWho) queue.reverse();
  }
  return (lastWho = queue.pop());
}

function reset() {
  const who = nextOrderer();
  const pref = PREFS[CAST[who].pref];
  Object.assign(S, {
    phase: 'powder', who, pref, target: pref.target, flow: .2 * rand(.9, 1.12),
    water: 0, tilt: 0, powderT: 0, stirT: 0, stickIn: 0, heat: 1, spill: 0,
    band: '', live: '', stirSaid: 0, resultT: 0, face: null, splashT: 0,
  });
  scene.classList.remove('result');
  stamp.innerHTML = '';
  aside.textContent = '';
  aside.classList.remove('on');
  action.removeAttribute('data-held');
  say(who, nextLine(ORDERS[who]));
  const nm = CAST[who].name, jong = (nm.charCodeAt(nm.length - 1) - 0xac00) % 28;
  help.textContent = `${nm}${jong ? '은' : '는'} ${pref.label} — ${pref.hint}`;
  setButton('봉지 뜯는 중…', 'pour', true);
}

// ─── 판정 ──────────────────────────────────────────────────────────────
function band() {
  if (S.water >= 1) return 'overflow';
  if (S.water < .3) return 'toolittle';
  const d = S.water - S.target;
  if (d < -.05) return 'strong';
  if (d > .05) return 'weak';
  if (S.stirT < .9) return 'lumpy';
  if (S.stirT > 4.2) return 'cold';
  return Math.abs(d) <= .016 ? 'perfect' : 'good';
}

function finish() {
  const type = band();
  const miss = MISS[S.who][type];
  const pool = miss && Math.random() < .5 ? miss : LINES[type];
  S.phase = 'result';
  S.resultT = 0;
  S.face = CAST[S.who];
  input = null;
  action.removeAttribute('data-held');
  scene.classList.add('result');
  say(S.who, nextLine(pool));
  const mate = Math.random() < .5 ? 'kim' : 'buddy';
  aside.textContent = `${CAST[mate].name} ${nextLine(ASIDE[type])}`;
  stamp.innerHTML = STAMP[type];
  help.textContent = '';
  setButton('한 잔 더', 'pour');
  Kit.sfx.play(type === 'perfect' ? 'ding' : type === 'good' ? 'good' : 'bad');
}

// ─── 입력 ──────────────────────────────────────────────────────────────
function begin(id) {
  if (input !== null) return;
  if (S.phase === 'result') { reset(); return; }
  if (S.phase !== 'ready' && S.phase !== 'stirReady') return;
  input = id;
  Kit.sfx.unlock();
  action.toggleAttribute('data-held', true);
  if (S.phase === 'ready') {
    S.phase = 'pour';
    setButton('손 떼기', 'pour');
    help.textContent = '';
    Kit.sfx.play('splash');
  } else {
    S.phase = 'stir';
    setButton('손 떼면 완성', 'stir');
    help.textContent = '';
    say('buddy', '휘휘~');
  }
}

function end(id) {
  if (input === null || input !== id) return;
  input = null;
  release();
}

function release() {
  action.removeAttribute('data-held');
  if (S.phase === 'pour') {
    S.phase = 'stirReady';
    setButton('휘휘 젓기', 'stir');
    help.textContent = '꾹 눌러 봉지로 저으세요. 너무 오래 저으면 식어요.';
    say(S.who, '…저어야지?');
  } else if (S.phase === 'stir') {
    finish();
  }
}

for (const el of [scene, action]) {
  el.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || input !== null) return;
    e.preventDefault();
    if (S.phase === 'ready' || S.phase === 'stirReady') el.setPointerCapture(e.pointerId);
    begin(e.pointerId);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    el.addEventListener(type, e => end(e.pointerId));
  }
}
// 길게 누를 때 뜨는 복사/저장 메뉴 차단 (링크 제외)
document.addEventListener('contextmenu', e => { if (!e.target.closest('a')) e.preventDefault(); });
document.addEventListener('selectstart', e => e.preventDefault());
window.addEventListener('keydown', e => {
  if (e.code !== 'Space' && !(e.code === 'Enter' && e.target === action)) return;
  if (e.target.closest('a')) return;
  e.preventDefault();
  if (!e.repeat) begin(e.code);
});
window.addEventListener('keyup', e => end(e.code));
window.addEventListener('blur', () => end(input));
action.addEventListener('click', e => {
  if (e.detail !== 0 || input !== null) return;
  if (S.phase === 'pour' || S.phase === 'stir') release();
  else { begin('click'); input = null; }
});

// ─── 업데이트 ──────────────────────────────────────────────────────────
function liveBand() {
  if (S.water > .9) return 'danger';
  const d = S.water - S.target;
  if (d > .045) return 'over';
  if (d > -.05) return 'close';
  if (d > -.25) return 'more';
  return '';
}

function update(dt) {
  S.time += dt;
  const pouring = S.phase === 'pour';
  S.tilt = clamp(S.tilt + (pouring ? 4 : -4) * dt, 0, 1);
  if (S.tilt > .85 && S.water < 1 && (pouring || S.phase === 'stirReady')) {
    S.water = Math.min(1, S.water + dt * S.flow);
    S.splashT += dt;
  }

  switch (S.phase) {
    case 'powder':
      S.powderT += dt;
      if (S.powderT > .3 && S.powderT - dt <= .3) Kit.sfx.play('pop');
      if (S.powderT > .6 && S.powderT - dt <= .6) Kit.sfx.play('whoosh');
      if (S.powderT >= 1.2) {
        S.phase = 'ready';
        setButton('물 붓기', 'pour');
      }
      break;
    case 'pour': {
      if (S.water >= 1) {
        S.phase = 'spill';
        input = null;
        action.removeAttribute('data-held');
        setButton('…', 'pour', true);
        say('kim', '아아아아 넘친다!!');
        Kit.sfx.play('splash');
        break;
      }
      const b = liveBand();
      if (b && b !== S.live) {
        S.live = b;
        const [who, lines] = LIVE[b];
        say(who, nextLine(lines));
      }
      break;
    }
    case 'spill':
      S.spill = Math.min(1, S.spill + dt * 1.6);
      if (S.spill >= 1) finish();
      break;
    case 'stir':
      S.stirT += dt;
      S.stickIn = Math.min(1, S.stickIn + dt * 6);
      if (S.stirT > 3) S.heat = Math.max(0, S.heat - dt * .3);
      if (S.stirSaid < 1 && S.stirT > 1.1) { S.stirSaid = 1; say('buddy', '다 녹았다, 이제 됐어'); }
      if (S.stirSaid < 2 && S.stirT > 3.2) { S.stirSaid = 2; say('kim', '언제까지 저어…?'); }
      if (S.stirSaid < 3 && S.stirT > 4.6) { S.stirSaid = 3; say(S.who, '자네 지금 뭐 해?'); }
      if (S.stirT >= 7) finish();
      break;
    case 'result':
      S.resultT += dt;
      if (S.resultT > 1.1) aside.classList.add('on');
      break;
  }
}

// ─── 그리기: 레이아웃 ─────────────────────────────────────────────────
function resize() {
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  width = 600 * canvas.width / Math.max(1, canvas.height);
  ctx.setTransform(canvas.height / 600, 0, 0, canvas.height / 600, 0, 0);
  const sc = clamp(width / 560, .74, 1.1);
  const k = .62;
  Object.assign(G, {
    sc, k, c: Math.sqrt(1 - k * k),
    cx: width * .48, by: 474,
    tw: 72 * sc, bw: 50 * sc, Hc: 165 * sc,
  });
  G.rimY = G.by - G.Hc * G.c;
  G.deskY = G.by - 22 * sc;
}
new ResizeObserver(resize).observe(scene);

const zY = z => G.rimY + z * G.c;
const rAt = z => lerp(G.tw, G.bw, z / G.Hc);
// 깊이를 압축해 낮은 물높이도 입구 안에서 보이게 한다 (만화식 원근)
const DEPTH = .62;
const liquidZ = () => G.Hc * DEPTH * (1 - S.water);

// 물양에 따른 커피 색 (진할수록 어둡게)
const SHADES = [[.25, [46, 24, 12]], [.45, [92, 54, 28]], [.6, [146, 96, 56]], [.75, [182, 138, 94]], [1, [214, 190, 152]]];
function coffeeRGB() {
  const w = clamp(S.water, SHADES[0][0], 1);
  let i = 1;
  while (i < SHADES.length - 1 && SHADES[i][0] < w) i++;
  const [w0, a] = SHADES[i - 1], [w1, b] = SHADES[i];
  const t = clamp((w - w0) / (w1 - w0), 0, 1);
  const dissolve = clamp(S.stirT / 1.1, 0, 1);
  const murk = [176, 138, 98];
  const m = .5 + .5 * dissolve;
  return a.map((v, j) => Math.round(lerp(murk[j], lerp(v, b[j], t), m)));
}
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

// ─── 그리기: 배경 ─────────────────────────────────────────────────────
function drawPhoto() {
  if (!photo.naturalWidth) { ctx.fillStyle = '#3a2e25'; ctx.fillRect(0, 0, width, 600); return; }
  const raw = S.phase === 'result' ? Math.min(1, S.resultT / .3) : 0;
  const zoom = reducedMotion.matches ? (raw > 0 ? 1 : 0) : ease.outCubic(raw);
  const base = Math.max(width / photo.width, 600 / photo.height);
  const faceW = photo.width * base * .1;
  const zoomTo = Math.max(1, Math.min(width * .5, 230) / faceW);
  const scale = base * lerp(1, zoomTo, zoom);
  const w = photo.width * scale, h = photo.height * scale;
  const fx = lerp(.6, S.face?.x ?? .6, zoom);
  const fy = lerp(.25, S.face?.y ?? .25, zoom);
  const x = clamp(width / 2 - w * fx, width - w, 0);
  const y = clamp(lerp(60, 200, zoom) - h * fy, 600 - h, 0);
  ctx.drawImage(photo, x, y, w, h);
}

function drawDesk() {
  const y = G.deskY;
  const g = ctx.createLinearGradient(0, y, 0, 600);
  g.addColorStop(0, '#d9d0c2'); g.addColorStop(.25, '#c4b9a8'); g.addColorStop(1, '#8f8576');
  ctx.fillStyle = 'rgba(10,8,6,.35)'; ctx.fillRect(0, y - 14, width, 14);
  ctx.fillStyle = g; ctx.fillRect(0, y, width, 600 - y);
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(0, y, width, 2);
  // 책상 위 소품: 종이컵 더미 + 결재판
  if (width > 620) {
    drawCupStack(G.cx - Math.min(300, width * .34), G.by + 6, G.sc * .62);
    drawFolder(G.cx + Math.min(330, width * .36), G.by + 28, G.sc);
  }
}

function drawCupStack(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(6, 4, 58, 16, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 6; i++) {
    const top = -150 - i * 14;
    ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-70, top); ctx.lineTo(70, top); ctx.lineTo(50, 0); ctx.closePath();
    const g = ctx.createLinearGradient(-70, 0, 70, 0);
    g.addColorStop(0, '#d8d1c4'); g.addColorStop(.35, '#fffdf8'); g.addColorStop(1, '#cfc7b8');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(120,100,80,.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, top, 70, 14, 0, 0, Math.PI); ctx.stroke();
  }
  ctx.restore();
}

function drawFolder(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-.06);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; Kit.roundRect(ctx, -84, -10, 176, 30, 6); ctx.fill();
  ctx.fillStyle = '#1f3d6b'; Kit.roundRect(ctx, -90, -24, 176, 30, 5); ctx.fill();
  ctx.fillStyle = '#f2ede2'; ctx.fillRect(-80, -30, 156, 8);
  ctx.fillStyle = '#c9a74b'; ctx.font = `800 13px ${Kit.FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('결 재', -2, -9);
  ctx.restore();
}

// ─── 그리기: 종이컵 ────────────────────────────────────────────────────
function rimPath() { ctx.beginPath(); ctx.ellipse(G.cx, G.rimY, G.tw, G.tw * G.k, 0, 0, TAU); }

function bodyPath() {
  const { cx, rimY, tw, bw, k, by } = G;
  ctx.beginPath();
  ctx.moveTo(cx - tw, rimY);
  ctx.lineTo(cx - bw, by);
  ctx.ellipse(cx, by, bw, bw * k, 0, Math.PI, 0, true);
  ctx.lineTo(cx + tw, rimY);
  ctx.ellipse(cx, rimY, tw, tw * k, 0, 0, Math.PI, false);
  ctx.closePath();
}

// 컵 안(입구 타원 안쪽) + 입구선 위쪽: 컵에 들어가는 물줄기·봉지가 보이는 영역
function insideClip() {
  ctx.beginPath();
  ctx.rect(-20, -200, width + 40, G.rimY + 200);
  ctx.ellipse(G.cx, G.rimY, G.tw, G.tw * G.k, 0, 0, TAU);
  ctx.clip();
}

function drawSpill() {
  if (S.spill <= 0) return;
  const { cx, by, bw, k } = G;
  const col = coffeeRGB();
  ctx.fillStyle = rgb(col, .92);
  ctx.beginPath(); ctx.ellipse(cx + 10, by + 4, bw * 1.2 + S.spill * 150 * G.sc, (bw * 1.2 + S.spill * 150 * G.sc) * k * .42, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.25)';
  ctx.beginPath(); ctx.ellipse(cx - bw * .6, by - 2, bw * .8 * S.spill + 4, 3, 0, 0, TAU); ctx.fill();
}

function drawCup() {
  const { cx, rimY, tw, bw, Hc, k, by, sc } = G;
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath(); ctx.ellipse(cx + 8, by + 4, bw * 1.3, bw * k * .8, 0, 0, TAU); ctx.fill();
  drawSpill();

  // 바깥 몸통
  bodyPath();
  ctx.lineWidth = 7 * sc; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round'; ctx.stroke();
  const body = ctx.createLinearGradient(cx - tw, 0, cx + tw, 0);
  body.addColorStop(0, '#cfc7b8'); body.addColorStop(.28, '#fffdf8'); body.addColorStop(.62, '#f3eee4'); body.addColorStop(1, '#bdb3a2');
  ctx.fillStyle = body; ctx.fill();

  // 인쇄 띠
  ctx.save(); bodyPath(); ctx.clip();
  const z1 = Hc * .42, z2 = Hc * .7;
  ctx.beginPath();
  ctx.ellipse(cx, zY(z1), rAt(z1) + 2, rAt(z1) * k, 0, Math.PI, 0, true);
  ctx.ellipse(cx, zY(z2), rAt(z2) + 2, rAt(z2) * k, 0, 0, Math.PI, false);
  ctx.closePath();
  ctx.fillStyle = '#8a4a26'; ctx.fill();
  ctx.strokeStyle = '#e2b866'; ctx.lineWidth = 1.5 * sc;
  ctx.beginPath(); ctx.ellipse(cx, zY(z1) + 4 * sc, rAt(z1), rAt(z1) * k, 0, .15, Math.PI - .15); ctx.stroke();
  ctx.fillStyle = '#f6e6c4'; ctx.font = `900 ${Math.round(14 * sc)}px ${Kit.FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('C O F F E E', cx, zY((z1 + z2) / 2) + rAt(z1) * k * .78);
  const shade = ctx.createLinearGradient(cx - tw, 0, cx + tw, 0);
  shade.addColorStop(0, 'rgba(60,40,20,.25)'); shade.addColorStop(.3, 'rgba(255,255,255,0)'); shade.addColorStop(.75, 'rgba(255,255,255,0)'); shade.addColorStop(1, 'rgba(60,40,20,.3)');
  ctx.fillStyle = shade; ctx.fillRect(cx - tw - 5, rimY - tw, tw * 2 + 10, by - rimY + tw * 2);
  ctx.restore();

  // 안쪽
  ctx.save(); rimPath(); ctx.clip();
  const inner = ctx.createLinearGradient(0, rimY - tw * k, 0, rimY + tw * k);
  inner.addColorStop(0, '#f7f2e8'); inner.addColorStop(.55, '#e6ddce'); inner.addColorStop(1, '#c9bda9');
  ctx.fillStyle = inner; ctx.fillRect(cx - tw, rimY - tw * k, tw * 2, tw * k * 2);
  // 안쪽 선 (보통 기준)
  const zr = Hc * DEPTH * (1 - RIDGE);
  ctx.lineWidth = 1.6 * sc;
  ctx.strokeStyle = 'rgba(120,96,70,.85)';
  ctx.beginPath(); ctx.ellipse(cx, zY(zr), rAt(zr), rAt(zr) * k, 0, Math.PI, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.8)';
  ctx.beginPath(); ctx.ellipse(cx, zY(zr) + 2, rAt(zr), rAt(zr) * k, 0, Math.PI, TAU); ctx.stroke();
  if (S.water > 0) drawLiquid();
  ctx.restore();

  // 입구 말린 테두리
  rimPath();
  ctx.lineWidth = 6 * sc; ctx.strokeStyle = '#fbf8f1'; ctx.stroke();
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(90,70,50,.3)'; ctx.stroke();

  drawSteam();
}

function drawLiquid() {
  const { cx, k, sc } = G;
  const z = liquidZ(), y = zY(z), r = rAt(z);
  const col = coffeeRGB();
  const dissolve = clamp(S.stirT / 1.1, 0, 1);
  const g = ctx.createRadialGradient(cx - r * .3, y - r * k * .3, r * .1, cx, y, r);
  g.addColorStop(0, rgb(col.map(v => Math.min(255, v + 26))));
  g.addColorStop(1, rgb(col.map(v => v * .82)));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(cx, y, r, r * k, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = rgb(col.map(v => v * .6), .8); ctx.lineWidth = 1.5;
  ctx.stroke();

  // 물 떨어지는 자리 물결
  if (S.tilt > .85 && S.water < 1) {
    const ix = cx + G.tw * .15;
    for (let i = 0; i < 3; i++) {
      const p = (S.splashT * 2.2 + i / 3) % 1;
      ctx.strokeStyle = `rgba(255,248,235,${.45 * (1 - p)})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(ix, y, 4 + p * r * .55, (4 + p * r * .55) * k, 0, 0, TAU); ctx.stroke();
    }
  }

  // 안 녹은 가루 덩어리
  if (dissolve < 1) {
    for (const c of clumps) {
      const a = (1 - dissolve) * .9;
      const drift = Math.sin(S.time * .8 + c.u * 9) * 2;
      ctx.fillStyle = c.c === 0 ? `rgba(245,232,205,${a})` : c.c === 1 ? `rgba(110,68,36,${a})` : `rgba(222,196,150,${a})`;
      ctx.beginPath(); ctx.arc(cx + c.u * r * .8 + drift, y + c.v * r * k * .8, c.r * sc, 0, TAU); ctx.fill();
    }
  }

  // 저으면 생기는 소용돌이와 거품 띠
  if (S.stirT > 0) {
    const spin = S.stirT * 9;
    ctx.strokeStyle = rgb(col.map(v => Math.min(255, v + 45)), .55 * Math.min(1, S.stirT * 2));
    ctx.lineWidth = 2 * sc;
    for (let j = 0; j < 3; j++) {
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const t = i / 20, ang = spin + j * TAU / 3 + t * 3.4, rr = r * (.18 + t * .62);
        const px = cx + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr * k;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
    const foam = dissolve * (.4 + .6 * S.heat);
    ctx.fillStyle = `rgba(236,214,176,${.75 * foam})`;
    for (let i = 0; i < 26; i++) {
      const ang = i * 2.399 + spin * .25, rr = r * (.8 + (i % 3) * .06);
      ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * rr, y + Math.sin(ang) * rr * k, (1.6 + (i % 4) * .7) * sc, 0, TAU); ctx.fill();
    }
  }
}

function drawSteam() {
  if (S.water < .05 || S.heat <= 0 || S.phase === 'spill') return;
  const { cx, rimY, sc } = G;
  ctx.lineWidth = 3 * sc; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = `rgba(255,255,255,${.22 * S.heat * Math.min(1, S.water * 4)})`;
    ctx.beginPath();
    for (let j = 0; j <= 14; j++) {
      const t = j / 14, yy = rimY - 18 * sc - t * 80 * sc;
      const xx = cx + (i - 1) * 20 * sc + Math.sin(t * 6 + S.time * 2.4 + i * 2) * 6 * sc * (0.4 + t);
      j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
    }
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
}

// ─── 그리기: 전기포트 ─────────────────────────────────────────────────
const SPOUT_TIP = [-86, -124];
const POUR_ANGLE = -1.0;
const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

function kettlePose() {
  const { cx, rimY, by, tw, sc } = G;
  const rest = [cx + Math.min(175 * sc, width * .36), by + 22];
  const [tx, ty] = rot(SPOUT_TIP[0] * sc, SPOUT_TIP[1] * sc, POUR_ANGLE);
  const pour = [cx + tw * .3 - tx, rimY - 92 * sc - ty];
  const e = ease.inOutQuad(S.tilt);
  const x = lerp(rest[0], pour[0], e), y = lerp(rest[1], pour[1], e), a = POUR_ANGLE * e;
  const [sx, sy] = rot(SPOUT_TIP[0] * sc, SPOUT_TIP[1] * sc, a);
  return { x, y, a, tip: [x + sx, y + sy] };
}

function drawKettle(p) {
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(G.sc, G.sc);
  const handle = () => { ctx.beginPath(); ctx.moveTo(44, -116); ctx.bezierCurveTo(98, -122, 98, -34, 54, -34); };
  const spout = () => { ctx.beginPath(); ctx.moveTo(-46, -104); ctx.lineTo(-84, -130); ctx.lineTo(-90, -120); ctx.lineTo(-52, -78); ctx.closePath(); };
  const body = () => {
    ctx.beginPath(); ctx.moveTo(-58, -14); ctx.lineTo(-46, -128); ctx.quadraticCurveTo(-45, -136, -36, -136);
    ctx.lineTo(36, -136); ctx.quadraticCurveTo(45, -136, 46, -128); ctx.lineTo(58, -14); ctx.closePath();
  };
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // 스티커 외곽선
  ctx.strokeStyle = '#fff';
  handle(); ctx.lineWidth = 26; ctx.stroke();
  spout(); ctx.lineWidth = 8; ctx.stroke();
  body(); ctx.stroke();
  Kit.roundRect(ctx, -64, -16, 128, 18, 6); ctx.stroke();
  // 색칠
  handle(); ctx.lineWidth = 16; ctx.strokeStyle = '#2b2b2e'; ctx.stroke();
  const g = ctx.createLinearGradient(-58, 0, 58, 0);
  g.addColorStop(0, '#c4c0b8'); g.addColorStop(.3, '#faf8f3'); g.addColorStop(.7, '#ece9e2'); g.addColorStop(1, '#aca79e');
  spout(); ctx.fillStyle = g; ctx.fill();
  body(); ctx.fill();
  ctx.fillStyle = '#2d2d30'; Kit.roundRect(ctx, -64, -16, 128, 18, 6); ctx.fill();
  ctx.fillStyle = 'rgba(120,190,235,.55)'; Kit.roundRect(ctx, -38, -112, 12, 82, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(40,90,130,.6)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-37, -100 + i * 18); ctx.lineTo(-31, -100 + i * 18); ctx.stroke(); }
  ctx.fillStyle = '#3a3a3e'; ctx.beginPath(); ctx.ellipse(0, -136, 38, 8, 0, Math.PI, TAU); ctx.fill();
  Kit.roundRect(ctx, -10, -150, 20, 10, 4); ctx.fill();
  ctx.fillStyle = S.phase === 'pour' ? '#58b7ff' : '#7a7a7a';
  ctx.beginPath(); ctx.arc(30, -6, 3, 0, TAU); ctx.fill();
  ctx.restore();
}

function drawStream(p) {
  if (S.tilt < .85 || S.water >= 1) return;
  const [tx, ty] = p.tip;
  const ix = G.cx + G.tw * .15, iy = zY(liquidZ());
  ctx.save(); insideClip();
  ctx.lineCap = 'round';
  const wob = Math.sin(S.time * 30) * 1.2;
  ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx - 8, (ty + iy) / 2, ix + wob, iy);
  ctx.strokeStyle = 'rgba(214,236,250,.85)'; ctx.lineWidth = 7 * G.sc; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.2 * G.sc; ctx.stroke();
  ctx.restore();
}

// ─── 그리기: 믹스 봉지 ────────────────────────────────────────────────
function drawStick(x, y, a, torn, s = G.sc) {
  const L = 150, w = 16, top = torn ? -L / 2 + 12 : -L / 2;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-w / 2, L / 2);
  ctx.lineTo(-w / 2, top);
  if (torn) { for (let i = 0; i <= 4; i++) ctx.lineTo(-w / 2 + i * w / 4, top + (i % 2 ? -2 : 1)); }
  else { for (let i = 0; i <= 8; i++) ctx.lineTo(-w / 2 + i * w / 8, top + (i % 2 ? -3 : 0)); }
  ctx.lineTo(w / 2, L / 2);
  for (let i = 8; i >= 0; i--) ctx.lineTo(-w / 2 + i * w / 8, L / 2 + (i % 2 ? 3 : 0));
  ctx.closePath();
  ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round'; ctx.stroke();
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  g.addColorStop(0, '#c98a12'); g.addColorStop(.45, '#ffdb6e'); g.addColorStop(1, '#c4820d');
  ctx.fillStyle = g; ctx.fill();
  ctx.fillStyle = '#b5321f'; ctx.fillRect(-w / 2, L / 2 - 26, w, 6);
  ctx.save(); ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#5e2c12'; ctx.font = `900 10px ${Kit.FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('믹스커피', 8, 0);
  ctx.restore();
  ctx.restore();
}

function stickRest() {
  return [G.cx - Math.min(150 * G.sc, width * .36), G.by + 24, Math.PI / 2 - .12];
}

function drawStickAndPowder() {
  const { cx, rimY, sc } = G;
  const L = 150 * sc;
  const hover = [cx - .184 * L, rimY - 40 * sc - .465 * L];
  const t = S.powderT;
  if (S.phase === 'powder') {
    let x = hover[0], y = hover[1], a = .15;
    if (t < .25) { const e = ease.outCubic(t / .25); x = lerp(cx - 120 * sc, hover[0], e); y = lerp(-80, hover[1], e); }
    else if (t >= .4 && t < .55) a = lerp(.15, Math.PI * .88, ease.inOutQuad((t - .4) / .15));
    else if (t >= .55 && t < 1.0) a = Math.PI * .88 + Math.sin(t * 60) * .05;
    else if (t >= 1.0) {
      const e = ease.inOutQuad(Math.min(1, (t - 1.0) / .2)), r = stickRest();
      x = lerp(hover[0], r[0], e); y = lerp(hover[1], r[1], e); a = lerp(Math.PI * .88, r[2], e);
    }
    // 뜯겨 날아가는 윗부분
    if (t >= .25) {
      const u = Math.min(1, (t - .25) / .5);
      if (u < 1) {
        ctx.save(); ctx.globalAlpha = 1 - u;
        ctx.translate(hover[0] + 70 * u * sc, hover[1] - L / 2 - 60 * u * sc + 160 * u * u * sc); ctx.rotate(u * 8);
        ctx.fillStyle = '#ffd35a'; ctx.fillRect(-8 * sc, -6 * sc, 16 * sc, 12 * sc);
        ctx.restore();
      }
    }
    // 쏟아지는 가루
    if (t >= .5 && t < 1.15) {
      const [ox, oy] = [hover[0] + .184 * L, hover[1] + .465 * L];
      ctx.save(); insideClip();
      for (let i = 0; i < 28; i++) {
        const p = (t - .5) / .5 * 1.4 - i / 28 * .6;
        if (p <= 0 || p >= 1) continue;
        ctx.fillStyle = i % 3 ? '#7a4a24' : '#f1e3c4';
        ctx.beginPath(); ctx.arc(ox + Math.sin(i * 7.3) * 4 * p * sc, lerp(oy, rimY + 30 * sc, p * p), (1.4 + (i % 3) * .6) * sc, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
    drawStick(x, y, a, t >= .25);
    return;
  }
  if (S.phase === 'stir' || (S.phase === 'result' && S.stirT > 0)) {
    if (S.phase === 'result') return;
    const z = liquidZ(), r = rAt(z), th = S.stirT * 10;
    const bx = cx + Math.cos(th) * r * .42, by = zY(z) + Math.sin(th) * r * G.k * .42 + 6 * sc;
    const a = .22 + Math.cos(th) * .14;
    const inX = bx + (L / 2) * Math.sin(a), inY = by - (L / 2) * Math.cos(a);
    const [rx, ry, ra] = stickRest();
    const e = ease.outCubic(S.stickIn);
    ctx.save(); if (e > .6) insideClip();
    drawStick(lerp(rx, inX, e), lerp(ry, inY, e), lerp(ra, a, e), true);
    ctx.restore();
    // 앞쪽 입구 테두리를 봉지 위에 다시 그림
    ctx.beginPath(); ctx.ellipse(cx, rimY, G.tw, G.tw * G.k, 0, 0, Math.PI);
    ctx.lineWidth = 6 * sc; ctx.strokeStyle = '#fbf8f1'; ctx.stroke();
    return;
  }
  const [rx, ry, ra] = stickRest();
  drawStick(rx, ry, ra, true);
}

// ─── 메인 그리기 ──────────────────────────────────────────────────────
function draw() {
  ctx.clearRect(0, 0, width, 600);
  drawPhoto();
  if (S.phase === 'result') return;
  const shade = ctx.createLinearGradient(0, 0, 0, 600);
  shade.addColorStop(0, 'rgba(20,14,10,.15)'); shade.addColorStop(.6, 'rgba(20,14,10,0)');
  ctx.fillStyle = shade; ctx.fillRect(0, 0, width, 600);
  drawDesk();
  const kettle = kettlePose();
  const stickBehind = S.phase !== 'powder' && S.phase !== 'stir';
  if (stickBehind) drawStickAndPowder();
  drawCup();
  drawStream(kettle);
  if (!stickBehind) drawStickAndPowder();
  drawKettle(kettle);
}

reset();
resize();
Kit.loop(update, draw);

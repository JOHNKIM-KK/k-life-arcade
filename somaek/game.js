'use strict';

const LINES = {
  overflow: ['아아아 바지!!', '물티슈! 물티슈!', '이거 누가 닦아?', '거품 무슨 일이야', '테이블 맥주탕 됐네', '아 내 폰 젖었어', '이모 여기 행주요!!', '소맥이 아니라 분수네', '거품 축제 열렸냐', '내 양말까지 왔어'],
  weak: ['이거 맥주잖아', '소주 어디 갔어?', '소주 냄새만 맡았네', '맥주에 소주 향수 뿌림?', '이걸로 취하면 인정', '음료수 회식이야?', '소주 아껴서 집 사게?', '소주가 수줍음 타네', '보리음료 감사합니다'],
  strong: ['나 죽이려고?', '맥주 한 방울 넣은 소주지?', '보험 들어놨지?', '내일 연차 쓸게', '식도가 타는데?', '맥주는 향만 냈네', '119 몇 번이었지', '이건 소맥이 아니라 소주야', '눈앞이 하얘진다'],
  toomuch: ['조금만이라고 했잖아요…', '저 내일 출근해야 되는데…', '이걸 다요…?', '엄마 저 오늘 못 들어가요', '조금의 기준이 이거예요?', '저 술 못 한다고 했는데…', '이거 원샷 각인가요…', '(눈물 한 방울)', '저 내일 퇴사해도 돼요?'],
  toolittle: ['이게 다야?', '시음회 왔어?', '잔 바닥 보이는데?', '개미 눈물만큼 줬네', '회사 예산 삭감됐어?', '이거 샘플이야?', '목도 안 축이겠다', '아껴 쓰랬지 이렇게까지?'],
  spray: ['앗 눈에!!', '거품 샤워 감사합니다', '넥타이 세탁비 청구할게', '탁이 아니라 퍽인데?', '토네이도 말고 태풍이네', '안경에 거품…', '내 머리에 거품…', '이거 회식 맞지?', '숟가락 압수'],
  cider: ['사이다라고 했잖아…', '이거 소주 냄새 나는데?', '건강검진 망했다', '나 오늘 운전해야 돼!', '몰래 탄 거 다 보여', '배신감 든다', '나 금주 3일차였는데', '사이다에 왜 초록 병이…'],
  good: ['오 괜찮네', '캬~', '이 맛이지', '합격', '좀 치네?', '회식 좀 다녀봤구나', '목넘김 좋다', '인정'],
  perfect: ['오늘부터 자네가 소맥 담당이야', '앞으로 소맥은 무조건 자네가 말아', '다음 회식도 자네 자리는 여기야', '정년까지 소맥 부탁해', '자네 명함에 "소맥" 넣자'],
};
const BOSS = {
  overflow: ['…자네 집에선 이렇게 마셔?', '허허… 허.', '테이블 값 월급에서 깐다'],
  weak: ['요즘 애들은 술을 몰라', '맥주 회사 다녀?', '흠. 소심하구만'],
  strong: ['패기는 좋아', '허허 저거 죽겠네', '내 잔은 저렇게 하지 마'],
  toomuch: ['신입 잡겠네', '허허 신입 오늘 집 못 간다'],
  toolittle: ['잔 아끼다 회사 망해', '쩨쩨하긴'],
  spray: ['…내 셔츠 실크야', '토네이도는 아무나 하나'],
  cider: ['사이다에 소주? 창의적이네', '팀장 표정 봐라 허허'],
  good: ['음.', '나쁘지 않네', '흠, 됐어'],
  ciderGood: ['…사이다? 흠.', '팀장은 꼭 저래'],
};

const BOTTLES = {
  soju: { body: 118, glass: 'rgba(40,150,80,0.9)', liquid: 'rgba(15,90,45,0.45)', label: '#e9f4ff', labelText: '#1f5fa8', name: '참이술', cap: '#2e8b57', stream: 'rgba(225,242,255,0.85)' },
  beer: { body: 130, glass: '#6b3810', liquid: 'rgba(30,12,2,0.45)', label: '#f4d35e', labelText: '#8a1c1c', name: '카쓰', cap: '#c9a227', stream: '#f2a516' },
  cider: { body: 124, glass: 'rgba(120,200,140,0.75)', liquid: 'rgba(255,255,255,0.18)', label: '#ffffff', labelText: '#2e7d32', name: '칠쌩', cap: '#2e7d32', stream: 'rgba(230,255,235,0.9)' },
};

function drawBottle(kind, x, y, a, sc) {
  const B = BOTTLES[kind], bh = B.body;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(sc, sc);
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(-26, -8); ctx.quadraticCurveTo(-26, 0, -18, 0); ctx.lineTo(18, 0); ctx.quadraticCurveTo(26, 0, 26, -8);
    ctx.lineTo(26, -bh); ctx.quadraticCurveTo(26, -bh - 22, 10, -bh - 36); ctx.lineTo(10, -BOTTLE_TIP + 6); ctx.lineTo(-10, -BOTTLE_TIP + 6);
    ctx.lineTo(-10, -bh - 36); ctx.quadraticCurveTo(-26, -bh - 22, -26, -bh); ctx.closePath();
  };
  path(); ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = B.glass; ctx.fill();
  ctx.fillStyle = B.liquid; ctx.fillRect(-26, -bh * 0.75, 52, bh * 0.75 - 2);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; Kit.roundRect(ctx, -19, -bh + 4, 7, bh - 16, 4); ctx.fill();
  ctx.fillStyle = B.label; Kit.roundRect(ctx, -26, -bh * 0.72, 52, bh * 0.38, 4); ctx.fill();
  ctx.fillStyle = B.labelText; ctx.font = `900 15px ${Kit.FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(B.name, 0, -bh * 0.53);
  ctx.fillStyle = B.cap; Kit.roundRect(ctx, -11, -BOTTLE_TIP, 22, 12, 3); ctx.fill();
  ctx.restore();
}

const BEER_TOP = [255, 214, 92], BEER_BOT = [226, 140, 14], PALE_TOP = [255, 245, 200], PALE_BOT = [242, 208, 112];
const mixRGB = (a, b, k, al) => `rgba(${Math.round(lerp(a[0], b[0], k))},${Math.round(lerp(a[1], b[1], k))},${Math.round(lerp(a[2], b[2], k))},${al})`;

function glassPath() { ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.lineTo(66, -206); ctx.lineTo(-66, -206); ctx.closePath(); }

function drawGlass() {
  const g = S.glass;
  if (g.x < -100 || g.y > 820) return;
  ctx.save(); ctx.translate(g.x, g.y); ctx.scale(g.s, g.s);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, 3, 62, 9, 0, 0, Math.PI * 2); ctx.fill();
  glassPath(); ctx.fillStyle = 'rgba(220,235,245,0.18)'; ctx.fill();

  // contents
  ctx.save();
  ctx.beginPath(); ctx.moveTo(-44, -12); ctx.lineTo(44, -12); ctx.lineTo(63, -224); ctx.lineTo(-63, -224); ctx.closePath(); ctx.clip();
  const lh = Math.min(1, S.soju + S.beer);
  const foamV = Math.min(S.foam, 1 - lh);

  const wob = (x) => Math.sin(x * 0.09 + S.time * 7) * (S.agit * 3.5 + 0.7) + Math.sin(x * 0.17 - S.time * 4) * S.agit * 1.5;
  if (lh > 0.002) {
    const yT = levelY(lh), hw = hwAt(yT);
    const mixed = S.beer > 0.01;
    let top, bot;
    if (S.kind === 'cider' || (!mixed)) {
      top = S.kind === 'cider' && mixed ? 'rgba(235,255,240,0.6)' : 'rgba(225,240,255,0.55)';
      bot = S.kind === 'cider' && mixed ? 'rgba(190,235,205,0.7)' : 'rgba(195,222,245,0.7)';
    } else {
      const frac = S.soju / Math.max(0.001, lh), k = clamp(frac * 1.6, 0, 1);
      top = mixRGB(BEER_TOP, PALE_TOP, k, 0.93); bot = mixRGB(BEER_BOT, PALE_BOT, k, 0.95);
    }
    const lg = ctx.createLinearGradient(0, yT, 0, -12);
    lg.addColorStop(0, top); lg.addColorStop(1, bot);
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.moveTo(-66, -12); ctx.lineTo(66, -12); ctx.lineTo(66, yT);
    for (let i = 0; i <= 14; i++) { const x = hw + 4 - (i * (2 * hw + 8)) / 14; ctx.lineTo(x, yT + wob(x)); }
    ctx.lineTo(-66, yT); ctx.closePath(); ctx.fill();
    // rising bubbles
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    const n = mixed ? fizz.length : 8;
    for (let i = 0; i < n; i++) {
      const b = fizz[i], y = levelY(b.y * lh);
      if (y < yT + 3) continue;
      ctx.beginPath(); ctx.arc(b.u * hwAt(y) + Math.sin(S.time * 5 + i) * 1.2, y, b.r, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (foamV > 0.003) {
    const yL = levelY(lh), yF = levelY(lh + foamV), hw = hwAt(yF) + 4;
    const cider = S.kind === 'cider';
    const fg = ctx.createLinearGradient(0, yF, 0, yL);
    fg.addColorStop(0, cider ? 'rgba(255,255,255,0.8)' : '#fffdf6'); fg.addColorStop(1, cider ? 'rgba(240,255,245,0.6)' : '#f5e3b8');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.moveTo(-66, yL + wob(-66) + 2); ctx.lineTo(66, yL + wob(66) + 2); ctx.lineTo(66, yF); ctx.lineTo(-66, yF); ctx.closePath(); ctx.fill();
    // bumpy top
    const bumpN = 12;
    for (let i = 0; i <= bumpN; i++) {
      const x = -hw + (i * 2 * hw) / bumpN;
      const r = 6 + 2.5 * Math.sin(i * 1.7) + Math.min(4, foamV * 30) * 0.3;
      ctx.beginPath(); ctx.arc(x, yF + Math.sin(i * 2.3 + S.time * 2.5) * (1.2 + S.agit), r, 0, Math.PI * 2); ctx.fill();
    }
    // foam cells
    ctx.strokeStyle = cider ? 'rgba(160,200,170,0.35)' : 'rgba(200,160,90,0.35)'; ctx.lineWidth = 1;
    const fh = yL - yF;
    for (let i = 0; i < 22; i++) {
      const u = ((i * 0.618) % 1) * 2 - 1, v = (i * 0.37) % 1;
      const y = yF + 3 + v * Math.max(0, fh - 4);
      if (y > yL) continue;
      ctx.beginPath(); ctx.arc(u * hwAt(y) * 0.9, y, 1.5 + (i % 3), 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.restore();

  // glass front
  glassPath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(30,40,55,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.moveTo(-49, -1); ctx.lineTo(49, -1); ctx.lineTo(50, -12); ctx.lineTo(-50, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.moveTo(-40, -18); ctx.lineTo(-31, -18); ctx.lineTo(-47, -192); ctx.lineTo(-55, -192); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath(); ctx.moveTo(30, -30); ctx.lineTo(34, -30); ctx.lineTo(46, -180); ctx.lineTo(42, -180); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, -206, 66, 5, 0, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

const { clamp, lerp, rand, pick } = Kit;
const BOTTLE_TIP = 204;
const TARGET = 0.30;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const levelY = (h) => -12 - h * 190;
const hwAt = (y) => lerp(44, 61, (-12 - y) / 190);
const fizz = Array.from({ length: 24 }, () => ({ u: rand(-.85, .85), y: Math.random(), r: rand(1, 2.6) }));
const scene = document.querySelector('#scene');
const canvas = scene.querySelector('canvas');
const ctx = canvas.getContext('2d');
const action = document.querySelector('#action');
const help = document.querySelector('#help');
const speaker = document.querySelector('#speaker');
const line = document.querySelector('#line');
const photo = new Image();
photo.src = 'korean-bbq.jpg';

// Face positions in the uncropped restaurant photo.
const cast = {
  boss: { name: '부장님', x: .111, y: .076 },
  manager: { name: '과장님', x: .489, y: .103 },
  buddy: { name: '동기', x: .398, y: .124 },
};
const S = { phase: 'ready', time: 0, kind: 'soju', glass: { x: 0, y: 485, s: 1 }, agit: 0 };
const bags = new Map();
let width = 960;
let input = null;

function say(who, message) {
  speaker.dataset.who = who;
  speaker.textContent = cast[who].name;
  line.textContent = message;
}

function nextLine(lines) {
  let bag = bags.get(lines);
  if (!bag?.length) { bag = Kit.shuffle(lines); bags.set(lines, bag); }
  return bag.pop();
}

function reset() {
  Object.assign(S, { phase: 'ready', kind: 'soju', soju: 0, beer: 0, foam: 0, agit: 0, tilt: 0, band: '', resultTime: 0 });
  scene.classList.remove('result');
  action.dataset.kind = 'soju';
  action.textContent = '소주 따르기';
  help.textContent = '꾹 눌러 소주를 따르고 손을 떼세요.';
  say('boss', '자, 막내가 한 번 말아봐~');
}

function band() {
  if (S.soju + S.beer + S.foam >= 1) return 'overflow';
  if (S.soju + S.beer < .20) return 'toolittle';
  const diff = S.soju / (S.soju + S.beer) - TARGET;
  if (diff > .03) return 'strong';
  if (diff < -.03) return 'weak';
  return Math.abs(diff) <= .01 ? 'perfect' : 'good';
}

const live = {
  toolittle: ['buddy', ['콸콸콸', '가즈아!']],
  strong: ['manager', ['맥주는 향만 냈네', '맥주 한 방울 넣은 소주지?']],
  good: ['buddy', ['오 괜찮네', '좀 치네?']],
  perfect: ['buddy', ['장인이다 장인', '이 맛이지']],
  weak: ['manager', ['소주 어디 갔어?', '이거 맥주잖아']],
};
function finish() {
  if (S.phase !== 'pour') return;
  const type = band();
  const who = type === 'perfect' || Math.random() < .42 ? 'boss' : pick(['manager', 'buddy']);
  const lines = who === 'boss' && BOSS[type] ? BOSS[type] : LINES[type];
  S.face = cast[who];
  action.removeAttribute('data-held');
  S.phase = 'result';
  S.resultTime = 0;
  scene.classList.add('result');
  say(who, nextLine(lines));
  action.textContent = '한 잔 더';
  help.textContent = '';
  Kit.sfx.play(type === 'perfect' ? 'ding' : type === 'good' ? 'good' : 'bad');
}

function begin(id) {
  if (input !== null) return;
  input = id;
  if (S.phase === 'result') { reset(); return; }
  Kit.sfx.unlock();
  S.phase = 'pour';
  action.toggleAttribute('data-held', true);
  action.textContent = '손 떼기';
  help.textContent = '';
}
function end(id) {
  if (input !== id) return;
  input = null;
  stopPour();
}
function stopPour() {
  if (S.phase !== 'pour') return;
  if (S.kind === 'soju') {
    action.removeAttribute('data-held');
    S.kind = 'beer';
    S.tilt = 0;
    S.phase = 'ready';
    action.dataset.kind = 'beer';
    action.textContent = '맥주 따르기';
    help.textContent = '다시 꾹 눌러 맥주를 따르고 손을 떼면 완성.';
    return;
  }
  finish();
}
for (const el of [scene, action]) {
  el.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || input !== null) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    begin(e.pointerId);
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    el.addEventListener(event, e => end(e.pointerId));
  }
}
window.addEventListener('keydown', e => {
  if (e.code !== 'Space' && !(e.code === 'Enter' && e.target === action)) return;
  if (e.target.closest('a')) return;
  e.preventDefault();
  if (!e.repeat) begin(e.code);
});
window.addEventListener('keyup', e => end(e.code));
window.addEventListener('blur', () => end(input));
document.addEventListener('contextmenu', e => { if (!e.target.closest('a')) e.preventDefault(); });
action.addEventListener('click', e => {
  if (e.detail === 0 && input === null) {
    if (S.phase === 'pour') stopPour(); else { begin('click'); input = null; }
  }
});

function update(dt) {
  S.time += dt;
  if (S.phase === 'result') { S.resultTime += dt; return; }
  if (S.phase !== 'pour') return;
  S.tilt = Math.min(1, S.tilt + dt * 4);
  if (S.tilt < .85) return;
  if (S.kind === 'soju') {
    S.soju += dt * .14;
    if (S.soju >= 1) finish();
    return;
  }
  S.beer += dt * .125;
  S.foam = Math.min(.065, S.beer * .14);
  S.agit = .38;
  for (const b of fizz) b.y = (b.y + dt * .45) % 1;
  const type = band();
  if (type === 'overflow') { finish(); return; }
  if (type !== S.band) {
    S.band = type;
    const [who, lines] = live[type];
    say(who, nextLine(lines));
  }
}

function resize() {
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  width = 600 * canvas.width / canvas.height;
  ctx.setTransform(canvas.height / 600, 0, 0, canvas.height / 600, 0, 0);
  S.glass.x = width * .49;
}
new ResizeObserver(resize).observe(scene);

function draw() {
  ctx.clearRect(0, 0, width, 600);
  const zoom = S.phase === 'result' ? Kit.ease.outCubic(reducedMotion.matches ? 1 : Math.min(1, S.resultTime / .27)) : 0;
  if (photo.naturalWidth) {
    const scale = Math.max(width / photo.width, 600 / photo.height) * (1 + 3.8 * zoom);
    const w = photo.width * scale, h = photo.height * scale;
    const fx = lerp(.38, S.face?.x ?? .38, zoom);
    const fy = lerp(.15, S.face?.y ?? .15, zoom);
    const x = clamp(width / 2 - w * fx, width - w, 0);
    const y = clamp(lerp(70, 220, zoom) - h * fy, 600 - h, 0);
    ctx.drawImage(photo, x, y, w, h);
  }
  if (S.phase === 'result') return;
  const shade = ctx.createLinearGradient(0, 300, 0, 600);
  shade.addColorStop(0, 'transparent'); shade.addColorStop(1, 'rgba(16,19,14,.55)');
  ctx.fillStyle = shade; ctx.fillRect(0, 300, width, 300);
  const tilt = Kit.ease.inOutQuad(S.tilt);
  const bx = S.glass.x + lerp(Math.min(220,width * .30), 180, tilt);
  const by = lerp(485, 145, tilt), angle = lerp(.12, -2.1, tilt);
  if (S.phase === 'pour' && S.tilt >= .85) {
    ctx.strokeStyle = BOTTLES[S.kind].stream; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(bx + BOTTLE_TIP * Math.sin(angle), by - BOTTLE_TIP * Math.cos(angle));
    ctx.lineTo(S.glass.x, S.glass.y + levelY(S.soju + S.beer)); ctx.stroke();
  }
  drawGlass();
  drawBottle(S.kind, bx, by, angle, 1);
}
reset();
resize();
Kit.loop(update, draw);

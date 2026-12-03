// 엘리베이터 문 잡아주기 — hold the elevator (or don't) for whoever is hurrying down the hallway.
// Plain script. Uses the global Kit from ../shared/kit.js.

// ---------- accessories (person-local coords, drawn after body, before face) ----------
function accDelivery(c) {
  c.fillStyle = '#d62828'; c.beginPath(); c.arc(0, -220, 29, Math.PI, 0); c.fill();
  c.fillRect(-4, -224, 42, 7);
  const box = (x, y, w, h, col) => {
    c.fillStyle = col; c.strokeStyle = '#5a3d1e'; c.lineWidth = 3;
    Kit.roundRect(c, x, y, w, h, 3); c.fill(); c.stroke();
    c.fillStyle = '#e9cf9c'; c.fillRect(x + w / 2 - 6, y, 12, h);
  };
  box(-48, -150, 96, 54, '#c99a5b');
  box(-42, -192, 84, 44, '#d8ad6f');
}
function accGrandma(c) {
  c.fillStyle = '#d9d9d9';
  for (const [x, y] of [[-22, -232], [-11, -243], [0, -246], [11, -243], [22, -232]]) { c.beginPath(); c.arc(x, y, 11, 0, Math.PI * 2); c.fill(); }
  c.strokeStyle = '#7a4b25'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(40, -100); c.lineTo(50, -2); c.stroke();
}
function accBoss(c) {
  c.fillStyle = '#c1121f';
  c.beginPath(); c.moveTo(0, -176); c.lineTo(-7, -166); c.lineTo(0, -118); c.lineTo(7, -166); c.closePath(); c.fill();
  c.strokeStyle = '#1b1b1b'; c.lineWidth = 2.5;
  c.beginPath(); c.arc(-10, -214, 8, 0, Math.PI * 2); c.moveTo(18, -214); c.arc(10, -214, 8, 0, Math.PI * 2);
  c.moveTo(-2, -215); c.lineTo(2, -215); c.stroke();
}
function accRider(c) {
  c.fillStyle = '#ffcc00'; c.strokeStyle = '#1b1b1b'; c.lineWidth = 3;
  c.beginPath(); c.arc(0, -218, 34, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#2b2d42'; Kit.roundRect(c, -30, -232, 60, 9, 4); c.fill();
  c.fillStyle = '#e63946'; c.fillRect(-4, -250, 8, 18);
}
function accRunner(c) {
  c.fillStyle = '#e63946'; c.fillRect(-28, -234, 56, 8);
  c.fillStyle = '#7ec8e3';
  c.beginPath(); c.arc(33, -222, 4, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(-34, -206, 3, 0, Math.PI * 2); c.fill();
}
function accPhone(c) {
  c.fillStyle = '#222'; Kit.roundRect(c, -12, -152, 24, 36, 4); c.fill();
  c.fillStyle = '#9fd3ff'; c.fillRect(-9, -148, 18, 27);
}
function accDecoy(c) {
  c.fillStyle = '#fff'; c.strokeStyle = '#1b1b1b'; c.lineWidth = 1.5;
  for (const x of [-27, 27]) { c.beginPath(); c.arc(x, -208, 4, 0, Math.PI * 2); c.fill(); c.stroke(); }
}

// ---------- CAST (one place for per-NPC image hooks) ----------
const CAST = [
  {
    id: 'delivery', name: '택배기사님', tag: '택배기사님 (박스 많음)', images: null,
    skin: '#e0b48a', shirt: '#6b4a2b', pants: '#3a3226', hair: '#1e1712', longHair: false, arms: 'holding', accessory: accDelivery,
    coming: true, appear: [0.5, 0.9], travel: [5.4, 6.2], awkLimit: 3.0, walkRate: 7,
    call: ['잠시만요~!', '저도 타요~', '(박스 때문에 앞이 안 보임)'],
    closed: ['(박스 너머로 한숨)', '…경비실에 맡길게요', '이거 그쪽 택배인데.', '아 네… 계단으로 갈게요 (박스 3개)'],
    early: ['아 뛰면 박스 떨어지는데…', '헉 감사…헉…합니다…', '(박스 흔들리는 중)'],
    thanks: ['아 감사합니다~', '복 받으실 거예요~', '(박스 너머로) 감사해요!'],
    ride: ['(박스 송장 보는 중)', '…몇 층이세요? 아 같은 층', '(박스 무거움)'],
  },
  {
    id: 'grandma', name: '할머니', tag: '할머니', images: null,
    skin: '#eec39a', shirt: '#9c6ade', pants: '#5a4a6a', hair: '#cfcfcf', longHair: false, arms: 'down', accessory: accGrandma,
    coming: true, appear: [0.4, 0.7], travel: [10, 11.5], awkLimit: Infinity, walkRate: 5,
    call: ['괜찮아~ 먼저 가~', '아이고 괜찮아~', '천천히 가~ 먼저 가~'],
    hold: ['괜찮아~ 괜찮아~', '먼저 가라니까~', '아이고 안 잡아도 돼~'],
    closed: ['괜찮아~ 괜찮아~ (안 괜찮음)', '아이고오…', '요즘 젊은 것들은…', '(지팡이로 버튼 누르는 중)'],
    early: [],
    thanks: ['아이고 고마워라~ 복 받을겨', '착하네 우리 강아지~', '이거 먹어 (사탕)'],
    ride: ['몇 층 사는겨?', '밥은 먹고 다니나?', '(사탕 건네는 중)'],
  },
  {
    id: 'boss', name: '부장님', tag: '부장님', images: null,
    skin: '#f1c7a1', shirt: '#2b2f3a', pants: '#2b2f3a', hair: '#111', longHair: false, arms: 'down', accessory: accBoss,
    coming: true, appear: [0.6, 1.0], travel: [4.2, 5.0], awkLimit: 2.2, walkRate: 8,
    call: ['어~ 김대리~', '잠깐~ 같이 가지~', '어이~'],
    closed: ['…김대리. 내일 아침에 잠깐 보지.', '아 그래~ 먼저 가~ (수첩에 적음)', '…허.', '김대리 맞지? 응. 기억할게.'],
    early: [],
    suck: ['허허 자네 센스 있구만', '오~ 역시 김대리', '(천천히 걸어오며) 허허 고마워~'],
    thanks: ['어 김대리 고마워~', '응 수고~', '역시 김대리야'],
    ride: ['요즘 일은 할 만한가?', '…주말에 뭐 했어?', '(헛기침) 흠흠'],
  },
  {
    id: 'rider', name: '배달 라이더', tag: '배달 라이더', images: null,
    skin: '#d9a47a', shirt: '#2a9d8f', pants: '#22333b', hair: '#1b1b1b', longHair: false, arms: 'down', accessory: accRider,
    coming: true, appear: [1.8, 2.4], travel: [2.1, 2.5], awkLimit: 1.5, walkRate: 13,
    call: ['잠깐만요!!!', '타요타요타요!!', '배달이요!!'],
    closed: ['아 콜 늦는다고!!', '별점 1개 드립니다', '아 음식 식는다고요', '(헬멧 너머로 째려봄)'],
    early: ['아 뛰어야 되잖아요 헉헉', '감사합니닷 헉헉'],
    thanks: ['감사합니닷!', '아 살았다 감사해요!', '(꾸벅) 감사요!'],
    ride: ['(배달 앱 확인 중)', '(발 동동)', '…빨리 좀…'],
  },
  {
    id: 'runner', name: '운동하는 사람', tag: '운동하는 사람', images: null,
    skin: '#e8b68c', shirt: '#ff7b00', pants: '#1d3557', hair: '#3b2414', longHair: false, arms: 'down', accessory: accRunner,
    coming: true, appear: [1.3, 1.8], travel: [2.8, 3.2], awkLimit: 1.8, walkRate: 15, sprint: true,
    call: ['헛 둘 헛 둘', '(전력질주)', '잡아주세요오오'],
    closed: ['헉헉 …예 뭐', '(제자리 뛰기 하며 째려봄)', '계단 타면 되죠 뭐 (빡침)', '유산소 감사합니다…'],
    early: ['헉 저 원래 뛰는 중이라 괜찮은데', '헉헉 부담…'],
    thanks: ['헉 감사합니다!', '오 나이스 타이밍!', '헉헉 감사…'],
    ride: ['헉…헉…헉…', '(땀 뚝뚝)', '(스마트워치 확인)'],
  },
  {
    id: 'decoy', name: '지나가던 사람', tag: '급해 보이는 사람', images: null,
    skin: '#f3cfae', shirt: '#8ecae6', pants: '#3d405b', hair: '#5c3d2e', longHair: true, arms: 'down', accessory: accDecoy,
    coming: false, appear: [0.5, 0.9], travel: [2.8, 3.3], awkLimit: Infinity, walkRate: 8,
    call: ['♪~', '흠흠~♪', '(콧노래)'],
  },
  {
    id: 'phone', name: '통화 중인 사람', tag: '통화 중인 사람', images: null,
    skin: '#f1c7a1', shirt: '#e76f51', pants: '#264653', hair: '#2a1d15', longHair: false, arms: 'holding', accessory: accPhone,
    coming: true, appear: [0.5, 0.9], travel: [5.2, 6.0], awkLimit: 3.0, walkRate: 7,
    call: ['어어 그래그래', 'ㅋㅋㅋ 진짜?', '아니 근데 걔가', '어 지금 엘베 타'],
    closed: ['어 잠깐만 (쿵) …아냐 문에 박았어', '(통화하며 문에 박음)', '어? 어 아냐 엘베 놓쳤어', '(끝까지 고개 안 듦)'],
    early: ['(끝까지 못 봄)', '어어 그래 (인사 없음)', '(그냥 지나쳐 탐)'],
    thanks: ['(인사 없음) 어 엘베 탔어', '(고개 안 들고 탑승)', '어 그래그래 (탑승)'],
    ride: ['ㅋㅋㅋ 아 진짜?', '어 그니까 걔가…', '(스피커폰으로 바꿈)'],
  },
];

// ---------- line pools ----------
const LINES = {
  closed: ['…', '아.', '방금 눈 마주쳤잖아요', '버튼 누르는 척이라도 하지…', '네~ 다음 거 탈게요ㅎ', '와… 기억할게요', '저기요…?', '보셨잖아요 저', 'ㅎ… 괜찮아요… 진짜로…', '인생 그렇게 사는 거 아니에요', '(문 너머로 한숨)'],
  closedCap: ['문 닫힘 (눈 마주친 채로)', '문전박대', '철컹.', '인류애 -1', '3초간 눈 마주침', '닫힘 버튼 아니었어?'],
  early: ['저 아직 한참인데요…', '아… 뛰어야 되나…', '헉헉 왜 벌써 잡고 계세요', '부담스러워요…', '감사…헉…합니다…헉', '천천히 가려 했는데…', '죄송해요 죄송해요 죄송해요', '저 때문에 기다리신 거예요?ㅠ', '아 이러면 뛰어야 되잖아요', '(억지로 뛰어옴)'],
  earlyReact: ['헉 잠시만요!!', '아 뛸게요 뛸게요', '(종종걸음)', '아이고 죄송합니다!', '헉 벌써요?!'],
  earlyCap: ['너무 일찍 잡음', '부담 주기 성공', '뛰게 만든 죄', '버튼 앞 망부석'],
  squeeze: ['아 ㅡㅡ', '끼었잖아요', '어깨 나갈 뻔했네', '문이 저 먹을 뻔', '열림 좀 누르시지…', '아야', '이거 일부러죠?', '(문에 낀 채로 눈 마주침)', '와 진짜…'],
  squeezeCap: ['문에 끼임', '쾅!', '반쯤 잡아줌', '센서가 일함'],
  nobody: {
    stairs: ['아 전 계단으로…ㅎ', '(계단 운동 중인데요)', '저 2층이라…'],
    vending: ['자판기 가는 건데요', '(음료 뽑는 중)', '…드실래요?'],
    toilet: ['화장실 가는데요…', '(급함)', '아 저 안 타요ㅎ'],
    any: ['?', '저요? 아뇨', '(못 본 척)', '…수고하세요?', '제가 왜요?', '아 네… 감사…? 합니다?'],
  },
  nobodyCap: ['아무도 안 탐', '허공에 친절 베풂', '혼자 버튼 누르는 사람', '친절 낭비'],
  ignoredCap: ['눈치 만렙', '정답: 안 잡기', '원래 안 오는 사람이었음', '쿨하게 출발'],
  perfectCap: ['완벽한 타이밍', '매너 인간', '센스 있음', '나이스 캐치'],
  clutchCap: ['아슬아슬 세이프!', '닫히기 직전 구출', '극적 타결'],
  suckCap: ['아부 성공', '인사고과 +1', '사회생활 만렙'],
  grandmaCap: ['효도 완료', '할머니 미소 획득', '인내심 만렙'],
  ride: ['…', '(흠흠)', '(층수 보는 중)', '(같이 층수 보는 중)', '(폰 보는 척)', '(숨 참는 중)'],
  rideEarly: ['헉…헉…', '(아직 숨 고르는 중)', '…잡아주셔서… 헉…'],
  rideSqueeze: ['(째려봄)', '(어깨 문지르는 중)', '…'],
  arrive: ['아… 같은 층이시네요ㅎ', '어… 여기 사세요?', '(같이 내림)', '(복도 끝까지 같은 방향)', '아 …먼저 가세요', '…ㅎ', '어 혹시 옆집…?'],
  arriveCap: ['같은 층이었다', '복도까지 같은 방향', '정적 연장전'],
};
const FAIL = { closed: true, early: true, squeeze: true, nobody: true };
const ROUNDS = 7;

// ---------- geometry ----------
const W = Kit.W, H = Kit.H;
const DX0 = 330, DX1 = 630, DY0 = 72, DY1 = 545, HALF = 150; // door opening
const VPX = 480, VPY = 250, HW = 220, CEIL = 520, K = 3;     // hallway perspective
const sc = (d) => 1 / (1 + K * d);
const sx = (X, d) => VPX + X * sc(d);
const sy = (Y, d) => VPY + (DY1 - VPY) * sc(d) - Y * sc(d);
const BTN = { x: 778, y: 372, r: 48 };
const INSIDE = { x: 185, y: 640, s: 1.6 };

// ---------- setup (once) ----------
const stage = Kit.createStage();
const ctx = stage.ctx;
const ptr = Kit.pointer(stage);
const input = { kb: false, pt: false };
const isDown = () => input.kb || input.pt;

const steelL = ctx.createLinearGradient(0, 0, DX0, 0);
steelL.addColorStop(0, '#8e959e'); steelL.addColorStop(1, '#c6ccd3');
const steelR = ctx.createLinearGradient(DX1, 0, W, 0);
steelR.addColorStop(0, '#c6ccd3'); steelR.addColorStop(1, '#8e959e');
const vignette = ctx.createRadialGradient(480, 300, 160, 480, 300, 620);
vignette.addColorStop(0, 'rgba(0,0,0,0)'); vignette.addColorStop(1, 'rgba(0,0,0,0.75)');

let phase = 'title'; // title | intro | play | outcome | ride | done
let G = null;        // whole-game state
let R = null;        // current round
let clock = 0;       // real seconds
let handP = 0;

const approach = (v, t, step) => (v < t ? Math.min(t, v + step) : Math.max(t, v - step));

function press(on, src) {
  input[src] = on;
  if (!on) return;
  if (phase === 'play') { Kit.sfx.play('click'); R.byPlayer = true; R.hold = R.delay; }
  else if (phase === 'ride') R.fast = true;
  else if (phase === 'outcome' && R.pt > 1) R.skip = true;
}
ptr.onDown = () => press(true, 'pt');
ptr.onUp = () => press(false, 'pt');
const gameKeys = () => phase === 'intro' || phase === 'play' || phase === 'outcome' || phase === 'ride';
window.addEventListener('keydown', (e) => {
  if (e.code !== 'Space' || !gameKeys()) return;
  e.preventDefault();
  if (!e.repeat) press(true, 'kb');
});
window.addEventListener('keyup', (e) => { if (e.code === 'Space') input.kb = false; });
window.addEventListener('blur', () => { input.kb = false; input.pt = false; });

// ---------- game flow ----------
function playGame() {
  return new Promise((resolve) => {
    let order = Kit.shuffle(CAST);
    if (order[0].id === 'decoy') { const j = Kit.randInt(1, order.length - 1); [order[0], order[j]] = [order[j], order[0]]; }
    G = { order, i: 0, results: [], awkTotal: 0, floors: 0, resolve };
    startRound();
  });
}

function startRound() {
  const cast = G.order[G.i];
  const decoyVariant = cast.id === 'decoy' ? Kit.pick(['stairs', 'vending', 'toilet']) : null;
  const turn = { stairs: { d: 0.35, X: -320 }, vending: { d: 0.2, X: 150 }, toilet: { d: 0.47, X: 320 } }[decoyVariant] || null;
  const travel = Kit.rand(cast.travel[0], cast.travel[1]);
  R = {
    cast, variant: decoyVariant, turn,
    t: 0, pt: 0,
    appear: Kit.rand(cast.appear[0], cast.appear[1]),
    speed: turn ? (1 - turn.d) / travel : 1 / travel,
    awkLimit: cast.awkLimit,
    delay: Kit.rand(1.4, 1.8), hold: Kit.rand(1.8, 2.4), closeDur: 2.3,
    c: 0, closing: false, byPlayer: false, pressed: false,
    npc: { state: 'hidden', d: 1, X: Kit.rand(-60, 60), X1: Kit.rand(-25, 25), walk: 0, mood: 'neutral', arms: cast.arms, lookX: 0, flip: false, alpha: 1, mul: 1, enterT: 0, ex: 0 },
    awk: 0, awkFlag: false, ts: 1, slow: 0, shake: 0, hb: 0,
    called: false, callAt: Kit.rand(0.55, 0.8), heldSaid: false,
    squeezed: false, clutch: false,
    bub: null, cap: null, cap2: null,
    outcome: null, inside: false, skip: false,
    floor: 1, target: Kit.randInt(6, 15), rideT: 0, fast: false, midSaid: false, arrived: false, arrT: 0,
  };
  phase = 'intro';
  Kit.sfx.play('ding');
}

function nextRound() {
  G.i++;
  if (G.i >= ROUNDS || G.i >= G.order.length) { phase = 'done'; G.resolve(); return; }
  startRound();
}

function say(text, dur = 1.8, who = 'npc') { R.bub = { text, until: clock + dur, who }; }
function cap(text, color = '#e63946', sub) { R.cap = { text, color, t0: clock }; R.cap2 = sub || null; }
const pickMix = (own, generic) => (own && own.length && Math.random() < 0.6 ? Kit.pick(own) : Kit.pick(generic));

// ---------- update ----------
function update(dt) {
  clock += dt;
  handP = approach(handP, isDown() && phase !== 'title' && phase !== 'done' ? 1 : 0, dt * 9);
  if (!R) return;
  R.shake = Math.max(0, R.shake - dt);
  if (phase === 'intro') { R.pt += dt; if (R.pt > 1.2) { phase = 'play'; R.pt = 0; } }
  else if (phase === 'play') updatePlay(dt);
  else if (phase === 'outcome') updateOutcome(dt);
  else if (phase === 'ride') updateRide(dt);
}

function updatePlay(dt) {
  const n = R.npc, cast = R.cast;
  // slow-motion when someone is close and the doors are closing on them
  const near = (n.state === 'walk' && n.d < (cast.id === 'grandma' ? 0.85 : cast.coming ? 0.5 : 0.6)) || n.state === 'blocked';
  const want = R.closing && R.c > 0.2 && !isDown() && near ? 1 : 0;
  R.slow = approach(R.slow, want, dt * 3);
  R.ts = Kit.lerp(1, n.state === 'blocked' ? 0.17 : 0.28, R.slow);
  const w = dt * R.ts;
  R.t += w;
  if (R.slow > 0.6) { R.hb -= dt; if (R.hb <= 0) { R.hb = 0.75; Kit.sfx.tone(70, 0.14, 'sine', 0.35); setTimeout(() => Kit.sfx.tone(60, 0.14, 'sine', 0.25), 160); } }

  // doors
  if (isDown()) { R.hold = R.delay; R.closing = false; if (n.state !== 'hidden') R.pressed = true; }
  if (R.hold > 0) { R.hold -= w; R.c = Math.max(0, R.c - dt * 2.6); R.closing = false; }
  else {
    if (!R.closing) { R.closing = true; R.byPlayer = false; Kit.sfx.play('whoosh'); }
    R.c = Math.min(1, R.c + w / R.closeDur);
  }

  // awkwardness: holding the door while they're still far away
  if (cast.coming && n.state === 'walk' && n.d > 0.45 && R.c < 0.35 && (isDown() || (R.hold > 0 && R.byPlayer))) R.awk += dt;
  if (!R.awkFlag && R.awk >= R.awkLimit) {
    R.awkFlag = true;
    if (cast.id === 'boss') { n.mul = 0.7; n.mood = 'smirk'; say('허허 천천히 가도 되지?', 2); }
    else if (cast.id === 'phone') { say('어어 그래그래 (못 봄)', 2); }
    else { n.mul = 1.8; n.mood = 'shocked'; say(Kit.pick(LINES.earlyReact), 1.8); Kit.sfx.play('pop'); }
  }
  if (cast.id === 'grandma' && n.state === 'walk') {
    n.arms = isDown() ? 'wave' : 'down';
    if (isDown() && !R.heldSaid) { R.heldSaid = true; say(Kit.pick(cast.hold), 2); }
  }

  updateNpc(dt, w);
}

function updateNpc(dt, w) {
  const n = R.npc, cast = R.cast;
  switch (n.state) {
    case 'hidden':
      if (R.t >= R.appear) { n.state = 'walk'; n.d = 1; }
      break;
    case 'walk': {
      let spd = R.speed * n.mul;
      if (cast.sprint) spd *= n.d > 0.72 ? 0.45 : 1.55;
      n.d -= spd * w;
      n.walk += w * cast.walkRate * (n.mul > 1 ? 1.5 : 1);
      n.X += (n.X1 - n.X) * Math.min(1, w * 0.8);
      n.lookX = cast.coming && cast.id !== 'phone' ? 0 : Math.sin(clock * 0.8) * 0.9;
      if (cast.coming && cast.id !== 'phone' && !R.awkFlag && cast.id !== 'boss') n.mood = R.closing && R.c > 0.3 ? 'shocked' : 'neutral';
      if (!R.called && n.d < R.callAt) { R.called = true; say(Kit.pick(cast.call), 1.6); }
      if (cast.coming) {
        if (n.d <= 0) arrive();
        else if (R.c >= 1) finish('closed');
      } else {
        if (n.d <= R.turn.d) { n.d = R.turn.d; n.state = 'turn'; if (R.pressed) finish('nobody'); }
        else if (R.c >= 1) finish(R.pressed ? 'nobody' : 'ignored');
      }
      break;
    }
    case 'blocked':
      n.walk = 0;
      n.X += (0 - n.X) * Math.min(1, dt * 3);
      n.lookX = 0;
      n.mood = R.c > 0.93 ? (cast.id === 'boss' ? 'angry' : 'sad') : 'shocked';
      if (R.c > 0.7 && (!R.bub || R.bub.until < clock)) say('…', 0.8);
      if (R.c < 0.4) { R.clutch = true; startEnter(); }
      else if (R.c >= 1) finish('closed');
      break;
    case 'enter':
      n.enterT = Math.min(1, n.enterT + dt / 0.75);
      n.walk += dt * 9;
      R.hold = Math.max(R.hold, 0.3);
      if (n.enterT >= 1) {
        n.state = 'inside'; n.walk = 0; R.inside = true;
        let type = 'perfect';
        if (R.squeezed) type = 'squeeze';
        else if (R.awkFlag && cast.id === 'boss') type = 'suck';
        else if (R.awkFlag) type = 'early';
        else if (R.clutch) type = 'clutch';
        finish(type);
      }
      break;
    case 'turn': case 'away':
      moveDecoy(dt, w);
      if (isDown() && !R.outcome) finish('nobody');
      else if (R.c >= 1 && !R.outcome) finish('ignored');
      break;
  }
}

function moveDecoy(dt, w) {
  const n = R.npc;
  const tx = R.turn.X;
  n.flip = tx < n.X;
  n.lookX = n.flip ? -1 : 1;
  if (Math.abs(tx - n.X) > 4) { n.X = approach(n.X, tx, 110 * Math.max(w, dt * 0.5)); n.walk += dt * 8; }
  else if (n.state !== 'away') {
    n.state = 'away'; n.walk = 0;
    if (R.variant === 'vending') { Kit.sfx.play('thud'); n.mood = 'happy'; }
  }
  if (R.variant !== 'vending' && Math.abs(n.X) > 200) n.alpha = Math.max(0, n.alpha - dt * 3);
}

function arrive() {
  const n = R.npc;
  if (R.c < 0.5) startEnter();
  else if (R.c < 0.85) {
    R.squeezed = true; R.shake = 0.45; R.hold = 1.2; n.mood = 'angry';
    Kit.sfx.play('thud'); say(Kit.pick(['아야!', '악!', '컥']), 0.9);
    startEnter();
  } else {
    n.d = 0.02; n.state = 'blocked'; n.walk = 0; n.mood = 'shocked';
    if (R.cast.id === 'phone') { R.shake = 0.35; Kit.sfx.play('thud'); say('(쿵)', 1); }
  }
}

function startEnter() {
  const n = R.npc;
  n.state = 'enter'; n.enterT = 0; n.d = 0; n.ex = sx(n.X, 0);
  R.hold = Math.max(R.hold, 1.2);
}

function finish(type) {
  if (R.outcome) return;
  const cast = R.cast, n = R.npc;
  const fail = !!FAIL[type];
  R.outcome = { type, fail };
  R.pt = 0; R.slow = 0; R.ts = 1;
  G.results.push({ cast, type, fail });
  G.awkTotal += R.awk;
  phase = 'outcome';
  switch (type) {
    case 'closed':
      Kit.sfx.play('thud'); setTimeout(() => Kit.sfx.play('bad'), 250);
      say(pickMix(cast.closed, LINES.closed), 3.2, 'door');
      cap(Kit.pick(LINES.closedCap), '#e63946', cast.id === 'boss' ? '인사고과 -10' : cast.id === 'phone' ? '통화 중 문에 박음' : null);
      break;
    case 'early':
      Kit.sfx.play('bad');
      n.mood = cast.id === 'phone' ? 'neutral' : 'annoyed';
      say(pickMix(cast.early, LINES.early), 2.6);
      cap(Kit.pick(LINES.earlyCap), '#e63946', `혼자 버튼 누르고 ${R.awk.toFixed(1)}초`);
      break;
    case 'squeeze':
      Kit.sfx.play('bad');
      n.mood = 'angry';
      say(Kit.pick(LINES.squeeze), 2.6);
      cap(Kit.pick(LINES.squeezeCap));
      break;
    case 'nobody':
      Kit.sfx.play('bad');
      n.mood = 'shocked';
      say(Math.random() < 0.6 ? Kit.pick(LINES.nobody[R.variant]) : Kit.pick(LINES.nobody.any), 2.6);
      cap(Kit.pick(LINES.nobodyCap), '#e63946', '애초에 안 오는 사람이었음');
      break;
    case 'ignored':
      Kit.sfx.play('good');
      cap(Kit.pick(LINES.ignoredCap), '#2a9d8f', { stairs: '그분은 계단파', vending: '그분은 자판기파', toilet: '그분은 화장실파' }[R.variant]);
      break;
    case 'suck':
      Kit.sfx.play('good'); n.mood = 'smirk';
      say(Kit.pick(cast.suck), 2.6);
      cap(Kit.pick(LINES.suckCap), '#2a9d8f');
      break;
    default: { // perfect, clutch
      Kit.sfx.play('good'); n.mood = cast.id === 'phone' ? 'neutral' : 'happy';
      say(Kit.pick(cast.thanks), 2.6);
      const pool = cast.id === 'grandma' ? LINES.grandmaCap : type === 'clutch' ? LINES.clutchCap : LINES.perfectCap;
      cap(Kit.pick(pool), '#2a9d8f', cast.id === 'phone' ? '인사 0회' : null);
    }
  }
}

function updateOutcome(dt) {
  R.pt += dt;
  const n = R.npc, type = R.outcome.type;
  if (R.inside) { if (R.pt > 0.9) R.c = Math.min(1, R.c + dt / 1.1); else R.c = Math.max(0, R.c - dt * 2.6); }
  else if (type === 'nobody') { if (R.pt > 1.3) R.c = Math.min(1, R.c + dt / 2.2); else R.c = Math.max(0, R.c - dt * 2.6); }
  if (n.state === 'turn' || n.state === 'away') moveDecoy(dt, dt);
  const dur = type === 'closed' ? 3.3 : 2.8;
  if (R.pt > dur || R.skip) {
    if (R.inside) { phase = 'ride'; R.pt = 0; R.c = 1; R.bub = null; R.cap = null; R.cap2 = null; n.mood = 'neutral'; n.lookX = 1; }
    else nextRound();
  }
}

function updateRide(dt) {
  const sp = R.fast ? 3 : 1;
  R.pt += dt;
  const n = R.npc, type = R.outcome.type, cast = R.cast;
  n.lookX = R.arrived ? 0 : Math.sin(clock * 0.6) > -0.2 ? 1 : 0.3;
  if (!R.arrived) {
    if (R.pt < 0.5) return;
    if (!R.cap) cap('(정적)', '#555');
    R.rideT += dt * sp;
    if (R.rideT >= 0.34) { R.rideT = 0; R.floor++; Kit.sfx.play('tick'); }
    if (!R.midSaid && R.floor >= Math.ceil(R.target / 2)) {
      R.midSaid = true;
      const pool = type === 'early' ? LINES.rideEarly : type === 'squeeze' ? LINES.rideSqueeze : null;
      say(pool ? Kit.pick(pool) : pickMix(cast.ride, LINES.ride), 1.6);
      if (type === 'squeeze' || (type === 'early' && cast.id !== 'phone')) n.mood = 'annoyed';
    }
    if (R.floor >= R.target) {
      R.arrived = true; R.arrT = 0; G.floors += R.target - 1;
      Kit.sfx.play('ding');
      n.lookX = -1;
      say(Kit.pick(LINES.arrive), 2.2);
      cap(Kit.pick(LINES.arriveCap), '#6a4c93');
    }
  } else {
    R.arrT += dt * sp;
    R.c = Math.max(0, R.c - dt * 1.4);
    if (R.arrT > 2.4) nextRound();
  }
}

// ---------- drawing ----------
function quad(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function wallQuad(c, X, d1, d2, y0, y1, fill) {
  quad(c, [sx(X, d1), sy(y0, d1), sx(X, d2), sy(y0, d2), sx(X, d2), sy(y1, d2), sx(X, d1), sy(y1, d1)], fill);
}

// Hallway seen through the open doors.
function drawBackground(c) {
  c.save();
  c.beginPath(); c.rect(DX0, DY0, DX1 - DX0, DY1 - DY0); c.clip();
  c.fillStyle = '#efd9a7'; c.fillRect(DX0, DY0, DX1 - DX0, DY1 - DY0);
  // ceiling, floor, walls
  quad(c, [sx(-HW, 0), sy(CEIL, 0), sx(HW, 0), sy(CEIL, 0), sx(HW, 1), sy(CEIL, 1), sx(-HW, 1), sy(CEIL, 1)], '#ebe6dc');
  quad(c, [sx(-HW, 0), sy(0, 0), sx(HW, 0), sy(0, 0), sx(HW, 1), sy(0, 1), sx(-HW, 1), sy(0, 1)], '#c8b48f');
  wallQuad(c, -HW, 0, 1, 0, CEIL, '#9ccfc6');
  wallQuad(c, HW, 0, 1, 0, CEIL, '#b6ddd5');
  // floor tiles
  c.strokeStyle = 'rgba(90,70,40,0.25)'; c.lineWidth = 1.5; c.beginPath();
  for (let i = 1; i <= 10; i++) { const d = i / 10; c.moveTo(sx(-HW, d), sy(0, d)); c.lineTo(sx(HW, d), sy(0, d)); }
  for (let X = -HW + 55; X < HW; X += 55) { c.moveTo(sx(X, 0), sy(0, 0)); c.lineTo(sx(X, 1), sy(0, 1)); }
  c.stroke();
  // baseboards
  wallQuad(c, -HW, 0, 1, 0, 22, '#5e8c84');
  wallQuad(c, HW, 0, 1, 0, 22, '#6f9e96');
  // ceiling lights
  for (const d of [0.12, 0.36, 0.6, 0.84]) quad(c, [sx(-60, d), sy(CEIL, d), sx(60, d), sy(CEIL, d), sx(60, d + 0.07), sy(CEIL, d + 0.07), sx(-60, d + 0.07), sy(CEIL, d + 0.07)], '#fffbe0');
  // left: poster + stairs door with 비상구 sign
  wallQuad(c, -HW, 0.55, 0.66, 150, 280, '#ff6b6b');
  wallQuad(c, -HW, 0.3, 0.4, 0, 320, '#4f7b5f');
  wallQuad(c, -HW, 0.31, 0.39, 10, 310, '#6ea57f');
  wallQuad(c, -HW, 0.31, 0.39, 360, 410, '#1f9d55');
  // right: vending machine + toilet door
  wallQuad(c, HW, 0.2, 0.28, 0, 330, '#a4161a');
  const vx0 = sx(170, 0.2), vx1 = sx(HW, 0.2), vy0 = sy(330, 0.2), vy1 = sy(0, 0.2);
  c.fillStyle = '#d62828'; c.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
  c.fillStyle = '#cdeffd'; c.fillRect(vx0 + 3, vy0 + 8, vx1 - vx0 - 6, (vy1 - vy0) * 0.45);
  wallQuad(c, HW, 0.42, 0.52, 0, 320, '#3f5f8f');
  wallQuad(c, HW, 0.43, 0.51, 10, 310, '#5b7db1');
  // end wall with doorway
  const fx0 = sx(-HW, 1), fx1 = sx(HW, 1), fy0 = sy(CEIL, 1), fy1 = sy(0, 1);
  c.fillStyle = '#f4e1b8'; c.fillRect(fx0, fy0, fx1 - fx0, fy1 - fy0);
  c.fillStyle = '#2d3142'; c.fillRect(sx(-60, 1), sy(300, 1), sx(60, 1) - sx(-60, 1), sy(0, 1) - sy(300, 1));
  c.fillStyle = '#7fb3d5'; c.fillRect(sx(-180, 1), sy(380, 1), sx(-90, 1) - sx(-180, 1), sy(260, 1) - sy(380, 1));
  c.fillRect(sx(90, 1), sy(380, 1), sx(180, 1) - sx(90, 1), sy(260, 1) - sy(380, 1));
  c.restore();
}

const PERSON = {};
function drawNpcAt(c, x, y, s) {
  const n = R.npc, cast = R.cast;
  PERSON.x = x; PERSON.y = y; PERSON.scale = s;
  PERSON.skin = cast.skin; PERSON.shirt = cast.shirt; PERSON.pants = cast.pants; PERSON.hair = cast.hair; PERSON.longHair = cast.longHair;
  PERSON.mood = n.mood; PERSON.arms = n.arms; PERSON.walk = n.walk; PERSON.lookX = n.lookX; PERSON.flip = n.flip;
  PERSON.accessory = cast.accessory; PERSON.images = cast.images;
  c.save(); c.globalAlpha = n.alpha;
  Kit.drawPerson(c, PERSON);
  c.restore();
}

function npcPos() {
  const n = R.npc;
  if (n.state === 'enter') {
    const t = Kit.ease.inOutQuad(n.enterT);
    return { x: Kit.lerp(n.ex, INSIDE.x, t), y: Kit.lerp(DY1, INSIDE.y, t), s: Kit.lerp(1.3, INSIDE.s, t) };
  }
  if (n.state === 'inside') return { x: INSIDE.x, y: INSIDE.y, s: INSIDE.s };
  const k = sc(n.d);
  return { x: sx(n.X, n.d), y: sy(0, n.d), s: 1.3 * k };
}

function drawDoors(c, cl) {
  if (cl <= 0.001) return;
  const jig = R && R.shake > 0 ? (Math.random() - 0.5) * 8 : 0;
  const wd = HALF * cl + jig, h = DY1 - DY0;
  for (const side of [0, 1]) {
    const x = side === 0 ? DX0 : DX1 - wd;
    c.fillStyle = '#aeb6c0'; c.fillRect(x, DY0, wd, h);
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; c.beginPath();
    for (let i = 12; i < wd; i += 22) { c.moveTo(x + i, DY0); c.lineTo(x + i, DY1); }
    c.stroke();
    c.fillStyle = '#2b2d33';
    c.fillRect(side === 0 ? DX0 + wd - 4 : DX1 - wd, DY0, 4, h);
  }
}

function drawElevator(c) {
  // walls
  c.fillStyle = steelL; c.fillRect(0, 0, DX0, DY1);
  c.fillStyle = steelR; c.fillRect(DX1, 0, W - DX1, DY1);
  c.fillStyle = '#9aa1aa'; c.fillRect(DX0, 0, DX1 - DX0, DY0);
  c.strokeStyle = 'rgba(0,0,0,0.15)'; c.lineWidth = 2; c.beginPath();
  for (const x of [110, 220, 740, 850]) { c.moveTo(x, 0); c.lineTo(x, DY1); }
  c.stroke();
  // handrails
  c.fillStyle = '#e8eaed'; c.strokeStyle = '#5b616a'; c.lineWidth = 3;
  Kit.roundRect(c, -10, 418, DX0 - 30, 14, 7); c.fill(); c.stroke();
  // floor
  c.fillStyle = '#5f636c'; c.fillRect(0, DY1, W, H - DY1);
  c.fillStyle = '#c9ced6'; c.fillRect(DX0 - 14, DY1, DX1 - DX0 + 28, 12);
  c.strokeStyle = '#8d939c'; c.lineWidth = 1.5; c.beginPath();
  for (let x = DX0; x < DX1; x += 10) { c.moveTo(x, DY1 + 2); c.lineTo(x, DY1 + 10); }
  c.stroke();
  // door frame
  c.strokeStyle = '#6d747d'; c.lineWidth = 14;
  c.strokeRect(DX0 - 7, DY0 - 7, DX1 - DX0 + 14, DY1 - DY0 + 7);
  // floor indicator
  c.fillStyle = '#111'; Kit.roundRect(c, 426, 8, 108, 52, 8); c.fill();
  c.fillStyle = '#ff3b30'; c.font = `900 36px ${Kit.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const floor = R ? R.floor : 1;
  c.fillText(String(floor), 494, 36);
  const moving = phase === 'ride' && R && !R.arrived && R.pt > 0.5;
  c.font = `900 20px ${Kit.FONT}`;
  c.fillText(moving ? '▲' : '·', 452, 36);
  // capacity sign
  c.fillStyle = '#f5f5f5'; c.strokeStyle = '#555'; c.lineWidth = 2;
  Kit.roundRect(c, 140, 200, 120, 64, 6); c.fill(); c.stroke();
  c.fillStyle = '#333'; c.font = `800 14px ${Kit.FONT}`;
  c.fillText('정원 15인', 200, 220); c.fillText('1000kg', 200, 244);
  // button panel
  c.fillStyle = '#d9dde2'; c.strokeStyle = '#4a4f57'; c.lineWidth = 4;
  Kit.roundRect(c, 705, 170, 146, 350, 14); c.fill(); c.stroke();
  c.font = `800 11px ${Kit.FONT}`; c.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const bx = 735 + (i % 3) * 43, by = 200 + Math.floor(i / 3) * 34, num = 13 - i;
    const lit = R && phase === 'ride' && num === R.target && !R.arrived;
    c.fillStyle = lit ? '#ffd166' : '#f0f2f4'; c.strokeStyle = '#4a4f57';
    c.beginPath(); c.arc(bx, by, 13, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#333'; c.fillText(String(num), bx, by + 1);
  }
  // 열림 (big)
  const down = isDown() && phase !== 'title';
  if (down) { c.fillStyle = 'rgba(255,183,3,0.45)'; c.beginPath(); c.arc(BTN.x, BTN.y, BTN.r + 12, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = down ? '#ffb703' : '#ffe08a'; c.strokeStyle = '#1b1b1b'; c.lineWidth = 4;
  c.beginPath(); c.arc(BTN.x, BTN.y + (down ? 2 : 0), BTN.r, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#1b1b1b'; c.font = `900 26px ${Kit.FONT}`; c.fillText('◀|▶', BTN.x, BTN.y - 8 + (down ? 2 : 0));
  c.font = `900 17px ${Kit.FONT}`; c.fillText('열림', BTN.x, BTN.y + 20 + (down ? 2 : 0));
  // 닫힘 (small, blinks while closing)
  const blink = R && R.closing && R.c < 1 && phase === 'play' && Math.sin(clock * 14) > 0;
  c.fillStyle = blink ? '#ff8fa3' : '#f0f2f4'; c.lineWidth = 3;
  c.beginPath(); c.arc(BTN.x, 470, 26, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#1b1b1b'; c.font = `900 14px ${Kit.FONT}`; c.fillText('▶|◀', BTN.x, 464); c.font = `800 11px ${Kit.FONT}`; c.fillText('닫힘', BTN.x, 481);
}

function drawHand(c) {
  const t = Kit.ease.outCubic(handP);
  const hx = Kit.lerp(910, 806, t), hy = Kit.lerp(580, 398, t);
  const fx = Kit.lerp(892, BTN.x + 4, t), fy = Kit.lerp(556, BTN.y + 4, t);
  c.save(); c.lineCap = 'round';
  c.strokeStyle = '#fff'; c.lineWidth = 58; c.beginPath(); c.moveTo(1010, 700); c.lineTo(hx, hy); c.stroke();
  c.strokeStyle = '#3d5a80'; c.lineWidth = 44; c.beginPath(); c.moveTo(1010, 700); c.lineTo(hx, hy); c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = 22; c.beginPath(); c.moveTo(hx, hy); c.lineTo(fx, fy); c.stroke();
  c.strokeStyle = '#f1c7a1'; c.lineWidth = 12; c.beginPath(); c.moveTo(hx, hy); c.lineTo(fx, fy); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(hx, hy, 27, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#f1c7a1'; c.beginPath(); c.arc(hx, hy, 21, 0, Math.PI * 2); c.fill();
  c.restore();
}

function drawHud(c) {
  c.save();
  c.font = `900 18px ${Kit.FONT}`; c.textBaseline = 'middle';
  c.fillStyle = '#fff'; c.textAlign = 'left';
  c.fillText(`${G.i + 1} / ${ROUNDS}  ·  ${R.cast.tag}`, 24, 574);
  const fails = G.results.filter((r) => r.fail).length;
  c.textAlign = 'right'; c.fillStyle = '#1b1b1b';
  c.fillText(`욕먹음 ${fails}`, 940, 100);
  // awkwardness gauge
  if (R.cast.coming && isFinite(R.awkLimit) && (phase === 'play' || phase === 'outcome')) {
    const f = Kit.clamp(R.awk / R.awkLimit, 0, 1);
    c.textAlign = 'left'; c.font = `800 13px ${Kit.FONT}`; c.fillStyle = '#1b1b1b';
    c.fillText('부담 게이지', 712, 134);
    c.fillStyle = '#fff'; c.strokeStyle = '#1b1b1b'; c.lineWidth = 2.5;
    Kit.roundRect(c, 712, 146, 136, 14, 7); c.fill(); c.stroke();
    if (f > 0) { c.fillStyle = f >= 1 ? '#e63946' : f > 0.6 ? '#f4a261' : '#90be6d'; Kit.roundRect(c, 714, 148, 132 * f, 10, 5); c.fill(); }
  }
  c.restore();
}

function draw() {
  ctx.save();
  if (R && R.shake > 0) ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
  if (phase === 'ride' && R && !R.arrived) ctx.translate(0, Math.sin(clock * 30) * 0.8);
  drawBackground(ctx);
  const n = R && R.npc;
  const inHall = n && (n.state === 'walk' || n.state === 'blocked' || n.state === 'turn' || n.state === 'away') && phase !== 'ride';
  let p = null;
  if (inHall) {
    p = npcPos();
    ctx.save(); ctx.beginPath(); ctx.rect(DX0, DY0, DX1 - DX0, DY1 - DY0); ctx.clip();
    drawNpcAt(ctx, p.x, p.y, p.s);
    ctx.restore();
  }
  drawDoors(ctx, R ? R.c : 0);
  drawElevator(ctx);
  if (n && (n.state === 'enter' || n.state === 'inside')) { p = npcPos(); drawNpcAt(ctx, p.x, p.y, p.s); }
  if (phase !== 'title' && phase !== 'done') drawHand(ctx);

  if (R && R.slow > 0.01) {
    ctx.globalAlpha = R.slow; ctx.fillStyle = vignette; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    ctx.fillStyle = '#000'; const bh = 48 * Kit.ease.outCubic(R.slow);
    ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
  }
  if (R && G && phase !== 'done') drawHud(ctx);

  if (R) {
    if (R.bub && R.bub.until > clock) {
      if (R.bub.who === 'door') Kit.bubble(ctx, 480, 290, (R.bub.text.startsWith('(') ? R.bub.text : '(문 너머) ' + R.bub.text), { size: 18, bg: '#e9ecef' });
      else if (p && R.npc.alpha > 0.3) Kit.bubble(ctx, p.x, p.y - 245 * p.s, R.bub.text, { size: p.s > 0.8 ? 20 : 17 });
    }
    if (phase === 'intro') {
      const k = Kit.ease.outBack(Kit.clamp(R.pt / 0.35, 0, 1));
      Kit.caption(ctx, `ROUND ${G.i + 1}`, 480, 220, { size: 60 * k, color: '#ffd23f', stroke: '#1b1b1b' });
      Kit.caption(ctx, '누가 온다…?', 480, 290, { size: 30, color: '#fff', stroke: '#1b1b1b' });
    }
    if (R.cap) {
      const k = Kit.ease.outBack(Kit.clamp((clock - R.cap.t0) / 0.3, 0, 1));
      Kit.caption(ctx, R.cap.text, 480, 150, { size: 50 * k, color: R.cap.color });
      if (R.cap2) Kit.caption(ctx, R.cap2, 480, 205, { size: 24 * k, color: '#1b1b1b' });
    }
    if (phase === 'ride' && R.pt > 1.2 && !R.arrived) {
      ctx.font = `700 14px ${Kit.FONT}`; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.textAlign = 'center';
      ctx.fillText('(탭하면 빨리 감기)', 480, 590);
    }
  }
  ctx.restore();
}

Kit.loop(update, draw);

// ---------- results ----------
function headlineFor(fails) {
  if (fails === 0) return '눈치 레벨: 엘리베이터 수호신';
  if (fails <= 2) return '눈치 레벨: 프로 사회인';
  if (fails <= 4) return '눈치 레벨: 수습 기간';
  if (fails <= 6) return '눈치 레벨: 화석';
  return '눈치 레벨: 닫힘 버튼 그 자체';
}
function describe(r) {
  const nm = r.cast.name;
  switch (r.type) {
    case 'closed': return r.cast.id === 'boss' ? '부장님 면전에서 문 닫음' : `${nm}한테 문 닫음 (눈 마주침)`;
    case 'early': return `${nm} 저 멀리서부터 뛰게 만듦`;
    case 'squeeze': return `${nm} 문에 끼움`;
    case 'nobody': return '오지도 않는 사람 위해 버튼 꾹';
    default: return '';
  }
}

(async function main() {
  await Kit.titleScreen(stage, {
    hook: '잠깐만요~!!',
    title: '엘리베이터 문 잡아주기',
    desc: '저 멀리서 누가 온다. 문은 닫히는 중.\n「열림」 버튼(클릭·터치 / 스페이스)을 눌러 잡아주세요.\n너무 일찍 잡으면 부담, 늦으면… 눈 마주침.',
  });
  for (;;) {
    await playGame();
    const fails = G.results.filter((r) => r.fail).length;
    const closed = G.results.filter((r) => r.type === 'closed').length;
    const worst = G.results.filter((r) => r.fail).map(describe).slice(0, 2).join('\n');
    await Kit.resultScreen(stage, {
      headline: headlineFor(fails),
      sub: worst || '아무한테도 욕 안 먹음. 대신 정적은 많이 견딤.',
      stats: [
        { label: '욕먹음', value: `${fails}/${ROUNDS}` },
        { label: '문전박대', value: `${closed}명` },
        { label: '버튼 앞 멍때림', value: `${G.awkTotal.toFixed(1)}초` },
        { label: '정적 속 탑승', value: `${G.floors}층` },
      ],
      shareText: `엘리베이터에서 ${ROUNDS}명 중 ${fails}명한테 욕먹음 🛗`,
    });
  }
})();

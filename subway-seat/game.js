// 지하철 빈자리 눈치싸움 — read the "내릴 각", click the empty seat… or don't.
(() => {
  'use strict';
  const { W, H, rand, randInt, pick, shuffle, clamp, lerp, ease } = Kit;

  // ---------- cast (swap in photo cutouts via `images`) ----------
  const CAST = [
    { id: 'me', name: '나', skin: '#f1c7a1', shirt: '#ffcc33', pants: '#2b3a55', hair: '#2a1d15', images: null },
    // seated regulars
    { id: 'office1', name: '김대리', skin: '#f0c39b', shirt: '#4a6fa5', pants: '#2b2f3a', hair: '#1e1a17', images: null },
    { id: 'student', name: '대학생', skin: '#f3cfae', shirt: '#e76f51', pants: '#3d405b', hair: '#3b2a20', longHair: true, images: null },
    { id: 'hs', name: '고딩', skin: '#eac0a0', shirt: '#264653', pants: '#1d3557', hair: '#111111', images: null },
    { id: 'earphone', name: '이어폰 언니', skin: '#f6d2b8', shirt: '#9b5de5', pants: '#222222', hair: '#5a3825', longHair: true, images: null },
    { id: 'gamer', name: '게임하는 형', skin: '#e8b894', shirt: '#2a9d8f', pants: '#333333', hair: '#222222', images: null },
    { id: 'sleepy', name: '조는 직장인', skin: '#f1c7a1', shirt: '#6c757d', pants: '#212529', hair: '#2b2118', images: null },
    { id: 'imo', name: '장보고 온 이모', skin: '#f0c8a8', shirt: '#f4a261', pants: '#4a4e69', hair: '#3a2618', longHair: true, images: null },
    { id: 'nerd', name: '공시생', skin: '#f2cfb0', shirt: '#8d99ae', pants: '#2b2d42', hair: '#151515', images: null },
    // standing rivals
    { id: 'suit', name: '정장 아저씨', skin: '#e9b996', shirt: '#343a40', pants: '#212529', hair: '#222222', images: null },
    { id: 'runner', name: '운동화 청년', skin: '#f1c7a1', shirt: '#06d6a0', pants: '#3a3a3a', hair: '#3a2a1a', images: null },
    { id: 'backpack', name: '백팩 대학생', skin: '#f3cfae', shirt: '#ef476f', pants: '#22223b', hair: '#2a1d15', longHair: true, images: null },
    // specials
    { id: 'ajusshi', name: '등산복 아저씨', skin: '#d9a27c', shirt: '#d62828', pants: '#495057', hair: '#3a3a3a', tag: 'hiker', images: null },
    { id: 'halmeoni', name: '할머니', skin: '#ecc3a0', shirt: '#7b5ea7', pants: '#5c5470', hair: '#d9d9d9', tag: 'elderly', bun: true, images: null },
    { id: 'harabeoji', name: '할아버지', skin: '#e2b48f', shirt: '#6b705c', pants: '#3f4238', hair: '#e0e0e0', tag: 'elderly', images: null },
    { id: 'pregnant', name: '임산부', skin: '#f5cdb0', shirt: '#90be6d', pants: '#3d405b', hair: '#4a2c1a', longHair: true, tag: 'pregnant', images: null },
    { id: 'crutch', name: '깁스한 청년', skin: '#efc29c', shirt: '#118ab2', pants: '#2b2f3a', hair: '#222222', tag: 'crutches', images: null },
    { id: 'ajumma', name: '아줌마', skin: '#eebf9a', shirt: '#e5383b', pants: '#3c096c', hair: '#3b1f12', tag: 'ajumma', images: null },
    { id: 'gray40', name: '새치 많은 40대', skin: '#e8b894', shirt: '#00b4d8', pants: '#1b263b', hair: '#9a9a9a', tag: 'gray40', images: null },
  ];
  const C = (id) => CAST.find((c) => c.id === id);
  const COMMONERS = ['office1', 'student', 'hs', 'earphone', 'gamer', 'sleepy', 'imo', 'nerd'];
  const RIVALS = ['suit', 'runner', 'backpack'];

  const SUBWAY = [
    { name: '1호선', n: '1', color: '#0052a4', st: ['서울역', '시청', '종각', '종로3가', '동대문', '신도림', '영등포', '수원'] },
    { name: '2호선', n: '2', color: '#00a84d', st: ['강남', '역삼', '선릉', '잠실', '홍대입구', '신림', '건대입구', '성수'] },
    { name: '3호선', n: '3', color: '#ef7c1c', st: ['교대', '고속터미널', '압구정', '옥수', '경복궁', '충무로', '대화'] },
    { name: '4호선', n: '4', color: '#00a5de', st: ['사당', '동작', '이촌', '명동', '혜화', '미아사거리', '오이도'] },
    { name: '5호선', n: '5', color: '#996cac', st: ['광화문', '여의도', '김포공항', '천호', '왕십리', '마천'] },
    { name: '7호선', n: '7', color: '#747f00', st: ['논현', '청담', '노원', '가산디지털단지', '고속터미널'] },
    { name: '9호선', n: '9', color: '#bdb092', st: ['노량진', '신논현', '당산', '염창', '종합운동장'] },
  ];
  const ADS = [
    { bg: '#ffe066', a: '탈모 고민?', b: '지금 바로 상담' },
    { bg: '#a0e7e5', a: '영어 3개월 완성', b: '(진짜임)' },
    { bg: '#ffadad', a: '눈치 학원', b: '수강생 모집중' },
    { bg: '#caffbf', a: '임플란트 반값', b: '☎ 1588-XXXX' },
    { bg: '#bdb2ff', a: '코인 강의', b: '원금 보장 X' },
    { bg: '#ffd6a5', a: '다이어트 한약', b: '먹으면서 빼자' },
  ];

  const L = {
    early: ['저 안 내리는데요…', '…왜 이렇게 가까이 와요?', '자세만 바꾼 건데요', '저 종점까지 가요', '가방 정리한 거예요', '아직 다섯 정거장 남았어요', '부담스러워요…', '(폰 다시 꺼냄)', '숨결이 느껴져요…'],
    earlyCap: ['설레발 금지', '김칫국 원샷', '자리 찜 실패', '눈치 -100'],
    slowCap: ['또 서서 감', '눈 뜨고 코 베임', '반응속도 실화?', '손잡이랑 정들었다', '0.3초 차이 패배'],
    slowMe: ['…다리 운동 중이었음', '원래 서서 가려고 했음', '괜찮아 코어 운동이야', '(손잡이 꽉)', '다음 생엔 앉는다', '……', '저 자리 원래 별로였어', '허벅지 단단해지는 중'],
    rivalWin: ['앗싸', '(태연하게 폰 봄)', 'ㅎ', '먼저 본 사람이 임자~', '…(이미 눈 감음)', '(이어폰 착용 완료)', '(다리 꼬고 편안)', '감사합니다~ (누구한테?)'],
    rivalLose: ['아 씨…', '…빠르네', '(손잡이 다시 잡음)', '쩝', '(못 본 척)'],
    winCap: ['자리 획득!', '엉덩이 안착!', '오늘 하루 승리', '착석 성공'],
    winMe: ['(행복)', '하… 살 것 같다', '이게 행복이지', '(다리 쭉)'],
    priority: ['쯧쯧…', '요즘 젊은 것들은…', '어르신 서 계신다~', '눈 감은 척하지 마', '하… 말세다 말세', '아이고 허리야~ (들으라는 듯)', '폰만 보네 폰만', '양심 어디 갔어', '(일동 째려봄)'],
    priorityCap: ['양심 어디 감?', '전 칸 눈총 집중', '사회적 사망'],
    pink: ['거기 임산부 배려석인데…', '분홍색 안 보여요?', '(웅성웅성)', '저 사람 임신했나…?', '배려석은 비워두는 거예요', '핑크 의자에 앉네…', '쯧쯧', '안내방송 나오기 직전'],
    pinkCap: ['핑크석 착석…', '양심이 분홍색', '배려석 침공'],
    rude: ['아… 네… 앉으세요…', '빠르시네요…', '저도 다리 아픈데…', '예의 0.1초 컷', '…(헛웃음)', '그래요 앉으세요 (이미 앉음)', '와 진짜 앉네', '양보 한 번이면 되는구나…'],
    rudeCap: ['칼같이 앉음', '양보 핑퐁 0회', '예의 생략'],
    dither: ['둘 다 안 앉으면 내가 앉지~', '양보는 내가 받을게~', '젊은이들 착하네~ 고마워!', '아이고 시원하다', '눈치 보다 자리 날린다~', '이 자리 비었지?', '가방이 먼저 앉았어~', '(이미 앉아서 귤 깜)'],
    ditherCap: ['양보하다 둘 다 서서 감', '핑퐁 무한루프', '어부지리 아줌마'],
    noGiveup: ['쯧쯧… 자는 척하네', '학생, 어르신 서 계신다', '요즘 애들은 참…', '아이고 다리야~ (크게)', '눈 감는다고 안 보이는 거 아니다', '폰만 보네 폰만', '이 칸 공기 무거워짐', '(일동 째려봄)'],
    noGiveupCap: ['자는 척 들킴', '전 칸 눈총 집중', '엉덩이에 본드'],
    overdo: ['저 아직 마흔다섯인데요?', '…나 그렇게 늙어 보여요?', '방금 하체 하고 왔는데', '형님이라고 불러줄래요?', '(창문에 얼굴 비춰봄)', '내일 당장 염색한다…', '마음만 받을게요… 아니 마음도 안 받아요', '데드 200 치고 왔는데요'],
    overdoCap: ['과잉 친절', '배려가 칼이 됨', '새치에 속음'],
    ajummaWin: ['어머 빠르네…', '젊은 사람이 순발력 좋네', '(가방 주섬주섬)', '에휴… 다음 칸 가야겠다', '내 가방 30년 경력인데…'],
    ajummaLose: ['가방이 먼저 앉았어~', '오호호 내 자리~', '가방 던지기 30년 경력', '젊은 사람이 서서 가~', '다리 튼튼할 때 서서 가', '(이미 앉아서 사탕 꺼냄)', '눈보다 가방이 빠르지', '미안~ 아니 안 미안~'],
    ajummaLoseCap: ['가방이 더 빠름', '아줌마 가방 > 나', '투척 앞에 무력'],
    praise: ['착하네~', '어머 학생 착하다~', '요즘 보기 드문 청년이네', '복 받을 거야~', '부모님이 잘 키우셨네'],
    elderCue: ['아이고 다리야…', '에휴… (지팡이 탁)', '허리가 영…', '(손잡이 겨우 잡음)'],
    grayCue: ['후~ 하체 했더니 뻐근', 'PT 쌤 미워…', '(단백질 쉐이크 쪽)', '오늘 스쿼트 120 쳤다'],
    priorityCue: { elderly: '아이고…', pregnant: '(배 쓰담)', crutches: '(깁스 쿵… 쿵…)' },
    tut: ['쯧쯧', '(웅성웅성)', '허…', '에휴', '(헛기침) 크흠!'],
    fakeOK: ['안 속음', '침착함 만렙', '설레발 회피'],
    fakeLine: ['(자세 고쳐 앉음)', '(엉덩이 들썩… 끝)', '(가방 다시 내려놓음)'],
    poke: ['…?', '왜요?', '(이어폰 뺌) …네?', '저요?', '(못 들은 척)'],
  };

  // ---------- geometry ----------
  const SEAT_Y = 505, BACK_FLOOR = 548, FRONT_FLOOR = 597, RAIL_Y = 160;
  const SB = 0.74, SF = 0.95;
  const DOOR_L = 70, DOOR_R = 890;
  const seatX = (i) => 180 + i * 100;
  const scaleAt = (d) => lerp(SB, SF, d);
  const feetAt = (d) => lerp(BACK_FLOOR, FRONT_FLOOR, d);
  const nearestDoor = (x) => (x < W / 2 ? DOOR_L : DOOR_R);
  const WINDOWS = [[150, 190], [385, 190], [620, 190]];
  const WIN_Y = 176, WIN_H = 122;

  // ---------- stage (created once) ----------
  const stage = Kit.createStage();
  const ctx = stage.ctx;
  const ptr = Kit.pointer(stage);

  const G = {
    time: 0, rt: 0, phase: 'title', events: [], actors: [], seats: [], round: null, player: null,
    roundIdx: 0, plan: [], results: [], trainV: 1, braking: false, scroll: 0, lurch: 0, lean: 0,
    camX: 0, camRot: 0, door: 0, doorTarget: 0, platform: 0, cap: null, buttons: [], timer: null, bag: null,
    lastTick: 0,
  };

  function later(sec, fn) { G.events.push({ at: G.rt + sec, fn }); }

  // ---------- actors ----------
  function makeActor(c, x, d, pose) {
    const a = {
      c, x, d, pose, mood: 'neutral', lookX: 0, phone: false, bag: false, lookUp: 0, zzz: false,
      walk: 0, move: null, say: null, flip: false, squash: 0, hold: !c.tag || c.tag === 'gray40' || c.tag === 'hiker',
      anger: false, heart: false, seat: -1, gone: false, isPlayer: c.id === 'me', armsOverride: null,
    };
    a.po = { skin: c.skin, shirt: c.shirt, pants: c.pants, hair: c.hair, longHair: c.longHair, images: c.images,
      x: 0, y: 0, scale: 1, mood: 'neutral', arms: 'down', lookX: 0, flip: false, walk: 0, accessory: (cx) => drawAcc(cx, a) };
    G.actors.push(a);
    return a;
  }

  function moveTo(a, x, d, T, cb) {
    a.move = { x0: a.x, d0: a.d, x1: x, d1: d, t: 0, T: Math.max(0.12, T), cb };
    if (Math.abs(x - a.x) > 4) a.flip = x < a.x;
  }
  const travel = (a, x, d, speed) => Math.hypot(x - a.x, (d - a.d) * 140) / speed;
  function moveSpeed(a, x, d, speed, cb) { moveTo(a, x, d, travel(a, x, d, speed), cb); }
  function say(a, text, dur = 1.7) { if (a) a.say = { text, t: 0, dur }; }
  function stopMove(a) { a.move = null; a.walk = 0; }

  function standUp(a) {
    a.pose = 'stand'; a.d = 0; a.squash = 1; a.phone = false; a.zzz = false; a.lookUp = 0;
  }
  function sitDown(a, i) {
    const s = G.seats[i];
    s.occ = a; s.bag = false; a.pose = 'sit'; a.seat = i; a.x = s.x; a.d = 0; stopMove(a);
    a.squash = 1; a.phone = false; a.bag = false; a.lookUp = 0; a.flip = false;
    Kit.sfx.play('pop');
  }

  // ---------- round setup ----------
  function gapCandidates(exclude) {
    const out = [];
    for (let g = 130; g <= 830; g += 100) if (exclude.every((e) => Math.abs(g - e) >= 90)) out.push(g);
    return out;
  }

  function setupRound(type) {
    const line = pick(SUBWAY), station = pick(line.st);
    const ads = shuffle(ADS).slice(0, 4);
    G.events = []; G.rt = 0; G.actors = []; G.buttons = []; G.timer = null; G.bag = null;
    G.trainV = 1; G.braking = false; G.lurch = -0.8; G.doorTarget = 0; G.platform = 0;
    G.seats = Array.from({ length: 7 }, (_, i) => ({ x: seatX(i), occ: null, bag: false, pink: i === 6 }));
    const R = G.round = { type, line, station, ads, L: -1, freeT: -1, leaver: null, rivals: [], committed: false, queued: false,
      variant: null, ok: false, kind: '', playerReady: false, rivalReady: false, standoffT: -1, ajumma: null, boarder: null };

    const L_ = type === 'pink' ? 6 : type === 'yield' ? pick([0, 1, 5]) : randInt(1, 5);
    R.L = L_;
    const pool = shuffle(COMMONERS);
    const ajIdx = pick([0, 1, 2, 3, 4, 5].filter((i) => i !== L_));
    let k = 0;
    for (let i = 0; i < 7; i++) {
      const a = makeActor(i === ajIdx ? C('ajusshi') : C(pool[k++]), seatX(i), 0, 'sit');
      a.seat = i; G.seats[i].occ = a;
      a.phone = a.c.id !== 'sleepy' && Math.random() < 0.65;
      a.zzz = a.c.id === 'sleepy';
      if (a.c.tag === 'hiker') R.mutterer = a;
    }
    R.leaver = G.seats[L_].occ;

    // player
    const sx = seatX(L_);
    let px;
    if (type === 'pink') px = seatX(5) + 50;
    else if (type === 'standoff') px = sx - 50;
    else {
      const side = L_ === 0 ? 1 : L_ >= 5 ? -1 : pick([-1, 1]);
      const dist = type === 'giveup' || Math.random() < 0.6 ? 50 : 150;
      px = sx + side * dist;
    }
    const P = G.player = makeActor(C('me'), px, 1, 'stand');

    // rivals
    const rivalCast = shuffle(RIVALS);
    const addRival = (x) => { const r = makeActor(C(rivalCast[R.rivals.length % 3]), x, 0.85, 'stand'); R.rivals.push(r); return r; };
    if (type === 'standoff') addRival(sx + 50);
    else {
      const cands = gapCandidates([px]);
      if (type === 'normal') {
        const near = cands.slice().sort((a, b) => Math.abs(a - sx) - Math.abs(b - sx));
        addRival(pick(near.slice(0, 2)));
        if (Math.random() < 0.5) { const rest = gapCandidates([px, R.rivals[0].x]); if (rest.length) addRival(pick(rest)); }
      } else if (type === 'giveup') {
        const far = cands.slice().sort((a, b) => Math.abs(b - sx) - Math.abs(a - sx));
        addRival(far[0]);
      } else if (type === 'pink') {
        addRival(pick(cands.filter((g) => Math.abs(g - sx) >= 150 && Math.abs(g - sx) <= 350)));
      } else if (cands.length) {
        addRival(pick(cands.filter((g) => Math.abs(g - sx) >= 150).concat(cands).slice(0, 3)));
      }
    }
    if (type === 'pink') R.variant = pick(['rival', 'pregnant', 'empty']);
    if (type === 'giveup') R.variant = Math.random() < 0.65 ? 'elder' : 'gray40';
    if (type === 'yield') R.variant = pick(['halmeoni', 'harabeoji', 'pregnant', 'crutch']);

    G.phase = 'intro';
    G.cap = { text: `${G.roundIdx + 1}번째 정거장`, sub: `${line.name} · 다음 역은 ${station}`, color: line.color, t0: G.time };

    // ---- script ----
    const INTRO = 1.5, ride = rand(5, 6.5), B = INTRO + ride, O = B + 1.5;
    const lv = R.leaver;
    later(INTRO, () => { G.phase = 'ride'; G.cap = null; });
    const T1 = INTRO + ride * 0.25, T2 = INTRO + ride * 0.5, T3 = INTRO + ride * 0.75;
    later(T1, () => { if (lv.zzz) say(lv, '(헉)', 0.9); lv.phone = false; lv.zzz = false; lv.lookX = 0; });
    later(T2, () => { lv.bag = true; });
    if (type === 'fake') {
      later(T3, () => { lv.lookUp = 1; lv.lookX = Math.sign(W / 2 - lv.x); });
      later(T3 + 0.8, () => { lv.lookUp = 0; lv.lookX = 0; lv.phone = true; });
    } else {
      later(T3, () => { lv.lookUp = 1; lv.lookX = Math.sign(W / 2 - lv.x); });
    }
    // decoys: someone else looks up or fiddles with a bag
    const others = shuffle(G.seats.map((s) => s.occ).filter((a) => a !== lv && !a.zzz));
    const d1 = others[0], d2 = others[1];
    const td = INTRO + rand(0.5, ride - 1.5);
    later(td, () => { d1.lookUp = 1; d1.lookX = Math.sign(W / 2 - d1.x); d1.phone = false; });
    later(td + 1.4, () => { d1.lookUp = 0; d1.lookX = 0; d1.phone = true; });
    const tb = INTRO + rand(0.8, ride - 1.8);
    later(tb, () => { d2.bag = true; d2.phone = false; });
    later(tb + rand(1.2, 2), () => { d2.bag = false; d2.phone = true; });

    later(B, () => {
      if (G.phase !== 'ride') return;
      G.phase = 'brake'; G.braking = true; G.lurch = 1;
      Kit.sfx.play('ding');
      if (type === 'fake') later(0.6, () => { if (lv.pose === 'sit' && G.phase !== 'outcome') standUp(lv); });
      else standUp(lv);
    });
    later(O, () => {
      if (G.phase !== 'brake') return;
      G.phase = 'open'; G.doorTarget = 1; G.lurch = -0.5;
      Kit.sfx.play('whoosh');
      if (type === 'fake') later(0.7, fakeSitBack);
      else moveSpeed(lv, nearestDoor(lv.x), 0.25, 230, () => { lv.gone = true; });
      if (type === 'ajumma') {
        const dx = nearestDoor(G.seats[R.L].x);
        R.ajumma = makeActor(C('ajumma'), dx + (dx < W / 2 ? 25 : -25), 0.6, 'stand');
        say(R.ajumma, '(스캔 중…)', 1.2);
      }
      later(9, () => { if (G.phase === 'open') endRound(type === 'pink', type === 'pink' ? 'pinkEmpty' : 'slow', {}); });
    });
  }

  function fakeSitBack() {
    const R = G.round, lv = R.leaver;
    if (G.phase === 'outcome') return;
    lv.pose = 'sit'; lv.d = 0; lv.x = seatX(R.L) + rand(-5, 5); lv.squash = 1; lv.bag = false; lv.phone = true; lv.lookUp = 0;
    if (R.queued) { endRound(false, 'early'); return; }
    say(lv, pick(L.fakeLine), 1.5);
    later(1.6, () => { if (G.phase === 'open') endRound(true, 'fakeOK'); });
  }

  // seat freed by the leaver walking away
  function onFree() {
    const R = G.round, P = G.player, s = G.seats[R.L];
    R.freeT = G.rt; s.occ = null;
    if (R.queued && R.type !== 'standoff') goSeat(P, 700);
    const r = R.rivals[0];
    switch (R.type) {
      case 'normal':
        later(rand(0.35, 0.8), () => { if (G.phase === 'open') goSeat(r, rand(280, 380)); });
        if (R.rivals[1]) later(rand(1.3, 2), () => { if (G.phase === 'open') goSeat(R.rivals[1], 300); });
        break;
      case 'ajumma':
        later(0.15, throwBag);
        break;
      case 'yield':
        later(0.35, () => {
          const c = C(R.variant), dx = nearestDoor(s.x);
          const b = R.boarder = makeActor(c, dx, 0.55, 'stand');
          say(b, L.priorityCue[c.tag], 1.4);
          if (G.phase === 'open') goSeat(b, 85);
          else moveSpeed(b, s.x + (P.x < s.x ? 50 : -50), 0.9, 85, () => { b.mood = 'sad'; });
        });
        break;
      case 'pink':
        if (R.variant === 'rival') later(1.8, () => { if (G.phase === 'open') { say(r, '(아무렇지 않게)', 1.2); goSeat(r, 170); } });
        else if (R.variant === 'pregnant') later(1.3, () => {
          if (G.phase !== 'open') return;
          const b = R.boarder = makeActor(C('pregnant'), DOOR_R, 0.55, 'stand');
          goSeat(b, 90);
        });
        else later(3.4, () => { if (G.phase === 'open') endRound(true, 'pinkEmpty'); });
        break;
      case 'standoff':
        later(0.25, () => {
          if (G.phase !== 'open') return;
          moveTo(r, s.x + 38, 0.45, 1.5, () => { R.rivalReady = true; checkStandoff(); });
        });
        later(2.5, () => { if (G.phase === 'open' && !R.committed) goSeat(r, 200); });
        break;
      case 'giveup':
        later(0.2, () => { if (G.phase === 'open') Kit.toast(stage, '(바로 옆자리가 비었다…!)', 1300); });
        later(3.2, () => { if (G.phase === 'open' && !R.committed) goSeat(r, 260); });
        break;
    }
  }

  function goSeat(a, speed) {
    const s = G.seats[G.round.L];
    moveSpeed(a, s.x, 0, speed, () => trySit(a));
  }

  function trySit(a) {
    const R = G.round, s = G.seats[R.L];
    if (s.occ || s.bag) {
      a.mood = 'shocked';
      moveTo(a, s.x + (a.x <= s.x ? -50 : 50), 0.6, 0.3);
      if (a.isPlayer && G.phase !== 'outcome') endRound(false, R.type === 'ajumma' ? 'ajummaLose' : 'slow', { winner: s.occ });
      else if (!a.isPlayer) say(a, '아…', 1);
      return;
    }
    sitDown(a, R.L);
    if (G.phase === 'outcome') return;
    const P = G.player;
    switch (R.type) {
      case 'normal': endRound(a === P, a === P ? 'win' : 'slow', { winner: a }); break;
      case 'ajumma': endRound(a === P, a === P ? 'ajummaWin' : a === R.ajumma ? 'ajummaLose' : 'slow', { winner: a }); break;
      case 'yield': endRound(a !== P, a === P ? 'priority' : 'yieldOK'); break;
      case 'pink': endRound(a !== P, a === P ? 'pink' : a === R.boarder ? 'pinkOK' : 'pinkRival', { winner: a }); break;
      case 'giveup': if (a === P) enterSeated(); else endRound(false, 'slow', { winner: a }); break;
      default: endRound(a === P, a === P ? 'win' : 'slow', { winner: a });
    }
  }

  // ---------- ajumma bag ----------
  function throwBag(onLand) {
    const R = G.round, aj = R.ajumma, s = G.seats[R.L];
    if (!aj) return;
    aj.armsOverride = 'up'; aj.mood = 'smirk';
    later(0.5, () => { aj.armsOverride = null; });
    say(aj, '(휙!)', 0.8);
    G.bag = { x0: aj.x, y0: feetAt(aj.d) - 230 * scaleAt(aj.d), x1: s.x, y1: SEAT_Y - 18, t: 0, T: 0.7, landed: false, onLand };
    Kit.sfx.play('whoosh');
  }
  function updateBag(dt) {
    const b = G.bag;
    if (!b || b.landed) return;
    b.t += dt;
    if (b.t < b.T) return;
    b.landed = true;
    const R = G.round, s = G.seats[R.L], aj = R.ajumma;
    if (s.occ) { // bonk
      Kit.sfx.play('thud');
      b.x1 = s.x + 40; b.y1 = BACK_FLOOR - 12;
      if (s.occ.isPlayer) { say(G.player, '아야!', 1); later(0.6, () => say(aj, pick(L.ajummaWin), 2)); }
      return;
    }
    Kit.sfx.play('thud');
    s.bag = true;
    if (G.phase !== 'outcome') endRound(false, R.type === 'standoff' ? 'dither' : 'ajummaLose', { winner: aj });
    later(0.5, () => moveSpeed(aj, s.x, 0, 220, () => { sitDown(aj, R.L); aj.mood = 'happy'; G.bag = null; }));
  }

  // ---------- standoff ----------
  function checkStandoff() {
    const R = G.round;
    if (!(R.playerReady && R.rivalReady) || G.phase !== 'open') return;
    G.phase = 'standoff'; R.standoffT = G.rt;
    const P = G.player, r = R.rivals[0];
    P.flip = false; r.flip = true; P.mood = 'shocked'; r.mood = 'shocked';
    later(0.2, () => { say(r, '앗… 앉으세요', 1.1); r.mood = 'happy'; P.mood = 'neutral'; });
    later(1.3, () => say(P, '아니에요 앉으세요', 1.1));
    later(2.4, () => say(r, '아니에요~ 앉으세요~', 1.1));
    later(3.0, () => {
      if (G.phase !== 'standoff') return;
      const dx = nearestDoor(G.seats[R.L].x);
      R.ajumma = makeActor(C('ajumma'), dx + (dx < W / 2 ? 25 : -25), 0.6, 'stand');
      R.ajumma.mood = 'smirk';
    });
    later(3.5, () => say(P, '아뇨아뇨 진짜…', 1.1));
    later(4.6, () => say(r, '저 금방 내려요~ 앉으세요', 1.1));
    later(5.7, () => { if (G.phase === 'standoff') { G.buttons = []; G.timer = null; throwBag(); } });
    G.buttons = [
      { label: '앉기', color: '#ffd23f', fn: standoffSit },
      { label: '양보하기', color: '#9be7a5', fn: standoffYield },
    ];
    G.timer = { t0: G.rt, dur: 5.7 };
  }
  function standoffSit() {
    const R = G.round;
    const rude = G.rt - R.standoffT < 2.4;
    sitDown(G.player, R.L);
    endRound(!rude, rude ? 'rude' : 'politeSit');
  }
  function standoffYield() {
    const R = G.round;
    sitDown(R.rivals[0], R.L);
    endRound(true, 'yieldStand');
  }

  // ---------- giveup (you sat, now someone stands in front of you) ----------
  function enterSeated() {
    const R = G.round, P = G.player, s = G.seats[R.L];
    G.phase = 'seated'; P.mood = 'happy';
    say(P, '(드디어…)', 1.2);
    later(0.9, () => {
      const elder = R.variant === 'elder';
      const b = R.boarder = makeActor(C(elder ? pick(['halmeoni', 'harabeoji']) : 'gray40'), nearestDoor(s.x), 0.55, 'stand');
      const spot = s.x + (R.L <= 3 ? 55 : -55);
      moveSpeed(b, spot, 0.95, elder ? 130 : 220, () => {
        if (G.phase !== 'seated') return;
        b.flip = b.x > s.x;
        if (elder) b.mood = 'sad';
        say(b, pick(elder ? L.elderCue : L.grayCue), 2);
        G.buttons = [{ label: '일어나기 (자리 양보)', color: '#9be7a5', fn: giveUp }];
        G.timer = { t0: G.rt, dur: 4.5 };
        later(4.5, () => { if (G.phase === 'seated') endRound(!elder, elder ? 'noGiveup' : 'keep'); });
      });
    });
  }
  function giveUp() {
    const R = G.round, P = G.player, s = G.seats[R.L], b = R.boarder;
    if (!b || G.phase !== 'seated') return;
    G.buttons = []; G.timer = null;
    s.occ = null; P.pose = 'stand'; P.d = 0.2; P.squash = 1;
    moveTo(P, s.x + (R.L <= 3 ? -55 : 55), 0.95, 0.4);
    if (R.variant === 'elder') {
      moveTo(b, s.x, 0, 0.6, () => { sitDown(b, R.L); b.mood = 'happy'; });
      endRound(true, 'praise');
    } else {
      endRound(false, 'overdo');
      const r = R.rivals[0];
      later(1.1, () => { if (r && !s.occ) { goSeat(r, 380); later(0.4, () => say(r, '앗싸 (눈치 X)', 1.4)); } });
    }
  }

  // ---------- outcome ----------
  const GLARE_KINDS = new Set(['priority', 'pink', 'noGiveup', 'rude']);
  const PRAISE_KINDS = new Set(['praise', 'yieldStand', 'yieldOK', 'pinkOK']);

  function setCap(text, ok) { G.cap = { text, sub: '', color: ok ? '#2a9d8f' : '#e63946', t0: G.time }; }

  function glare(targetX, lines, exclude) {
    const P = G.player, R = G.round;
    const watchers = G.actors.filter((a) => !a.isPlayer && a !== exclude && !a.gone);
    for (const a of watchers) {
      a.mood = Math.random() < 0.5 ? 'angry' : 'annoyed';
      a.lookX = Math.sign(targetX - a.x) || 1; a.zzz = false; a.phone = false; a.lookUp = 0;
      a.anger = Math.random() < 0.55;
    }
    const m = R.mutterer;
    const others = shuffle(watchers.filter((a) => a !== m));
    later(0.2, () => say(others[0], pick(L.tut), 1.6));
    later(0.7, () => say(m, pick(lines), 2.2));
    if (others[1]) later(1.3, () => say(others[1], pick(lines), 1.8));
    if (P) P.mood = 'shocked';
  }
  function praise(from) {
    const m = G.round.mutterer;
    for (const a of G.actors) if (!a.isPlayer && Math.random() < 0.5) { a.mood = 'happy'; a.heart = Math.random() < 0.5; }
    later(0.3, () => say(from, pick(L.praise), 2));
    later(1.0, () => { m.mood = 'happy'; say(m, '착하네~', 1.8); });
    G.player.mood = 'happy';
  }
  function stopRivals(R) {
    let spoke = false;
    for (const r of R.rivals) if (r.move && r.pose === 'stand') {
      stopMove(r); r.mood = 'sad';
      if (!spoke) { say(r, pick(L.rivalLose), 1.6); spoke = true; }
    }
  }

  const REACT = {
    win(R) { setCap(pick(L.winCap), true); G.player.mood = 'happy'; say(G.player, pick(L.winMe), 1.6); stopRivals(R); },
    slow(R, info) {
      setCap(pick(L.slowCap), false); G.player.mood = 'sad';
      const w = info.winner; if (w && !w.isPlayer) { w.mood = 'smirk'; say(w, pick(L.rivalWin), 1.8); }
      later(0.8, () => say(G.player, pick(L.slowMe), 1.8));
    },
    early(R) {
      setCap(pick(L.earlyCap), false); const lv = R.leaver;
      lv.mood = 'annoyed'; lv.lookX = Math.sign(G.player.x - lv.x);
      say(lv, pick(L.early), 2.2); G.player.mood = 'shocked';
      later(1.0, () => { const n = G.seats[clamp(R.L + (R.L < 3 ? 1 : -1), 0, 6)].occ; if (n) { n.mood = 'smirk'; say(n, 'ㅋ', 1.2); } });
    },
    fakeOK(R) { setCap(pick(L.fakeOK), true); G.player.mood = 'smirk'; for (const r of R.rivals) r.mood = 'sad'; },
    priority(R) {
      setCap(pick(L.priorityCap), false); const b = R.boarder;
      if (b) { stopMove(b); b.mood = 'sad'; moveSpeed(b, G.seats[R.L].x + (b.x < G.seats[R.L].x ? -50 : 50), 0.95, 80); }
      glare(G.player.x, L.priority, b);
    },
    yieldOK(R) {
      setCap('눈치 합격', true); const b = R.boarder;
      b.mood = 'happy'; say(b, '아이고 좋다~', 1.5); praise(b);
    },
    pink(R) { setCap(pick(L.pinkCap), false); glare(G.player.x, L.pink); },
    pinkOK(R) { setCap('배려석 제 주인 찾음', true); R.boarder.mood = 'happy'; praise(R.boarder); },
    pinkRival(R, info) {
      setCap('나는 아님 (휴)', true); const w = info.winner; w.mood = 'smirk';
      glare(w.x, L.pink, w); G.player.mood = 'smirk'; w.anger = false;
    },
    pinkEmpty() { setCap('핑크석 지킴이', true); G.player.mood = 'smirk'; },
    rude(R) {
      setCap(pick(L.rudeCap), false); const r = R.rivals[0];
      r.mood = 'annoyed'; say(r, pick(L.rude), 2);
      later(0.9, () => { const m = R.mutterer; m.mood = 'annoyed'; m.lookX = Math.sign(G.player.x - m.x); say(m, pick(L.tut), 1.5); });
      G.player.mood = 'smirk';
    },
    politeSit(R) { setCap('매너 착석', true); const r = R.rivals[0]; r.mood = 'happy'; say(r, '편하게 가세요~', 1.6); G.player.mood = 'happy'; },
    yieldStand(R) { setCap('양보 성공', true); const r = R.rivals[0]; r.mood = 'happy'; say(r, '감사합니다~', 1.4); praise(R.mutterer); },
    dither(R, info) {
      setCap(pick(L.ditherCap), false); const aj = info.winner || R.ajumma;
      later(0.4, () => say(aj, pick(L.dither), 2));
      G.player.mood = 'shocked'; R.rivals[0].mood = 'shocked';
    },
    ajummaWin(R) { setCap('아줌마 가방보다 빠름!', true); G.player.mood = 'happy'; stopRivals(R); },
    ajummaLose(R) {
      setCap(pick(L.ajummaLoseCap), false); G.player.mood = 'sad';
      later(0.6, () => say(R.ajumma, pick(L.ajummaLose), 2.2));
    },
    praise(R) { setCap('착하네~', true); praise(R.boarder); },
    noGiveup(R) {
      setCap(pick(L.noGiveupCap), false); const b = R.boarder;
      b.mood = 'sad'; say(b, '에휴…', 1.2);
      glare(G.player.x, L.noGiveup, b);
    },
    overdo(R) {
      setCap(pick(L.overdoCap), false); const b = R.boarder;
      b.mood = 'shocked'; say(b, pick(L.overdo), 2.2); G.player.mood = 'shocked';
      later(1.2, () => { const m = R.mutterer; m.mood = 'smirk'; say(m, 'ㅋㅋ 형님이래', 1.4); });
    },
    keep(R) {
      setCap('정확한 판단', true); const b = R.boarder;
      b.mood = 'happy'; say(b, '(쭉쭉 스트레칭)', 1.6); G.player.mood = 'smirk';
    },
  };

  function endRound(ok, kind, info = {}) {
    if (G.phase === 'outcome' || G.phase === 'result') return;
    const R = G.round, P = G.player;
    G.phase = 'outcome'; R.ok = ok; R.kind = kind; G.buttons = []; G.timer = null;
    if (P.move && P.pose === 'stand') stopMove(P);
    REACT[kind](R, info);
    Kit.sfx.play(ok ? 'good' : 'bad');
    later(3.1, finishRound);
  }

  function finishRound() {
    const R = G.round;
    G.results.push({ ok: R.ok, kind: R.kind, seated: G.player.pose === 'sit' });
    G.roundIdx++;
    if (G.roundIdx < G.plan.length) setupRound(G.plan[G.roundIdx]);
    else showResults();
  }

  // ---------- input ----------
  function hitSeat(x, y) {
    if (y < 330 || y > 565) return -1;
    const i = Math.round((x - 180) / 100);
    return i >= 0 && i < 7 && Math.abs(x - seatX(i)) <= 50 ? i : -1;
  }
  function clickSeat(i) {
    const R = G.round, P = G.player, s = G.seats[i];
    if (i !== R.L) {
      const o = s.occ;
      if (o && !o.isPlayer && !o.say) { say(o, pick(L.poke), 1.1); o.lookX = Math.sign(P.x - o.x); }
      Kit.sfx.play('click');
      return;
    }
    if (R.committed) return;
    const lv = R.leaver, waitX = s.x + (P.x < s.x ? -40 : 40);
    if (s.occ === lv && lv.pose === 'sit') {
      R.committed = true;
      endRound(false, 'early');
      moveTo(P, waitX, 0.45, 0.3);
      return;
    }
    if (s.occ === lv) {
      R.committed = true; R.queued = true; P.mood = 'shocked';
      moveTo(P, waitX, 0.45, 0.3, () => { if (R.type === 'standoff') { R.playerReady = true; checkStandoff(); } });
      return;
    }
    if (!s.occ && !s.bag) {
      R.committed = true; P.mood = 'shocked';
      if (R.type === 'standoff') moveTo(P, s.x - 38, 0.45, 0.3, () => { R.playerReady = true; checkStandoff(); });
      else goSeat(P, 700);
    }
  }
  function handleClick(x, y) {
    if (!G.round) return;
    const ph = G.phase;
    if (ph === 'title' || ph === 'result' || ph === 'intro' || ph === 'outcome') return;
    for (const b of G.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { Kit.sfx.play('click'); b.fn(); return; }
    }
    const i = hitSeat(x, y);
    if (ph === 'seated') { if (i === G.round.L) giveUp(); return; }
    if (ph === 'standoff') { if (i === G.round.L) standoffSit(); return; }
    if (i >= 0) clickSeat(i);
  }
  ptr.onDown = (p) => handleClick(p.x, p.y);
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    e.preventDefault();
    const ph = G.phase;
    if (!G.round || ph === 'title' || ph === 'result' || ph === 'intro' || ph === 'outcome') return;
    if (G.buttons.length) { Kit.sfx.play('click'); G.buttons[0].fn(); return; }
    if (ph === 'ride' || ph === 'brake' || ph === 'open') clickSeat(G.round.L);
  });

  // ---------- update ----------
  function update(dt) {
    G.time += dt;
    G.rt += dt;
    // events (bail if a callback swapped the list, e.g. new round)
    const list = G.events;
    for (let i = 0; i < list.length; i++) {
      if (list[i].at <= G.rt) { const e = list.splice(i, 1)[0]; i--; e.fn(); if (G.events !== list) break; }
    }
    // train motion
    if (G.braking) G.trainV = Math.max(0, G.trainV - dt / 1.4);
    G.scroll += G.trainV * dt * 900;
    G.platform += ((G.braking && G.trainV < 0.45 ? 1 : 0) - G.platform) * Math.min(1, dt * 4);
    G.door += (G.doorTarget - G.door) * Math.min(1, dt * 6);
    G.lurch += (0 - G.lurch) * Math.min(1, dt * 2.2);
    const t = G.time, v = G.trainV;
    const sway = (Math.sin(t * 2.1) * 0.6 + Math.sin(t * 0.83 + 1.3) * 0.9 + Math.sin(t * 5.3) * 0.15) * v;
    G.camX = sway * 3 + G.lurch * 5;
    G.camRot = sway * 0.003 + G.lurch * 0.004;
    G.lean = sway * 0.035 + G.lurch * 0.11;

    // actors
    for (const a of G.actors) {
      const m = a.move;
      if (m) {
        m.t += dt;
        const p = Math.min(1, m.t / m.T), e = ease.inOutQuad(p);
        a.x = lerp(m.x0, m.x1, e); a.d = lerp(m.d0, m.d1, e);
        a.walk += dt * 13;
        if (p >= 1) { a.move = null; a.walk = 0; if (m.cb) m.cb(); }
      }
      if (a.say) { a.say.t += dt; if (a.say.t > a.say.dur) a.say = null; }
      a.squash = Math.max(0, a.squash - dt * 4);
    }
    for (let i = G.actors.length - 1; i >= 0; i--) if (G.actors[i].gone) G.actors.splice(i, 1);

    const R = G.round;
    if (R && G.phase === 'open' && R.freeT < 0 && R.type !== 'fake') {
      if (Math.abs(R.leaver.x - seatX(R.L)) > 38 || R.leaver.gone) onFree();
    }
    updateBag(dt);
    if (G.timer) {
      const left = G.timer.dur - (G.rt - G.timer.t0);
      if (Math.ceil(left) !== G.lastTick && left > 0) { G.lastTick = Math.ceil(left); Kit.sfx.play('tick'); }
    }
  }

  // ---------- drawing ----------
  function drawOutside(c, x, y, w, h) {
    c.save();
    c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = '#151821'; c.fillRect(x, y, w, h);
    c.fillStyle = '#232835'; c.fillRect(x, y + 14, w, 4); c.fillRect(x, y + h - 26, w, 3);
    const v = G.trainV;
    c.fillStyle = '#ffcf6e';
    for (let k = 0; k < 6; k++) {
      const lx = (((k * 260 - G.scroll) % 1560) + 1560) % 1560 - 200;
      if (lx > x - 140 && lx < x + w) { Kit.roundRect(c, lx, y + h * 0.38, 12 + v * 110, 7, 3); c.fill(); }
    }
    c.fillStyle = '#8fd3ff';
    for (let k = 0; k < 9; k++) {
      const lx = (((k * 180 - G.scroll * 1.3) % 1620) + 1620) % 1620 - 200;
      if (lx > x - 140 && lx < x + w) { c.fillRect(lx, y + h * 0.72, 6 + v * 60, 3); }
    }
    if (G.platform > 0.01) {
      c.globalAlpha = G.platform;
      c.fillStyle = '#d9dee4'; c.fillRect(x, y, w, h);
      c.strokeStyle = '#bfc6ce'; c.lineWidth = 2;
      for (let gx = 0; gx < W; gx += 40) { c.beginPath(); c.moveTo(gx, y); c.lineTo(gx, y + h); c.stroke(); }
      for (let gy = y; gy < y + h; gy += 30) { c.beginPath(); c.moveTo(x, gy); c.lineTo(x + w, gy); c.stroke(); }
      c.fillStyle = '#4a5563';
      for (let gx = 20; gx < W; gx += 230) c.fillRect(gx, y, 10, h);
      const R = G.round;
      if (R) {
        c.fillStyle = '#1f3b70'; Kit.roundRect(c, 405, y + 30, 150, 44, 8); c.fill();
        c.fillStyle = R.line.color; c.beginPath(); c.arc(428, y + 52, 13, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fff'; c.font = `900 15px ${Kit.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(R.line.n, 428, y + 53);
        c.font = `900 20px ${Kit.FONT}`; c.fillText(R.station, 495, y + 53);
      }
      c.globalAlpha = 1;
    }
    c.restore();
  }

  function drawDoor(c, cx) {
    const x = cx - 52, y = 150, w = 104, h = BACK_FLOOR - 150;
    c.fillStyle = '#9aa3ad'; Kit.roundRect(c, x - 6, y - 6, w + 12, h + 6, 6); c.fill();
    drawOutside(c, x, y, w, h);
    const off = G.door * 46;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    for (const side of [-1, 1]) {
      const px = side < 0 ? x - off : cx + off;
      c.fillStyle = '#d3d9df'; c.fillRect(px, y, w / 2, h);
      c.strokeStyle = '#8a939c'; c.lineWidth = 2; c.strokeRect(px + 1, y + 1, w / 2 - 2, h - 2);
      c.fillStyle = '#2d3646'; Kit.roundRect(c, px + 9, y + 26, w / 2 - 18, 120, 6); c.fill();
      c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(px + 13, y + 30, 6, 110);
      c.fillStyle = '#ffd23f'; c.fillRect(px + 12, y + 170, w / 2 - 24, 8);
    }
    c.restore();
  }

  function drawBackground(c) {
    const R = G.round, line = R ? R.line : SUBWAY[1];
    c.fillStyle = '#e6eaee'; c.fillRect(-40, -40, W + 80, H + 80);
    // ceiling + lights
    c.fillStyle = '#d0d6dc'; c.fillRect(-40, -40, W + 80, 70);
    c.fillStyle = '#fffbe6';
    for (let x = 40; x < W; x += 230) { Kit.roundRect(c, x, 8, 170, 11, 5); c.fill(); }
    // ads
    const ads = R ? R.ads : ADS;
    const adX = [140, 610];
    for (let i = 0; i < 2; i++) {
      const ad = ads[i], ax = adX[i];
      c.fillStyle = '#fff'; Kit.roundRect(c, ax - 3, 79, 216, 70, 6); c.fill();
      c.fillStyle = ad.bg; Kit.roundRect(c, ax, 82, 210, 64, 4); c.fill();
      c.fillStyle = '#1b1b1b'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `900 19px ${Kit.FONT}`; c.fillText(ad.a, ax + 105, 105);
      c.font = `700 13px ${Kit.FONT}`; c.fillText(ad.b, ax + 105, 128);
    }
    // LED display
    c.fillStyle = '#3a3f47'; Kit.roundRect(c, 362, 38, 236, 54, 8); c.fill();
    c.fillStyle = '#0c0c0c'; Kit.roundRect(c, 368, 44, 224, 42, 5); c.fill();
    c.save(); c.beginPath(); c.rect(372, 46, 216, 38); c.clip();
    let txt = '즐거운 출퇴근 되세요';
    if (R) txt = (G.phase === 'brake' || G.phase === 'open' || G.phase === 'standoff' || G.phase === 'seated' || (G.phase === 'outcome' && G.trainV < 0.5))
      ? `이번 역은 ${R.station}역입니다. 내리실 문은 ${R.L <= 3 ? '왼쪽' : '오른쪽'}입니다.`
      : `다음 역은 ${R.station}역입니다.  The next station is ${R.station}.`;
    c.font = `800 20px ${Kit.FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    const tw = c.measureText(txt).width + 120;
    const sx = 588 - ((G.time * 85) % (tw + 216));
    c.fillStyle = '#ff7a1a'; c.fillText(txt, sx, 66);
    c.restore();
    c.fillStyle = line.color; c.beginPath(); c.arc(350, 65, 13, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff'; c.font = `900 14px ${Kit.FONT}`; c.textAlign = 'center'; c.fillText(line.n, 350, 66);
    // windows
    for (const [wx, ww] of WINDOWS) {
      c.fillStyle = '#b9c1c9'; Kit.roundRect(c, wx - 7, WIN_Y - 7, ww + 14, WIN_H + 14, 14); c.fill();
      c.save(); Kit.roundRect(c, wx, WIN_Y, ww, WIN_H, 10); c.clip();
      drawOutside(c, wx, WIN_Y, ww, WIN_H);
      c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.moveTo(wx + 20, WIN_Y); c.lineTo(wx + 60, WIN_Y); c.lineTo(wx + 10, WIN_Y + WIN_H); c.lineTo(wx - 30, WIN_Y + WIN_H); c.fill();
      c.restore();
    }
    // rail + idle straps
    c.fillStyle = '#c9cfd6'; c.fillRect(120, RAIL_Y - 4, 720, 8);
    c.fillStyle = '#9aa3ad'; c.fillRect(120, RAIL_Y + 3, 720, 2);
    const swing = G.lean * 0.8;
    c.strokeStyle = '#efe9da'; c.lineWidth = 5; c.lineCap = 'round';
    for (let x = 150; x < 830; x += 56) {
      const ex = x + Math.sin(swing) * 44, ey = RAIL_Y + 44;
      c.beginPath(); c.moveTo(x, RAIL_Y); c.lineTo(ex, ey); c.stroke();
      c.beginPath(); c.moveTo(ex - 9, ey); c.lineTo(ex + 9, ey); c.lineTo(ex, ey + 15); c.closePath(); c.stroke();
    }
    // wall, stripe
    c.fillStyle = '#f1f3f5'; c.fillRect(120, 306, 720, 120);
    c.fillStyle = line.color; c.fillRect(120, 308, 720, 8);
    // pink seat sticker
    c.fillStyle = '#ff7fb0'; Kit.roundRect(c, 728, 366, 104, 44, 8); c.fill();
    c.fillStyle = '#fff'; c.font = `900 14px ${Kit.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('임산부 배려석', 780, 381); c.font = `700 11px ${Kit.FONT}`; c.fillText('내일의 주인공을 위해', 780, 399);
    // seat backs + cushions
    c.fillStyle = '#2f5fa8'; Kit.roundRect(c, 128, 428, 704, 80, 14); c.fill();
    c.fillStyle = '#ff8fb8'; Kit.roundRect(c, 730, 428, 102, 80, 14); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 3;
    for (let i = 1; i < 7; i++) { c.beginPath(); c.moveTo(130 + i * 100, 436); c.lineTo(130 + i * 100, 500); c.stroke(); }
    c.fillStyle = '#244d8c'; Kit.roundRect(c, 128, 498, 704, 24, 10); c.fill();
    c.fillStyle = '#e8739f'; Kit.roundRect(c, 730, 498, 102, 24, 10); c.fill();
    c.fillStyle = '#8d96a0'; c.fillRect(128, 520, 704, BACK_FLOOR - 520);
    c.fillStyle = '#7a838d'; for (let x = 140; x < 830; x += 18) c.fillRect(x, 528, 8, 14);
    // partitions
    c.fillStyle = '#c3cad2';
    Kit.roundRect(c, 114, 330, 16, 194, 8); c.fill();
    Kit.roundRect(c, 830, 330, 16, 194, 8); c.fill();
    // floor
    c.fillStyle = '#aeb5bd'; c.fillRect(-40, BACK_FLOOR, W + 80, H - BACK_FLOOR + 40);
    c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 2;
    for (let y = BACK_FLOOR + 14; y < H + 20; y += 16) { c.beginPath(); c.moveTo(-40, y); c.lineTo(W + 40, y); c.stroke(); }
    c.fillStyle = 'rgba(255,127,176,.55)'; c.beginPath(); c.ellipse(780, BACK_FLOOR + 14, 44, 8, 0, 0, Math.PI * 2); c.fill();
    // doors
    drawDoor(c, DOOR_L); drawDoor(c, DOOR_R);
  }

  // accessories, drawn in person-local coords (unscaled)
  function drawAcc(c, a) {
    const tag = a.c.tag;
    const outline = (fn, color, lw) => { fn(); c.strokeStyle = '#fff'; c.lineWidth = lw + 7; c.stroke(); c.strokeStyle = color; c.lineWidth = lw; c.stroke(); };
    if (a.phone) {
      c.fillStyle = '#222'; Kit.roundRect(c, -10, -142, 20, 30, 4); c.fill();
      c.fillStyle = '#7fd3ff'; Kit.roundRect(c, -7, -139, 14, 22, 2); c.fill();
    }
    if (a.bag && a.pose === 'stand') {
      c.fillStyle = '#6d4c41'; Kit.roundRect(c, 26, -108, 30, 34, 6); c.fill();
    }
    if (tag === 'elderly') {
      if (a.c.bun) { c.fillStyle = a.c.hair; c.beginPath(); c.arc(0, -245, 11, 0, Math.PI * 2); c.fill(); }
      c.strokeStyle = '#333'; c.lineWidth = 2.5;
      c.beginPath(); c.arc(-10, -213, 7, 0, Math.PI * 2); c.moveTo(17, -213); c.arc(10, -213, 7, 0, Math.PI * 2); c.moveTo(-3, -213); c.lineTo(3, -213); c.stroke();
      if (a.pose === 'stand') {
        c.lineCap = 'round';
        outline(() => { c.beginPath(); c.moveTo(38, -95); c.lineTo(48, -2); c.moveTo(38, -95); c.quadraticCurveTo(36, -110, 26, -104); }, '#7a4a21', 6);
      }
    } else if (tag === 'pregnant') {
      c.beginPath(); c.ellipse(8, -114, 25, 27, 0, 0, Math.PI * 2);
      c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke(); c.fillStyle = Kit.shade(a.c.shirt, 0.08); c.fill();
      c.strokeStyle = '#ff4f9a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-16, -168); c.lineTo(-20, -152); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(-20, -146, 9, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ff4f9a'; c.beginPath(); c.arc(-20, -146, 7, 0, Math.PI * 2); c.fill();
    } else if (tag === 'crutches') {
      c.fillStyle = '#fff'; c.strokeStyle = '#999'; c.lineWidth = 2;
      Kit.roundRect(c, -25, -72, 24, 64, 7); c.fill(); c.stroke();
      if (a.pose === 'stand') {
        c.lineCap = 'round';
        outline(() => { c.beginPath(); c.moveTo(-42, -160); c.lineTo(-56, -2); c.moveTo(42, -160); c.lineTo(56, -2); c.moveTo(-50, -92); c.lineTo(-38, -92); c.moveTo(50, -92); c.lineTo(38, -92); }, '#9aa0a6', 6);
      }
    } else if (tag === 'ajumma') {
      c.fillStyle = a.c.hair;
      for (let k = 0; k <= 6; k++) { const an = Math.PI + (k / 6) * Math.PI; c.beginPath(); c.arc(Math.cos(an) * 26, -214 + Math.sin(an) * 24, 9, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#ff6fb5'; c.beginPath(); c.ellipse(12, -230, 30, 6, -0.1, 0, Math.PI * 2); c.fill();
      if (!G.bag || G.round.ajumma !== a) {
        c.strokeStyle = '#5a189a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-20, -172); c.lineTo(40, -122); c.stroke();
        c.fillStyle = '#7b2cbf'; Kit.roundRect(c, 26, -128, 36, 42, 8); c.fill();
      }
    } else if (tag === 'gray40') {
      c.fillStyle = '#ff3b3b'; c.fillRect(-27, -234, 54, 7);
      c.fillStyle = '#fff'; c.beginPath(); c.arc(-27, -207, 4, 0, Math.PI * 2); c.arc(27, -207, 4, 0, Math.PI * 2); c.fill();
      if (a.pose === 'stand') {
        c.fillStyle = '#222'; Kit.roundRect(c, 31, -116, 15, 28, 3); c.fill();
        c.fillStyle = '#00b4d8'; c.fillRect(31, -120, 15, 6);
      }
    } else if (tag === 'hiker') {
      c.fillStyle = '#2b2b2b'; c.beginPath(); c.arc(0, -222, 28, Math.PI, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(16, -222, 26, 5, 0, 0, Math.PI * 2); c.fill();
    }
  }

  function armsFor(a) {
    if (a.armsOverride) return a.armsOverride;
    if (a.pose === 'sit') return a.phone || a.bag ? 'holding' : 'down';
    if (a.move || a.d < 0.6 || !a.hold) return 'down';
    return 'up';
  }

  function syncPo(a) {
    const po = a.po;
    po.mood = a.zzz ? 'annoyed' : a.mood; po.lookX = a.lookX; po.flip = a.flip; po.arms = armsFor(a);
    return po;
  }

  function headTop(a) {
    if (a.pose === 'sit') return { x: a.x, y: SEAT_Y - 115 };
    const s = scaleAt(a.d);
    return { x: a.x, y: feetAt(a.d) - 250 * s };
  }

  function drawSeated(c, a) {
    const s = SB, bob = Math.sin(G.time * 9 + a.x) * G.trainV * 0.7, hipY = SEAT_Y + bob;
    const x = a.x + G.lean * 6, sq = a.squash * 0.08;
    c.save();
    c.beginPath(); c.rect(x - 90, -40, 180, hipY + 39); c.clip();
    c.translate(x, hipY); c.scale(1 + sq, 1 - sq); c.translate(-x, -hipY);
    const po = syncPo(a); po.x = x; po.y = hipY + 88 * s; po.scale = s; po.walk = 0;
    Kit.drawPerson(c, po);
    c.restore();
    // lap + shins
    c.lineCap = 'round';
    for (const pass of [0, 1]) {
      const col = pass ? a.c.pants : '#fff', k = pass ? 0 : 7;
      c.strokeStyle = col; c.lineWidth = 15 + k * 2;
      c.beginPath(); c.moveTo(x - 10, hipY + 4); c.lineTo(x - 11, BACK_FLOOR - 7); c.moveTo(x + 10, hipY + 4); c.lineTo(x + 11, BACK_FLOOR - 7); c.stroke();
      c.fillStyle = col;
      Kit.roundRect(c, x - 25 - k, hipY - 8 - k, 50 + k * 2, 16 + k * 2, 8); c.fill();
      c.fillStyle = pass ? '#222' : '#fff';
      c.beginPath(); c.ellipse(x - 12, BACK_FLOOR - 4, 11 + k, 6 + k, 0, 0, Math.PI * 2); c.ellipse(x + 12, BACK_FLOOR - 4, 11 + k, 6 + k, 0, 0, Math.PI * 2); c.fill();
    }
    if (a.bag) {
      c.fillStyle = '#fff'; Kit.roundRect(c, x - 26, hipY - 40, 52, 38, 8); c.fill();
      c.fillStyle = '#6d4c41'; Kit.roundRect(c, x - 22, hipY - 36, 44, 32, 6); c.fill();
      c.fillStyle = '#ffd23f'; c.fillRect(x - 22, hipY - 26, 44, 3);
    }
  }

  function drawStanding(c, a) {
    const s = scaleAt(a.d), fy = feetAt(a.d);
    const lean = G.lean * (a.d < 0.5 ? 0.5 : armsFor(a) === 'up' ? 0.7 : 1.1);
    const po = syncPo(a);
    if (po.arms === 'up') {
      const cs = Math.cos(lean), sn = Math.sin(lean);
      c.strokeStyle = '#efe9da'; c.lineWidth = 5; c.lineCap = 'round';
      for (const side of [-1, 1]) {
        const lx = side * 50 * s, ly = -250 * s;
        const hx = a.x + lx * cs - ly * sn, hy = fy + lx * sn + ly * cs;
        c.beginPath(); c.moveTo(hx, RAIL_Y); c.lineTo(hx, hy - 10); c.stroke();
        c.beginPath(); c.moveTo(hx - 10, hy - 10); c.lineTo(hx + 10, hy - 10); c.lineTo(hx, hy + 6); c.closePath(); c.stroke();
      }
    }
    const sq = a.squash * 0.08;
    c.save();
    c.translate(a.x, fy); c.rotate(lean); c.scale(1 - sq, 1 + sq);
    po.x = 0; po.y = 0; po.scale = s; po.walk = a.move ? a.walk : 0;
    Kit.drawPerson(c, po);
    c.restore();
  }

  function drawMarks(c, a) {
    const h = headTop(a);
    if (a.zzz) {
      c.fillStyle = '#4a5ea8'; c.font = `900 ${14 + (G.time * 2 % 1) * 6}px ${Kit.FONT}`; c.textAlign = 'center';
      c.fillText('z Z', h.x + 26, h.y + 4 - (G.time * 8 % 8));
    }
    if (a.lookUp > 0 && a.pose === 'sit') {
      const dir = Math.sign(W / 2 - a.x) || 1;
      c.save(); c.setLineDash([4, 5]); c.strokeStyle = 'rgba(30,30,30,.45)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(h.x + dir * 12, h.y + 18); c.lineTo(h.x + dir * 46, h.y - 34); c.stroke(); c.restore();
    }
    if (a.anger) { c.font = `22px ${Kit.FONT}`; c.textAlign = 'center'; c.fillText('💢', h.x + 24, h.y + 8); }
    if (a.heart) { c.font = `20px ${Kit.FONT}`; c.textAlign = 'center'; c.fillText('💕', h.x - 22, h.y + 2 - Math.sin(G.time * 4) * 3); }
    if (a.isPlayer) {
      const y = h.y - 8 + Math.sin(G.time * 5) * 2;
      c.fillStyle = '#ffcc33'; c.strokeStyle = '#1b1b1b'; c.lineWidth = 2.5;
      Kit.roundRect(c, h.x - 17, y - 26, 34, 22, 8); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(h.x - 6, y - 4); c.lineTo(h.x, y + 4); c.lineTo(h.x + 6, y - 4); c.fill(); c.stroke();
      c.fillStyle = '#1b1b1b'; c.font = `900 14px ${Kit.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('나', h.x, y - 15);
    }
    c.textBaseline = 'alphabetic';
  }

  function drawBag(c) {
    const b = G.bag;
    if (!b) return;
    const p = Math.min(1, b.t / b.T);
    const x = lerp(b.x0, b.x1, p), y = lerp(b.y0, b.y1, p) - Math.sin(p * Math.PI) * 120;
    c.save(); c.translate(x, y); if (!b.landed) c.rotate(p * 9);
    c.fillStyle = '#fff'; Kit.roundRect(c, -22, -20, 44, 40, 9); c.fill();
    c.fillStyle = '#7b2cbf'; Kit.roundRect(c, -18, -16, 36, 32, 7); c.fill();
    c.strokeStyle = '#5a189a'; c.lineWidth = 3; c.beginPath(); c.arc(0, -16, 10, Math.PI, 0); c.stroke();
    c.restore();
  }

  const byDepth = (a, b) => (a.pose === 'sit' ? -1 : a.d) - (b.pose === 'sit' ? -1 : b.d);

  function drawButtons(c) {
    const n = G.buttons.length;
    if (!n) return;
    const bw = 230, bh = 58, gap = 24, total = n * bw + (n - 1) * gap;
    let x = W / 2 - total / 2;
    const pulse = 1 + Math.sin(G.time * 8) * 0.02;
    for (const b of G.buttons) {
      b.x = x; b.y = 214; b.w = bw; b.h = bh;
      c.save(); c.translate(x + bw / 2, 214 + bh / 2); c.scale(pulse, pulse);
      c.fillStyle = '#1b1b1b'; Kit.roundRect(c, -bw / 2, -bh / 2 + 5, bw, bh, 14); c.fill();
      c.fillStyle = b.color; c.strokeStyle = '#1b1b1b'; c.lineWidth = 3;
      Kit.roundRect(c, -bw / 2, -bh / 2, bw, bh, 14); c.fill(); c.stroke();
      c.fillStyle = '#1b1b1b'; c.font = `900 22px ${Kit.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(b.label, 0, 1);
      c.restore();
      x += bw + gap;
    }
    if (G.timer) {
      const p = clamp(1 - (G.rt - G.timer.t0) / G.timer.dur, 0, 1);
      c.fillStyle = 'rgba(0,0,0,.55)'; Kit.roundRect(c, W / 2 - 200, 284, 400, 12, 6); c.fill();
      c.fillStyle = p < 0.35 ? '#e63946' : '#ffd23f'; Kit.roundRect(c, W / 2 - 198, 286, 396 * p, 8, 4); c.fill();
    }
  }

  function drawHUD(c) {
    if (!G.round || G.phase === 'title') return;
    c.fillStyle = 'rgba(27,27,27,.82)'; Kit.roundRect(c, 12, 40, 150, 30, 15); c.fill();
    c.fillStyle = '#fff'; c.font = `900 15px ${Kit.FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(`🚇 정거장 ${Math.min(G.roundIdx + 1, 7)} / ${G.plan.length || 7}`, 24, 56);
    const n = G.plan.length || 7;
    for (let i = 0; i < n; i++) {
      const r = G.results[i], x = W - 26 - (n - 1 - i) * 22, y = 56;
      c.fillStyle = r ? (r.ok ? '#2a9d8f' : '#e63946') : 'rgba(27,27,27,.35)';
      c.beginPath(); c.arc(x, y, 8, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    }
  }

  function drawCaption(c) {
    const cap = G.cap;
    if (!cap) return;
    const t = Math.min(1, (G.time - cap.t0) / 0.35);
    const sc = ease.outBack(t);
    c.save(); c.translate(W / 2, 250); c.scale(sc, sc);
    Kit.caption(c, cap.text, 0, 0, { size: 50, color: cap.color });
    if (cap.sub) Kit.caption(c, cap.sub, 0, 50, { size: 24, color: '#1b1b1b' });
    c.restore();
  }

  function draw() {
    const c = ctx;
    c.save();
    c.translate(W / 2 + G.camX, H / 2); c.rotate(G.camRot); c.translate(-W / 2, -H / 2);
    drawBackground(c);
    G.actors.sort(byDepth);
    for (const a of G.actors) { if (a.pose === 'sit') drawSeated(c, a); else drawStanding(c, a); }
    drawBag(c);
    for (const a of G.actors) drawMarks(c, a);
    for (const a of G.actors) {
      if (!a.say) continue;
      const h = headTop(a);
      Kit.bubble(c, clamp(h.x, 60, W - 60), h.y - 4, a.say.text, { size: 16 });
    }
    c.restore();
    drawHUD(c);
    drawButtons(c);
    drawCaption(c);
  }

  // ---------- results ----------
  const LEVELS = [
    [0, '화석', '지하철이 뭔지 방금 알게 된 원시 눈치'],
    [2, '눈치 원시인', '손잡이와 깊은 우정을 쌓았습니다'],
    [3, '눈치 견습생', '가끔 앉고, 자주 째려봄 당함'],
    [4, '출퇴근 중수', '아침 8시 2호선에서 살아남을 수 있음'],
    [5, '2호선 고인물', '내릴 사람 엉덩이 들썩임까지 읽는 자'],
    [6, '눈치 9단', '할머니들이 손주 삼고 싶어 함'],
    [7, '지하철 눈치의 신', '서울교통공사에서 스카우트 제의 옴'],
  ];
  async function showResults() {
    G.phase = 'result'; G.buttons = []; G.timer = null; G.cap = null;
    const ok = G.results.filter((r) => r.ok).length;
    const seated = G.results.filter((r) => r.seated).length;
    const stood = G.results.length - seated;
    const glares = G.results.filter((r) => GLARE_KINDS.has(r.kind)).length;
    const praises = G.results.filter((r) => PRAISE_KINDS.has(r.kind)).length;
    let lv = LEVELS[0];
    for (const l of LEVELS) if (ok >= l[0]) lv = l;
    const n = G.results.length;
    const tail = stood === n ? `${n}정거장 내내 서서 감` : seated === n ? `${n}정거장 내내 앉아서 감 (양심?)` : `${n}정거장 중 ${stood}정거장 서서 감`;
    await Kit.resultScreen(stage, {
      headline: `지하철 눈치 레벨: ${lv[1]}`,
      sub: `${lv[2]}\n${tail}`,
      stats: [
        { label: '눈치 성공', value: `${ok}/${n}` },
        { label: '앉아서 간 정거장', value: seated },
        { label: '받은 눈총', value: glares },
        { label: '들은 "착하네~"', value: praises },
      ],
      shareText: `지하철 눈치 레벨: ${lv[1]} · ${tail} 🚇`,
    });
    startGame();
  }

  function startGame() {
    G.results = []; G.roundIdx = 0;
    G.plan = ['normal', ...shuffle(['fake', 'yield', 'ajumma', 'standoff', 'giveup', 'pink'])];
    setupRound(G.plan[0]);
  }

  // ---------- boot ----------
  Kit.loop(update, draw);
  setupRound('normal');
  G.events = []; G.phase = 'title'; G.cap = null;
  Kit.titleScreen(stage, {
    hook: '저 내려요…?',
    title: '지하철 빈자리 눈치싸움',
    desc: '앉은 사람의 "내릴 각"을 읽고, 자리가 나면 그 <b>자리를 클릭</b>해서 앉으세요.\n근데… 앉으면 안 되는 순간도 있습니다. (스페이스바도 됨)',
    button: '탑승하기',
  }).then(startGame);
})();

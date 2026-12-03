// 나무에 걸린 셔틀콕 — drag back & release to throw stuff at a tree. The tree keeps everything.
(() => {
  const { W, clamp, lerp, rand, randInt, pick, shuffle, ease } = Kit;

  // ---------- cast (photo cutouts can be dropped in via `images`) ----------
  const CAST = [
    { id: 'me', name: '나 (아저씨)', skin: '#f1c7a1', shirt: '#dfe3e8', pants: '#5b6b7f', hair: '#2a1d15', scale: 0.88, images: null },
    { id: 'kid', name: '셔틀콕 주인 꼬마', skin: '#f6d2b3', shirt: '#ff8fab', pants: '#3d5a80', hair: '#2a1d15', longHair: true, scale: 0.6, slot: 770, bOff: 0, images: null },
    { id: 'friend', name: '꼬마 친구', skin: '#eec39a', shirt: '#ffd23f', pants: '#264653', hair: '#3b2416', scale: 0.58, slot: 845, bOff: 70, images: null },
    { id: 'mom', name: '꼬마 엄마', skin: '#f3cfb0', shirt: '#9b5de5', pants: '#22223b', hair: '#4a2c1d', longHair: true, scale: 0.86, slot: 912, bOff: 0, images: null },
    { id: 'kid3', name: '구경 온 형', skin: '#e8b88f', shirt: '#06d6a0', pants: '#1d3557', hair: '#1b1b1b', scale: 0.68, slot: 700, bOff: 40, images: null },
    { id: 'guard', name: '경비 아저씨', skin: '#e2b48c', shirt: '#5c677d', pants: '#33415c', hair: '#8d8d8d', scale: 0.88, slot: 632, bOff: 10, images: null },
  ];
  const castOf = (id) => CAST.find((c) => c.id === id);

  // ---------- throwables ----------
  // stick: chance to get caught when it hits a branch inside the leaves. mass: knock power multiplier.
  const ITEMS = {
    slipper: { name: '슬리퍼', r: 13, stick: 0.8, e: 0.3, mass: 0.9, spin: 9 },
    racket: { name: '배드민턴 라켓', r: 17, stick: 0.92, e: 0.25, mass: 0.9, spin: 12 },
    bottle: { name: '생수병', r: 12, stick: 0.5, e: 0.45, mass: 1.15, spin: 10 },
    ball: { name: '축구공', r: 17, stick: 0.2, e: 0.7, mass: 1.5, spin: 6 },
    phone: { name: '핸드폰', r: 11, stick: 0.6, e: 0.3, mass: 1.0, spin: 14 },
    umbrella: { name: '엄마 양산', r: 18, stick: 0.95, e: 0.2, mass: 1.0, spin: 8 },
    broom: { name: '경비실 빗자루', r: 19, stick: 0.9, e: 0.2, mass: 1.3, spin: 7 },
    tumbler: { name: '텀블러', r: 12, stick: 0.5, e: 0.4, mass: 1.2, spin: 10 },
    shuttle: { name: '셔틀콕', r: 9, stick: 0, e: 0.2, mass: 0.3, spin: 3 },
  };

  // band: y-range (stage px) where this round's shuttle lands. wind: [min, max].
  const ROUNDS = [
    { title: '첫 번째 셔틀콕', ammo: ['bottle', 'racket'], band: [300, 380], wind: [0, 0], join: null },
    { title: '친구 등장', ammo: ['racket', 'ball'], band: [235, 320], wind: [-1, 1], join: 'friend' },
    { title: '엄마 등장', ammo: ['phone', 'bottle'], band: [185, 265], wind: [-2, 2], join: 'mom' },
    { title: '구경꾼 증가', ammo: ['umbrella', 'ball'], band: [140, 215], wind: [-2, 3], join: 'kid3' },
    { title: '경비 아저씨 출동', ammo: ['broom', 'phone'], band: [100, 175], wind: [-3, 3], join: 'guard' },
    { title: '해 질 녘, 마지막 셔틀콕', ammo: ['tumbler', 'ball', 'phone'], band: [60, 140], wind: [-4, 4], join: null, dusk: true },
  ];

  const LINES = {
    ask: ['아저씨… 셔틀콕 좀 꺼내주세요', '저기요… 키 크시잖아요', '아저씨 어른이니까 할 수 있죠?', '(말없이 쳐다봄)', '아저씨 저거 좀…', '아저씨 팔 길어 보여요', '한 번만요… 제발요'],
    oops: ['아…!', '앗', '어어어', '아 또…', '헉'],
    stuck: ['그것도 걸렸어요', '나무가 다 가져가요', '아저씨… 그것도요?', '와 하나 더 늘었다', '나무가 배고팠나봐요', '이제 셔틀콕이 안 외롭겠네요', '저거 이제 나무 거예요', '아저씨 물건 진열하세요?', '나무가 점점 무거워져요', '셔틀콕 꺼내려다 이사 오셨어요?', '…아저씨 거기 왜 던졌어요'],
    stuckItem: {
      slipper: ['아저씨 신발도 걸렸어요', '슬리퍼가 셔틀콕 옆에 앉았어요', '아저씨 이제 한 발로 서 계세요', '슬리퍼 나무에서 쉬고 있어요'],
      racket: ['라켓도 걸렸어요… 그거 제 거예요', '이제 칠 것도 없어요', '나무가 배드민턴 치려나봐요', '라켓이랑 셔틀콕 같이 있네요'],
      bottle: ['물병도 올라갔어요', '나무 목마르대요?', '생수가 나무에 열렸어요'],
      ball: ['공이 나무에 걸리는 건 처음 봐요', '축구공이요?? 어떻게요??', '공은 굴러야 하는데…'],
      phone: ['아저씨 폰 나무에서 울려요', '카톡 왔어요… 나무에서', '나무가 전화 받는대요', '아저씨 폰 거기 두고 가세요?'],
      umbrella: ['엄마 양산…', '양산 펴졌으면 대박이었는데', '나무가 햇빛 가리네요'],
      broom: ['경비실 빗자루가…', '나무 청소 하세요?', '빗자루가 날아갔어요'],
      tumbler: ['텀블러… 환경 지키셨네요', '나무에 카페 생겼어요'],
    },
    miss: ['…나무는 저쪽이에요', '아까보다 멀어졌어요', '힘 조절 좀…', '셔틀콕 아직 저기 있어요', '그냥 바닥에 던지신 거예요?', '바람 탓 하셔도 돼요', '하… 아니에요', '위로 던지셔야 돼요 아저씨', '방금 뭐 하신 거예요?', '나무 근처도 안 갔어요'],
    hit: ['아야!', '왜 저를 맞춰요?!', '제가 셔틀콕이에요?', '머리 말고 나무요!!', '엄마!!! 이 아저씨가!!', '저 지금 피했는데 따라왔어요', '이거 학교폭력이에요', '나무는 위에 있어요!!'],
    hitMom: ['지금 저 맞추셨어요?', '…네?', '어른이 왜 이래요 진짜', '관리사무소 어디예요?'],
    hitGuard: ['어허! 사람을 맞추면 어떡해요!', '경비실로 좀 오세요', '어허… 어허……', 'CCTV 다 찍혀요'],
    laugh: ['ㅋㅋㅋㅋㅋ', '또 걸렸대ㅋㅋ', '나무 꾸미기 하세요?', '크리스마스 트리 같아요ㅋㅋ', '아저씨 진짜 못해요ㅋㅋ', '엄마한테 말해야지ㅋㅋ', '다음엔 뭐 던져요?ㅋㅋ', '나무 레벨업ㅋㅋ'],
    laughBare: ['아저씨 맨발이에요ㅋㅋ', '신발 다 나무에 있어ㅋㅋ', '아저씨 발 시렵겠다ㅋㅋ'],
    mom: ['…', '(조용히 쳐다봄)', '저기요…', '다 큰 어른이…', '얘, 그냥 새로 사줄게 가자', '(사진 찍는 중)'],
    guard: ['나무에 뭘 이렇게 걸어놨어요?', '이거 민원 들어와요', '사다리는 다음 주에 와요', '어허… 어허…', '이거 다 누구 거예요?', '나무 아파요 아저씨'],
    falling: ['떨어진다!!', '오오오오', '어어 온다!', '제발 제발', '와아아'],
    reStuck: ['아 다시 걸렸다!!', '한 칸 내려왔어요!', '조금만 더요!!', '나무가 다시 잡았어요', '아까워!!!'],
    success: ['감사합니다!', '감사합니다!!', '와 아저씨 최고!', '우와 감사합니다!'],
    successStuff: ['근데 아저씨 {item}…', '{item} 아직 나무에 있어요', '아저씨 {item} 두고 가세요?', '나무가 {item} 가졌어요', '안녕히 계세요~ ({item} 빼고)'],
    successMom: ['어머 감사합니다~', '고맙습니다. (근데 저건…)'],
    successGuard: ['나무에 있는 건 직접 치우세요', '사다리 필요하면 경비실로…'],
    roundFail: ['…그냥 새로 살게요', '괜찮아요… 원래 거기 살아요', '셔틀콕 이제 나무 거예요', '엄마한테 혼나겠다…', '아저씨 이제 집에 가세요', '내일 아빠 데려올게요', '그거 할머니가 사준 거예요', '저 이제 배드민턴 안 칠래요', '나무가 이겼어요'],
    overdo: ['…셔틀콕 102동으로 갔어요', '너무 세게 치셨어요', '홈런인데 셔틀콕이 없어요', '3층 베란다에 들어갔어요… 모르는 집이에요', '셔틀콕 우주로 갔어요', '구하긴 했는데… 어디로요?', '아 그건 너무 셌다', '아저씨 야구하세요?'],
    me: ['잠깐, 이번엔 진짜야', '어… 그게 왜…', '방금 건 연습', '바람 때문이야', '나무가 잡았어', '이거 원래 어려운 거야', '…'],
    join: {
      friend: ['야 또 걸렸어?', '뭐야 뭐야'],
      mom: ['무슨 일이야? …(쳐다봄)', '저 아저씨는 누구니?'],
      kid3: ['뭐야 구경하자ㅋㅋ', '나무에 뭐가 저렇게 많아?'],
      guard: ['거기 뭐 하는 거예요?', '나무에 민원 들어왔어요'],
    },
  };

  // ---------- constants ----------
  const GROUND = 556;
  const G = 900;
  const WIND_AX = 40;
  const ME_X = 100;
  const HAND = { x: 144, y: 334 };
  const MAXD = 160, VMAX = 1100;
  const TREE_X = 520;
  const OVERDO_POWER = 850;
  const LEAF = ['#3f8f3a', '#4e9d42', '#5aa84a', '#367f35'];
  const LEAF_DUSK = ['#2c5e3a', '#356b40', '#3d7748', '#27553a'];

  // ---------- stage ----------
  const stage = Kit.createStage();
  const { ctx } = stage;
  const ptr = Kit.pointer(stage);

  let S = null;
  let endResolve = null;

  // ---------- tree ----------
  function addSeg(x1, y1, x2, y2, w, depth, parent) {
    const i = S.segs.length;
    S.segs.push({ x1, y1, x2, y2, w, depth, parent, kids: [], shake: 0 });
    if (parent >= 0) S.segs[parent].kids.push(i);
    return i;
  }
  function grow(x, y, ang, len, w, depth, parent) {
    const x2 = clamp(x + Math.cos(ang) * len, 300, 760);
    const y2 = Math.max(48, y + Math.sin(ang) * len);
    const i = addSeg(x, y, x2, y2, w, depth, parent);
    if (depth < 3) {
      const n = depth === 1 ? 2 : randInt(2, 3);
      for (let k = 0; k < n; k++) {
        const off = n === 3 && k === 2 ? rand(-0.1, 0.1) : (k === 0 ? -1 : 1) * rand(0.3, 0.6);
        let a = ang + off;
        if (Math.sin(a) > 0.25) a = ang; // no droopy branches
        grow(x2, y2, a, len * rand(0.62, 0.78), w * 0.62, depth + 1, i);
      }
    }
  }
  function buildTree() {
    S.segs = []; S.blobs = [];
    const topX = TREE_X + rand(-10, 10), topY = GROUND - 205;
    addSeg(TREE_X, GROUND, topX, topY, 30, 0, -1);
    const deg = Math.PI / 180;
    for (const a of [-145, -95, -40]) grow(topX, topY, (a + rand(-10, 10)) * deg, rand(115, 140), 16, 1, 0);
    // low side branch toward the player (the first, easy shuttle lives around here)
    const ly = GROUND - 140;
    grow(lerp(TREE_X, topX, 140 / 205), ly, (-150 + rand(-8, 8)) * deg, rand(95, 110), 11, 1, 0);
    S.segs.forEach((s, i) => {
      if (s.depth < 1) return;
      S.blobs.push({ x: s.x2 + rand(-6, 6), y: s.y2 + rand(-6, 6), r: rand(28, 40) - s.depth * 2, seg: i, c: randInt(0, 3) });
      if (s.depth >= 2) S.blobs.push({ x: (s.x1 + s.x2) / 2, y: (s.y1 + s.y2) / 2, r: rand(22, 32), seg: i, c: randInt(0, 3) });
    });
    S.blobs.push({ x: topX, y: topY - 40, r: 46, seg: 0, c: 0 });
    S.blobs.sort((a, b) => b.r - a.r);
  }
  function inCanopy(x, y, k = 0.6) {
    for (const b of S.blobs) { const dx = x - b.x, dy = y - b.y; if (dx * dx + dy * dy < b.r * b.r * k) return true; }
    return false;
  }
  const segOff = (i) => (i < 0 ? 0 : Math.sin(S.time * 32 + i * 1.3) * S.segs[i].shake);
  function shakeBranch(i, power) {
    const amt = Math.min(7, power / 110);
    const bump = (j, a) => { S.segs[j].shake = Math.max(S.segs[j].shake, a); };
    bump(i, amt);
    const down = (j, a) => { for (const k of S.segs[j].kids) { bump(k, a); down(k, a * 0.85); } };
    down(i, amt * 0.9);
    let p = S.segs[i].parent, a = amt * 0.5;
    while (p >= 0) { bump(p, a); a *= 0.5; p = S.segs[p].parent; }
  }
  function nearestSeg(x, y) {
    let best = 0, bd = 1e9;
    S.segs.forEach((s, i) => {
      const ex = s.x2 - s.x1, ey = s.y2 - s.y1;
      const t = clamp(((x - s.x1) * ex + (y - s.y1) * ey) / (ex * ex + ey * ey), 0, 1);
      const dx = x - (s.x1 + ex * t), dy = y - (s.y1 + ey * t), d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    });
    return best;
  }
  function touchedSeg(x, y, r) {
    for (let i = 0; i < S.segs.length; i++) {
      const s = S.segs[i];
      const ex = s.x2 - s.x1, ey = s.y2 - s.y1;
      const t = clamp(((x - s.x1) * ex + (y - s.y1) * ey) / (ex * ex + ey * ey), 0, 1);
      const dx = x - (s.x1 + ex * t), dy = y - (s.y1 + ey * t), rr = r + s.w / 2;
      if (dx * dx + dy * dy < rr * rr) return i;
    }
    return -1;
  }
  // Circle vs every branch segment; reflects velocity and reports impacts.
  function collideSegs(b, onHit) {
    for (let i = 0; i < S.segs.length; i++) {
      const s = S.segs[i];
      const ex = s.x2 - s.x1, ey = s.y2 - s.y1;
      const t = clamp(((b.x - s.x1) * ex + (b.y - s.y1) * ey) / (ex * ex + ey * ey), 0, 1);
      const cx = s.x1 + ex * t, cy = s.y1 + ey * t;
      const dx = b.x - cx, dy = b.y - cy, d2 = dx * dx + dy * dy, rr = b.r + s.w / 2;
      if (d2 >= rr * rr) continue;
      const d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d;
      b.x = cx + nx * rr; b.y = cy + ny * rr;
      const vn = b.vx * nx + b.vy * ny;
      if (vn < 0) {
        b.vx -= (1 + b.e) * vn * nx; b.vy -= (1 + b.e) * vn * ny;
        b.vx *= 0.85; b.vy *= 0.85;
        onHit(i, -vn, cx, cy);
        if (b.state !== 'fly' && b.state !== 'fall') return;
      }
    }
  }

  // ---------- particles (fixed pool) ----------
  const leaves = Array.from({ length: 160 }, () => ({ on: false, x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0, life: 0, c: 0 }));
  function spawnLeaves(x, y, n) {
    for (const p of leaves) {
      if (n <= 0) break;
      if (p.on) continue;
      p.on = true; p.x = x + rand(-14, 14); p.y = y + rand(-14, 14);
      p.vx = rand(-120, 120); p.vy = rand(-160, 20); p.rot = rand(0, 6); p.vr = rand(-8, 8); p.life = rand(1.5, 3); p.c = randInt(0, 3);
      n--;
    }
  }
  function updateLeaves(dt) {
    for (const p of leaves) {
      if (!p.on) continue;
      p.life -= dt;
      p.vy += 220 * dt; p.vy = Math.min(p.vy, 70);
      p.vx += (S.wind * 30 - p.vx) * 1.5 * dt + Math.sin(S.time * 5 + p.rot) * 60 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.y > GROUND) { p.y = GROUND; p.vx = 0; p.vy = 0; p.vr = 0; }
      if (p.life <= 0) p.on = false;
    }
  }

  // ---------- NPCs / speech ----------
  function makeNpc(id, enter) {
    const c = castOf(id);
    return { c, id, x: enter ? W + 60 : c.slot, tx: c.slot, scale: c.scale, mood: 'neutral', arms: 'down', walk: 0, text: '', bt: 0, bOff: c.bOff || 0 };
  }
  const npc = (id) => S.npcs.find((n) => n.id === id);
  function say(who, text, dur = 2.4) {
    if (!who) return;
    who.text = text; who.bt = dur;
  }
  function later(t, fn) { S.timers.push({ t, fn }); }
  function setMood(who, mood, arms) { if (!who) return; who.mood = mood; if (arms) who.arms = arms; }

  // One random bystander comments, in character.
  function bystander(delay = 0.8) {
    const others = S.npcs.filter((n) => n.id !== 'kid' && n.x < W);
    if (!others.length) return;
    const n = pick(others);
    later(delay, () => {
      if (n.id === 'mom') { setMood(n, 'annoyed', 'crossed'); say(n, pick(LINES.mom)); }
      else if (n.id === 'guard') { setMood(n, 'annoyed', 'hips'); say(n, pick(LINES.guard)); }
      else { setMood(n, 'happy', 'point'); say(n, wornSlippers() === 0 && Math.random() < 0.5 ? pick(LINES.laughBare) : pick(LINES.laugh)); }
    });
  }
  function caption(text, color = '#e63946', size = 44) { S.cap = { text, color, size, t: 0 }; }

  // ---------- game state ----------
  function newGame(start) {
    S = {
      state: start ? 'intro' : 'title', t: 0, time: 0, round: -1,
      saved: 0, overdo: 0, throws: 0, cracked: 0, hitsNpc: 0, bonus: 0, thrownRound: 0,
      segs: [], blobs: [], stuck: [], bodies: [], npcs: [makeNpc('kid', false)], ammo: [],
      me: { c: castOf('me'), x: ME_X, mood: 'neutral', arms: 'down', text: '', bt: 0, bOff: 0, scale: castOf('me').scale, pointT: 0 },
      shuttle: null, wind: 0, dusk: false, cap: null, aim: null, timers: [], settleT: 0, reStuck: false, fails: 0,
    };
    for (const p of leaves) p.on = false;
    buildTree();
    if (start) nextRound();
  }

  const slippersInTree = () => S.stuck.filter((s) => s.type === 'slipper').length;
  const wornSlippers = () => S.ammo.filter((t) => t === 'slipper').length;

  function pickShuttleSpot(band) {
    const cands = [];
    S.segs.forEach((s, i) => {
      if (s.depth < 1) return;
      for (const t of [0.55, 0.75, 0.95]) {
        const x = lerp(s.x1, s.x2, t), y = lerp(s.y1, s.y2, t) - s.w / 2 - 7;
        if (x < 330 || x > 740) continue;
        if (S.stuck.some((o) => Math.hypot(o.x - x, o.y - y) < 30)) continue;
        cands.push({ x, y, seg: i, d: y < band[0] ? band[0] - y : y > band[1] ? y - band[1] : 0 });
      }
    });
    const inBand = cands.filter((c) => c.d === 0);
    if (inBand.length) return pick(inBand);
    cands.sort((a, b) => a.d - b.d);
    return cands[0];
  }

  function nextRound() {
    S.round++;
    if (S.round >= ROUNDS.length) { endGame(); return; }
    const R = ROUNDS[S.round];
    // an unrescued shuttle stays in the tree as decoration
    if (S.shuttle && S.shuttle.state === 'stuck') S.stuck.push({ type: 'shuttle', x: S.shuttle.x, y: S.shuttle.y, rot: S.shuttle.rot, seg: S.shuttle.seg, r: 9, mine: false });
    S.bodies.length = 0;
    S.wind = randInt(R.wind[0], R.wind[1]);
    S.dusk = !!R.dusk;
    S.ammo = shuffle(R.ammo);
    for (let i = 0; i < 2 - slippersInTree(); i++) S.ammo.push('slipper');
    S.fails = 0; S.thrownRound = 0; S.reStuck = false; S.settleT = 0; S.aim = null;
    if (R.join) S.npcs.push(makeNpc(R.join, true));
    for (const n of S.npcs) {
      n.bt = 0;
      if (n.id === 'mom') setMood(n, 'neutral', 'crossed');
      else if (n.id === 'guard') setMood(n, 'neutral', 'hips');
      else setMood(n, 'neutral', n.id === 'kid' ? 'holding' : 'down');
    }
    S.me.mood = 'neutral'; S.me.bt = 0;
    const spot = pickShuttleSpot(R.band);
    S.shuttle = { x: 0, y: 0, vx: 0, vy: 0, r: 8, e: 0.2, rot: 0, state: 'intro', seg: spot.seg, to: spot, fallT: 0, lastSeg: -1 };
    S.state = 'intro'; S.t = 0;
    caption(`${S.round + 1}라운드 · ${R.title}`, '#1b1b1b', 34);
    if (R.join) later(0.5, () => say(npc(R.join), pick(LINES.join[R.join])));
    if (S.round === ROUNDS.length - 1) later(0.4, () => say(npc('kid'), '마지막 셔틀콕이에요… 진짜로요'));
  }

  function endGame() {
    S.state = 'done';
    setTimeout(() => endResolve && endResolve(), 600);
  }

  // ---------- throwing ----------
  function launchVel(a) {
    let dx = a.x - a.sx, dy = a.y - a.sy;
    const len = Math.hypot(dx, dy);
    if (len > MAXD) { dx *= MAXD / len; dy *= MAXD / len; }
    return { px: dx, py: dy, len: Math.min(len, MAXD), vx: -dx / MAXD * VMAX, vy: -dy / MAXD * VMAX };
  }
  function makeBody(type, x, y, vx, vy, thrown, mine) {
    const it = ITEMS[type];
    return { type, x, y, vx, vy, r: it.r, e: it.e, rot: rand(0, 6), spin: it.spin * (Math.random() < 0.5 ? -1 : 1), state: 'fly', thrown, mine, age: 0, hitCd: 0, inC: false, hitNpc: false, cracked: false, bounced: false };
  }
  function throwItem(a) {
    const v = launchVel(a);
    if (v.len < 25) return;
    const type = S.ammo.shift();
    S.bodies.push(makeBody(type, HAND.x, HAND.y, v.vx, v.vy, true, true));
    S.throws++; S.thrownRound++;
    S.state = 'fly'; S.settleT = 0;
    S.me.pointT = 0.5;
    Kit.sfx.play('whoosh');
    const kid = npc('kid');
    setMood(kid, 'shocked', 'holding');
  }

  // ---------- reactions ----------
  function failMoodKid() {
    const kid = npc('kid');
    setMood(kid, S.fails >= 2 ? 'sad' : S.fails === 1 ? 'neutral' : 'shocked', 'holding');
  }
  function meMutter() { if (Math.random() < 0.3) later(1.4, () => say(S.me, pick(LINES.me), 1.8)); }
  function reactStuck(type) {
    if (S.shuttle.state === 'fall' || S.shuttle.state === 'ground') return;
    S.fails++;
    const kid = npc('kid');
    let text;
    if (type === 'slipper' && slippersInTree() === 2) text = '아저씨 신발 두 짝 다 걸렸어요';
    else { const sp = LINES.stuckItem[type]; text = sp && Math.random() < 0.65 ? pick(sp) : pick(LINES.stuck); }
    say(kid, text); failMoodKid();
    caption(`${ITEMS[type].name} 걸림`, '#e63946', 40);
    S.me.mood = 'shocked';
    bystander(); meMutter();
  }
  function reactMiss(b) {
    if (S.shuttle.state === 'fall' || S.shuttle.state === 'ground' || b.hitNpc) return;
    S.fails++;
    say(npc('kid'), pick(LINES.miss)); failMoodKid();
    caption('빗나감', '#6c757d', 38);
    S.me.mood = 'annoyed';
    bystander(1.0); meMutter();
  }
  function reactHit(n) {
    S.hitsNpc++;
    Kit.sfx.play('thud'); Kit.sfx.play('bad');
    setMood(n, n.id === 'mom' || n.id === 'guard' ? 'angry' : 'shocked', n.id === 'guard' ? 'point' : undefined);
    say(n, pick(n.id === 'mom' ? LINES.hitMom : n.id === 'guard' ? LINES.hitGuard : LINES.hit));
    caption('사람 맞음!!', '#e63946', 48);
    S.me.mood = 'shocked';
    const laugher = S.npcs.find((o) => o !== n && (o.id === 'friend' || o.id === 'kid3'));
    if (laugher) later(0.7, () => { setMood(laugher, 'happy', 'point'); say(laugher, pick(LINES.laugh)); });
  }

  // ---------- shuttle ----------
  function dislodge(vx, vy) {
    const sh = S.shuttle;
    if (sh.state !== 'stuck') return;
    sh.state = 'fall'; sh.vx = vx; sh.vy = vy; sh.fallT = 0; sh.lastSeg = sh.seg;
    Kit.sfx.play('pop');
    spawnLeaves(sh.x, sh.y, 6);
    const kid = npc('kid');
    setMood(kid, 'shocked', 'up'); say(kid, pick(LINES.falling), 1.6);
    for (const n of S.npcs) if (n.id === 'friend' || n.id === 'kid3') setMood(n, 'shocked', 'up');
  }
  function knockShuttleDirect(b) {
    const sp = Math.hypot(b.vx, b.vy), power = sp * ITEMS[b.type].mass;
    if (power > OVERDO_POWER) {
      const sh = S.shuttle;
      sh.state = 'launch'; sh.vx = b.vx * 1.15 + 120; sh.vy = Math.min(b.vy * 1.1, 0) - 260; sh.fallT = 0;
      Kit.sfx.play('pop'); Kit.sfx.tone(900, 0.4, 'triangle', 0.15, 900);
      spawnLeaves(sh.x, sh.y, 8);
      say(npc('kid'), '어??', 1.2);
    } else if (power > 150) {
      dislodge(b.vx * 0.3, Math.min(b.vy * 0.3, 0) - 80);
    }
  }
  function onBranchHit(b, i, imp, cx, cy) {
    const it = ITEMS[b.type];
    const power = imp * it.mass;
    shakeBranch(i, power);
    if (imp > 110) {
      spawnLeaves(cx, cy, Math.min(10, Math.floor(imp / 70) + 1));
      if (b.hitCd <= 0) Kit.sfx.tone(160 + Math.random() * 60, 0.12, 'triangle', 0.25, -60);
    }
    const sh = S.shuttle;
    if (sh.state === 'stuck') {
      const d = Math.hypot(cx - sh.x, cy - sh.y);
      let chance = d < 150 ? clamp((1 - d / 150) * (power / 300), 0, 0.85) : 0;
      if (sh.seg === i && power > 150) chance += 0.2;
      if (Math.random() < chance) dislodge(rand(-50, 50), -40);
    }
    // big shakes occasionally drop older stuff
    if (power > 350) {
      for (let j = S.stuck.length - 1; j >= 0; j--) {
        const s = S.stuck[j];
        if (Math.hypot(s.x - cx, s.y - cy) < 80 && Math.random() < 0.1 * power / 400) loosen(j);
      }
    }
    if (b.thrown && b.hitCd <= 0 && inCanopy(b.x, b.y, 1.1) && Math.random() < it.stick * (imp > 550 ? 0.55 : 1)) stick(b);
    b.hitCd = 0.12;
  }
  function stick(b) {
    b.state = 'stuck';
    S.stuck.push({ type: b.type, x: b.x, y: b.y, rot: b.rot, seg: nearestSeg(b.x, b.y), r: b.r, mine: b.mine });
    Kit.sfx.play('pop');
    spawnLeaves(b.x, b.y, 4);
    if (b.thrown) reactStuck(b.type);
  }
  function loosen(j) {
    const s = S.stuck.splice(j, 1)[0];
    const b = makeBody(s.type, s.x, s.y, rand(-40, 40), -40, false, s.mine);
    b.rot = s.rot; b.loosened = true;
    S.bodies.push(b);
    spawnLeaves(s.x, s.y, 3);
  }
  function onLand(b) {
    if (b.loosened) {
      if (b.type === 'shuttle') { S.bonus++; caption('옛날 셔틀콕도 떨어짐!', '#2a9d8f', 34); say(npc('kid'), '어 저거 저번 거다!', 1.8); }
      else { S.ammo.push(b.type); Kit.toast(stage, `${ITEMS[b.type].name} 회수! 다시 던질 수 있음`); Kit.sfx.play('ding'); }
      return;
    }
    if (b.thrown) reactMiss(b);
  }

  // ---------- update ----------
  function updateBody(b, dt) {
    const it = ITEMS[b.type];
    b.age += dt; b.hitCd -= dt;
    b.vx += S.wind * WIND_AX * dt; b.vy += G * dt;
    b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.spin * dt;
    const inC = inCanopy(b.x, b.y);
    let sp = Math.hypot(b.vx, b.vy);
    if (inC) {
      const k = Math.exp(-0.7 * dt); b.vx *= k; b.vy *= k;
      if (!b.inC && sp > 150) { Kit.sfx.noise(0.18, 0.08, 2500); spawnLeaves(b.x, b.y, 3); }
    }
    b.inC = inC;
    collideSegs(b, (i, imp, cx, cy) => onBranchHit(b, i, imp, cx, cy));
    if (b.state !== 'fly') return;
    sp = Math.hypot(b.vx, b.vy);
    // knocking other stuck stuff
    for (let j = S.stuck.length - 1; j >= 0; j--) {
      const s = S.stuck[j];
      if (Math.hypot(s.x - b.x, s.y - b.y) < b.r + s.r && sp > 200) {
        loosen(j); b.vx *= -0.3; b.vy *= 0.4;
        shakeBranch(s.seg, sp * it.mass);
        if (b.thrown) { caption(s.type === 'shuttle' ? '옛날 셔틀콕 맞춤' : `${ITEMS[s.type].name} 구출?!`, '#2a9d8f', 36); }
        break;
      }
    }
    const sh = S.shuttle;
    if (sh.state === 'stuck' && Math.hypot(sh.x - b.x, sh.y - b.y) < b.r + 24 && sp > 120) knockShuttleDirect(b);
    if (b.thrown && !b.hitNpc && b.vy > -200) {
      for (const n of S.npcs) {
        const hx = n.x, hy = GROUND - 212 * n.scale, rr = 27 * n.scale + b.r;
        if (Math.hypot(hx - b.x, hy - b.y) < rr && sp > 150) { b.hitNpc = true; b.vx = -b.vx * 0.4; b.vy = -Math.abs(b.vy) * 0.3; reactHit(n); break; }
      }
    }
    if (inC && sp < 70 && b.thrown) { stick(b); return; }
    if (b.y > GROUND - b.r) {
      b.y = GROUND - b.r;
      if (b.vy > 120) {
        if (!b.bounced) Kit.sfx.play('thud');
        b.bounced = true;
        b.vy = -b.vy * b.e * 0.6; b.vx *= 0.7; b.spin *= 0.5;
        if (b.type === 'phone' && b.thrown && !b.cracked) {
          b.cracked = true; S.cracked++;
          later(0.2, () => { caption('액정 깨짐', '#e63946', 46); Kit.sfx.tone(2400, 0.12, 'square', 0.08, -1200); });
        }
      } else {
        b.vy = 0; b.vx *= Math.pow(0.02, dt); b.spin *= Math.pow(0.02, dt);
        if (Math.abs(b.vx) < 20) { b.state = 'ground'; onLand(b); }
      }
    }
    if (b.x < -80 || b.x > W + 80) { b.state = 'gone'; if (b.thrown) reactMiss(b); }
    if (b.age > 7 && b.state === 'fly') { if (inC && b.thrown) stick(b); else b.state = 'gone'; }
  }

  function updateShuttle(dt) {
    const sh = S.shuttle;
    if (!sh) return;
    if (sh.state === 'intro') {
      const kid = npc('kid');
      const u = clamp((S.t - 1.0) / 0.75, 0, 1);
      const fx = kid.x + 20, fy = GROUND - 150 * kid.scale;
      sh.x = lerp(fx, sh.to.x, u); sh.y = lerp(fy, sh.to.y, u) - Math.sin(Math.PI * u) * 110;
      sh.rot += dt * 14 * (1 - u);
      if (u >= 1) {
        sh.state = 'stuck'; sh.x = sh.to.x; sh.y = sh.to.y; sh.rot = rand(-0.5, 0.5);
        shakeBranch(sh.seg, 300); spawnLeaves(sh.x, sh.y, 6); Kit.sfx.noise(0.2, 0.1, 2500);
      }
      return;
    }
    if (sh.state === 'fall') {
      sh.fallT += dt;
      sh.vy += G * 0.55 * dt;
      sh.vx += S.wind * WIND_AX * 1.8 * dt;
      sh.vx *= Math.exp(-1.5 * dt);
      if (sh.vy > 230) sh.vy = lerp(sh.vy, 230, 1 - Math.exp(-6 * dt));
      sh.x += sh.vx * dt; sh.y += sh.vy * dt;
      sh.rot = lerp(sh.rot, clamp(sh.vx / 400, -0.6, 0.6), 1 - Math.exp(-5 * dt));
      // The shuttle flutters through branches; each new branch it brushes is one chance to get caught again.
      const touched = touchedSeg(sh.x, sh.y, sh.r);
      if (touched >= 0 && touched !== sh.lastSeg) {
        sh.lastSeg = touched;
        shakeBranch(touched, 60);
        if (!S.reStuck && touched !== sh.seg && sh.fallT > 0.3 && Math.random() < 0.25) {
          sh.state = 'stuck'; sh.seg = touched; sh.vx = 0; sh.vy = 0; S.reStuck = true;
          Kit.sfx.play('bad');
          const kid = npc('kid'); setMood(kid, 'sad', 'holding'); say(kid, pick(LINES.reStuck));
          caption('다시 걸림', '#e63946', 42);
        }
      }
      if (sh.state === 'fall' && sh.y >= GROUND - 10) { sh.state = 'ground'; sh.y = GROUND - 10; sh.rot = 1.4; Kit.sfx.play('tick'); }
      if (sh.x < -40 || sh.x > W + 40) sh.state = 'gone';
    } else if (sh.state === 'launch') {
      sh.fallT += dt;
      sh.vy += G * 0.5 * dt;
      sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.rot += dt * 18;
      if (sh.x < -40 || sh.x > W + 40 || sh.y < -500) sh.state = 'gone';
      else if (sh.y >= GROUND - 10) { sh.state = 'ground'; sh.y = GROUND - 10; sh.rot = 1.4; }
    }
  }

  function resolveThrow() {
    const sh = S.shuttle;
    const kid = npc('kid');
    if (sh.state === 'ground') {
      S.saved++;
      S.state = 'react'; S.t = 0;
      Kit.sfx.play('good'); later(0.25, () => Kit.sfx.play('ding'));
      caption('구출 성공!', '#2a9d8f', 52);
      setMood(kid, 'happy', 'wave'); say(kid, pick(LINES.success), 1.5);
      S.me.mood = 'happy';
      const mine = S.stuck.filter((s) => s.mine);
      if (mine.length) later(1.6, () => { say(kid, pick(LINES.successStuff).replace('{item}', ITEMS[mine[mine.length - 1].type].name), 2.2); S.me.mood = 'neutral'; });
      for (const n of S.npcs) {
        if (n.id === 'mom') later(0.6, () => { setMood(n, 'happy', 'crossed'); say(n, pick(LINES.successMom), 1.8); });
        else if (n.id === 'guard') later(1.1, () => { setMood(n, 'annoyed', 'point'); say(n, pick(LINES.successGuard), 2.2); });
        else if (n.id !== 'kid') setMood(n, 'happy', 'up');
      }
    } else if (sh.state === 'gone') {
      S.overdo++;
      S.state = 'react'; S.t = 0;
      Kit.sfx.play('bad');
      caption('너무 셌다…', '#f4a261', 50);
      setMood(kid, 'shocked', 'point'); say(kid, pick(LINES.overdo), 2.6);
      S.me.mood = 'shocked';
      bystander(1.2);
    } else if (S.ammo.length === 0) {
      S.state = 'react'; S.t = 0;
      Kit.sfx.play('bad');
      later(0.3, () => {
        caption('실패…', '#6c757d', 52);
        setMood(kid, 'sad', 'down'); say(kid, pick(LINES.roundFail), 2.6);
        S.me.mood = 'sad';
        bystander(1.0);
      });
    } else {
      S.state = 'aim';
      if (S.shuttle.state === 'stuck' && kid.mood === 'shocked') failMoodKid();
    }
  }

  function update(dt) {
    S.time += dt; S.t += dt;
    for (let i = S.timers.length - 1; i >= 0; i--) { const tm = S.timers[i]; tm.t -= dt; if (tm.t <= 0) { S.timers.splice(i, 1); tm.fn(); } }
    for (const s of S.segs) s.shake *= Math.exp(-4 * dt);
    for (const n of S.npcs) {
      if (Math.abs(n.x - n.tx) > 2) { n.x += Math.sign(n.tx - n.x) * 170 * dt; n.walk += dt * 10; }
      else { n.x = n.tx; n.walk = 0; }
      n.bt -= dt;
    }
    S.me.bt -= dt; S.me.pointT -= dt;
    if (S.cap) { S.cap.t += dt; if (S.cap.t > 1.6) S.cap = null; }
    for (let i = S.bodies.length - 1; i >= 0; i--) {
      const b = S.bodies[i];
      if (b.state === 'fly') updateBody(b, dt);
      if (b.state === 'stuck') S.bodies.splice(i, 1);
    }
    updateShuttle(dt);
    updateLeaves(dt);

    if (S.state === 'intro') {
      const kid = npc('kid');
      if (S.t > 0.95 && S.t < 1.3) setMood(kid, 'neutral', 'up');
      if (S.t > 1.75 && S.t - dt <= 1.75) { setMood(kid, 'shocked', 'holding'); say(kid, pick(LINES.oops), 0.9); }
      if (S.t > 2.7) {
        S.state = 'aim';
        setMood(kid, 'happy', 'holding'); say(kid, pick(LINES.ask), 2.6);
      }
    } else if (S.state === 'fly') {
      const busy = S.bodies.some((b) => b.state === 'fly') || S.shuttle.state === 'fall' || S.shuttle.state === 'launch';
      S.settleT = busy ? 0 : S.settleT + dt;
      if (S.settleT > 0.45) resolveThrow();
    } else if (S.state === 'react') {
      if (S.t > 3.6) nextRound();
    }
  }

  // ---------- drawing ----------
  let skyDay = null, skyDusk = null;
  const BUILDINGS = [
    { x: 10, w: 210, h: 330, label: '101동' },
    { x: 245, w: 170, h: 270, label: '102동' },
    { x: 640, w: 210, h: 360, label: '103동' },
    { x: 870, w: 130, h: 300, label: '104동' },
  ];
  function drawBackground(ctx) {
    if (!skyDay) {
      skyDay = ctx.createLinearGradient(0, 0, 0, 460); skyDay.addColorStop(0, '#8ecae6'); skyDay.addColorStop(1, '#d8f0fb');
      skyDusk = ctx.createLinearGradient(0, 0, 0, 460); skyDusk.addColorStop(0, '#5a4e8c'); skyDusk.addColorStop(0.6, '#f08a5d'); skyDusk.addColorStop(1, '#f9c784');
    }
    ctx.fillStyle = S.dusk ? skyDusk : skyDay; ctx.fillRect(0, 0, W, 470);
    // clouds
    ctx.fillStyle = S.dusk ? 'rgba(255,220,200,0.5)' : 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 3; i++) {
      const cx = ((i * 380 + S.time * (8 + S.wind * 4)) % 1200 + 1200) % 1200 - 120, cy = 60 + i * 38;
      ctx.beginPath(); ctx.ellipse(cx, cy, 60, 18, 0, 0, Math.PI * 2); ctx.ellipse(cx + 30, cy - 10, 36, 18, 0, 0, Math.PI * 2); ctx.fill();
    }
    // apartments
    const baseY = 450;
    for (let b = 0; b < BUILDINGS.length; b++) {
      const B = BUILDINGS[b];
      ctx.fillStyle = S.dusk ? '#c9b8a8' : '#ece6da';
      ctx.fillRect(B.x, baseY - B.h, B.w, B.h);
      ctx.fillStyle = S.dusk ? '#8d6e63' : '#c0574b';
      ctx.fillRect(B.x, baseY - B.h, B.w, 12);
      const cols = Math.floor((B.w - 16) / 34), rows = Math.floor((B.h - 40) / 30);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const lit = S.dusk && ((r * 7 + c * 3 + b) % 4 === 0);
        ctx.fillStyle = lit ? '#ffe08a' : S.dusk ? '#6d7a8c' : '#a9cfe0';
        ctx.fillRect(B.x + 12 + c * 34, baseY - B.h + 26 + r * 30, 24, 16);
      }
      ctx.fillStyle = S.dusk ? '#5b4a40' : '#7a6b5c';
      ctx.font = `900 18px ${Kit.FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(B.label, B.x + B.w / 2, baseY - 22);
    }
    // hedge + lawn
    ctx.fillStyle = S.dusk ? '#3d6b45' : '#5c9e4f';
    ctx.fillRect(0, 440, W, 30);
    for (let x = 0; x < W + 40; x += 44) { ctx.beginPath(); ctx.arc(x, 442, 24, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = S.dusk ? '#6f9a5a' : '#8bc36a'; ctx.fillRect(0, 468, W, 40);
    // sand play area
    ctx.fillStyle = S.dusk ? '#c79d6c' : '#e6c08a'; ctx.fillRect(0, 505, W, 95);
    ctx.fillStyle = S.dusk ? '#b98f60' : '#d9ae76';
    for (let i = 0; i < 26; i++) ctx.fillRect((i * 97) % W, 520 + (i * 37) % 70, 14, 3);
    // slide
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(300, 505); ctx.lineTo(300, 430); ctx.moveTo(326, 505); ctx.lineTo(326, 430); ctx.stroke();
    ctx.lineWidth = 3; for (let y = 445; y < 505; y += 14) { ctx.beginPath(); ctx.moveTo(300, y); ctx.lineTo(326, y); ctx.stroke(); }
    ctx.fillStyle = '#e63946'; ctx.fillRect(294, 424, 38, 9);
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(330, 432); ctx.quadraticCurveTo(370, 470, 410, 500); ctx.stroke();
    // swing frame behind NPCs
    ctx.strokeStyle = '#457b9d'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(800, 505); ctx.lineTo(830, 400); ctx.lineTo(860, 505); ctx.moveTo(900, 505); ctx.lineTo(930, 400); ctx.lineTo(960, 505); ctx.moveTo(830, 400); ctx.lineTo(930, 400); ctx.stroke();
    ctx.strokeStyle = '#555'; ctx.lineWidth = 2;
    for (const sx of [860, 900]) { const a = Math.sin(S.time * 1.3 + sx) * (2 + Math.abs(S.wind) * 2); ctx.beginPath(); ctx.moveTo(sx, 400); ctx.lineTo(sx + a, 470); ctx.stroke(); ctx.fillStyle = '#333'; ctx.fillRect(sx + a - 10, 470, 20, 4); }
    // sign
    ctx.fillStyle = '#6b4226'; ctx.fillRect(218, 440, 5, 66);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 2;
    Kit.roundRect(ctx, 180, 410, 82, 38, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e63946'; ctx.font = `900 11px ${Kit.FONT}`; ctx.textAlign = 'center';
    ctx.fillText('나무에 물건', 221, 423); ctx.fillText('던지지 마세요', 221, 438);
  }

  function drawTree(ctx) {
    const pal = S.dusk ? LEAF_DUSK : LEAF;
    for (const b of S.blobs) {
      const o = segOff(b.seg);
      ctx.fillStyle = pal[b.c]; ctx.beginPath(); ctx.arc(b.x + o, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    }
    for (const b of S.blobs) {
      const o = segOff(b.seg);
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(b.x + o - b.r * 0.25, b.y - b.r * 0.3, b.r * 0.55, 0, Math.PI * 2); ctx.fill();
    }
    ctx.lineCap = 'round'; ctx.strokeStyle = S.dusk ? '#4e3424' : '#6b4226';
    for (let i = 0; i < S.segs.length; i++) {
      const s = S.segs[i];
      ctx.lineWidth = s.w;
      ctx.beginPath(); ctx.moveTo(s.x1 + segOff(s.parent), s.y1); ctx.lineTo(s.x2 + segOff(i), s.y2); ctx.stroke();
    }
  }

  function drawItem(ctx, type, x, y, rot, sc = 1, cracked = false) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.lineWidth = 2; ctx.strokeStyle = '#1b1b1b'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    switch (type) {
      case 'slipper':
        ctx.fillStyle = '#3a86ff'; Kit.roundRect(ctx, -15, -6, 30, 12, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffd23f'; Kit.roundRect(ctx, -3, -9, 10, 18, 3); ctx.fill(); ctx.stroke();
        break;
      case 'racket':
        ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -4); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.strokeStyle = '#e63946'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, -13, 8, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(80,80,80,0.6)'; ctx.lineWidth = 0.8; ctx.beginPath();
        for (let k = -4; k <= 4; k += 4) { ctx.moveTo(k, -21); ctx.lineTo(k, -5); ctx.moveTo(-7, -13 + k); ctx.lineTo(7, -13 + k); }
        ctx.stroke();
        break;
      case 'bottle':
        ctx.fillStyle = 'rgba(160,215,255,0.95)'; Kit.roundRect(ctx, -6, -13, 12, 26, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1e6fd9'; ctx.fillRect(-3, -17, 6, 5); ctx.strokeRect(-3, -17, 6, 5);
        ctx.fillStyle = '#e63946'; ctx.fillRect(-6, -3, 12, 7);
        break;
      case 'ball':
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
        for (let k = 0; k < 5; k++) { const a = k * 1.2566; ctx.beginPath(); ctx.arc(Math.cos(a) * 13, Math.sin(a) * 13, 3.5, 0, Math.PI * 2); ctx.fill(); }
        break;
      case 'phone':
        ctx.fillStyle = '#222'; Kit.roundRect(ctx, -7, -12, 14, 24, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#4cc9f0'; Kit.roundRect(ctx, -5.5, -10, 11, 19, 2); ctx.fill();
        if (cracked) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(1, -1); ctx.lineTo(-3, 4); ctx.moveTo(1, -1); ctx.lineTo(5, 6); ctx.moveTo(1, -1); ctx.lineTo(4, -9); ctx.stroke(); }
        break;
      case 'umbrella':
        ctx.fillStyle = '#ff70a6'; ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(7, 8); ctx.lineTo(-7, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, 16); ctx.arc(-4, 16, 4, 0, Math.PI); ctx.stroke();
        break;
      case 'broom':
        ctx.strokeStyle = '#b5835a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, 8); ctx.stroke();
        ctx.fillStyle = '#e9c46a'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(8, 8); ctx.lineTo(12, 22); ctx.lineTo(-12, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
        break;
      case 'tumbler':
        ctx.fillStyle = '#2a9d8f'; Kit.roundRect(ctx, -7, -11, 14, 24, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#264653'; ctx.fillRect(-7, -15, 14, 6); ctx.strokeRect(-7, -15, 14, 6);
        break;
      case 'shuttle':
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#8d99ae';
        ctx.beginPath(); ctx.moveTo(-5, 3); ctx.lineTo(-11, -15); ctx.lineTo(11, -15); ctx.lineTo(5, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-3, 3); ctx.lineTo(-5, -15); ctx.moveTo(3, 3); ctx.lineTo(5, -15); ctx.moveTo(0, 3); ctx.lineTo(0, -15); ctx.stroke();
        ctx.fillStyle = '#f4e3c1'; ctx.strokeStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(0, 7, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e63946'; ctx.fillRect(-5, 2, 10, 3);
        break;
    }
    ctx.restore();
  }

  // person-local accessories (units: unscaled 230-tall person)
  const HANDS = { down: [38, -95], holding: [12, -120], up: [50, -250], point: [115, -180], wave: [62, -235], hips: [30, -97], crossed: [-22, -127], reach: [110, -155] };
  function kidRacket(arms) { return (c) => { const h = HANDS[arms] || HANDS.down; drawItem(c, 'racket', h[0], h[1] - 30, arms === 'up' ? 0.4 : 0.15, 2.4); }; }
  function guardCap(c) {
    c.fillStyle = '#1d3557'; c.beginPath(); c.arc(0, -224, 29, Math.PI, 0); c.fill();
    Kit.roundRect(c, -4, -228, 44, 8, 4); c.fill();
    c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, -238, 5, 0, Math.PI * 2); c.fill();
  }

  function drawPeople(ctx) {
    for (const n of S.npcs) {
      Kit.drawPerson(ctx, {
        ...n.c, x: n.x, y: GROUND, scale: n.scale, mood: n.mood, arms: n.walk ? 'down' : n.arms, walk: n.walk, lookX: -1,
        accessory: n.id === 'kid' ? kidRacket(n.walk ? 'down' : n.arms) : n.id === 'guard' ? guardCap : null,
      });
    }
    const me = S.me;
    const worn = S.state === 'title' ? 2 : wornSlippers();
    const arms = S.aim ? 'up' : me.pointT > 0 ? 'point' : S.state === 'aim' ? 'holding' : 'down';
    Kit.drawPerson(ctx, { ...me.c, x: ME_X, y: GROUND, scale: me.scale, mood: me.mood, arms, lookX: 1, shoes: worn > 0 ? '#3a86ff' : me.c.skin });
    if (worn === 0 && S.state !== 'title') { ctx.fillStyle = '#1b1b1b'; ctx.font = `800 13px ${Kit.FONT}`; ctx.textAlign = 'center'; ctx.fillText('(맨발)', ME_X, GROUND + 22); }
  }

  function drawBubbles(ctx) {
    for (const n of S.npcs) if (n.bt > 0 && n.text) Kit.bubble(ctx, n.x, GROUND - 238 * n.scale - n.bOff, n.text, { size: 17 });
    if (S.me.bt > 0) Kit.bubble(ctx, ME_X + 10, GROUND - 238 * S.me.scale, S.me.text, { size: 16, bg: '#f1f3f5' });
  }

  function drawAim(ctx) {
    if (S.state !== 'aim' || !S.ammo.length) return;
    const type = S.ammo[0];
    if (!S.aim) {
      drawItem(ctx, type, HAND.x + 22, HAND.y + 40 + Math.sin(S.time * 4) * 2, 0.3);
      if (S.throws === 0) {
        ctx.save(); ctx.globalAlpha = 0.6 + Math.sin(S.time * 5) * 0.3;
        ctx.fillStyle = '#1b1b1b'; ctx.font = `900 18px ${Kit.FONT}`; ctx.textAlign = 'left';
        ctx.fillText('↙ 아무 데나 누르고 뒤로 끌었다 놓기', 170, 300);
        ctx.restore();
      }
      return;
    }
    const v = launchVel(S.aim);
    const ix = HAND.x + v.px * 0.3, iy = HAND.y + v.py * 0.3;
    ctx.strokeStyle = 'rgba(27,27,27,0.5)'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(HAND.x, HAND.y); ctx.lineTo(ix, iy); ctx.stroke(); ctx.setLineDash([]);
    if (v.len > 25) {
      ctx.fillStyle = '#fff';
      for (let k = 1; k <= 11; k++) {
        const t = k * 0.04;
        const x = HAND.x + v.vx * t, y = HAND.y + v.vy * t + 0.5 * G * t * t;
        ctx.globalAlpha = 1 - k / 12;
        ctx.beginPath(); ctx.arc(x, y, 5 - k * 0.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    drawItem(ctx, type, ix, iy, 0, 1.1);
    ctx.fillStyle = '#1b1b1b'; ctx.font = `900 15px ${Kit.FONT}`; ctx.textAlign = 'center';
    ctx.fillText(`힘 ${Math.round(v.len / MAXD * 100)}%`, HAND.x, HAND.y - 40);
  }

  function drawHud(ctx) {
    if (S.state === 'title') return;
    ctx.save();
    ctx.textBaseline = 'middle';
    // round pill
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 2.5;
    Kit.roundRect(ctx, 400, 12, 160, 34, 17); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1b1b1b'; ctx.font = `900 17px ${Kit.FONT}`; ctx.textAlign = 'center';
    ctx.fillText(`라운드 ${Math.min(S.round + 1, ROUNDS.length)} / ${ROUNDS.length}`, 480, 30);
    // wind
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; Kit.roundRect(ctx, 790, 12, 156, 34, 17); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1b1b1b'; ctx.font = `900 16px ${Kit.FONT}`;
    const arrows = S.wind === 0 ? '없음' : (S.wind > 0 ? '→' : '←').repeat(Math.abs(S.wind));
    ctx.fillText(`바람 ${arrows}`, 868, 30);
    // tree collection
    const mine = S.stuck.filter((s) => s.mine).length;
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; Kit.roundRect(ctx, 590, 12, 186, 34, 17); ctx.fill(); ctx.stroke();
    ctx.fillStyle = mine ? '#e63946' : '#1b1b1b';
    ctx.fillText(`나무가 가져간 내 물건 ${mine}`, 683, 30);
    ctx.fillStyle = '#2a9d8f'; ctx.textAlign = 'left';
    ctx.fillText(`구출 ${S.saved}`, 20, 30);
    // ammo row
    ctx.fillStyle = 'rgba(255,255,255,0.88)'; Kit.roundRect(ctx, 8, 562, 50 + Math.max(1, S.ammo.length) * 44, 32, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1b1b1b'; ctx.font = `900 14px ${Kit.FONT}`; ctx.textAlign = 'left';
    ctx.fillText('던질것', 14, 578);
    if (!S.ammo.length) { ctx.fillStyle = '#e63946'; ctx.fillText('없음', 64, 578); }
    S.ammo.forEach((t, i) => drawItem(ctx, t, 78 + i * 44, 578, 0.6, i === 0 ? 0.85 : 0.65));
    if (S.state === 'aim' && S.ammo.length) {
      ctx.fillStyle = '#1b1b1b'; ctx.font = `800 13px ${Kit.FONT}`; ctx.textAlign = 'left';
      ctx.fillText(`지금: ${S.ammo[0] === 'slipper' ? '내 슬리퍼 (!)' : ITEMS[S.ammo[0]].name}`, 70 + S.ammo.length * 44, 578);
    }
    ctx.restore();
  }

  function drawCaption(ctx) {
    const c = S.cap;
    if (!c) return;
    const sc = c.t < 0.3 ? ease.outBack(c.t / 0.3) : 1;
    ctx.save();
    ctx.globalAlpha = c.t > 1.3 ? clamp((1.6 - c.t) / 0.3, 0, 1) : 1;
    ctx.translate(480, 110); ctx.scale(sc, sc);
    Kit.caption(ctx, c.text, 0, 0, { size: c.size, color: c.color });
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, Kit.H);
    drawBackground(ctx);
    drawTree(ctx);
    for (const s of S.stuck) drawItem(ctx, s.type, s.x + segOff(s.seg), s.y, s.rot);
    for (const b of S.bodies) if (b.state === 'ground') drawItem(ctx, b.type, b.x, b.y, b.rot, 1, b.cracked);
    drawPeople(ctx);
    const sh = S.shuttle;
    if (sh && sh.state !== 'gone') drawItem(ctx, 'shuttle', sh.x + (sh.state === 'stuck' ? segOff(sh.seg) : 0), sh.y, sh.rot, 1.15);
    for (const b of S.bodies) if (b.state === 'fly') drawItem(ctx, b.type, b.x, b.y, b.rot, 1, b.cracked);
    for (const p of leaves) {
      if (!p.on) continue;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = (S.dusk ? LEAF_DUSK : LEAF)[p.c];
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    drawAim(ctx);
    drawBubbles(ctx);
    drawCaption(ctx);
    drawHud(ctx);
  }

  // ---------- input ----------
  ptr.onDown = (p) => { if (S.state === 'aim' && S.ammo.length) { S.aim = { sx: p.x, sy: p.y, x: p.x, y: p.y }; Kit.sfx.play('click'); } };
  ptr.onMove = (p) => { if (S.aim) { S.aim.x = p.x; S.aim.y = p.y; } };
  ptr.onUp = (p) => {
    if (!S.aim) return;
    S.aim.x = p.x; S.aim.y = p.y;
    const a = S.aim; S.aim = null;
    if (S.state === 'aim') throwItem(a);
  };

  // ---------- result ----------
  function buildResult() {
    const mine = S.stuck.filter((s) => s.mine);
    const counts = {};
    for (const s of mine) counts[s.type] = (counts[s.type] || 0) + 1;
    const parts = Object.keys(counts).sort((a, b) => (b === 'slipper') - (a === 'slipper') || counts[b] - counts[a]).map((t) => (t === 'slipper' ? `슬리퍼 ${counts[t]}짝` : `${ITEMS[t].name} ${counts[t]}개`));
    const slip = counts.slipper || 0;
    let lost;
    if (!mine.length) lost = null;
    else if (parts.length <= 2) lost = parts.join(', ');
    else lost = `${parts.slice(0, 2).join(', ')} 포함 물건 ${mine.length}개`;
    const n = S.saved;
    const headline = n === 0 ? '나무 후원회장' : n <= 2 ? '놀이터 민원 대상' : n === 3 ? '반쯤 쓸모 있는 어른' : n <= 5 ? (slip === 2 ? '단지 내 영웅 (맨발)' : slip ? '단지 내 영웅 (한쪽 맨발)' : '단지 내 영웅') : '셔틀콕 구조대장';
    const sub = mine.length
      ? `나무에 남은 내 물건: ${mine.length}개${slip === 2 ? ' — 맨발로 귀가합니다.' : '.'}\n경비 아저씨가 사다리는 다음 주에 온대요.`
      : '나무에 아무것도 안 남김. 이 놀이터에서 처음 있는 일입니다.';
    const stats = [
      { label: '구한 셔틀콕', value: `${n}/${ROUNDS.length}` },
      { label: '나무에 기부', value: `${mine.length}개` },
      { label: '잃은 슬리퍼', value: `${slip}짝` },
      { label: '던진 횟수', value: `${S.throws}번` },
    ];
    if (S.hitsNpc) stats.push({ label: '사람 맞춤', value: `${S.hitsNpc}명` });
    if (S.cracked) stats.push({ label: '깨진 액정', value: `${S.cracked}개` });
    if (S.overdo) stats.push({ label: '옆 동으로 홈런', value: `${S.overdo}번` });
    if (S.bonus) stats.push({ label: '덤으로 구한 옛 셔틀콕', value: `${S.bonus}개` });
    const shareText = lost ? `셔틀콕 ${n}개 구하려다 ${lost} 잃음 🏸` : `셔틀콕 ${n}개 구하고 아무것도 안 잃음 (진짜임) 🏸`;
    return { headline, sub, stats, shareText };
  }

  // ---------- boot ----------
  newGame(false);
  Kit.loop(update, draw);
  (async () => {
    await Kit.titleScreen(stage, {
      hook: '아저씨… 저기요…',
      title: '나무에 걸린 셔틀콕',
      desc: '꼬마가 셔틀콕을 나무에 걸었다. 다들 나를 쳐다본다.\n뒤로 끌었다 놓으면 손에 든 걸 던집니다. 던진 건… 걸릴 수도 있어요.',
      button: '꺼내줄게',
    });
    for (;;) {
      newGame(true);
      await new Promise((r) => { endResolve = r; });
      endResolve = null;
      await Kit.resultScreen(stage, buildResult());
    }
  })();
})();

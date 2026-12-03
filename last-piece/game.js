// 마지막 한 점 — hold to extend chopsticks toward the last piece, release to grab.
// Everyone's eyes keep darting to it. Grab while nobody looks = smug win.
(function () {
  'use strict';
  const { W, H, clamp, lerp, rand, randInt, pick, shuffle, ease } = Kit;
  const TAU = Math.PI * 2;

  // ---------- CAST (photo cutouts can be dropped into `images` later) ----------
  const CAST = [
    { id: 'boss', name: '부장님', skin: '#e8b48c', shirt: '#4b5563', pants: '#2b2f3a', hair: '#9a9a9a', glasses: true, tie: '#b91c1c', images: null },
    { id: 'kim', name: '김대리', skin: '#f1c7a1', shirt: '#cfe0f7', pants: '#1f2937', hair: '#1f1a17', tie: '#1d4ed8', images: null },
    { id: 'lee', name: '이과장', skin: '#eebd96', shirt: '#f1f5f9', pants: '#334155', hair: '#2a1d15', longHair: true, images: null },
    { id: 'mm', name: '주선자', skin: '#f1c7a1', shirt: '#10b981', pants: '#1f2937', hair: '#3b2a20', images: null },
    { id: 'date', name: '소개팅 상대', skin: '#f6d2b5', shirt: '#f472b6', pants: '#374151', hair: '#4a2f22', longHair: true, images: null },
    { id: 'mmgf', name: '주선자 애인', skin: '#eec09a', shirt: '#fbbf24', pants: '#1f2937', hair: '#1b1b1b', longHair: true, images: null },
    { id: 'fil', name: '장인어른', skin: '#e2ab83', shirt: '#7c6f57', pants: '#2b2f3a', hair: '#d6d6d6', glasses: true, images: null },
    { id: 'mil', name: '장모님', skin: '#f0c3a0', shirt: '#a855f7', pants: '#312e81', hair: '#5b4636', longHair: true, images: null },
    { id: 'bil', name: '처남', skin: '#f1c7a1', shirt: '#22c55e', pants: '#1f2937', hair: '#1b1b1b', images: null },
    { id: 'f1', name: '민수', skin: '#eebd96', shirt: '#ef4444', pants: '#1e3a8a', hair: '#1b1b1b', images: null },
    { id: 'f2', name: '지훈', skin: '#f1c7a1', shirt: '#0ea5e9', pants: '#1f2937', hair: '#6b4423', glasses: true, images: null },
    { id: 'f3', name: '혜진', skin: '#f6d2b5', shirt: '#facc15', pants: '#374151', hair: '#2a1d15', longHair: true, images: null },
    { id: 'dad', name: '아빠', skin: '#e2ab83', shirt: '#64748b', pants: '#1f2937', hair: '#3a3a3a', glasses: true, images: null },
    { id: 'mom', name: '엄마', skin: '#f0c3a0', shirt: '#fb7185', pants: '#4c1d95', hair: '#3b2414', longHair: true, apron: '#fde68a', images: null },
    { id: 'sib', name: '동생', skin: '#f6d2b5', shirt: '#84cc16', pants: '#1e3a8a', hair: '#1b1b1b', images: null },
    { id: 't1', name: '조장', skin: '#f1c7a1', shirt: '#3b82f6', pants: '#1f2937', hair: '#1b1b1b', glasses: true, images: null },
    { id: 't2', name: '잠수탄 애', skin: '#eec09a', shirt: '#111827', pants: '#111827', hair: '#1b1b1b', images: null },
    { id: 't3', name: '발표자', skin: '#f6d2b5', shirt: '#f97316', pants: '#374151', hair: '#6b4423', longHair: true, images: null },
    { id: 't4', name: 'PPT 담당', skin: '#f1c7a1', shirt: '#14b8a6', pants: '#1f2937', hair: '#2a1d15', images: null },
    { id: 'owner', name: '사장님', skin: '#e2ab83', shirt: '#ffffff', pants: '#1f2937', hair: '#333333', apron: '#b45309', images: null },
    { id: 'staff', name: '직원', skin: '#f1c7a1', shirt: '#111827', pants: '#111827', hair: '#1b1b1b', apron: '#7f1d1d', images: null },
    { id: 'sil', name: '처제', skin: '#f6d2b5', shirt: '#f59e0b', pants: '#1f2937', hair: '#3b2414', longHair: true, images: null },
    { id: 'grandma', name: '할머니', skin: '#e9b48f', shirt: '#9d174d', pants: '#3f3f46', hair: '#e5e5e5', apron: '#a7f3d0', images: null },
  ];
  const castById = (id) => CAST.find((c) => c.id === id);
  // Tie / apron drawn in person-local coords via drawPerson's accessory hook.
  CAST.forEach((c) => {
    if (!c.tie && !c.apron) return;
    c.accessory = (g) => {
      if (c.apron) { g.fillStyle = c.apron; Kit.roundRect(g, -24, -150, 48, 66, 8); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.stroke(); }
      if (c.tie) {
        g.fillStyle = c.tie; g.beginPath(); g.moveTo(-5, -176); g.lineTo(5, -176); g.lineTo(7, -130); g.lineTo(0, -120); g.lineTo(-7, -130); g.closePath(); g.fill();
      }
    };
  });

  const PLAYER = { skin: '#f1c7a1', shirt: '#e76f51' };

  // ---------- foods ----------
  const FOODS = {
    samgyeop: { name: '삼겹살', tool: 'chop', grill: true },
    tangsu: { name: '탕수육', tool: 'chop' },
    chicken: { name: '치킨 다리', tool: 'hand' },
    pizza: { name: '피자 한 조각', tool: 'hand' },
    mandu: { name: '군만두', tool: 'chop' },
    sushi: { name: '연어 초밥', tool: 'chop' },
  };

  // ---------- round variations ----------
  // reach: per-NPC eagerness multiplier, greed: how often anyone commits, bossIdx: watcher that counts double.
  const SETTINGS = [
    { key: 'hoesik', title: '회식', tag: '부장님 앞에서', cast: ['kim', 'boss', 'lee'], bossIdx: 1, reach: [1, 0.3, 0.9], greed: 0.9, clearer: 'owner',
      foods: ['samgyeop', 'tangsu', 'mandu'], wall: '#f2d49b', floor: '#8d6e57', table: '#b7794a', decor: 'menu',
      dists: [{ who: 1, kind: 'story', line: '내가 신입 때는 말이야~' }, { who: 2, kind: 'phone', line: '아 네 팀장님! 네네!' }] },
    { key: 'blind', title: '소개팅', tag: '주선자 커플 동반', cast: ['mm', 'date', 'mmgf'], bossIdx: 1, reach: [1, 0.6, 1], greed: 0.8, clearer: 'staff',
      foods: ['pizza', 'sushi', 'tangsu'], wall: '#f7c6c7', floor: '#9c6b5a', table: '#f5f5f4', decor: 'window',
      dists: [{ who: 1, kind: 'phone', line: '앗 죄송해요 엄마 전화…' }, { who: 0, kind: 'story', line: '둘이 MBTI 뭐예요? ㅋㅋ' }] },
    { key: 'inlaw', title: '처가댁', tag: '장인어른 첫 식사', cast: ['mil', 'fil', 'bil'], bossIdx: 1, reach: [0.4, 0.3, 1.2], greed: 0.9, clearer: 'sil',
      foods: ['tangsu', 'mandu', 'samgyeop'], wall: '#d8e2c4', floor: '#a0825f', table: '#8b5a3c', decor: 'tv',
      dists: [{ who: 1, kind: 'tv', line: '어어! 골! 골이다!' }, { who: 0, kind: 'story', line: '우리 딸 어릴 때 말이야~' }] },
    { key: 'friends', title: '친구들', tag: '의리 따윈 없다', cast: ['f1', 'f2', 'f3'], bossIdx: -1, reach: [1.2, 1.2, 1.2], greed: 1.4, clearer: 'owner',
      foods: ['chicken', 'pizza', 'samgyeop'], wall: '#bfe3f2', floor: '#6b7280', table: '#c98b55', decor: 'neon', neon: '치킨&호프',
      dists: [{ who: 1, kind: 'video', line: '야야 이 영상 봐 ㅋㅋㅋ' }, { who: 2, kind: 'phone', line: '어 왜? 지금? 어디?' }] },
    { key: 'family', title: '가족', tag: '엄마가 자꾸 밀어줌', cast: ['dad', 'mom', 'sib'], bossIdx: -1, momIdx: 1, reach: [0.2, 0, 1.2], greed: 1, clearer: 'grandma',
      foods: ['chicken', 'mandu', 'samgyeop'], wall: '#f5e1c8', floor: '#a0825f', table: '#c98b55', decor: 'tv',
      dists: [{ who: 0, kind: 'tv', line: '어 저 사람 누구더라?' }] },
    { key: 'team', title: '팀플 뒤풀이', tag: '4명, 남은 건 1개', cast: ['t1', 't2', 't3', 't4'], bossIdx: -1, reach: [0.8, 1.3, 0.8, 1], greed: 1.1, clearer: 'owner',
      foods: ['pizza', 'chicken', 'tangsu'], wall: '#d9d2f0', floor: '#6b7280', table: '#c98b55', decor: 'neon', neon: '피자 1+1',
      dists: [{ who: 0, kind: 'toast', line: '자 다들 수고했고~ 건배!' }, { who: 1, kind: 'phone', line: '(잠수 중 카톡 확인)' }] },
  ];

  // ---------- lines ----------
  const L = {
    caught: ['아 아니 그냥…', '(헛기침)', '젓가락 스트레칭 중이에요', '어우 팔 저려서', '저 안 먹어요 ㅎㅎ', '그냥 각도 보는 중', '아 물 뜨려고…', '(못 본 척)'],
    smugInner: ['(아무도 못 봤다)', '(완전 범죄 성립)', '(씹는 소리도 안 냄)', '(이게 바로 눈치의 정점)', '(증거는 내 뱃속에)', '(오늘 이 순간을 기억하리)'],
    smugAfter: ['어? 고기 어디 갔지?', '어… 방금 여기\n하나 있지 않았나?', '(빈 접시 응시)', '누가 먹었어?', '귀신이 먹었나…'],
    cleanSeen: ['…맛있어요?', '(봤지만 못 본 척)', '오 잘 드시네~', '아 그거 드셨구나 ㅎㅎ', '(살짝 아쉬운 표정)', '저도 그거 노렸는데 ㅎ'],
    cleanAlone: ['(무난하게 성공)', '(자연스러웠다)', '(아무 일도 없었다)'],
    judge: ['…', '아~ 네~', '(조용히 물 마심)', '맛있어요?', '…잘 드시네', '아 그거 제가 먹으려던 건데\n아니에요 아니에요', '요즘 사람들은 참…', '(젓가락 내려놓음)', '배고프셨구나…', '많이 드세요… 진짜로…', '(눈으로 대화 중)', '와… 그걸 지금…'],
    judgeRole: {
      boss: ['자네… 이번 고과 기대하게', '(수첩에 뭔가 적는다)', '허허… 젊은 사람이 잘 먹네'],
      fil: ['허허… 그래, 많이 먹게… (정색)', '우리 딸이 고생하겠구먼', '…자네 집에선 원래\n그렇게 먹나'],
      date: ['아… 네… (애프터 취소)', '되게… 솔직하시네요', '(마음속으로 계산서 반띵)'],
    },
    other: ['아 아무도 안 드시길래~', '이거 식으면 맛없어서요 ㅎㅎ', '제가 처리해 드렸습니다', '(우물우물) 왜요?', '엇 드시려고 했어요?\n늦었어요~', '음~ 역시 마지막 한 점이 최고', '눈치 보다 식겠더라고요', '아 이거 원래 제 거\n아니었어요?', '버리면 아깝잖아요~', '(이미 삼킴)'],
    otherWitness: ['아…', '(조용히 젓가락 내려놓음)', '헐 빠르다', '쟤 원래 저래요', '…(나도 노렸는데)'],
    clear: ['다 드신 거죠? 치울게요~', '이거 남기신 거죠~?', '빈 그릇 빼드릴게요~', '자 정리 한번 하고 갈게요~', '식었네~ 치운다~', '(말없이 가져감)', '남은 거 제가 먹어도 되죠? ㅎㅎ', '아무도 안 드시길래~', '접시 좀 뺄게요~ 좁아서~'],
    clearReact: ['아…', '(손 뻗다 멈춤)', '아 그거…', '(빈자리 응시)', '…네…'],
    fumble: ['왜… 왜 반을 자르려고…', '젓가락으로 그게 돼요?', '아 날아갔다', '……(눈으로 따라감)', '그냥 드시지…', '방금 슬로모션으로 봤어요', '반 가르기 장인 나셨네', '바닥이 먹었네요', '이게 무슨 일이야', '공평하게 아무도 못 먹네요'],
    head: ['…제 머리에 있는 거 맞죠?', '따뜻하네…', '아 머리에 기름…', '이건 제 거로 할게요', '(머리 위 고기와 정적)', '샴푸 방금 했는데…'],
    saw: ['제가 반 잘라 드릴게요!', '반띵 하시죠!', '공평하게 나눠요!', '잠깐만요 반으로…!'],
    clashP: ['아 드세요', '아니에요 드세요', '진짜 드세요', '아유 드세요~', '저 배불러요', '드세요 드세요'],
    clashN: ['아니에요 드세요', '아 저 진짜 괜찮아요', '드세요 드세요', '저 다이어트 중이라', '먼저 집으셨잖아요', '아유 무슨~'],
    clashTake: ['아… 네… 맛있게 드세요…', '(젓가락 천천히 내려놓음)', '아니 뭐 괜찮아요 ㅎ', '와 진짜 드시네', '아 네 저 원래 배불렀어요', '…다음엔 제가 먹을게요', '네 뭐 그럴 수 있죠', '(마음의 거리 +3m)'],
    clashTakeWit: ['와…', '(둘 다 봤음)', '진짜 먹네', '…'],
    clashYield: ['그럼… 진짜 먹을게요?', '아 감사합니다 ㅎㅎ (냉큼)', '진짜요? 그럼 사양 않고~', '오 고마워요 (이미 씹는 중)', '(1초도 고민 안 함)'],
    clashYieldP: ['아 네 드세요 ㅎㅎ…', '(속으로 운다)', '아 맛있게 드세요…'],
    clashTimeout: ['두 분 다 안 드시길래~\n치울게요~', '싸우지 마시고~ 치웁니다~', '(한숨) 제가 치울게요', '사이좋게 아무도 안 먹기~', '양보 대회 끝! 수거합니다~', '아직도 드세요 드세요\n하세요?', '그 사이에 식었어요~', '저 이거 10분째\n보고 있었어요'],
    clearerLate: ['아 드셨네~ ㅎㅎ', '어 벌써 드셨어요?', '(머쓱하게 돌아감)'],
    momOffer: ['이거 너 먹어~', '먹어! 엄마 배불러', '왜 안 먹어?\n먹으라니까?'],
    momSulk: ['…그래 이따 먹어~', '엄마가 한 건 맛없나 보지?'],
    refuseP: ['아냐 엄마 먹어~', '나 배불러~', '괜찮아 엄마~'],
    momFail: ['그래… 엄마 음식은 맛없지…', '너 밖에서 뭐 먹고 다니니?', '엄마 서운해~', '알았어… 엄마가 먹을게…\n(안 먹음)', '다음부턴 안 해준다~', '살 빼니? 뺄 데가 어딨다고', '누구 닮아서 고집이 세', '여보 얘 좀 봐~', '어릴 땐 잘 먹더니…'],
    momFailDad: ['엄마 우는 거 보고 싶냐', '그냥 먹어라 좀', '(TV 볼륨 올림)'],
    momTake: ['그래~ 많이 먹어~', '역시 우리 새끼', '하나 더 해줄까?', '잘 먹으니까 좋다~'],
    momTakeSib: ['아 나도 먹고 싶었는데', '엄마는 맨날 첫째만 줘', '(밥상 밑에서 발로 참)'],
    momOtherSib: ['얘는! 너 주려고 했는데!', '어머 얘 좀 봐!'],
    late: ['그럼 제가…', '아무도 안 드시면…', '식겠다~ 제가 먹을게요'],
  };
  const OUT = {
    smug: { cap: '완벽 범죄', color: '#2a9d8f', win: true, ate: true, rel: 0, sfx: 'good', sub: ['모두가 딴 데 볼 때 먹는 게 실력', '눈치 9단: 아무도 모르게 냠', '증거 인멸 완료'] },
    clean: { cap: '냠. 무사 통과', color: '#2a9d8f', win: true, ate: true, rel: 0, sfx: 'good', sub: ['무난하게 냠', '자연스러웠다 (아마도)', '평화롭게 섭취 완료'] },
    judge: { cap: '( 정  적 )', color: '#1b1b1b', ate: true, rel: -2, sfx: 'bad', sub: ['먹긴 먹었는데 뭔가 잃었다', '다 보는 앞에서 냠… 침묵이 흐른다', '고기 +1, 평판 -2'] },
    other: { cap: '뺏겼다', rel: 0, sfx: 'bad', sub: ['망설이다 뺏김', '마지막 한 점은 기다려주지 않는다', '눈치 보다 굶음'] },
    cleared: { cap: '치워짐', rel: -1, sfx: 'whoosh', sub: ['결국 아무도 못 먹음', '눈치싸움의 승자는 따로 있었다', '모두가 패배했다'] },
    fumble: { cap: '반 가르기 대참사', rel: -2, sfx: 'splash', sub: ['배려가 하늘을 날았다', '아무도 원하지 않은 공평함', '젓가락은 칼이 아니다'] },
    clashTake: { cap: '결국 먹긴 먹음', color: '#9b2226', ate: true, rel: -2, sfx: 'bad', sub: ['양보 대결에서 먹어버림', '이겼지만 진 느낌', '고기 +1, 우정 -2'] },
    clashYield: { cap: '양보의 아이콘', color: '#457b9d', rel: 1, sfx: 'ding', sub: ['고기는 잃고 사람을 얻었다 (아마)', '착한 사람 코스프레 성공', '배는 고프다'] },
    clashTimeout: { cap: '둘 다 못 먹음', rel: -1, sfx: 'whoosh', sub: ['"드세요" 무한루프의 최후', '양보하다 날아갔다', '공손함의 비극'] },
    momRefuse: { cap: '엄마 서운함 MAX', rel: -3, sfx: 'bad', sub: ['세 번 거절은 불효다', '엄마는 기억한다', '오늘 저녁 반찬 없음'] },
    momTake: { cap: '효도 완료', color: '#2a9d8f', win: true, ate: true, rel: 1, sfx: 'good', sub: ['엄마가 주면 먹는 거다', '먹는 게 효도', '엄마 뿌듯 +1'] },
  };

  // ---------- stage ----------
  const stage = Kit.createStage();
  const ctx = stage.ctx;
  const ptr = Kit.pointer(stage);

  const PIECE = { x: 480, y: 388 };
  const RT = { x: 600, y: 585 }; // player's chopstick tip at rest
  const SEAT_Y = 400;
  const BTN_YIELD = { x: 268, y: 530, w: 196, h: 54 };
  const BTN_TAKE = { x: 496, y: 530, w: 196, h: 54 };

  let phase = 'title'; // title | intro | play | saw | clash | outcome | result
  let G = null, R = null;
  let time = 0, shake = 0;
  const input = { down: false };

  // ---------- round setup ----------
  function setupRound(def, foodKey) {
    const n = def.cast.length;
    const xs = n === 4 ? [185, 375, 585, 775] : [245, 480, 715];
    const s = n === 4 ? 0.95 : 1;
    const greed = def.greed ?? 1;
    const npcs = def.cast.map((id, i) => {
      const reachMul = def.reach[i] ?? 1;
      return {
        c: castById(id), i, x: xs[i], y: SEAT_Y, s, side: xs[i] > PIECE.x + 5 ? -1 : 1,
        gaze: { k: 'piece', j: 0, t: rand(0.1, 0.6), vx: 0, vy: 0 }, px: 0, py: 0.6, tx: 0, ty: 0.6,
        reach: 0, rstate: 'idle', rTarget: 0, rSpeed: 0, rHold: 0, commit: false, eatT: 0,
        reachMul, nextReach: rand(2, 4.5) / Math.max(0.05, greed * reachMul),
        moodO: 'neutral', moodT: 0, bub: null,
      };
    });
    let dists;
    if (def.momIdx != null) dists = [{ ...def.dists[0], at: 4.6, dur: 1.6 }];
    else {
      const pool = shuffle(def.dists);
      dists = [{ ...pool[0], at: rand(3.4, 6.2), dur: rand(2.2, 2.8) }];
      if (Math.random() < 0.65) dists.push({ ...(pool[1] || pool[0]), at: rand(8.8, 11), dur: rand(2, 2.5) });
    }
    R = {
      def, foodKey, food: FOODS[foodKey], npcs, ext: 0, hoverT: 0, open: 0.3, t: 0, T: 15, introT: 0,
      piece: { x: PIECE.x, y: PIECE.y, rot: 0, attached: null, hidden: false, onHead: -1 },
      dists, dist: null,
      offers: def.momIdx != null ? [{ at: 1.8, dur: 2.6 }, { at: 6.6, dur: 2.6 }, { at: 11.2, dur: 2.6 }] : null,
      offer: null, offerK: 0, refusals: 0,
      clash: null, clr: null, saw: null, fly: null, out: null, ending: false,
      pBub: null, watch: 0, watchS: 0, nom: 0, timers: [],
    };
  }

  function newGame() {
    const order = shuffle(SETTINGS);
    if (order[0].key === 'family') { const t = order[0]; order[0] = order[1]; order[1] = t; }
    G = { round: 0, rounds: order.map((def) => ({ def, food: pick(def.foods) })), wins: 0, ate: 0, rel: 0, clashes: 0, fumbles: 0, log: [] };
    beginRound();
  }
  function beginRound() {
    const r = G.rounds[G.round];
    setupRound(r.def, r.food);
    phase = 'intro';
    input.down = false;
  }
  function nextRound() {
    G.round++;
    if (G.round >= G.rounds.length) return showResult();
    beginRound();
  }

  // ---------- helpers ----------
  const after = (sec, fn) => R.timers.push({ t: sec, fn });
  function say(n, text, dur = 1.6, delay = 0) { n.bub = { text, t: dur, d: delay }; }
  function pSay(text, dur = 1.6, delay = 0) { R.pBub = { text, t: dur, d: delay }; }
  function setMood(n, m, t = 99) { n.moodO = m; n.moodT = t; }
  function lockGaze(n, k, j = 0) { const g = n.gaze; g.k = k; g.j = j; g.t = 999; g.vx = rand(-0.8, 0.8); g.vy = rand(-0.7, 0.1); }
  function basePos() { return { x: lerp(PIECE.x, 520, R.offerK), y: lerp(PIECE.y, 452, R.offerK) }; }
  function playerTip() {
    const b = basePos();
    let x = lerp(RT.x, b.x, R.ext), y = lerp(RT.y, b.y, R.ext);
    if (phase === 'saw' && !R.fly) x += Math.sin(time * 45) * 9;
    else if (phase === 'play' && R.hoverT > 0.4) x += Math.sin(time * 60) * Math.min(1, R.hoverT - 0.4) * 4;
    return { x, y };
  }
  function npcTip(n) {
    const b = basePos();
    return { x: lerp(n.x + n.side * 20, b.x, n.reach), y: lerp(298, b.y - 4, n.reach) };
  }
  function lookedAt(i) { return R.npcs.some((m, j) => j !== i && m.gaze.k === 'npc' && m.gaze.j === i); }
  function watchCount() {
    let w = 0;
    R.npcs.forEach((n, i) => { if (n.gaze.k === 'player') w += i === R.def.bossIdx ? 2 : 1; });
    return w;
  }
  function moodOf(n, i) {
    if (n.moodT > 0) return n.moodO;
    if (phase === 'play' || phase === 'intro' || phase === 'title') {
      if (n.rstate === 'offer') return 'happy';
      if (n.rstate === 'reach' || n.rstate === 'hold') return 'smirk';
      if (n.gaze.k === 'player' && R.ext > 0.55) return i === R.def.bossIdx ? 'angry' : 'shocked';
    }
    return 'neutral';
  }

  // ---------- gaze ----------
  function chooseGaze(n, i) {
    const ext = phase === 'play' ? R.ext : 0;
    const opts = [];
    let total = 0;
    const add = (k, w, j = 0) => { opts.push([k, w, j]); total += w; };
    add('piece', 0.45);
    add('player', 0.06 + ext * ext * 0.6 + (R.hoverT > 0 ? 0.7 : 0) + (i === R.def.bossIdx ? 0.08 : 0) + (i === R.def.momIdx ? 0.3 : 0));
    R.npcs.forEach((m, j) => { if (j !== i) add('npc', m.reach > 0.2 ? 0.55 : 0.12, j); });
    add('away', 0.12);
    let r = Math.random() * total, ch = opts[0];
    for (const o of opts) { r -= o[1]; if (r <= 0) { ch = o; break; } }
    const g = n.gaze;
    g.k = ch[0]; g.j = ch[2]; g.vx = rand(-0.9, 0.9); g.vy = rand(-0.6, 0.2);
    g.t = g.k === 'player' ? rand(0.5, 1.3) : g.k === 'piece' ? rand(0.25, 0.75) : rand(0.35, 1.0);
  }
  function gazeTarget(n) {
    const g = n.gaze, ex = n.x, ey = n.y - 214 * n.s;
    let dx = 0, dy = 0;
    switch (g.k) {
      case 'piece': dx = R.piece.x - ex; dy = R.piece.y - ey; break;
      case 'plate': { const b = basePos(); dx = b.x - ex; dy = b.y - ey; break; }
      case 'player': n.tx = 0; n.ty = 0.3; return;
      case 'npc': { const m = R.npcs[g.j]; dx = m.x - ex; dy = (m.y - 214 * m.s) - ey; break; }
      case 'tv': dx = 115 - ex; dy = 130 - ey; break;
      case 'clearer': dx = (R.clr ? R.clr.x : W) - ex; dy = 380 - ey; break;
      case 'phone': n.tx = n.x < 480 ? 0.55 : -0.55; n.ty = 0.8; return;
      case 'up': n.tx = g.vx * 0.5; n.ty = -0.9; return;
      default: n.tx = g.vx; n.ty = g.vy; return;
    }
    const d = Math.hypot(dx, dy) || 1;
    n.tx = dx / d; n.ty = dy / d;
  }
  function updateGazes(dt) {
    const k = Math.min(1, dt * 22);
    R.npcs.forEach((n, i) => {
      n.gaze.t -= dt;
      if (n.gaze.t <= 0) chooseGaze(n, i);
      gazeTarget(n);
      n.px += (n.tx - n.px) * k; n.py += (n.ty - n.py) * k;
    });
  }

  // ---------- distractions / offers ----------
  function startDist(d) {
    d.started = true; R.dist = d;
    const sp = R.npcs[d.who];
    R.npcs.forEach((n, i) => {
      if (n.rstate === 'offer') return;
      let k;
      if (d.kind === 'tv') k = 'tv';
      else if (d.kind === 'toast') k = 'up';
      else k = i === d.who ? (d.kind === 'story' ? 'up' : 'phone') : 'npc';
      lockGaze(n, k, d.who);
      if (d.kind === 'toast') setMood(n, 'happy', d.dur);
    });
    if (d.kind === 'story') setMood(sp, 'happy', d.dur);
    say(sp, d.line, d.dur);
    Kit.sfx.play(d.kind === 'phone' ? 'ding' : 'pop');
  }
  function endDist(d) {
    d.ended = true; R.dist = null;
    R.npcs.forEach((n) => { if (n.rstate !== 'offer' && n.gaze.t > 100) n.gaze.t = rand(0.05, 0.7); });
  }
  function updateOffers(dt) {
    const mom = R.npcs[R.def.momIdx];
    for (const o of R.offers) {
      if (!o.started && R.t >= o.at && !R.ending) {
        o.started = true; R.offer = o; mom.rstate = 'offer'; lockGaze(mom, 'player');
        say(mom, L.momOffer[Math.min(R.refusals, 2)], o.dur);
        Kit.sfx.play('pop');
      }
      if (o.started && !o.ended && R.t >= o.at + o.dur) {
        o.ended = true; R.offer = null; mom.rstate = 'retreat'; mom.gaze.t = 0.3;
        R.refusals++;
        pSay(pick(L.refuseP), 1.3);
        if (R.refusals >= 3) return finish('momRefuse');
        say(mom, L.momSulk[R.refusals - 1], 1.5, 0.5); setMood(mom, 'sad', 2);
        Kit.sfx.play('tick');
      }
    }
    if (R.offer) mom.reach = Math.min(0.5, mom.reach + dt * 1.2);
  }

  // ---------- NPC reaching ----------
  function retreat(n, caught) {
    n.rstate = 'retreat'; n.commit = false;
    if (caught) { setMood(n, 'shocked', 0.7); if (Math.random() < 0.45) say(n, pick(L.caught), 1.2); }
  }
  function updateReach(n, i, dt) {
    if (n.rstate === 'offer' || n.rstate === 'eat') return;
    const looked = lookedAt(i);
    switch (n.rstate) {
      case 'idle':
        if (n.reachMul <= 0) return;
        n.nextReach -= dt;
        if (n.nextReach <= 0 && !R.dist && !R.ending) {
          const late = R.t > R.T - 5;
          const p = (late ? 0.3 : 0.05) * (R.def.greed ?? 1) * n.reachMul;
          n.commit = R.t > 4 && Math.random() < p;
          n.rTarget = n.commit ? 1 : rand(0.35, 0.82);
          n.rSpeed = n.commit ? rand(0.5, 0.7) : rand(0.25, 0.45);
          n.rstate = 'reach';
        }
        break;
      case 'reach':
        n.reach = Math.min(n.rTarget, n.reach + n.rSpeed * dt);
        if (!n.commit && (looked || R.dist)) return retreat(n, looked);
        if (n.reach >= n.rTarget) {
          if (n.commit) return npcEat(i);
          n.rstate = 'hold'; n.rHold = rand(0.3, 0.9);
        }
        break;
      case 'hold':
        n.rHold -= dt;
        if (looked || R.dist || n.rHold <= 0) retreat(n, looked);
        break;
      case 'retreat':
        n.reach -= dt;
        if (n.reach <= 0) {
          n.reach = 0; n.rstate = 'idle';
          n.nextReach = rand(1.8, 4.5) / Math.max(0.05, (R.def.greed ?? 1) * n.reachMul);
        }
        break;
    }
  }
  function npcEat(i) {
    if (R.ext >= 0.75) return startClash(i);
    const n = R.npcs[i];
    n.rstate = 'eat'; n.eatT = 0; R.piece.attached = i;
    finish('other', { i });
  }
  function startEnding() {
    R.ending = true;
    const eaters = R.npcs.filter((n) => n.reachMul > 0.5);
    if (eaters.length && Math.random() < 0.5) {
      const n = eaters.reduce((a, b) => (b.reachMul > a.reachMul ? b : a));
      n.rstate = 'reach'; n.commit = true; n.rTarget = 1; n.rSpeed = 0.55;
      say(n, pick(L.late), 1.6);
    } else spawnClearer(false);
  }
  function spawnClearer(fast) {
    R.clr = { c: castById(R.def.clearer), x: W + 80, tx: 650, state: 'in', speed: fast ? 520 : 320, bub: null };
    R.npcs.forEach((n) => { if (n.gaze.t < 100) { n.gaze.k = 'clearer'; n.gaze.t = rand(0.5, 1); } });
    Kit.sfx.play('whoosh');
  }
  function updateClearer(dt) {
    const c = R.clr;
    if (!c) return;
    if (c.bub) { if (c.bub.d > 0) c.bub.d -= dt; else if ((c.bub.t -= dt) <= 0) c.bub = null; }
    if (c.state === 'in') {
      c.x -= c.speed * dt;
      if (c.x <= c.tx) {
        c.x = c.tx;
        if (phase === 'outcome') { c.state = 'out'; c.bub = { text: pick(L.clearerLate), t: 1.5, d: 0 }; return; }
        c.state = 'take'; c.t = 0;
        R.piece.attached = 'clear';
        if (phase === 'clash') { c.bub = { text: pick(L.clashTimeout), t: 2.6, d: 0 }; finish('clashTimeout'); }
        else { c.bub = { text: pick(L.clear), t: 2.6, d: 0 }; finish('cleared'); }
      }
    } else if (c.state === 'take') {
      c.t += dt; if (c.t > 0.9) c.state = 'out';
    } else if (c.state === 'out') {
      c.x += 260 * dt;
      if (c.x > W + 120) R.clr = null;
    }
  }

  // ---------- player actions ----------
  function tryGrab() {
    const need = R.offer ? 0.45 : 0.86;
    if (R.ext < need) return;
    const rival = R.npcs.findIndex((n) => n.reach >= 0.6 && n.rstate !== 'offer' && n.rstate !== 'retreat');
    if (rival >= 0) return startClash(rival);
    R.piece.attached = 'player';
    if (R.def.momIdx != null) return finish('momTake');
    const w = watchCount();
    if (w === 0 && (R.dist || !R.npcs.some((n) => n.gaze.k === 'piece'))) return finish('smug');
    if (w <= 1) return finish('clean', { watcher: R.npcs.findIndex((n) => n.gaze.k === 'player') });
    finish('judge');
  }
  function startSaw() {
    phase = 'saw'; R.saw = { t: 0, tick: 0 }; G.fumbles++;
    pSay(pick(L.saw), 1.6);
    R.npcs.forEach((n) => { lockGaze(n, 'player'); setMood(n, 'shocked'); if (n.rstate !== 'idle' && n.rstate !== 'offer') n.rstate = 'retreat'; });
    Kit.sfx.play('whoosh');
  }
  function updateSaw(dt) {
    const s = R.saw; s.t += dt;
    R.npcs.forEach((n) => { if (n.rstate !== 'idle') n.reach = Math.max(0, n.reach - dt); });
    if (!R.fly) {
      s.tick -= dt; if (s.tick <= 0) { s.tick = 0.1; Kit.sfx.play('tick'); }
      R.piece.rot = Math.sin(s.t * 40) * 0.3;
      if (s.t >= 1.3) launchPiece();
      return;
    }
    const f = R.fly; f.t += dt / f.dur;
    const k = Math.min(1, f.t);
    R.piece.x = lerp(f.x0, f.x1, k); R.piece.y = lerp(f.y0, f.y1, k) - Math.sin(Math.PI * k) * f.arc;
    R.piece.rot += dt * 14;
    if (k >= 1) {
      if (f.victim >= 0) { R.piece.onHead = f.victim; R.piece.rot = rand(-0.4, 0.4); Kit.sfx.play('thud'); }
      else R.piece.hidden = true;
      finish('fumble', { victim: f.victim });
    }
  }
  function launchPiece() {
    const victim = Math.random() < 0.55 ? randInt(0, R.npcs.length - 1) : -1;
    let x1, y1;
    if (victim >= 0) { const n = R.npcs[victim]; x1 = n.x; y1 = n.y - 242 * n.s; }
    else { x1 = Math.random() < 0.5 ? -80 : W + 80; y1 = rand(120, 260); }
    R.fly = { t: 0, x0: R.piece.x, y0: R.piece.y, x1, y1, arc: rand(170, 250), dur: victim >= 0 ? 0.8 : 0.95, victim };
    R.piece.attached = 'fly';
    Kit.sfx.play('pop');
    R.npcs.forEach((n) => lockGaze(n, 'piece'));
  }
  function startClash(i) {
    phase = 'clash'; G.clashes++;
    const n = R.npcs[i];
    R.clash = { i, t: 0, k: 0, lt: 0 };
    n.reach = 1; n.rstate = 'clash'; R.ext = 1; R.open = 0.2;
    setMood(n, 'shocked', 0.9);
    R.npcs.forEach((m, j) => { lockGaze(m, j === i ? 'player' : 'piece'); if (j !== i && m.rstate !== 'offer') { m.reach = 0; m.rstate = 'idle'; } });
    if (R.dist) { R.dist.ended = true; R.dist = null; }
    Kit.sfx.play('thud'); Kit.sfx.play('click');
    shake = 0.35;
  }
  function updateClash(dt) {
    const c = R.clash; c.t += dt;
    if (c.t < 0.9) return;
    const n = R.npcs[c.i];
    c.lt -= dt;
    if (c.lt <= 0) {
      c.lt = 0.85; c.k++;
      if (c.k % 2 === 1) pSay(pick(L.clashP), 0.85); else say(n, pick(L.clashN), 0.85);
      R.npcs.forEach((m, j) => { if (j !== c.i) lockGaze(m, c.k % 2 === 1 ? 'player' : 'npc', c.i); });
      setMood(n, c.k % 2 === 0 ? 'smirk' : 'neutral', 1);
      Kit.sfx.play('tick');
    }
    if (c.t > 7.5 && !R.clr) spawnClearer(true);
    updateClearer(dt);
  }
  function clashChoose(take) {
    const c = R.clash, n = R.npcs[c.i];
    if (take) { R.piece.attached = 'player'; n.rstate = 'retreat'; finish('clashTake', { i: c.i }); }
    else { R.piece.attached = c.i; n.rstate = 'eat'; n.eatT = 0; finish('clashYield', { i: c.i }); }
  }
  const inRect = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;

  // ---------- outcomes ----------
  function finish(type, info = {}) {
    if (phase === 'outcome') return;
    phase = 'outcome';
    input.down = false;
    const o = OUT[type];
    R.out = { type, t: 0, cap: o.cap, color: o.color, sub: pick(o.sub), rel: o.rel };
    G.rel += o.rel; if (o.win) G.wins++; if (o.ate) G.ate++;
    G.log.push(type);
    if (R.dist) { R.dist.ended = true; R.dist = null; }
    R.offer = null;
    Kit.sfx.play(o.sfx);
    react(type, info);
  }
  function react(type, info) {
    const N = R.npcs, def = R.def;
    const roleLine = (n) => {
      const id = n.c.id;
      if (id === 'boss') return pick(L.judgeRole.boss);
      if (id === 'fil') return pick(L.judgeRole.fil);
      if (id === 'date') return pick(L.judgeRole.date);
      return null;
    };
    switch (type) {
      case 'smug': {
        pSay(pick(L.smugInner), 2.6);
        after(1.3, () => {
          const n = pick(N);
          N.forEach((m) => { lockGaze(m, 'plate'); setMood(m, 'neutral', 0); });
          setMood(n, 'shocked'); say(n, pick(L.smugAfter), 2);
        });
        break;
      }
      case 'clean': {
        if (info.watcher >= 0) { const n = N[info.watcher]; lockGaze(n, 'player'); setMood(n, 'smirk'); say(n, pick(L.cleanSeen), 2.4, 0.4); }
        else pSay(pick(L.cleanAlone), 2.2);
        break;
      }
      case 'judge': {
        N.forEach((n) => { lockGaze(n, 'player'); setMood(n, 'shocked', 0.8); });
        after(0.8, () => N.forEach((n) => setMood(n, 'annoyed')));
        const order = shuffle(N);
        const boss = def.bossIdx >= 0 ? N[def.bossIdx] : null;
        const first = boss && roleLine(boss) ? boss : order[0];
        say(first, roleLine(first) || pick(L.judge), 2.4, 1.0);
        const second = order.find((n) => n !== first);
        say(second, pick(L.judge), 1.8, 1.8);
        break;
      }
      case 'other': {
        const e = N[info.i];
        setMood(e, 'happy'); say(e, pick(L.other), 2.4, 0.2);
        N.forEach((n, j) => { if (j !== info.i) { lockGaze(n, 'npc', info.i); setMood(n, 'sad'); } });
        const w = N.find((n, j) => j !== info.i && j !== def.momIdx);
        if (def.momIdx != null && e.c.id === 'sib') say(N[def.momIdx], pick(L.momOtherSib), 1.8, 1.4);
        else if (w) say(w, pick(L.otherWitness), 1.6, 1.5);
        break;
      }
      case 'cleared': {
        N.forEach((n) => { lockGaze(n, 'clearer'); setMood(n, 'sad'); });
        say(pick(N), pick(L.clearReact), 1.6, 1.3);
        break;
      }
      case 'fumble': {
        if (info.victim >= 0) {
          const v = N[info.victim];
          N.forEach((n, j) => lockGaze(n, j === info.victim ? 'up' : 'npc', info.victim));
          v.gaze.vx = 0; setMood(v, 'shocked'); say(v, pick(L.head), 2.4, 0.3);
          const o = N.find((n, j) => j !== info.victim);
          setMood(o, 'annoyed'); say(o, pick(L.fumble), 1.8, 1.5);
        } else {
          N.forEach((n) => { lockGaze(n, 'player'); setMood(n, 'annoyed'); });
          say(pick(N), pick(L.fumble), 2.4, 0.3);
        }
        break;
      }
      case 'clashTake': {
        const n = N[info.i];
        setMood(n, 'sad'); lockGaze(n, 'player'); say(n, pick(L.clashTake), 2.4, 0.3);
        N.forEach((m, j) => { if (j !== info.i) { lockGaze(m, 'player'); setMood(m, 'annoyed'); } });
        const w = N.find((m, j) => j !== info.i);
        if (w) say(w, pick(L.clashTakeWit), 1.5, 1.6);
        break;
      }
      case 'clashYield': {
        const n = N[info.i];
        setMood(n, 'happy'); say(n, pick(L.clashYield), 2.4, 0.1);
        pSay(pick(L.clashYieldP), 2, 1.2);
        N.forEach((m, j) => { if (j !== info.i) lockGaze(m, 'npc', info.i); });
        break;
      }
      case 'clashTimeout': {
        N.forEach((n) => { lockGaze(n, 'clearer'); setMood(n, 'sad'); });
        break;
      }
      case 'momRefuse': {
        const mom = N[def.momIdx];
        setMood(mom, 'sad'); lockGaze(mom, 'player'); say(mom, pick(L.momFail), 2.6, 0.5);
        const dad = N.find((n) => n.c.id === 'dad');
        if (dad) { lockGaze(dad, 'player'); setMood(dad, 'annoyed'); say(dad, pick(L.momFailDad), 1.6, 2.0); }
        break;
      }
      case 'momTake': {
        const mom = N[def.momIdx];
        setMood(mom, 'happy'); say(mom, pick(L.momTake), 2.4, 0.3);
        const sib = N.find((n) => n.c.id === 'sib');
        if (sib) { lockGaze(sib, 'player'); setMood(sib, 'angry'); say(sib, pick(L.momTakeSib), 1.6, 1.6); }
        break;
      }
    }
  }
  function updateOutcome(dt) {
    const o = R.out; o.t += dt;
    const p = R.piece;
    if (o.t > 0.25) R.ext = Math.max(0, R.ext - (p.attached === 'player' ? 0.8 : 1.3) * dt);
    if (p.attached === 'player' && !p.hidden && R.ext < 0.08) { p.hidden = true; R.nom = 0.9; Kit.sfx.play('pop'); }
    R.npcs.forEach((n, i) => {
      if (n.rstate === 'eat') {
        n.eatT += dt;
        if (n.eatT > 0.35) n.reach = Math.max(0, n.reach - 0.9 * dt);
        if (p.attached === i && !p.hidden && n.reach < 0.1) { p.hidden = true; n.nom = 0.9; Kit.sfx.play('pop'); }
      } else n.reach = Math.max(0, n.reach - dt);
    });
    if (o.t > 3.8) nextRound();
  }

  // ---------- main update ----------
  function update(dt) {
    time += dt;
    if (shake > 0) shake = Math.max(0, shake - dt);
    if (!R) return;
    if (R.nom > 0) R.nom -= dt;
    for (const n of R.npcs) {
      if (n.moodT > 0 && n.moodT < 99) n.moodT -= dt;
      if (n.nom > 0) n.nom -= dt;
      if (n.bub) { if (n.bub.d > 0) n.bub.d -= dt; else if ((n.bub.t -= dt) <= 0) n.bub = null; }
    }
    if (R.pBub) { if (R.pBub.d > 0) R.pBub.d -= dt; else if ((R.pBub.t -= dt) <= 0) R.pBub = null; }
    for (let i = R.timers.length - 1; i >= 0; i--) {
      const tm = R.timers[i]; tm.t -= dt;
      if (tm.t <= 0) { R.timers.splice(i, 1); tm.fn(); }
    }

    if (phase === 'clash') { if (R.clash.t >= 0.9) updateGazes(dt); updateClash(dt); updatePiece(); return; }
    updateGazes(dt);
    if (phase === 'intro') { R.introT += dt; if (R.introT > 1.7) phase = 'play'; }
    else if (phase === 'play') updatePlay(dt);
    else if (phase === 'saw') updateSaw(dt);
    else if (phase === 'outcome') updateOutcome(dt);
    if (R.offers || R.offerK > 0) R.offerK = clamp(R.offerK + (R.offer ? dt * 2.5 : -dt * 2.5), 0, 1);
    updateClearer(dt);
    updatePiece();
    R.watch = watchCount();
    R.watchS = lerp(R.watchS, R.watch, Math.min(1, dt * 8));
  }
  function updatePlay(dt) {
    R.t += dt;
    if (input.down) R.ext = Math.min(1, R.ext + (R.offer ? 0.75 : 0.5) * dt);
    else R.ext = Math.max(0, R.ext - 0.8 * dt);
    R.open = lerp(R.open, R.ext > 0.6 ? 1 : 0.3, Math.min(1, dt * 8));
    if (input.down && R.ext >= 1) { R.hoverT += dt; if (R.hoverT >= 1.8) return startSaw(); }
    else R.hoverT = Math.max(0, R.hoverT - dt * 2);
    for (const d of R.dists) {
      if (!d.started && R.t >= d.at && !R.ending) startDist(d);
      if (d.started && !d.ended && R.t >= d.at + d.dur) endDist(d);
    }
    if (R.offers) { updateOffers(dt); if (phase !== 'play') return; }
    for (let i = 0; i < R.npcs.length; i++) { updateReach(R.npcs[i], i, dt); if (phase !== 'play') return; }
    if (R.ext >= 0.8) { const i = R.npcs.findIndex((n) => n.reach >= 0.8 && n.rstate !== 'offer'); if (i >= 0) return startClash(i); }
    if (R.t >= R.T && !R.ending) startEnding();
  }
  function updatePiece() {
    const p = R.piece;
    if (p.attached === null) { const b = basePos(); p.x = b.x; p.y = b.y; if (phase !== 'saw') p.rot *= 0.8; }
    else if (p.attached === 'player') { const t = playerTip(); p.x = t.x; p.y = t.y; }
    else if (typeof p.attached === 'number') { const t = npcTip(R.npcs[p.attached]); p.x = t.x; p.y = t.y; }
  }

  // ---------- input ----------
  function press(x, y) {
    if (!R) return;
    if (phase === 'play' || phase === 'intro') { input.down = true; return; }
    if (phase === 'clash' && R.clash.t >= 0.9 && x != null) {
      if (inRect(BTN_YIELD, x, y)) { Kit.sfx.play('click'); clashChoose(false); }
      else if (inRect(BTN_TAKE, x, y)) { Kit.sfx.play('click'); clashChoose(true); }
      return;
    }
    if (phase === 'outcome' && R.out.t > 1.3) nextRound();
  }
  function release() {
    const was = input.down;
    input.down = false;
    if (was && phase === 'play') tryGrab();
  }
  ptr.onDown = (p) => press(p.x, p.y);
  ptr.onUp = () => release();
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) press(null, null); }
    if (phase === 'clash' && R && R.clash.t >= 0.9) {
      if (e.code === 'ArrowLeft') clashChoose(false);
      if (e.code === 'ArrowRight') clashChoose(true);
    }
  });
  window.addEventListener('keyup', (e) => { if (e.code === 'Space') { e.preventDefault(); release(); } });

  // ---------- drawing ----------
  function drawBackground(g) {
    const def = R ? R.def : SETTINGS[0];
    g.fillStyle = def.wall; g.fillRect(0, 0, W, H);
    g.fillStyle = Kit.shade(def.wall, -0.1); g.fillRect(0, 240, W, 250);
    g.fillStyle = Kit.shade(def.wall, -0.22); g.fillRect(0, 236, W, 6);
    g.fillStyle = def.floor; g.fillRect(0, 480, W, H - 480);
    g.fillStyle = Kit.shade(def.floor, -0.15);
    for (let x = -40; x < W; x += 90) { g.beginPath(); g.moveTo(x, 480); g.lineTo(x - 60, H); g.lineTo(x - 56, H); g.lineTo(x + 4, 480); g.fill(); }
    g.lineWidth = 3; g.strokeStyle = '#1b1b1b';
    switch (def.decor) {
      case 'menu': {
        g.fillStyle = '#29453a'; Kit.roundRect(g, 742, 72, 190, 132, 10); g.fill(); g.stroke();
        g.fillStyle = '#f8f5e6'; g.font = `800 17px ${Kit.FONT}`; g.textAlign = 'left'; g.textBaseline = 'top';
        g.fillText('삼겹살 ........ 15,000', 756, 86); g.fillText('소  주 ........ 5,000', 756, 112);
        g.fillText('공깃밥 ........ 1,000', 756, 138); g.fillStyle = '#ffd23f'; g.fillText('마지막 한 점 ... ∞', 756, 166);
        drawLamp(g, 300); drawLamp(g, 660);
        break;
      }
      case 'window': {
        g.fillStyle = '#9ad1f5'; Kit.roundRect(g, 50, 74, 200, 140, 8); g.fill(); g.stroke();
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(110, 120, 30, 12, 0, 0, TAU); g.ellipse(190, 160, 24, 9, 0, 0, TAU); g.fill();
        g.beginPath(); g.moveTo(150, 74); g.lineTo(150, 214); g.moveTo(50, 144); g.lineTo(250, 144); g.stroke();
        g.fillStyle = '#e76f8a'; g.fillRect(36, 64, 30, 160); g.fillRect(234, 64, 30, 160);
        g.fillStyle = '#7c4a2d'; Kit.roundRect(g, 860, 190, 50, 48, 6); g.fill(); g.stroke();
        g.fillStyle = '#3a9d5d'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(885 + (i - 2) * 12, 168 - Math.abs(i - 2) * -6, 10, 26, (i - 2) * 0.35, 0, TAU); g.fill(); }
        g.fillStyle = '#fff3'; g.font = `900 22px ${Kit.FONT}`; g.textAlign = 'center'; g.fillText('♡', 700, 110);
        break;
      }
      case 'tv': {
        const on = R && R.dist && R.dist.kind === 'tv';
        g.fillStyle = '#1b1b1b'; Kit.roundRect(g, 38, 78, 154, 106, 8); g.fill();
        g.fillStyle = on ? (Math.sin(time * 30) > 0 ? '#4ade80' : '#22c55e') : '#64748b'; g.fillRect(48, 88, 134, 86);
        if (on) { Kit.caption(g, '골!!', 115, 131, { size: 30, color: '#ffd23f', stroke: '#1b1b1b' }); }
        else { g.fillStyle = '#94a3b8'; g.fillRect(56, 150, 60, 6); g.fillRect(56, 160, 90, 6); }
        g.fillStyle = '#5b3a24'; g.fillRect(30, 184, 170, 14);
        g.fillStyle = '#f8fafc'; Kit.roundRect(g, 760, 70, 150, 110, 6); g.fill(); g.stroke();
        g.fillStyle = '#f2a65a'; g.beginPath(); g.arc(835, 125, 30, 0, TAU); g.fill();
        g.fillStyle = '#1b1b1b'; g.font = `800 14px ${Kit.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('가훈: 잘 먹자', 835, 165);
        break;
      }
      case 'neon': {
        g.save(); g.font = `900 40px ${Kit.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.shadowColor = '#ff4fa3'; g.shadowBlur = 18 + Math.sin(time * 6) * 4; g.fillStyle = '#ffd1ea';
        g.fillText(def.neon || '치킨', 820, 120); g.restore();
        drawLamp(g, 330);
        break;
      }
    }
  }
  function drawLamp(g, x) {
    g.strokeStyle = '#333'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 56); g.stroke();
    g.fillStyle = '#fff3b0'; g.globalAlpha = 0.35; g.beginPath(); g.ellipse(x, 90, 70, 26, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#2f3e46'; g.beginPath(); g.moveTo(x - 30, 84); g.lineTo(x + 30, 84); g.lineTo(x + 14, 56); g.lineTo(x - 14, 56); g.closePath(); g.fill();
  }

  function drawChairs() {
    for (const n of R.npcs) {
      ctx.fillStyle = '#6b4226'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 3;
      Kit.roundRect(ctx, n.x - 52 * n.s, n.y - 200 * n.s, 104 * n.s, 130, 14); ctx.fill(); ctx.stroke();
    }
  }
  function drawEyes(n, mood) {
    if (mood === 'happy' || mood === 'annoyed') return;
    const s = n.s, ey = n.y - 214 * s;
    const r = (mood === 'shocked' ? 8.4 : 7.2) * s, pr = 3.4 * s;
    for (const sx of [-10, 10]) {
      const cx = n.x + sx * s;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, ey, r, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1b1b1b';
      ctx.beginPath(); ctx.arc(cx + n.px * (r - pr - 0.6), ey + n.py * (r - pr - 0.6), pr, 0, TAU); ctx.fill();
    }
    if (n.c.glasses) {
      ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(n.x - 10 * s, ey, r + 2, 0, TAU); ctx.moveTo(n.x + 10 * s + r + 2, ey); ctx.arc(n.x + 10 * s, ey, r + 2, 0, TAU);
      ctx.moveTo(n.x - 10 * s + r + 2, ey); ctx.lineTo(n.x + 10 * s - r - 2, ey); ctx.stroke();
    }
  }
  function drawNPCs() {
    R.npcs.forEach((n, i) => {
      const mood = moodOf(n, i);
      const reaching = n.reach > 0.03;
      Kit.drawPerson(ctx, { ...n.c, x: n.x, y: n.y, scale: n.s, mood, arms: reaching ? 'down' : 'holding' });
      drawEyes(n, mood);
      if (phase === 'play' && n.gaze.k === 'player' && R.ext > 0.25) {
        ctx.font = `900 ${15}px ${Kit.FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.strokeText('빤-', n.x + 32 * n.s, n.y - 238 * n.s);
        ctx.fillStyle = '#e63946'; ctx.fillText('빤-', n.x + 32 * n.s, n.y - 238 * n.s);
      }
      if (n.nom > 0) Kit.caption(ctx, '냠!', n.x + 40, n.y - 200 * n.s, { size: 24, color: '#e76f51' });
    });
  }
  function drawTable() {
    const top = R.def.table;
    ctx.lineWidth = 3; ctx.strokeStyle = '#1b1b1b'; ctx.lineJoin = 'round';
    ctx.fillStyle = Kit.shade(top, -0.3);
    ctx.fillRect(70, 505, 26, 70); ctx.fillRect(864, 505, 26, 70);
    ctx.fillStyle = Kit.shade(top, -0.2);
    ctx.beginPath(); ctx.moveTo(20, 470); ctx.lineTo(940, 470); ctx.lineTo(940, 508); ctx.lineTo(20, 508); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = top;
    ctx.beginPath(); ctx.moveTo(150, 294); ctx.lineTo(810, 294); ctx.lineTo(940, 470); ctx.lineTo(20, 470); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = Kit.shade(top, -0.08); ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) { const y = 294 + i * 44; ctx.beginPath(); ctx.moveTo(150 - i * 32, y); ctx.lineTo(810 + i * 32, y); ctx.stroke(); }
    // side dishes for flavour
    sideDish(250, 430, '#5a9e4b'); sideDish(720, 430, '#c0392b'); sideDish(210, 340, '#e9c46a'); sideDish(760, 340, '#7cb518');
    // name tags
    ctx.font = `800 13px ${Kit.FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const n of R.npcs) {
      const w = ctx.measureText(n.c.name).width + 16;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 2;
      Kit.roundRect(ctx, n.x - w / 2, 304, w, 20, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1b1b1b'; ctx.fillText(n.c.name, n.x, 315);
    }
  }
  function sideDish(x, y, c) {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, 30, 11, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y - 2, 18, 6, 0, 0, TAU); ctx.fill();
  }
  function drawPlate(x, y, small) {
    const k = small ? 0.7 : 1;
    ctx.lineWidth = 3; ctx.strokeStyle = '#1b1b1b';
    if (R.food.grill && !small) {
      ctx.fillStyle = '#ff7b39'; ctx.globalAlpha = 0.35 + Math.sin(time * 5) * 0.08;
      ctx.beginPath(); ctx.ellipse(x, y + 4, 118, 38, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.ellipse(x, y, 104, 32, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#6b6b6b'; ctx.lineWidth = 2;
      for (let i = -4; i <= 4; i++) { const dx = i * 22, h = 30 * Math.sqrt(Math.max(0, 1 - (dx / 104) ** 2)); ctx.beginPath(); ctx.moveTo(x + dx, y - h); ctx.lineTo(x + dx, y + h); ctx.stroke(); }
      return;
    }
    ctx.fillStyle = '#fafafa'; ctx.beginPath(); ctx.ellipse(x, y, 72 * k, 24 * k, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d4d4d8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 52 * k, 16 * k, 0, 0, TAU); ctx.stroke();
  }
  function drawFood(kind, x, y, sc, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#3b2314'; ctx.lineJoin = 'round';
    switch (kind) {
      case 'samgyeop':
        Kit.roundRect(ctx, -26, -10, 52, 20, 5); ctx.fillStyle = '#e9a08f'; ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fbeee4'; ctx.fillRect(-23, -5, 46, 4); ctx.fillRect(-23, 3, 46, 3);
        ctx.strokeStyle = '#8a4b2a'; ctx.lineWidth = 2.4;
        for (let i = -16; i <= 16; i += 11) { ctx.beginPath(); ctx.moveTo(i - 4, -8); ctx.lineTo(i + 4, 8); ctx.stroke(); }
        break;
      case 'tangsu':
        ctx.fillStyle = '#d99a3a'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 15, 0.2, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f3c66b'; ctx.beginPath(); ctx.ellipse(-5, -4, 10, 6, 0.2, 0, TAU); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-9, -7, 4, 2, 0.2, 0, TAU); ctx.fill();
        break;
      case 'chicken':
        ctx.strokeStyle = '#3b2314'; ctx.lineWidth = 11; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(28, -4); ctx.stroke();
        ctx.strokeStyle = '#fff8ec'; ctx.lineWidth = 6; ctx.stroke();
        ctx.fillStyle = '#fff8ec'; ctx.strokeStyle = '#3b2314'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(30, -8, 5, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(32, 0, 5, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#b8662c'; ctx.beginPath(); ctx.ellipse(-6, 0, 20, 15, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d88a3f'; for (const [a, b] of [[-12, -4], [-2, 3], [-8, 6], [2, -6]]) { ctx.beginPath(); ctx.arc(a, b, 2.2, 0, TAU); ctx.fill(); }
        break;
      case 'pizza':
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(-24, -10); ctx.lineTo(24, -10); ctx.lineTo(0, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
        Kit.roundRect(ctx, -27, -17, 54, 10, 5); ctx.fillStyle = '#d08a3c'; ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c0392b'; for (const [a, b] of [[-9, -2], [8, -2], [0, 8]]) { ctx.beginPath(); ctx.arc(a, b, 4.2, 0, TAU); ctx.fill(); }
        break;
      case 'mandu':
        ctx.fillStyle = '#e2b25a'; ctx.beginPath(); ctx.ellipse(0, 6, 25, 18, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#a86e24'; ctx.lineWidth = 2;
        for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 8, -10 + Math.abs(i) * 2); ctx.lineTo(i * 8 + 3, -4 + Math.abs(i) * 2); ctx.stroke(); }
        ctx.fillStyle = '#9c5a1c'; ctx.fillRect(-23, 3, 46, 3);
        break;
      case 'sushi':
        Kit.roundRect(ctx, -22, -3, 44, 15, 7); ctx.fillStyle = '#fbfbf7'; ctx.fill(); ctx.stroke();
        Kit.roundRect(ctx, -25, -12, 50, 13, 6); ctx.fillStyle = '#f88c5a'; ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#ffe1d0'; ctx.lineWidth = 2;
        for (let i = -14; i <= 14; i += 9) { ctx.beginPath(); ctx.moveTo(i - 3, -10); ctx.lineTo(i + 4, -2); ctx.stroke(); }
        break;
    }
    ctx.restore();
  }
  function line(x1, y1, x2, y2, w, c) {
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  function chopsticks(hx, hy, tx, ty, open) {
    const dx = tx - hx, dy = ty - hy, d = Math.hypot(dx, dy) || 1, px = -dy / d, py = dx / d;
    ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      const ox = px * s * (2 + open * 6), oy = py * s * (2 + open * 6);
      line(hx + px * s * 3, hy + py * s * 3, tx + ox, ty + oy, 6, '#1b1b1b');
      line(hx + px * s * 3, hy + py * s * 3, tx + ox, ty + oy, 3.5, '#e0b878');
    }
  }
  function drawNPCArms() {
    const hand = R.food.tool === 'hand';
    for (const n of R.npcs) {
      if (n.reach <= 0.03) continue;
      const s = n.s, ex = n.x + n.side * 36 * s, ey = n.y - 127 * s;
      const t = npcTip(n);
      let ux = ex - t.x, uy = ey - t.y; const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
      const back = hand ? 8 : Math.min(46, d * 0.6);
      const hx = t.x + ux * back, hy = t.y + uy * back;
      ctx.lineCap = 'round';
      line(ex, ey, hx, hy, 29, '#fff');
      line(ex, ey, hx, hy, 15, n.c.shirt);
      if (!hand) chopsticks(hx, hy, t.x, t.y, n.reach > 0.6 ? 0.8 : 0.2);
      ctx.fillStyle = n.c.skin; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(hx, hy, 9, 0, TAU); ctx.stroke(); ctx.fill();
    }
  }
  function drawPlayerArm() {
    const t = playerTip();
    let dx = 840 - t.x, dy = 780 - t.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const hand = R.food.tool === 'hand';
    const hx = t.x + dx * (hand ? 20 : 118), hy = t.y + dy * (hand ? 20 : 118);
    ctx.lineCap = 'round';
    line(hx + dx * 30, hy + dy * 30, hx + dx * 500, hy + dy * 500, 64, '#fff');
    line(hx + dx * 30, hy + dy * 30, hx + dx * 500, hy + dy * 500, 50, PLAYER.shirt);
    line(hx + dx * 34, hy + dy * 34, hx + dx * 44, hy + dy * 44, 52, Kit.shade(PLAYER.shirt, -0.2));
    if (!hand) chopsticks(hx, hy, t.x, t.y, R.open);
    ctx.fillStyle = PLAYER.skin; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(hx, hy, 24, 0, TAU); ctx.stroke(); ctx.fill();
    if (hand) {
      const px = -dy, py = dx;
      for (const s of [-1, 0, 1]) {
        const fx = hx - dx * 24 + px * s * 11, fy = hy - dy * 24 + py * s * 11;
        ctx.beginPath(); ctx.arc(fx, fy, 7, 0, TAU); ctx.stroke(); ctx.fill();
      }
    }
    if (R.nom > 0) Kit.caption(ctx, '냠!', 640, 520, { size: 34, color: '#e76f51' });
    if (phase === 'play' && R.hoverT > 0.6) Kit.bubble(ctx, t.x + 10, t.y - 30, '(반 잘라 드릴까…?)', { size: 15, bg: '#eef2ff' });
  }
  function drawClearer() {
    const c = R.clr;
    if (!c) return;
    const sc = 1.05, y = 592;
    Kit.drawPerson(ctx, { ...c.c, x: c.x, y, scale: sc, mood: c.state === 'in' ? 'neutral' : 'smirk', arms: 'holding', walk: c.state === 'take' ? 0 : time * 9 });
    if (R.piece.attached === 'clear') {
      const px = c.x, py = y - 122 * sc;
      drawPlate(px, py + 6, true);
      drawFood(R.foodKey, px, py, 1.0, 0);
    }
    if (c.bub && c.bub.d <= 0) Kit.bubble(ctx, c.x, y - 248 * sc, c.bub.text, { size: 17 });
  }
  function drawProps() {
    const d = R.dist;
    if (!d) return;
    const sp = R.npcs[d.who];
    if (d.kind === 'phone' || d.kind === 'video') {
      const x = d.kind === 'video' ? sp.x + 6 : sp.x + 30 * sp.s, y = d.kind === 'video' ? sp.y - 150 * sp.s : sp.y - 214 * sp.s;
      ctx.save(); ctx.translate(x, y); ctx.rotate(d.kind === 'video' ? 0 : 0.25);
      ctx.fillStyle = '#1b1b1b'; Kit.roundRect(ctx, -9, -15, 18, 30, 4); ctx.fill();
      ctx.fillStyle = Math.sin(time * 20) > 0 ? '#7dd3fc' : '#a5f3fc'; ctx.fillRect(-6, -12, 12, 22);
      ctx.restore();
      if (d.kind === 'phone' && R.t - d.at < 0.9) Kit.caption(ctx, '따르릉~', x + 46, y - 30, { size: 20, color: '#e63946' });
    } else if (d.kind === 'toast') {
      for (const n of R.npcs) {
        const x = n.x + 40 * n.s, y = n.y - 236 * n.s + Math.sin(time * 10 + n.i) * 3;
        ctx.fillStyle = '#fcd34d'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 2;
        Kit.roundRect(ctx, x - 9, y - 14, 18, 26, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(x - 8, y - 14, 16, 6);
      }
    }
  }
  function drawBubbles() {
    for (const n of R.npcs) if (n.bub && n.bub.d <= 0) Kit.bubble(ctx, n.x, n.y - 246 * n.s, n.bub.text, { size: 17 });
    if (R.pBub && R.pBub.d <= 0) Kit.bubble(ctx, 470, 518, R.pBub.text, { size: 19, bg: '#fff7d6' });
  }
  function pill(x, y, w, h, fill) {
    Kit.roundRect(ctx, x, y, w, h, h / 2); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1b1b1b'; ctx.stroke();
  }
  function drawHUD() {
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    pill(130, 12, 350, 36, '#fff');
    ctx.fillStyle = '#1b1b1b'; ctx.font = `900 16px ${Kit.FONT}`;
    ctx.fillText(`${G.round + 1}/${G.rounds.length}판 · ${R.def.title} · ${R.def.tag}`, 146, 31);
    pill(130, 54, 290, 30, '#fff');
    ctx.font = `800 14px ${Kit.FONT}`; ctx.fillStyle = '#1b1b1b';
    ctx.fillText(`남은 한 점: ${R.food.name}`, 144, 70);
    const tk = clamp(1 - R.t / R.T, 0, 1);
    ctx.fillStyle = '#e5e7eb'; Kit.roundRect(ctx, 300, 63, 106, 13, 6); ctx.fill();
    ctx.fillStyle = tk > 0.3 ? '#f4a261' : '#9ca3af'; Kit.roundRect(ctx, 300, 63, Math.max(6, 106 * tk), 13, 6); ctx.fill();
    // watched meter
    pill(610, 12, 334, 36, '#fff');
    ctx.fillStyle = '#1b1b1b'; ctx.font = `900 15px ${Kit.FONT}`; ctx.fillText('시선 집중', 626, 31);
    const wk = clamp(R.watchS / 2, 0, 1);
    ctx.fillStyle = '#e5e7eb'; Kit.roundRect(ctx, 706, 22, 150, 18, 9); ctx.fill();
    ctx.fillStyle = wk < 0.45 ? '#52b788' : wk < 0.95 ? '#f4a261' : '#e63946';
    Kit.roundRect(ctx, 706, 22, Math.max(10, 150 * wk), 18, 9); ctx.fill();
    ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 2; Kit.roundRect(ctx, 706, 22, 150, 18, 9); ctx.stroke();
    ctx.fillStyle = '#1b1b1b'; ctx.font = `800 14px ${Kit.FONT}`; ctx.fillText(R.watch ? `${R.watch}명 빤히` : '안 봄', 866, 31);
    if (R.def.momIdx != null) {
      pill(610, 54, 200, 30, '#ffe4e6'); ctx.fillStyle = '#1b1b1b'; ctx.font = `800 14px ${Kit.FONT}`;
      ctx.fillText(`엄마 권유 거절 ${R.refusals}/3`, 626, 70);
    } else if (R.def.bossIdx >= 0) {
      pill(610, 54, 230, 30, '#fff1c1'); ctx.fillStyle = '#1b1b1b'; ctx.font = `800 13px ${Kit.FONT}`;
      ctx.fillText(`${R.npcs[R.def.bossIdx].c.name} 시선은 2배`, 626, 70);
    }
    if (G.round < 2 && (phase === 'play' || phase === 'intro') && R.ext < 0.3) {
      pill(16, 546, 420, 40, 'rgba(255,255,255,.92)');
      ctx.fillStyle = '#1b1b1b'; ctx.font = `800 15px ${Kit.FONT}`;
      ctx.fillText('꾹 누르면 젓가락 쭉~  가까이서 떼면 집기!', 34, 566);
    }
  }
  function drawOverlay() {
    if (phase === 'intro') {
      const k = ease.outBack(Math.min(1, R.introT / 0.4));
      ctx.save(); ctx.translate(480, 230); ctx.scale(k, k);
      Kit.caption(ctx, R.def.title, 0, 0, { size: 64, color: '#1b1b1b' });
      ctx.restore();
      if (R.introT > 0.25) Kit.caption(ctx, R.def.tag, 480, 290, { size: 26, color: '#e63946' });
      if (R.introT > 0.5) Kit.caption(ctx, `남은 한 점: ${R.food.name}`, 480, 335, { size: 28, color: '#1b1b1b' });
    }
    if (phase === 'clash') {
      const c = R.clash;
      if (c.t < 0.9) {
        const p = R.piece;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(time * 3);
        ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 3; ctx.beginPath();
        for (let i = 0; i < 16; i++) { const r = i % 2 ? 22 : 52, a = i / 16 * TAU; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
        drawFood(R.foodKey, p.x, p.y, 1.4, p.rot);
        Kit.caption(ctx, '챙!', p.x, p.y - 80, { size: 60 });
        Kit.caption(ctx, '( 얼음 )', 480, 250, { size: 30, color: '#1b1b1b' });
      } else {
        Kit.caption(ctx, '"드세요" 무한루프', 480, 245, { size: 30, color: '#1b1b1b' });
        for (const [b, label, col] of [[BTN_YIELD, '양보한다 ←', '#bde0fe'], [BTN_TAKE, '→ 먹는다', '#ffd23f']]) {
          ctx.fillStyle = '#1b1b1b'; Kit.roundRect(ctx, b.x, b.y + 5, b.w, b.h, 14); ctx.fill();
          ctx.fillStyle = col; Kit.roundRect(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1b1b1b'; ctx.stroke();
          ctx.fillStyle = '#1b1b1b'; ctx.font = `900 22px ${Kit.FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
        }
      }
    }
    if (phase === 'outcome') {
      const o = R.out;
      const k = ease.outBack(Math.min(1, o.t / 0.45));
      ctx.save(); ctx.translate(480, 245); ctx.scale(k, k);
      Kit.caption(ctx, o.cap, 0, 0, { size: 58, color: o.color });
      ctx.restore();
      if (o.t > 0.5) {
        Kit.caption(ctx, o.sub, 480, 298, { size: 24, color: '#1b1b1b' });
        const rel = o.rel;
        Kit.caption(ctx, rel === 0 ? '인간관계 ±0' : `인간관계 ${rel > 0 ? '+' : ''}${rel}`, 480, 336, { size: 20, color: rel < 0 ? '#e63946' : rel > 0 ? '#2a9d8f' : '#6b7280' });
      }
      if (o.t > 1.3) {
        ctx.font = `800 13px ${Kit.FONT}`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillStyle = 'rgba(0,0,0,.55)';
        ctx.fillText('탭하면 다음 판', 944, 592);
      }
    }
  }
  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate(rand(-7, 7) * shake / 0.35, rand(-7, 7) * shake / 0.35);
    drawBackground(ctx);
    if (R) {
      drawChairs();
      drawNPCs();
      drawTable();
      drawNPCArms();
      const b = basePos();
      if (R.piece.attached !== 'clear') drawPlate(b.x, b.y + 8, false);
      const p = R.piece;
      const free = !p.hidden && p.onHead < 0 && p.attached !== 'clear' && p.attached !== 'fly';
      if (free && !(phase === 'clash' && R.clash.t < 0.9)) drawFood(R.foodKey, p.x, p.y, 1.4, p.rot);
      drawClearer();
      drawProps();
      if (phase !== 'title' && phase !== 'result') drawPlayerArm();
      if (!p.hidden && p.attached === 'fly') drawFood(R.foodKey, p.x, p.y, 1.4, p.rot);
      if (p.onHead >= 0) { const n = R.npcs[p.onHead]; drawFood(R.foodKey, n.x, n.y - 242 * n.s, 1.2, p.rot); }
      drawBubbles();
    }
    ctx.restore();
    if (R && G && phase !== 'title' && phase !== 'result') { drawHUD(); drawOverlay(); }
  }

  // ---------- result ----------
  function headline() {
    const { wins, rel } = G;
    if (wins >= 5) return '눈치 레벨: 젓가락 닌자';
    if (rel <= -8) return '눈치 레벨: 화석';
    if (wins === 0 && rel >= 0) return '평생 양보만 할 사람';
    if (wins === 0) return '먹지도 못하고 욕만 먹음';
    if (rel >= 1) return '눈치 레벨: 프로 사회인';
    if (wins >= 3) return '눈치 레벨: 생존형 먹보';
    return '눈치 레벨: 애매한 사람';
  }
  async function showResult() {
    phase = 'result';
    const n = G.rounds.length;
    const relTxt = (G.rel > 0 ? '+' : '') + G.rel;
    const choice = await Kit.resultScreen(stage, {
      headline: headline(),
      sub: `젓가락 충돌 ${G.clashes}회 · 반 가르기 시도 ${G.fumbles}회\n먹긴 먹은 판 ${G.ate}판 (그중 떳떳한 건 ${G.wins}판)`,
      stats: [
        { label: '승', value: `${G.wins}/${n}` },
        { label: '먹은 판', value: G.ate },
        { label: '인간관계', value: relTxt },
      ],
      shareText: `마지막 한 점 쟁탈전 ${n}판 중 ${G.wins}판 승 · 인간관계 ${relTxt} 🥢`,
    });
    if (choice === 'retry') newGame();
  }

  // ---------- boot ----------
  setupRound(SETTINGS[0], 'samgyeop');
  Kit.loop(update, draw);
  Kit.titleScreen(stage, {
    hook: '저기… 그거 안 드세요?',
    title: '마지막 한 점',
    desc: '꾹 누르면 젓가락이 쭉~ 가까이서 떼면 집는다.\n다들 딴 데 볼 때가 기회. 너무 오래 누르면… 반 잘라주고 싶어진다.',
    button: '젓가락 들기',
  }).then(newGame);
})();

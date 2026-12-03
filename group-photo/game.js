// 단체사진 찍어주기 — 남의 폰으로 남의 가족사진 찍어주는 게임.
'use strict';
(() => {
  const { W, H, rand, pick, shuffle, clamp, ease, FONT } = Kit;

  // ---------- world / camera constants ----------
  const WW = 1800, WH = 1000, GY = 820;          // world size, ground line (feet)
  const VW = 800, VH = 600;                      // world units visible in the viewfinder
  const VF = { x: 72, y: 82, w: 640, h: 480 };   // viewfinder rect on canvas
  const VS = VF.w / VW;
  const VCX = VF.x + VF.w / 2, VCY = VF.y + VF.h / 2;
  const SHUTTER = { x: 811, y: 330, r: 40 };
  const LEVEL_DEG = 1.6;      // |roll| above this = crooked photo
  const MAX_TRIES = 3;
  const ANNOY_T = 15, GIVEUP_T = 24;
  const THUMB_WINDOW = 0.5;   // seconds after a drag where a shutter tap risks the thumb
  const BURST_HOLD = 0.45, BURST_DT = 0.05, BURST_MAX = 160;

  // ---------- CAST: every character (swap in photo cutouts via images) ----------
  const CAST = [
    // 신혼부부
    { id: 'groom', name: '신랑', skin: '#f1c7a1', shirt: '#f4f4f4', pants: '#2b2f3a', hair: '#1d1410', arms: 'hips', s: 1.02, acc: 'sunglassesUp', images: null },
    { id: 'bride', name: '신부', skin: '#f6d2b4', shirt: '#f4f4f4', pants: '#8aa0c8', hair: '#3a2418', longHair: true, s: 0.96, acc: 'flowers', images: null },
    // 4인 가족
    { id: 'dad', name: '아빠', skin: '#e9b98f', shirt: '#2d6a4f', pants: '#3a3a3a', hair: '#221a14', arms: 'down', s: 1.04, acc: 'glasses', images: null },
    { id: 'mom', name: '엄마', skin: '#f3cba8', shirt: '#d1495b', pants: '#2b2f3a', hair: '#3b2a20', longHair: true, s: 0.97, acc: 'visor', images: null },
    { id: 'daughter', name: '수아', skin: '#f6d2b4', shirt: '#ffb4c6', pants: '#5b6cc0', hair: '#2a1d15', longHair: true, s: 0.88, acc: 'ribbon', images: null },
    { id: 'kid1', name: '지호', skin: '#f6d2b4', shirt: '#ffd23f', pants: '#3b6fb6', hair: '#2a1d15', s: 0.6, kid: true, acc: 'cap', images: null },
    // 대학 동기 5명
    { id: 'u1', name: '민수', skin: '#eec09a', shirt: '#3b6fb6', pants: '#222', hair: '#1b1b1b', s: 1.03, images: null },
    { id: 'u2', name: '지연', skin: '#f6d2b4', shirt: '#ff7f50', pants: '#3a4a6a', hair: '#5a3825', longHair: true, s: 0.95, images: null },
    { id: 'u3', name: '태훈', skin: '#e2ad84', shirt: '#6c3483', pants: '#2b2f3a', hair: '#1b1b1b', s: 1.06, acc: 'glasses', images: null },
    { id: 'u4', name: '예린', skin: '#f3cba8', shirt: '#43aa8b', pants: '#f4f4f4', hair: '#2a1d15', longHair: true, s: 0.93, images: null },
    { id: 'u5', name: '동욱', skin: '#d9a47a', shirt: '#e63946', pants: '#2b2f3a', hair: '#3b2a20', s: 1.0, acc: 'cap', images: null },
    // 3대 가족 6명
    { id: 'grandma', name: '할머니', skin: '#e9c0a0', shirt: '#9b5de5', pants: '#4a4a4a', hair: '#cfcfcf', s: 0.88, acc: 'perm', images: null },
    { id: 'grandpa', name: '할아버지', skin: '#e2b28c', shirt: '#7a6a52', pants: '#3a3a3a', hair: '#bdbdbd', s: 0.94, acc: 'hat', images: null },
    { id: 'dad2', name: '큰아들', skin: '#e9b98f', shirt: '#264653', pants: '#2b2f3a', hair: '#1d1410', s: 1.04, images: null },
    { id: 'mom2', name: '며느리', skin: '#f3cba8', shirt: '#f4a261', pants: '#2b2f3a', hair: '#3b2a20', longHair: true, s: 0.96, images: null },
    { id: 'aunt', name: '이모', skin: '#f1c7a1', shirt: '#e76f51', pants: '#5b5b7a', hair: '#6b3a2a', longHair: true, s: 0.95, acc: 'sunglasses', images: null },
    { id: 'kid2', name: '손주', skin: '#f6d2b4', shirt: '#4cc9f0', pants: '#e63946', hair: '#2a1d15', s: 0.58, kid: true, acc: 'cap', images: null },
    // 여행 온 친구 3명
    { id: 't1', name: '소희', skin: '#f6d2b4', shirt: '#ffd23f', pants: '#3b6fb6', hair: '#2a1d15', longHair: true, s: 0.94, acc: 'beret', images: null },
    { id: 't2', name: '다은', skin: '#f3cba8', shirt: '#ff8fab', pants: '#2b2f3a', hair: '#6b3a2a', longHair: true, s: 0.92, images: null },
    { id: 't3', name: '하린', skin: '#eec09a', shirt: '#80ed99', pants: '#4a4e69', hair: '#1b1b1b', s: 0.96, acc: 'glasses', images: null },
    // 동창회 아저씨 4명
    { id: 'a1', name: '김부장', skin: '#e2ad84', shirt: '#4a6fa5', pants: '#3a3a3a', hair: '#1b1b1b', s: 1.0, acc: 'golfcap', images: null },
    { id: 'a2', name: '박사장', skin: '#d9a47a', shirt: '#c0392b', pants: '#2b2f3a', hair: '#2a2a2a', s: 0.98, acc: 'bald', images: null },
    { id: 'a3', name: '최과장', skin: '#e9b98f', shirt: '#f4d35e', pants: '#4a4a4a', hair: '#1b1b1b', s: 1.02, acc: 'glasses', images: null },
    { id: 'a4', name: '이선배', skin: '#e2b28c', shirt: '#2a9d8f', pants: '#3a3a3a', hair: '#555', s: 0.97, acc: 'sunglasses', images: null },
    // 지나가는 사람들 (photobombers)
    { id: 'b1', name: '지나가던 아저씨', skin: '#e2ad84', shirt: '#8d99ae', pants: '#2b2f3a', hair: '#333', s: 1, bomber: { speed: 170, pause: 0.35, arms: 'wave' }, images: null },
    { id: 'b2', name: '셀카봉 관광객', skin: '#f1c7a1', shirt: '#ff6b6b', pants: '#2b2f3a', hair: '#e9c46a', s: 1, acc: 'selfie', bomber: { speed: 120, pause: 0.55, arms: 'reach', walkArms: 'reach' }, images: null },
    { id: 'b3', name: '조깅맨', skin: '#d9a47a', shirt: '#06d6a0', pants: '#111', hair: '#1b1b1b', s: 1, acc: 'headband', bomber: { speed: 330, pause: 0, arms: 'down' }, images: null },
    { id: 'b4', name: '배달 기사', skin: '#e9b98f', shirt: '#118ab2', pants: '#2b2f3a', hair: '#222', s: 1, acc: 'box', bomber: { speed: 230, pause: 0.25, arms: 'holding', walkArms: 'holding' }, images: null },
    { id: 'b5', name: '한복 관광객', skin: '#f6d2b4', shirt: '#ff70a6', pants: '#70d6ff', hair: '#2a1d15', longHair: true, s: 0.95, bomber: { speed: 140, pause: 0.5, arms: 'wave' }, images: null },
  ];
  const CASTMAP = Object.fromEntries(CAST.map((c) => [c.id, c]));
  const BOMBERS = CAST.filter((c) => c.bomber);

  // ---------- groups (one per round) ----------
  const GROUPS = [
    { name: '신혼부부', ids: ['groom', 'bride'], req: 'natural', reqText: '자연스럽게요~ 남산타워 꼭 나오게!', lm: 'tower',
      hello: '저기요~ 혹시 사진 한 장만…', hairFixer: 'bride', blinker: 'groom' },
    { name: '4인 가족', ids: ['dad', 'mom', 'daughter', 'kid1'], req: 'kid', reqText: '애도 꼭 나오게 해주세요… 얘가 좀 뛰어요', lm: 'palace',
      hello: '죄송한데 사진 좀 찍어주실 수 있나요?', blinker: 'mom', hairFixer: 'daughter' },
    { name: '대학 동기 5명', ids: ['u1', 'u2', 'u3', 'u4', 'u5'], req: 'jump', reqText: '점프샷이요! 셋! 하면 찍어주세요', lm: 'tower',
      hello: '저기요!! 사진 한 장만요!!', blinker: 'u3' },
    { name: '3대 가족 6명', ids: ['grandma', 'grandpa', 'dad2', 'mom2', 'aunt', 'kid2'], req: 'full', reqText: '전신 나오게 해주세요! 발까지!', lm: 'palace',
      hello: '학생~ 사진 좀 찍어줘요', blinker: 'grandpa', hairFixer: 'aunt' },
    { name: '여행 온 친구 3명', ids: ['t1', 't2', 't3'], req: 'heart', reqText: '하트 포즈 할게요! 하트 다 나오게요', lm: 'tower',
      hello: '저기 혹시… 사진 한 장만 부탁드려도 돼요?', blinker: 't2', hairFixer: 't1' },
    { name: '동창회 아저씨 4명', ids: ['a1', 'a2', 'a3', 'a4'], req: 'legs', reqText: '다리 길~게 나오게! 발 밑에 딱 맞춰서', lm: 'palace',
      hello: '어이 젊은이, 사진 좀 박아줘', blinker: 'a4', hairFixer: 'a2' },
  ];
  const LM_NAME = { tower: '남산타워', palace: '경복궁' };
  const REQ_HINT = {
    natural: '머리 안 잘리게 · 타워 꼭대기까지',
    kid: '애가 멈췄을 때 찍기',
    jump: '“셋!” 직후 전원 공중일 때',
    full: '발끝까지 전부 화면 안에',
    heart: '모두 하트 하고 있을 때',
    legs: '발을 화면 맨 아래에 붙이기',
  };

  // ---------- lines ----------
  const LINES = {
    thumb: ['엄지 나왔어요ㅋㅋㅋ', '이거… 손가락이죠?', '분홍색 이거 뭐예요?', '{lm}보다 엄지가 더 커요', '엄지 셀카 찍으셨네', '손가락 출연료 드려야 하나…', '노을인 줄 알았는데 손가락이네', '엄지가 주인공이네요', '이거 손가락 화보예요?'],
    blink: ['눈 감았잖아요', '{who} 또 눈 감았어', '{who} 자는 거 같아', '이거 졸업사진이면 큰일남', '왜 꼭 {who}만 감냐고', '평화롭게 주무시네요', '실눈도 아니고 완전 감았어', '{who} 명상 중이야?', '눈 뜬 버전 없어요?'],
    headCut: ['머리 잘렸는데요', '{who} 이마 어디 갔어요?', '{who} 정수리 실종', '머리가 반만 나왔어', '이거 공포사진이에요?', '앞머리 하고 왔는데…', '{who} 얼굴 짤렸어요ㅠ', '목 위로 없어요 {who}'],
    memberOut: ['{who} 안 나왔는데요?', '{who}는요…?', '{who} 빼고 찍었네', '한 명 잘렸어요', '가족이 한 명 줄었어요', '{who} 투명인간이에요?', '{who} 여기 서 있었는데', '인원 체크 안 하셨죠'],
    landmark: ['{lm} 잘렸는데요', '{lm} 꼭대기 어디 갔어요?', '여기 {lm}인 거 아무도 모르겠다', '그냥 동네 공원 같아요', '배경 때문에 온 건데…', '{lm} 왔다는 증거가 없어', '이러면 집 앞이랑 똑같잖아', '{lm} 반밖에 없어요'],
    crooked: ['사진 기울었어요', '우리 다 미끄러질 것 같아', '{lm} 피사의 사탑 됐네', '수평 안 맞아요ㅠ', '멀미 나요 이 사진', '지구가 기울었나?', '왜 다 비스듬해', '한쪽으로 쏠렸어요'],
    photobomb: ['뒤에 저 사람 누구예요?', '모르는 사람이 브이 하고 있어', '저 분도 가족이에요?', '남의 사진에 왜 나와요ㅋㅋ', '모르는 사람이 제일 잘 나옴', '이 분 표정이 제일 좋네', '가족사진에 손님이…', '누구세요 진짜'],
    hairFix: ['{who} 머리 만지고 있었잖아', '손 내리고 찍어주지…', '{who} 앞머리 정리 중이었는데', '머리 넘기는 거 찍혔어', '이거 샴푸 광고예요?', '왜 하필 그때 찍어요', '{who} 팔이 얼굴 가렸어', '{who} 머리 망했대'],
    kid: ['{who} 흔들렸어요', '{who} 유령처럼 나왔어', '애가 또 뛰어다녀', '{who} 잔상만 남았네', '{who} 흐릿해요ㅠ', '가만히 있으라니까!', '애가 순간이동 했어', '{who} 어디 갔어?!'],
    legs: ['다리 짧게 나왔어', '다리 좀 길게 찍어주시지…', '{who} 원래 이것보다 길어요', '발이 잘렸어요', '무릎 밑으로 없어요', '숏다리 가족 됐네', '바닥에 좀 맞춰주세요ㅠ', '전신 나오게 해달랬는데…'],
    jump: ['{who}만 땅에 있어', '점프 타이밍 놓쳤어요', '착지할 때 찍었네', '다 쭈그려 있어', '셋! 하면 찍어야죠!', '이거 점프샷 아니고 스쿼트샷', '{who} 혼자 안 뛰었네', '점프 안 한 것 같아'],
    heart: ['하트 하나 빠졌어요', '{who} 팔 내렸잖아', '하트가 반쪽이야', '{who} 팔 아파서 내린 거 찍혔어', '하트가 깨졌어요', '{who} 하트 안 함', '이거 하트 아니고 만세', '하트 실패…'],
    annoyed: ['표정 다 굳었어요', '웃다가 광대 경련 났어', '다들 표정이 왜 이래', '증명사진 같아요', '기다리다 지쳤어요', '미소가 사라졌어', '이거 화난 가족사진이야', '입꼬리 쥐났어요'],
    timeout: ['저기요…?', '혹시… 찍고 계신 거죠?', '저희 팔 떨어질 것 같아요', '…아직이에요?'],
    storage: ['폰 용량 꽉 찼어요…', '저장공간 부족 뜨는데요', '사진 지우느라 여행 끝나겠다', '폰이 뜨거워요… 연사 그만…'],
  };
  const ISSUE_LABEL = {
    thumb: '엄지 출연', blink: '눈 감음', headCut: '머리 잘림', memberOut: '인원 누락', landmark: '랜드마크 잘림', crooked: '수평 실패',
    photobomb: '행인 난입', hairFix: '머리 손질 중', kid: '애 흔들림', legs: '다리 짧음', jump: '점프 실패', heart: '하트 붕괴',
    annoyed: '표정 굳음', timeout: '시간 초과', storage: '용량 초과',
  };
  const ISSUE_ORDER = ['timeout', 'storage', 'thumb', 'photobomb', 'memberOut', 'headCut', 'blink', 'hairFix', 'kid', 'jump', 'heart', 'landmark', 'crooked', 'annoyed', 'legs'];
  const ONE_MORE = [['한 장만 더요…', '죄송한데 한 장만 더…', '한 번만 더 부탁드려요…'], ['한 장만 더요… 진짜 마지막', '한 장만… 더요…', '진짜 죄송한데 한 장만 더요…']];
  const GIVE_UP = ['아 그냥 셀카로 찍을게요…', '감사합니다… (진심 아님)', '저희가 알아서 할게요ㅎㅎ', '폰 주세요… 괜찮아요…', '아 네… 추억이죠 뭐'];
  const SUCCESS = ['오 잘 나왔다!', '인생샷이다!!', '감사합니다~!', '사진 작가세요?', '프사 바꿔야지', '{lm}까지 딱 나왔네', '역시 부탁하길 잘했어', '어머 우리 가족 맞아?'];
  const BURST = ['…{n}장이요?', '갤러리가 터졌어요', '이거 언제 다 골라요…', '연사 하셨어요…?', '동영상 찍으신 줄', '폰 뜨거워요', '고마운데… 좀 무서워요', '배터리 2% 됐어요'];
  const CHAT = ['김치~', '웃어 웃어', '다리 길게요!', '{lm} 나와요?', '하나 둘 셋 하면 찍는 거죠?', '나 왼쪽 얼굴이 나아', '턱 당겨!', '브이 할까?'];
  const CHAT_ANNOYED = ['아직이에요…?', '팔 아파…', '광대 아파요', '…찍으신 거죠?', '웃는 거 힘들다'];
  const CHAT_KID = ['엄마 나 저기 갈래!', '비둘기다!', '안 찍어!', '배고파', '헤헤'];

  // ---------- stage ----------
  const stage = Kit.createStage();
  const ctx = stage.ctx;
  const ptr = Kit.pointer(stage);
  const photoCv = document.createElement('canvas');
  photoCv.width = 400; photoCv.height = 300;
  const pctx = photoCv.getContext('2d');
  const today = (() => { const d = new Date(); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; })();

  // ---------- state ----------
  let S = null;  // whole game
  let R = null;  // current round
  let phase = 'title', pt = 0, gt = 0;
  const cam = { x: 900, y: 580 };
  const shake = { x: 0, y: 0, roll: 0, ax: 0, rollAmp: 0, ph: [0, 0, 0, 0, 0, 0] };
  let dragging = false, lastX = 0, lastY = 0, lastDragEnd = -10;
  let press = null;     // active shutter press / burst
  let talk = null;      // intro / review dialogue
  let flashT = 0;

  const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

  function newGame() {
    S = { order: shuffle(GROUPS), idx: 0, good: 0, shots: 0, thumbs: 0, burstFrames: 0, fails: {}, firstTry: 0 };
    startRound();
  }

  function startRound() {
    const g = S.order[S.idx];
    const lm = { type: g.lm, x: rand(820, 980) };
    lm.keys = g.lm === 'tower'
      ? [[lm.x, 332], [lm.x - 30, 420], [lm.x + 30, 420]]
      : [[lm.x - 150, 348], [lm.x + 150, 348], [lm.x - 300, 452], [lm.x + 300, 452]];
    const gx = g.lm === 'tower' ? lm.x + pick([-1, 1]) * rand(120, 220) : lm.x + rand(-70, 70);
    const adults = g.ids.filter((id) => !CASTMAP[id].kid);
    const spacing = 102;
    const members = adults.map((id, i) => {
      const c = CASTMAP[id];
      return mkMember(c, gx + (i - (adults.length - 1) / 2) * spacing + rand(-6, 6), GY + rand(-3, 3), g);
    });
    const span = (adults.length - 1) * spacing + 80;
    let kid = null;
    for (const id of g.ids) if (CASTMAP[id].kid) {
      kid = mkMember(CASTMAP[id], gx + rand(-60, 60), GY + 30, g);
      kid.isKid = true; kid.wait = rand(0.8, 1.6); kid.tx = kid.x; kid.dir = 1; kid.speed = rand(240, 320);
      members.push(kid);
    }
    // extra random hair-fixer sometimes, so replays differ
    if (!g.hairFixer && Math.random() < 0.5) members[Math.floor(rand(0, adults.length))].hairFix = true;
    R = {
      g, lm, gx, span, members, kid, bombers: [], bomberT: rand(2.5, 4.5), heartT: rand(1.5, 3),
      jumpClock: -0.6, jumpWord: '', tries: 0, patT: 0, chat: null, chatT: rand(1.2, 2.2), lastIssues: null,
    };
    if (g.req === 'jump') {
      const late = pick(members);
      members.forEach((m) => { m.jumpDelay = m === late ? rand(0.08, 0.2) : rand(0, 0.04); });
    }
    cam.x = clamp(gx + pick([-1, 1]) * rand(140, 230), VW / 2, WW - VW / 2);
    cam.y = clamp(570 + pick([-1, 1]) * rand(80, 150), VH / 2, WH - VH / 2);
    shake.ax = 7 + S.idx * 1.6;
    shake.rollAmp = 2.4 + S.idx * 0.25;
    for (let i = 0; i < 6; i++) shake.ph[i] = rand(0, 6.28);
    startIntro();
  }

  function mkMember(c, x, y, g) {
    return {
      c, x, y, s: c.s * rand(0.97, 1.03), flip: Math.random() < 0.5,
      blinkNext: rand(0.8, 4), blinkT: 0, blinker: g.blinker === c.id,
      hairFix: g.hairFixer === c.id, hairNext: rand(1.5, 3.5), hairT: 0,
      drop: 0, jumpH: 0, jumpDelay: 0, walk: 0, isKid: false,
    };
  }

  // ---------- dialogue scenes ----------
  function startIntro() {
    const ms = R.members, g = R.g;
    const second = ms.length > 1 ? 1 : 0;
    talk = {
      polaroid: false, verdict: null, caption: `손님 ${S.idx + 1}/${S.order.length}`, capColor: '#1b1b1b', baseMood: 'happy', t: 0, shown: 0, nextAt: 0.7,
      lines: [
        { who: 0, text: g.hello, mood: 'happy' },
        { who: second, text: g.reqText, mood: 'smirk' },
        { who: 0, text: '여기 누르시면 돼요~', mood: 'happy' },
      ],
      done: () => startFrame(true),
    };
    phase = 'intro'; pt = 0;
  }

  function startFrame(first) {
    phase = 'frame'; pt = 0;
    R.patT = 0; R.chat = null; R.chatT = rand(1.2, 2.2); press = null; dragging = false;
    if (first && S.idx === 0) Kit.toast(stage, '드래그로 구도 잡고, 셔터 탭!', 2200);
    if (!first) Kit.toast(stage, `재촬영 ${R.tries + 1}/${MAX_TRIES}`, 1200);
  }

  function startReview(res) {
    const majors = res.issues.filter((i) => i.major);
    const ok = majors.length === 0;
    R.tries++;
    S.shots += res.burstN || (res.timeout ? 0 : 1);
    if (res.thumb) S.thumbs++;
    if (res.burstN) S.burstFrames += res.burstN;
    majors.forEach((i) => { S.fails[i.type] = (S.fails[i.type] || 0) + 1; });
    if (ok) { S.good++; if (R.tries === 1) S.firstTry++; }

    const ms = R.members;
    const adultsIdx = ms.map((m, i) => (m.isKid ? -1 : i)).filter((i) => i >= 0);
    const vars = { lm: LM_NAME[R.lm.type], n: res.burstN };
    const lines = [];
    let lastSpeaker = -1;
    const speaker = (whoName) => {
      let cand = adultsIdx.filter((i) => i !== lastSpeaker && ms[i].c.name !== whoName);
      if (!cand.length) cand = adultsIdx;
      lastSpeaker = pick(cand);
      return lastSpeaker;
    };
    if (res.burstN) lines.push({ who: speaker(), text: fill(pick(BURST), vars), mood: 'shocked' });
    if (ok) {
      const minor = res.issues.find((i) => i.type === 'legs');
      if (minor) lines.push({ who: speaker(), text: '다리는 좀 짧은데… 뭐 괜찮아요', mood: 'smirk' });
      lines.push({ who: speaker(), text: fill(pick(SUCCESS), vars), mood: 'happy' });
      if (res.burstN) lines.push({ who: speaker(), text: '그래도… 한 장은 건졌네요', mood: 'smirk' });
      else if (ms.length > 2 && Math.random() < 0.5) lines.push({ who: speaker(), text: pick(['보정 안 해도 되겠다', '나 이거 액자 할래', '단톡방에 올려야지', '진짜 감사해요!']), mood: 'happy' });
    } else {
      const types = ISSUE_ORDER.filter((t) => majors.some((i) => i.type === t)).slice(0, 3);
      for (const t of types) {
        const iss = majors.find((i) => i.type === t);
        const who = speaker(iss.who);
        const moodFor = { thumb: 'shocked', photobomb: 'shocked', blink: 'smirk', annoyed: 'angry', timeout: 'annoyed', kid: 'angry' };
        const pool = iss.who ? LINES[t] : LINES[t].filter((l) => !l.includes('{who}'));
        lines.push({ who, text: fill(pick(pool), { ...vars, who: iss.who || '' }), mood: moodFor[t] || pick(['annoyed', 'sad']) });
        if (t === 'kid' && R.kid) lines.push({ who: ms.indexOf(R.kid), text: pick(['헤헤', '나 빨랐지?', '또 찍어!', '안 보였지롱']), mood: 'happy' });
      }
      if (R.tries < MAX_TRIES) lines.push({ who: 0, text: pick(ONE_MORE[R.tries - 1]), mood: 'sad' });
      else lines.push({ who: 0, text: pick(GIVE_UP), mood: 'annoyed' });
    }
    const top = ok ? null : ISSUE_ORDER.find((t) => majors.some((i) => i.type === t));
    const roundOver = ok || R.tries >= MAX_TRIES;
    talk = {
      polaroid: true, verdict: ok ? '건짐!' : (roundOver ? '폰 회수' : '망함'),
      caption: ok ? (res.burstN ? '건짐… (연사로)' : '건짐! 📸') : (roundOver ? `폰 회수당함 · ${ISSUE_LABEL[top]}` : `${ISSUE_LABEL[top]} · 재촬영 요청`),
      capColor: ok ? '#2a9d8f' : '#e63946', baseMood: ok ? 'happy' : 'neutral', t: 0, shown: 0, nextAt: 0.9, lines,
      done: () => {
        if (!roundOver) return startFrame(false);
        S.idx++;
        if (S.idx >= S.order.length) return finishGame();
        startRound();
      },
    };
    phase = 'review'; pt = 0;
    setTimeout(() => Kit.sfx.play(ok ? 'good' : 'bad'), 350);
  }

  function talkAdvance() {
    if (!talk) return;
    if (talk.shown < talk.lines.length) { talk.shown++; talk.nextAt = talk.t + 1.3; Kit.sfx.play('pop'); return; }
    if (talk.t < 0.4) return;
    const d = talk.done; talk = null; d();
  }

  async function finishGame() {
    phase = 'result';
    const n = S.order.length, g = S.good;
    const headline = g === n ? '전속 웨딩 작가 데뷔 📸' : g >= 4 ? '관광지 공식 사진 맛집' : g >= 2 ? '평범하게 착한 행인' : g === 1 ? '엄지 출연 전문가' : '폰 돌려받기 1순위';
    const worst = Object.entries(S.fails).sort((a, b) => b[1] - a[1])[0];
    const sub = worst ? `가장 많이 들은 말: “${ISSUE_LABEL[worst[0]]}” (${worst[1]}번)` : '불평 0건. 사실 사진 전공이죠?';
    const res = await Kit.resultScreen(stage, {
      headline, sub,
      stats: [
        { label: '건진 그룹', value: `${g}/${n}` },
        { label: '총 촬영', value: `${S.shots}장` },
        { label: '한 방에 성공', value: `${S.firstTry}` },
        { label: '엄지 출연', value: `${S.thumbs}회` },
      ],
      shareText: `남의 가족사진 ${S.shots}장 중 ${g}장 건짐 📸${S.thumbs ? ` (엄지 출연 ${S.thumbs}회)` : ''}`,
    });
    if (res === 'retry') newGame();
  }

  // ---------- shutter / capture ----------
  function rollThumb() {
    const hasty = dragging || gt - lastDragEnd < THUMB_WINDOW;
    return Math.random() < (hasty ? 0.7 : 0.03);
  }

  function shutterDown() {
    if (phase !== 'frame' || press) return;
    press = { t: 0, burst: false, n: 0, acc: 0, thumb: rollThumb(), best: null, bestScore: Infinity };
    dragging = false;
  }

  function shutterUp() {
    if (!press || phase !== 'frame') return;
    const p = press; press = null;
    if (p.burst) {
      if (!p.best) burstFrame(p);
      const issues = p.best.slice();
      if (p.n >= BURST_MAX) issues.push({ type: 'storage', major: true });
      shoot({ issues, thumb: p.thumb, burstN: p.n });
    } else {
      const issues = evaluate(p.thumb);
      renderSnapshot(p.thumb);
      shoot({ issues, thumb: p.thumb });
    }
  }

  function burstFrame(p) {
    p.n++;
    const issues = evaluate(p.thumb);
    const score = issues.reduce((a, i) => a + (i.major ? 10 : 1), 0);
    if (score < p.bestScore) { p.bestScore = score; p.best = issues; renderSnapshot(p.thumb); }
    if (p.n % 2) Kit.sfx.play('click');
  }

  let pendingRes = null;
  function shoot(res) {
    Kit.sfx.play('click'); Kit.sfx.noise(0.09, 0.25, 2500);
    pendingRes = res; phase = 'flash'; flashT = 0;
  }

  // ---------- evaluation ----------
  function evaluate(thumb) {
    const cx = cam.x + shake.x, cy = cam.y + shake.y, roll = shake.roll;
    const c = Math.cos(-roll), s = Math.sin(-roll);
    const view = (px, py) => { const dx = px - cx, dy = py - cy; return [dx * c - dy * s, dx * s + dy * c]; };
    const inF = (px, py, m = 0) => { const v = view(px, py); return Math.abs(v[0]) <= VW / 2 - m && Math.abs(v[1]) <= VH / 2 - m; };
    const req = R.g.req;
    const out = [];
    const add = (type, who, major = true) => out.push({ type, who, major });

    if (thumb) add('thumb');
    let feetCut = false, feetHigh = false, grounded = null, airborne = 0;
    for (const m of R.members) {
      const by = m.y - m.jumpH;
      const name = m.c.name;
      const heartUp = req === 'heart' && m.drop <= 0;
      const top = by - 242 * m.s - (heartUp ? 52 * m.s : 0);
      if (!inF(m.x, by - 120 * m.s, -10)) { add('memberOut', name); continue; }
      if (!inF(m.x, top, 2) || !inF(m.x - 24 * m.s, by - 225 * m.s, 0) || !inF(m.x + 24 * m.s, by - 225 * m.s, 0)) add('headCut', name);
      if (m.blinkT > 0) add('blink', name);
      if (m.hairT > 0) add('hairFix', name);
      if (m.isKid && m.wait <= 0) add('kid', name);
      if (req === 'heart' && m.drop > 0) add('heart', name);
      if (req === 'jump') { if (m.jumpH > 38) airborne++; else if (!grounded) grounded = name; }
      if (!inF(m.x, m.y + 8, 0)) feetCut = true;
      else if (VH / 2 - view(m.x, m.y + 8)[1] > VH * 0.2) feetHigh = true;
    }
    if (req === 'jump' && grounded) add('jump', airborne ? grounded : null);
    if (!R.lm.keys.every(([x, y]) => inF(x, y, 4))) add('landmark');
    for (const b of R.bombers) if (inF(b.x, b.y - 120 * b.s, 25)) { add('photobomb'); break; }
    if (Math.abs(roll) * 180 / Math.PI > LEVEL_DEG) add('crooked');
    if (R.patT > ANNOY_T) add('annoyed');
    if (req !== 'jump' && (feetCut || feetHigh)) {
      const strict = req === 'full' ? feetCut : req === 'legs';
      add('legs', pick(R.members.filter((m) => !m.isKid)).c.name, strict);
    }
    return out;
  }

  // ---------- update ----------
  function update(dt) {
    gt += dt; pt += dt;
    if (phase === 'intro' || phase === 'review') {
      talk.t += dt;
      if (talk.shown < talk.lines.length && talk.t >= talk.nextAt) { talk.shown++; talk.nextAt = talk.t + 1.3; Kit.sfx.play('pop'); }
      return;
    }
    if (phase === 'flash') {
      flashT += dt;
      if (flashT > 0.35) startReview(pendingRes);
      return;
    }
    if (phase !== 'frame') return;

    R.patT += dt;
    // hand shake
    const t = gt, ph = shake.ph, a = shake.ax;
    shake.x = a * (0.6 * Math.sin(t * 1.3 + ph[0]) + 0.3 * Math.sin(t * 3.7 + ph[1]) + 0.1 * Math.sin(t * 9.1));
    shake.y = a * (0.6 * Math.sin(t * 1.1 + ph[2]) + 0.3 * Math.sin(t * 4.1 + ph[3]) + 0.1 * Math.sin(t * 8.3));
    const rollDeg = shake.rollAmp * (0.75 * Math.sin(t * 0.9 + ph[4]) + 0.25 * Math.sin(t * 2.3 + ph[5]));
    shake.roll = rollDeg * Math.PI / 180;

    updateWorld(dt);

    // chatter
    R.chatT -= dt;
    if (R.chat) { R.chat.t -= dt; if (R.chat.t <= 0) R.chat = null; }
    if (R.chatT <= 0) {
      const m = pick(R.members);
      const annoyed = R.patT > ANNOY_T - 3;
      const pool = m.isKid ? CHAT_KID : annoyed ? CHAT_ANNOYED : CHAT;
      R.chat = { m, text: fill(pick(pool), { lm: LM_NAME[R.lm.type] }), t: 1.7 };
      R.chatT = rand(2.6, 4.2);
    }

    // burst
    if (press) {
      press.t += dt;
      if (!press.burst && press.t > BURST_HOLD) { press.burst = true; Kit.toast(stage, '연사 모드…?', 900); }
      if (press.burst) {
        press.acc += dt;
        while (press.acc >= BURST_DT && press.n < BURST_MAX) { press.acc -= BURST_DT; burstFrame(press); }
        if (press.n >= BURST_MAX) shutterUp();
      }
    }
    if (phase === 'frame' && R.patT > GIVEUP_T && !press) {
      renderSnapshot(false);
      shoot({ issues: [{ type: 'timeout', major: true }], timeout: true });
    }
  }

  function updateWorld(dt) {
    const req = R.g.req;
    for (const m of R.members) {
      m.blinkNext -= dt; m.blinkT -= dt;
      if (m.blinkNext <= 0) { m.blinkT = 0.2; m.blinkNext = rand(2.4, 5.5) * (m.blinker ? 0.4 : 1); }
      if (m.hairFix) {
        m.hairNext -= dt; m.hairT -= dt;
        if (m.hairNext <= 0) { m.hairT = rand(0.9, 1.5); m.hairNext = m.hairT + rand(2.6, 4.5); }
      }
      if (m.drop > 0) m.drop -= dt;
    }
    // kid runs around
    const k = R.kid;
    if (k) {
      if (k.wait > 0) {
        k.wait -= dt;
        if (k.wait <= 0) {
          const inside = Math.random() < 0.6;
          k.tx = inside ? R.gx + rand(-R.span / 2, R.span / 2) : R.gx + pick([-1, 1]) * (R.span / 2 + rand(90, 280));
          k.tx = clamp(k.tx, 120, WW - 120);
        }
      } else {
        const d = k.tx - k.x;
        k.dir = Math.sign(d) || 1; k.flip = k.dir < 0;
        const step = k.speed * dt;
        if (Math.abs(d) <= step) { k.x = k.tx; k.wait = rand(1.3, 2.8); k.walk = 0; }
        else { k.x += k.dir * step; k.walk += dt * 16; }
      }
    }
    // heart pose: someone keeps dropping their arms
    if (req === 'heart') {
      R.heartT -= dt;
      if (R.heartT <= 0) {
        const m = pick(R.members.filter((x) => !x.isKid));
        m.drop = rand(0.9, 1.6);
        R.heartT = m.drop + rand(1.6, 3.2);
      }
    }
    // jump shot cycle
    if (req === 'jump') {
      R.jumpClock += dt;
      const cyc = 4.4, c = ((R.jumpClock % cyc) + cyc) % cyc;
      const word = R.jumpClock < 0 ? '' : c < 0.5 ? '' : c < 1.1 ? '하나!' : c < 1.7 ? '둘!' : c < 2.4 ? '셋!' : '';
      if (word && word !== R.jumpWord) Kit.sfx.play(word === '셋!' ? 'pop' : 'tick');
      R.jumpWord = word;
      for (const m of R.members) {
        const u = (c - 1.95 - m.jumpDelay) / 0.62;
        m.jumpH = R.jumpClock >= 0 && u > 0 && u < 1 ? 95 * Math.sin(Math.PI * u) : 0;
      }
    }
    // photobombers
    for (let i = R.bombers.length - 1; i >= 0; i--) {
      const b = R.bombers[i];
      const atPause = b.pauseAt !== null && (b.dir > 0 ? b.x >= b.pauseAt : b.x <= b.pauseAt);
      if (atPause) { b.pauseLeft -= dt; b.walk = 0; if (b.pauseLeft <= 0) b.pauseAt = null; }
      else { b.x += b.dir * b.speed * dt; b.walk += dt * b.speed / 22; }
      if ((b.dir > 0 && b.x > cam.x + 720) || (b.dir < 0 && b.x < cam.x - 720)) {
        R.bombers.splice(i, 1);
        R.bomberT = rand(1.8, 4.5);
      }
    }
    if (!R.bombers.length) {
      R.bomberT -= dt;
      if (R.bomberT <= 0) {
        const c = pick(BOMBERS), dir = pick([-1, 1]), front = Math.random() < 0.3;
        R.bombers.push({
          c, dir, front, flip: dir < 0, x: cam.x - dir * 560,
          y: front ? GY + 60 : GY - 48, s: (front ? 1.05 : 0.8) * c.s,
          speed: c.bomber.speed * rand(0.85, 1.15), walk: 0,
          pauseAt: Math.random() < c.bomber.pause ? R.gx + rand(-180, 180) : null, pauseLeft: rand(1.1, 2.2),
        });
      }
    }
  }

  // ---------- input ----------
  const inVF = (x, y) => x >= VF.x && x <= VF.x + VF.w && y >= VF.y && y <= VF.y + VF.h;
  ptr.onDown = (p) => {
    if (phase === 'intro' || phase === 'review') { talkAdvance(); return; }
    if (phase !== 'frame') return;
    if (Math.hypot(p.x - SHUTTER.x, p.y - SHUTTER.y) < SHUTTER.r + 16) { shutterDown(); return; }
    if (inVF(p.x, p.y) && !press) { dragging = true; lastX = p.x; lastY = p.y; }
  };
  ptr.onMove = (p) => {
    if (!dragging || phase !== 'frame') return;
    cam.x = clamp(cam.x - (p.x - lastX) / VS, VW / 2, WW - VW / 2);
    cam.y = clamp(cam.y - (p.y - lastY) / VS, VH / 2, WH - VH / 2);
    lastX = p.x; lastY = p.y;
  };
  ptr.onUp = () => {
    if (dragging) { dragging = false; lastDragEnd = gt; }
    if (press) shutterUp();
  };
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    e.preventDefault();
    if (e.repeat) return;
    if (phase === 'intro' || phase === 'review') talkAdvance();
    else if (phase === 'frame') shutterDown();
  });
  window.addEventListener('keyup', (e) => { if (e.code === 'Space' && press) shutterUp(); });

  // ---------- drawing: world ----------
  const CLOUDS = [[180, 140, 1], [620, 90, 1.3], [1100, 170, 0.9], [1500, 110, 1.2], [1720, 230, 0.8], [380, 280, 0.7]];
  function cloud(c, x, y, k) {
    c.beginPath();
    c.ellipse(x, y, 70 * k, 26 * k, 0, 0, Math.PI * 2);
    c.ellipse(x - 45 * k, y + 6 * k, 40 * k, 20 * k, 0, 0, Math.PI * 2);
    c.ellipse(x + 40 * k, y - 10 * k, 46 * k, 28 * k, 0, 0, Math.PI * 2);
    c.fill();
  }

  // Landmark backdrop in world coords (0..WW, 0..WH).
  function drawBackground(c, lm) {
    const X = lm.x;
    const sky = c.createLinearGradient(0, 0, 0, 640);
    sky.addColorStop(0, '#5fa8ee'); sky.addColorStop(1, '#d4ecff');
    c.fillStyle = sky; c.fillRect(0, 0, WW, WH);
    c.fillStyle = 'rgba(255,255,255,0.9)';
    for (const [x, y, k] of CLOUDS) cloud(c, x, y, k);

    if (lm.type === 'tower') {
      // far ridges
      c.fillStyle = '#8fb9a0';
      c.beginPath(); c.moveTo(0, 640);
      for (let x = 0; x <= WW; x += 150) c.lineTo(x, 600 - Math.sin(x * 0.006 + 1) * 40);
      c.lineTo(WW, 700); c.lineTo(0, 700); c.fill();
      // 남산
      c.fillStyle = '#4f8a4b';
      c.beginPath(); c.moveTo(X - 760, 700);
      c.bezierCurveTo(X - 450, 640, X - 220, 552, X, 552);
      c.bezierCurveTo(X + 220, 552, X + 450, 640, X + 760, 700);
      c.lineTo(X + 760, 720); c.lineTo(X - 760, 720); c.fill();
      c.fillStyle = '#3f7a3d';
      for (let i = -5; i <= 5; i++) { c.beginPath(); c.arc(X + i * 110, 600 + Math.abs(i) * 14, 34, Math.PI, 0); c.fill(); }
      // N서울타워
      c.fillStyle = '#9aa3ad'; c.fillRect(X - 26, 528, 52, 28);
      c.fillStyle = '#eef0f3';
      c.beginPath(); c.moveTo(X - 11, 530); c.lineTo(X - 7, 436); c.lineTo(X + 7, 436); c.lineTo(X + 11, 530); c.fill();
      c.fillStyle = '#d5d9e0'; Kit.roundRect(c, X - 31, 404, 62, 36, 12); c.fill();
      c.fillStyle = '#4b5d78'; c.fillRect(X - 29, 414, 58, 9);
      c.fillStyle = '#eef0f3'; c.fillRect(X - 6, 376, 12, 30);
      for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#fff' : '#e63946'; c.fillRect(X - 3, 336 + i * 8, 6, 8); }
      c.fillStyle = '#e63946'; c.beginPath(); c.arc(X, 334, 3.5, 0, Math.PI * 2); c.fill();
      // plaza + love-lock fence
      c.fillStyle = '#c5cfa8'; c.fillRect(0, 700, WW, WH - 700);
      c.fillStyle = '#b3bd95'; c.fillRect(0, 700, WW, 12);
      c.strokeStyle = '#6b6f76'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(0, 690); c.lineTo(WW, 690); c.moveTo(0, 735); c.lineTo(WW, 735); c.stroke();
      const lock = ['#e63946', '#ffd23f', '#4cc9f0', '#ff8fab', '#80ed99'];
      for (let x = 0; x < WW; x += 60) {
        c.fillStyle = '#6b6f76'; c.fillRect(x, 684, 6, 60);
        for (let j = 0; j < 4; j++) { c.fillStyle = lock[(x / 60 + j) % 5]; c.fillRect(x + 12 + j * 11, 694 + (j % 2) * 18, 8, 10); }
      }
    } else {
      // 북악산
      c.fillStyle = '#7aa27a';
      c.beginPath(); c.moveTo(X - 800, 620); c.quadraticCurveTo(X - 300, 420, X + 180, 300); c.quadraticCurveTo(X + 500, 400, X + 900, 600); c.lineTo(X + 900, 640); c.lineTo(X - 800, 640); c.fill();
      c.fillStyle = '#93b98e';
      c.beginPath(); c.moveTo(0, 620); c.quadraticCurveTo(300, 520, 700, 600); c.lineTo(700, 640); c.lineTo(0, 640); c.fill();
      // terrace
      c.fillStyle = '#cfc6b4'; c.fillRect(X - 340, 560, 680, 70);
      c.strokeStyle = '#a99f8b'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(X - 340, 585); c.lineTo(X + 340, 585); c.stroke();
      // lower hall
      c.fillStyle = '#2f6e5a'; c.fillRect(X - 250, 478, 500, 82);
      c.fillStyle = '#b23a2e';
      for (let i = -5; i <= 5; i++) c.fillRect(X + i * 46 - 5, 478, 10, 82);
      // lower roof
      c.fillStyle = '#3a3f46';
      c.beginPath(); c.moveTo(X - 302, 450); c.quadraticCurveTo(X - 260, 482, X - 230, 484); c.lineTo(X + 230, 484); c.quadraticCurveTo(X + 260, 482, X + 302, 450);
      c.lineTo(X + 200, 430); c.lineTo(X - 200, 430); c.fill();
      c.fillStyle = '#3e8a74'; c.fillRect(X - 228, 482, 456, 5);
      // upper hall
      c.fillStyle = '#2f6e5a'; c.fillRect(X - 170, 404, 340, 30);
      c.fillStyle = '#b23a2e'; for (let i = -3; i <= 3; i++) c.fillRect(X + i * 52 - 4, 404, 8, 30);
      // upper roof
      c.fillStyle = '#3a3f46';
      c.beginPath(); c.moveTo(X - 232, 392); c.quadraticCurveTo(X - 200, 414, X - 175, 414); c.lineTo(X + 175, 414); c.quadraticCurveTo(X + 200, 414, X + 232, 392);
      c.lineTo(X + 150, 352); c.lineTo(X - 150, 352); c.fill();
      c.fillStyle = '#22262b'; c.fillRect(X - 154, 344, 308, 10);
      c.fillRect(X - 160, 336, 12, 16); c.fillRect(X + 148, 336, 12, 16);
      // courtyard
      c.fillStyle = '#d9cfb7'; c.fillRect(0, 630, WW, WH - 630);
      c.strokeStyle = 'rgba(150,135,110,0.45)'; c.lineWidth = 2;
      c.beginPath();
      for (let y = 660; y < WH; y += 40 + (y - 630) * 0.12) { c.moveTo(0, y); c.lineTo(WW, y); }
      c.stroke();
      // side corridor walls
      c.fillStyle = '#b23a2e'; c.fillRect(0, 590, X - 420, 40); c.fillRect(X + 420, 590, WW - X - 420, 40);
      c.fillStyle = '#3a3f46'; c.fillRect(0, 580, X - 410, 14); c.fillRect(X + 410, 580, WW - X - 410, 14);
    }
  }

  function drawHeart(c, x, y, r) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#ff4d6d'; c.strokeStyle = '#fff'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, r * 0.9);
    c.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 0.7, -r * 1.2, 0, -r * 0.45);
    c.bezierCurveTo(r * 0.7, -r * 1.2, r * 1.4, -r * 0.1, 0, r * 0.9);
    c.fill(); c.stroke(); c.restore();
  }

  const ACC = {
    glasses: (c) => { c.strokeStyle = '#1b1b1b'; c.lineWidth = 2; c.beginPath(); c.arc(-10, -214, 7, 0, 7); c.moveTo(17, -214); c.arc(10, -214, 7, 0, 7); c.moveTo(-3, -214); c.lineTo(3, -214); c.stroke(); },
    sunglasses: (c) => { c.fillStyle = '#111'; Kit.roundRect(c, -19, -220, 16, 10, 3); c.fill(); Kit.roundRect(c, 3, -220, 16, 10, 3); c.fill(); c.fillRect(-4, -217, 8, 2); },
    sunglassesUp: (c) => { c.fillStyle = '#111'; Kit.roundRect(c, -19, -244, 16, 9, 3); c.fill(); Kit.roundRect(c, 3, -244, 16, 9, 3); c.fill(); },
    cap: (c) => { c.fillStyle = '#e63946'; c.beginPath(); c.arc(0, -222, 28, Math.PI, 0); c.fill(); c.fillRect(0, -226, 40, 7); },
    golfcap: (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -222, 28, Math.PI, 0); c.fill(); c.fillStyle = '#1d3557'; c.fillRect(-4, -228, 44, 7); },
    visor: (c) => { c.fillStyle = '#ffd23f'; c.fillRect(-28, -234, 56, 8); c.fillRect(-4, -230, 40, 6); },
    hat: (c) => { c.fillStyle = '#6b5a45'; c.beginPath(); c.ellipse(0, -232, 40, 8, 0, 0, 7); c.fill(); Kit.roundRect(c, -22, -258, 44, 28, 8); c.fill(); },
    perm: (c) => { c.fillStyle = '#d6d6d6'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.arc(i * 9, -238 + Math.abs(i) * 4, 10, 0, 7); c.fill(); } },
    ribbon: (c) => { c.fillStyle = '#ff4d6d'; c.beginPath(); c.moveTo(20, -236); c.lineTo(34, -246); c.lineTo(34, -226); c.closePath(); c.moveTo(20, -236); c.lineTo(6, -246); c.lineTo(6, -226); c.closePath(); c.fill(); },
    flowers: (c) => { const cols = ['#ff8fab', '#ffd23f', '#fff']; for (let i = -3; i <= 3; i++) { c.fillStyle = cols[(i + 3) % 3]; c.beginPath(); c.arc(i * 8, -240 + Math.abs(i) * 2.5, 5, 0, 7); c.fill(); } },
    beret: (c) => { c.fillStyle = '#e63946'; c.beginPath(); c.ellipse(-4, -238, 30, 11, -0.15, 0, 7); c.fill(); },
    bald: (c) => { c.fillStyle = '#d9a47a'; c.beginPath(); c.ellipse(0, -232, 16, 10, 0, 0, 7); c.fill(); c.strokeStyle = '#2a2a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, -236); c.quadraticCurveTo(0, -246, 16, -236); c.stroke(); },
    headband: (c) => { c.fillStyle = '#ff006e'; c.fillRect(-28, -232, 56, 7); },
    selfie: (c) => { c.strokeStyle = '#222'; c.lineWidth = 4; c.beginPath(); c.moveTo(110, -155); c.lineTo(160, -262); c.stroke(); c.fillStyle = '#111'; Kit.roundRect(c, 150, -290, 22, 34, 4); c.fill(); },
    box: (c) => { c.fillStyle = '#c68b59'; c.fillRect(-26, -160, 52, 40); c.strokeStyle = '#8a5a35'; c.lineWidth = 2; c.strokeRect(-26, -160, 52, 40); },
  };

  function memberLook(m) {
    const req = R.g.req;
    let arms = m.c.arms || 'down', mood = 'happy', walk = 0, lookX = 0;
    if (m.isKid) { arms = m.wait > 0 ? 'hips' : 'up'; walk = m.wait > 0 ? 0 : m.walk; }
    if (req === 'heart') arms = m.drop > 0 ? 'down' : 'up';
    if (req === 'jump' && m.jumpH > 5) arms = 'up';
    if (m.hairT > 0) { arms = 'wave'; mood = 'neutral'; lookX = -1; }
    if (m.drop > 0) mood = 'sad';
    if (phase === 'frame' && R.patT > ANNOY_T) mood = 'annoyed';
    return { arms, mood, walk, lookX };
  }

  function drawMemberAt(c, m, x, y, s, look) {
    Kit.drawPerson(c, {
      x, y, scale: s, skin: m.c.skin, shirt: m.c.shirt, pants: m.c.pants, hair: m.c.hair, longHair: m.c.longHair,
      mood: look.mood, arms: look.arms, walk: look.walk, flip: m.flip, lookX: look.lookX,
      accessory: ACC[m.c.acc], images: m.c.images,
    });
  }

  function drawMember(c, m) {
    const look = memberLook(m);
    const y = m.y - m.jumpH;
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.beginPath(); c.ellipse(m.x, m.y + 2, 34 * m.s * (1 - m.jumpH / 200), 8 * m.s, 0, 0, Math.PI * 2); c.fill();
    if (m.isKid && m.wait <= 0) {
      c.save();
      for (let g = 2; g >= 1; g--) { c.globalAlpha = 0.18; drawMemberAt(c, m, m.x - m.dir * 18 * g, y, m.s, look); }
      c.restore();
    }
    drawMemberAt(c, m, m.x, y, m.s, look);
    if (m.blinkT > 0 && !m.c.images) {
      const ey = y - 214 * m.s - (look.walk ? Math.abs(Math.sin(look.walk)) * 4 * m.s : 0);
      for (const sx of [-10, 10]) {
        const ex = m.x + sx * m.s;
        c.fillStyle = m.c.skin; c.beginPath(); c.arc(ex, ey, 6 * m.s, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#1b1b1b'; c.lineWidth = 2.4 * m.s;
        c.beginPath(); c.arc(ex, ey - 2 * m.s, 4.5 * m.s, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
      }
    }
    if (R.g.req === 'heart' && m.drop <= 0) drawHeart(c, m.x, y - 268 * m.s, 20 * m.s);
  }

  function drawBomber(c, b) {
    const paused = b.pauseAt !== null && b.walk === 0;
    c.fillStyle = 'rgba(0,0,0,0.15)';
    c.beginPath(); c.ellipse(b.x, b.y + 2, 32 * b.s, 7 * b.s, 0, 0, Math.PI * 2); c.fill();
    Kit.drawPerson(c, {
      x: b.x, y: b.y, scale: b.s, skin: b.c.skin, shirt: b.c.shirt, pants: b.c.pants, hair: b.c.hair, longHair: b.c.longHair,
      mood: paused ? 'smirk' : 'neutral', arms: paused ? b.c.bomber.arms : (b.c.bomber.walkArms || 'down'),
      walk: paused ? 0 : b.walk, flip: paused ? false : b.flip, accessory: ACC[b.c.acc], images: b.c.images,
    });
  }

  function drawWorld(c) {
    drawBackground(c, R.lm);
    for (const b of R.bombers) if (!b.front) drawBomber(c, b);
    for (const m of R.members) if (!m.isKid) drawMember(c, m);
    if (R.kid) drawMember(c, R.kid);
    for (const b of R.bombers) if (b.front) drawBomber(c, b);
  }

  function applyCam(c, cx, cy, sc) {
    c.translate(cx, cy); c.scale(sc, sc); c.rotate(-shake.roll);
    c.translate(-(cam.x + shake.x), -(cam.y + shake.y));
  }

  function renderSnapshot(thumb) {
    pctx.setTransform(1, 0, 0, 1, 0, 0);
    pctx.save();
    applyCam(pctx, 200, 150, 400 / VW);
    drawWorld(pctx);
    pctx.restore();
    if (thumb) {
      const right = Math.random() < 0.6;
      const tx = right ? 360 : 40, ty = rand(200, 280);
      const g = pctx.createRadialGradient(tx, ty, 10, tx, ty, 150);
      g.addColorStop(0, 'rgba(236,150,130,1)'); g.addColorStop(0.55, 'rgba(240,165,140,0.92)'); g.addColorStop(1, 'rgba(245,180,160,0)');
      pctx.fillStyle = g; pctx.beginPath(); pctx.ellipse(tx, ty + 40, 120, 150, right ? -0.5 : 0.5, 0, Math.PI * 2); pctx.fill();
      pctx.fillStyle = 'rgba(255,220,210,0.5)';
      pctx.beginPath(); pctx.ellipse(tx + (right ? -30 : 30), ty - 40, 26, 34, right ? -0.5 : 0.5, 0, Math.PI * 2); pctx.fill();
    }
  }

  const worldToScreen = (px, py) => {
    const dx = px - (cam.x + shake.x), dy = py - (cam.y + shake.y);
    const c = Math.cos(-shake.roll), s = Math.sin(-shake.roll);
    return [VCX + (dx * c - dy * s) * VS, VCY + (dx * s + dy * c) * VS];
  };

  // ---------- drawing: screens ----------
  function drawFrameScene() {
    ctx.fillStyle = '#1d2330'; ctx.fillRect(0, 0, W, H);
    // hands holding the phone
    ctx.fillStyle = '#e9b98f';
    ctx.beginPath(); ctx.ellipse(28, 360, 52, 120, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(934, 380, 52, 120, -0.1, 0, Math.PI * 2); ctx.fill();
    // phone body
    ctx.fillStyle = '#0d0f14'; ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 4;
    Kit.roundRect(ctx, 46, 66, 868, 512, 46); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#000'; Kit.roundRect(ctx, 716, VF.y, 184, VF.h, 10); ctx.fill();

    // viewfinder
    ctx.save();
    Kit.roundRect(ctx, VF.x, VF.y, VF.w, VF.h, 10); ctx.clip();
    ctx.save(); applyCam(ctx, VCX, VCY, VS); drawWorld(ctx); ctx.restore();
    // thirds grid
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < 3; i++) { ctx.moveTo(VF.x + VF.w * i / 3, VF.y); ctx.lineTo(VF.x + VF.w * i / 3, VF.y + VF.h); ctx.moveTo(VF.x, VF.y + VF.h * i / 3); ctx.lineTo(VF.x + VF.w, VF.y + VF.h * i / 3); }
    ctx.stroke();
    // focus brackets
    const [fx, fy] = worldToScreen(R.gx, GY - 200);
    const fs = 44 + Math.sin(gt * 4) * 3;
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.moveTo(fx + sx * fs, fy + sy * fs - sy * 12); ctx.lineTo(fx + sx * fs, fy + sy * fs); ctx.lineTo(fx + sx * fs - sx * 12, fy + sy * fs);
    }
    ctx.stroke();
    // level indicator
    const rollDeg = shake.roll * 180 / Math.PI;
    const level = Math.abs(rollDeg) <= LEVEL_DEG;
    ctx.strokeStyle = level ? '#ffd23f' : 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(VCX - 110, VCY); ctx.lineTo(VCX - 60, VCY); ctx.moveTo(VCX + 60, VCY); ctx.lineTo(VCX + 110, VCY); ctx.stroke();
    ctx.save(); ctx.translate(VCX, VCY); ctx.rotate(level ? 0 : -shake.roll * 4);
    ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.stroke(); ctx.restore();
    // top icons
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(VF.x, VF.y, VF.w, 30);
    ctx.font = `800 15px ${FONT}`; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
    ctx.textAlign = 'left'; ctx.fillText('⚡ 자동   HDR', VF.x + 12, VF.y + 15);
    ctx.textAlign = 'right'; ctx.fillText(`${R.lm.type === 'tower' ? '남산' : '경복궁'} · 남의 폰`, VF.x + VF.w - 12, VF.y + 15);
    // 1x pill
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.arc(VCX, VF.y + VF.h - 26, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23f'; ctx.textAlign = 'center'; ctx.font = `900 14px ${FONT}`; ctx.fillText('1×', VCX, VF.y + VF.h - 25);
    ctx.restore();

    // chatter bubble
    if (R.chat) {
      const m = R.chat.m;
      const [bx, by] = worldToScreen(m.x, m.y - m.jumpH - 250 * m.s);
      if (inVF(bx, by + 10)) Kit.bubble(ctx, bx, Math.max(by, VF.y + 70), R.chat.text, { size: 15 });
    }
    // jump countdown
    if (R.g.req === 'jump' && R.jumpWord) Kit.caption(ctx, R.jumpWord, VCX, VF.y + 72, { size: 46, color: R.jumpWord === '셋!' ? '#e63946' : '#1b1b1b' });
    // burst counter
    if (press && press.burst) Kit.caption(ctx, `연사 ${press.n}장`, VCX, VF.y + VF.h - 70, { size: 34, color: press.n > 100 ? '#e63946' : '#1b1b1b' });

    drawControls();
    drawHUD();
    if (phase === 'flash') { ctx.fillStyle = `rgba(255,255,255,${1 - flashT / 0.35})`; ctx.fillRect(0, 0, W, H); }
  }

  function drawControls() {
    const cx = SHUTTER.x;
    // patience face
    const p = clamp(R.patT / GIVEUP_T, 0, 1);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `30px ${FONT}`;
    ctx.fillText(R.patT > ANNOY_T ? '😠' : R.patT > ANNOY_T * 0.6 ? '😐' : '😊', cx, 118);
    ctx.fillStyle = '#333'; Kit.roundRect(ctx, cx - 50, 140, 100, 8, 4); ctx.fill();
    ctx.fillStyle = p > ANNOY_T / GIVEUP_T ? '#e63946' : '#ffd23f'; Kit.roundRect(ctx, cx - 50, 140, 100 * (1 - p), 8, 4); ctx.fill();
    ctx.font = `700 12px ${FONT}`; ctx.fillStyle = '#9aa4b2'; ctx.fillText('손님 인내심', cx, 162);
    // modes
    ctx.font = `800 15px ${FONT}`;
    ctx.fillStyle = '#9aa4b2'; ctx.fillText('인물', cx, 206); ctx.fillText('동영상', cx, 266);
    ctx.fillStyle = '#ffd23f'; ctx.fillText('사진', cx, 236);
    // shutter
    const pressed = !!press;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, SHUTTER.y, SHUTTER.r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = pressed ? '#c9c9c9' : '#fff';
    ctx.beginPath(); ctx.arc(cx, SHUTTER.y, SHUTTER.r - (pressed ? 11 : 8), 0, Math.PI * 2); ctx.fill();
    // gallery thumbnail
    ctx.fillStyle = '#222'; Kit.roundRect(ctx, cx - 27, 448, 54, 54, 8); ctx.fill();
    if (R.tries > 0) {
      ctx.save(); Kit.roundRect(ctx, cx - 27, 448, 54, 54, 8); ctx.clip();
      ctx.drawImage(photoCv, 50, 0, 300, 300, cx - 27, 448, 54, 54); ctx.restore();
    }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; Kit.roundRect(ctx, cx - 27, 448, 54, 54, 8); ctx.stroke();
    // thumb over shutter while pressing
    if (pressed) {
      ctx.fillStyle = 'rgba(233,185,143,0.92)';
      ctx.beginPath(); ctx.ellipse(cx + 26, SHUTTER.y + 34, 30, 44, -0.6, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawHUD() {
    ctx.textBaseline = 'middle';
    ctx.font = `900 19px ${FONT}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
    ctx.fillText(`손님 ${S.idx + 1}/${S.order.length} · ${R.g.name}`, 140, 34);
    const txt = `📢 ${R.g.reqText}`;
    ctx.font = `800 16px ${FONT}`;
    const w = ctx.measureText(txt).width + 26;
    const x = clamp(640 - w / 2, 380, W - w - 110);
    ctx.fillStyle = '#ffd23f'; Kit.roundRect(ctx, x, 18, w, 32, 16); ctx.fill();
    ctx.fillStyle = '#1b1b1b'; ctx.fillText(txt, x + 13, 35);
    ctx.textAlign = 'right'; ctx.fillStyle = '#cbd2dc'; ctx.font = `800 15px ${FONT}`;
    ctx.fillText(`시도 ${Math.min(R.tries + 1, MAX_TRIES)}/${MAX_TRIES}`, W - 18, 35);
    ctx.textAlign = 'center'; ctx.fillStyle = '#9aa4b2'; ctx.font = `700 13px ${FONT}`;
    ctx.fillText('드래그: 구도   ·   셔터 탭: 찰칵   ·   꾹: 연사   ·   Space도 됨', 480, 591);
  }

  // talk scene (intro + review)
  function talkPositions() {
    const ms = R.members, n = ms.length;
    const adults = ms.filter((m) => !m.isKid);
    const gap = Math.min(118, 400 / Math.max(1, adults.length - 1));
    const out = new Map();
    adults.forEach((m, i) => out.set(m, { x: 700 + (i - (adults.length - 1) / 2) * gap, y: 660, s: 1.3 * m.c.s }));
    if (R.kid) out.set(R.kid, { x: 700 + (n % 2 ? 30 : -30), y: 640, s: 1.3 * R.kid.c.s });
    return out;
  }

  function drawTalkScene() {
    ctx.fillStyle = '#1d2330'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(480, 330); ctx.scale(0.72, 0.72); ctx.translate(-R.lm.x, -540);
    drawBackground(ctx, R.lm);
    ctx.restore();
    ctx.fillStyle = 'rgba(20,24,31,0.18)'; ctx.fillRect(0, 0, W, H);

    const pos = talkPositions();
    const cur = talk.shown > 0 ? talk.lines[talk.shown - 1] : null;
    const curM = cur ? R.members[cur.who] : null;
    const order = R.members.filter((m) => !m.isKid).concat(R.kid ? [R.kid] : []);
    order.forEach((m, i) => {
      const p = pos.get(m);
      const k = ease.outCubic(clamp((talk.t - i * 0.08) / 0.6, 0, 1));
      const x = p.x + (1 - k) * 520;
      const lead = m === R.members[0];
      const mood = m === curM ? cur.mood : talk.baseMood;
      Kit.drawPerson(ctx, {
        x, y: p.y, scale: p.s, skin: m.c.skin, shirt: m.c.shirt, pants: m.c.pants, hair: m.c.hair, longHair: m.c.longHair,
        mood, arms: lead ? 'holding' : (m === curM && !talk.polaroid ? 'wave' : m.c.arms || 'down'), flip: lead ? false : m.flip,
        lookX: phase === 'review' ? -1 : 0, accessory: ACC[m.c.acc], images: m.c.images,
      });
      if (lead) { ctx.fillStyle = '#111'; Kit.roundRect(ctx, x - 14 * p.s, p.y - 160 * p.s, 28 * p.s, 44 * p.s, 5); ctx.fill(); }
    });
    if (cur) {
      const p = pos.get(curM);
      Kit.bubble(ctx, p.x, p.y - 252 * p.s, cur.text, { size: 21 });
    }

    if (talk.polaroid) {
      const k = ease.outBack(clamp(talk.t / 0.6, 0, 1));
      drawPolaroid(250, -260 + k * 580, -0.07, talk.shown >= talk.lines.length ? talk.verdict : null);
    } else {
      drawRequestCard(ease.outBack(clamp(talk.t / 0.5, 0, 1)));
    }
    Kit.caption(ctx, talk.caption, 480, 40, { size: 32, color: talk.capColor });
    if (talk.shown >= talk.lines.length && Math.sin(gt * 6) > -0.3) {
      ctx.font = `900 18px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 5;
      const label = phase === 'intro' ? '탭해서 폰 받기 📱' : talk.verdict === '망함' ? '탭해서 다시 찍기 ▶' : '탭해서 다음 손님 ▶';
      ctx.strokeText(label, 480, 578); ctx.fillText(label, 480, 578);
    }
  }

  function drawRequestCard(k) {
    ctx.save();
    ctx.translate(230, 300); ctx.rotate(-0.04); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; Kit.roundRect(ctx, -172, -152, 352, 316, 18); ctx.fill();
    ctx.fillStyle = '#fffbe6'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 3;
    Kit.roundRect(ctx, -180, -162, 352, 316, 18); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#1b1b1b';
    ctx.font = `900 28px ${FONT}`; ctx.fillText(R.g.name, -156, -138);
    ctx.font = `800 15px ${FONT}`; ctx.fillStyle = '#e63946'; ctx.fillText(`요청: ${REQ_HINT[R.g.req]}`, -156, -96);
    ctx.fillStyle = '#444'; ctx.font = `700 16px ${FONT}`;
    const checks = ['전원 머리까지 화면 안에', '아무도 눈 안 감은 순간', `${LM_NAME[R.lm.type]} 꼭대기까지`, '수평 맞을 때 (노란 선)', '지나가는 사람 없을 때', '빨리 찍으면 엄지 조심'];
    checks.forEach((t, i) => { ctx.fillText(`☐ ${t}`, -156, -60 + i * 32); });
    ctx.restore();
  }

  function drawPolaroid(x, y, rot, verdict) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; Kit.roundRect(ctx, -178, -152, 364, 344, 6); ctx.fill();
    ctx.fillStyle = '#fdfdf8'; Kit.roundRect(ctx, -186, -164, 364, 344, 6); ctx.fill();
    ctx.drawImage(photoCv, -166, -146, 324, 243);
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1; ctx.strokeRect(-166, -146, 324, 243);
    ctx.fillStyle = '#555'; ctx.font = `italic 700 18px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${today} · ${LM_NAME[R.lm.type]} · ${R.g.name}`, -4, 136);
    if (verdict) {
      const good = verdict === '건짐!';
      ctx.save(); ctx.translate(90, 40); ctx.rotate(-0.25);
      ctx.strokeStyle = good ? '#2a9d8f' : '#e63946'; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 5;
      Kit.roundRect(ctx, -70, -30, 140, 60, 10); ctx.stroke();
      ctx.font = `900 32px ${FONT}`; ctx.fillText(verdict, 0, 2);
      ctx.restore();
    }
    ctx.restore();
  }

  function draw() {
    if (!R) { ctx.fillStyle = '#1d2330'; ctx.fillRect(0, 0, W, H); return; }
    if (phase === 'frame' || phase === 'flash') drawFrameScene();
    else if (talk) drawTalkScene();
  }

  // ---------- boot ----------
  Kit.loop(update, draw);
  (async () => {
    await Kit.titleScreen(stage, {
      hook: '저기요… 사진 한 장만…',
      title: '단체사진 찍어주기',
      desc: '남의 폰으로 남의 가족사진. 드래그로 구도를 잡고 셔터를 누르세요.\n눈 감은 사람, 지나가는 행인, 기운 수평, 그리고… 당신의 엄지.',
      button: '폰 받기 📱',
    });
    newGame();
  })();
})();

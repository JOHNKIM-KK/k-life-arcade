'use strict';

const scene = document.querySelector('#scene');
const main = document.querySelector('main');
const action = document.querySelector('#action');
const line = document.querySelector('#line');
const help = document.querySelector('#help');
const coffee = document.querySelector('#coffee');
const reactions = {
  weak: ['커피가 어디 갔어?', '물에 커피를 탄 거야?', '어우, 좀 싱겁다.'],
  strong: ['이거 한약이야?', '어우, 진하다.', '물이 더 필요하겠는데?'],
  perfect: ['어, 내 것도 하나만.', '오, 딱 좋다.', '누가 탔어? 맛있네.'],
};
let phase = 'ready';
let water = 0;
let input = null;
let lastFrame = 0;
let stirTimer = 0;

function reset() {
  phase = 'ready';
  water = 0;
  main.className = '';
  coffee.style.height = '0%';
  line.textContent = '커피 한 잔만 타줄래?';
  help.textContent = '꾹 눌러 물을 붓고 손을 떼세요.';
  action.textContent = '물 따르기';
}
function result() {
  if (phase !== 'stir') return;
  phase = 'result';
  main.classList.remove('stir');
  main.classList.add('result');
  const type = water < .56 ? 'strong' : water > .76 ? 'weak' : 'perfect';
  if (type === 'perfect') main.classList.add('perfect');
  const lines = reactions[type];
  line.textContent = lines[Math.floor(Math.random() * lines.length)];
  help.textContent = '';
  action.textContent = '한 잔 더';
}
function begin(id) {
  if (input !== null) return;
  input = id;
  if (phase === 'result') { reset(); return; }
  if (phase === 'ready') {
    phase = 'pour';
    main.classList.add('pouring');
    action.textContent = '손 떼기';
    help.textContent = '';
  } else if (phase === 'stir-ready') {
    phase = 'stir';
    main.classList.add('stir');
    line.textContent = '봉지로 휘휘~';
    help.textContent = '';
    action.textContent = '저어주는 중';
    stirTimer = window.setTimeout(result, 1300);
  }
}
function end(id) {
  if (input !== id) return;
  input = null;
  if (phase === 'pour') {
    main.classList.remove('pouring');
    phase = 'stir-ready';
    help.textContent = '커피 봉지로 저어주세요.';
    action.textContent = '휘휘 젓기';
  }
}
for (const el of [scene, action]) {
  el.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || input !== null) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    begin(e.pointerId);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(name, e => end(e.pointerId));
}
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
  if (phase === 'pour') end('click');
  else { begin('click'); if (phase !== 'pour') input = null; }
});
function frame(now) {
  const dt = lastFrame ? Math.min((now - lastFrame) / 1000, .05) : 0;
  lastFrame = now;
  if (phase === 'pour') {
    water = Math.min(1, water + dt * .22);
    coffee.style.height = (water * 87) + '%';
    if (water >= 1) end(input);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

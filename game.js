'use strict';

const find = id => document.getElementById(id);
const game = find('game');
const startButton = find('start');
const nitro = find('nitro');
const scoreText = number => String(number).padStart(5, '0');
const bestKey = 'coastShift.best.v1';
let best = 0;
try { best = Number(localStorage.getItem(bestKey)) || 0; } catch { /* Memory only. */ }

let race = Race.create(), mode = 'ready', previousTime = 0, frameId;
const held = new Set();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function draw() {
  scenery.draw(race, mode, reducedMotion.matches);
}
function label(id, value) {
  if (find(id).textContent !== value) find(id).textContent = value;
}
function dashboard() {
  label('speed', String(Math.round(race.speed)));
  label('score', scoreText(race.score));
  label('best', scoreText(best));
  const boost = mode === 'running' && race.boosting;
  game.classList.toggle('boost', boost);
  if (nitro.getAttribute('aria-pressed') !== String(boost)) {
    nitro.setAttribute('aria-pressed', String(boost));
  }
  label('nitroLabel', race.drained ? 'Release' : boost ? '2×' : 'Nitro');
  find('charge').style.transform = 'scaleX(' + race.charge + ')';
  find('award').hidden = !race.flash || mode !== 'running';
  if (race.flash) label('award', '+' + race.award);
}

function show(next) {
  mode = next;
  game.dataset.mode = next;
  const running = next === 'running';
  held.clear();
  // Keep the paused frame intact. Resume with all controls released.
  if (running) {
    race.boosting = false;
    race.drained = false;
  }
  find('intro').hidden = next !== 'ready';
  find('result').hidden = next !== 'paused' && next !== 'over';
  find('pause').hidden = find('touch').hidden = find('instruments').hidden = !running;
  find('guide').hidden = startButton.hidden = running;
  if (!running) {
    const action = {ready:'Start race', paused:'Resume', over:'Restart'}[next];
    startButton.querySelector('span').textContent = action;
    label('spaceAction', action.split(' ')[0]);
    label('status', next === 'paused' ? 'Paused' : 'Game over');
    label('summary', 'Score ' + race.score + '  •  ' + race.passes + (race.passes === 1 ? ' pass' : ' passes'));
  }
  dashboard();
  draw();
}
function start() {
  if (mode === 'running') return;
  if (mode !== 'paused') race = Race.create();
  previousTime = performance.now();
  show('running');
  beep(520, .13);
  frameId = requestAnimationFrame(frame);
}
function pause() {
  if (mode === 'running') {
    cancelAnimationFrame(frameId);
    show('paused');
  }
}
function frame(now) {
  if (mode !== 'running') return;
  const seconds = Math.max(0, Math.min(.1, (now - previousTime) / 1000));
  previousTime = now;
  const lastScore = race.score, wasBoosting = race.boosting;
  Race.update(race, seconds, held.size > 0);
  if (race.score !== lastScore) {
    beep(race.award === 20 ? 1140 : 850, .07);
    if (race.score > best) {
      best = race.score;
      try { localStorage.setItem(bestKey, String(best)); } catch { /* Memory only. */ }
    }
  }
  if (race.crashed) {
    show('over');
    beep(95, .36);
    return;
  }
  if (race.boosting && !wasBoosting) beep(210, .25, 810);
  dashboard();
  draw();
  frameId = requestAnimationFrame(frame);
}

// One steering action per press. Pointer capture lets a second finger steer
// while a thumb holds nitro, even if the first finger drifts off its button.
function steer(step) {
  if (mode === 'running') Race.steer(race, step);
}
startButton.addEventListener('click', start);
find('pause').addEventListener('click', pause);
for (const button of document.querySelectorAll('[data-step]')) {
  button.addEventListener('pointerdown', event => {
    if (event.button === 0) steer(Number(button.dataset.step));
  });
  button.addEventListener('click', event => {
    if (event.detail === 0) steer(Number(button.dataset.step));
  });
}
nitro.addEventListener('pointerdown', event => {
  if (event.button !== 0 || mode !== 'running') return;
  nitro.setPointerCapture(event.pointerId);
  held.add(event.pointerId);
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  nitro.addEventListener(type, event => held.delete(event.pointerId));
}

window.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  const key = event.code;
  if (key === 'ShiftLeft' || key === 'ShiftRight' || (key === 'Enter' && event.target === nitro)) {
    if (!event.repeat && mode === 'running') held.add(key);
    return;
  }
  if (!['Space','Enter','Escape','KeyP','ArrowLeft','ArrowRight','KeyA','KeyD'].includes(key)) return;
  if (key === 'Enter' && event.target instanceof HTMLButtonElement) return;
  event.preventDefault();
  if (event.repeat) return;
  if (key === 'ArrowLeft' || key === 'KeyA') steer(-1);
  if (key === 'ArrowRight' || key === 'KeyD') steer(1);
  if (key === 'Space' || key === 'Enter') {
    if (mode === 'running') pause();
    else start();
  }
  if (key === 'KeyP' || key === 'Escape') {
    if (mode === 'paused') start();
    else pause();
  }
});
window.addEventListener('keyup', event => held.delete(event.code));
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
window.addEventListener('resize', () => { scenery.resize(); draw(); });

let audio, soundOn = false;
function beep(frequency, length, end = frequency) {
  if (!soundOn) return;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  const time = audio.currentTime;
  tone.frequency.setValueAtTime(frequency, time);
  tone.frequency.exponentialRampToValueAtTime(end, time + length);
  tone.type = 'triangle';
  volume.gain.setValueAtTime(.12, time);
  volume.gain.exponentialRampToValueAtTime(.001, time + length);
  tone.connect(volume).connect(audio.destination);
  tone.start();
  tone.stop(time + length);
}
find('sound').addEventListener('click', () => {
  try {
    audio ??= new AudioContext();
    audio.resume();
    soundOn = !soundOn;
    find('sound').setAttribute('aria-pressed', String(soundOn));
    find('sound').setAttribute('aria-label', soundOn ? 'Mute sound' : 'Turn sound on');
    beep(650, .15);
  } catch { find('sound').hidden = true; }
});
scenery.resize();
show('ready');
Vehicles.enable3D(draw);

import './style.css';
import { setupMusic } from './systems/music';
import type { makeScene } from './scene';

type Phase = 'asleep' | 'winding' | 'opening' | 'found' | 'closing';

const experience = document.querySelector<HTMLElement>('.experience')!;
const stage = document.querySelector<HTMLElement>('#stage')!;
const action = document.querySelector<HTMLButtonElement>('#wind')!;
const actionText = document.querySelector<HTMLElement>('#action-text')!;
const actionSymbol = action.querySelector<HTMLElement>('.action-symbol')!;
const message = document.querySelector<HTMLElement>('#scene-message')!;
const hint = document.querySelector<HTMLElement>('#scene-hint')!;
const meter = document.querySelector<HTMLElement>('#meter')!;
const replay = document.querySelector<HTMLButtonElement>('#replay')!;
const motion = matchMedia('(prefers-reduced-motion: reduce)');

let phase: Phase = 'asleep';
let progress = 0;
let displayedProgress = 0;
let reveal = 0;
let activePointer: number | undefined;
let heldFor = 0;
let scene: ReturnType<typeof makeScene> | undefined;

const copy: Record<Phase, { message: string; action: string; hint: string }> = {
  asleep: { message: 'Something is stirring inside.', action: 'Wind the key', hint: 'HOLD OR TAP TO WIND' },
  winding: { message: 'A little more…', action: 'Keep winding', hint: 'HOLD OR TAP TO WIND' },
  opening: { message: 'The lid is opening…', action: 'Opening the box', hint: '' },
  found: { message: 'Santa found. Merry Christmas!', action: 'Wave to Santa', hint: '' },
  closing: { message: 'The box is closing…', action: 'Closing the box', hint: '' },
};

function setPhase(next: Phase) {
  phase = next;
  experience.dataset.phase = phase;
  message.textContent = copy[phase].message;
  actionText.textContent = copy[phase].action;
  actionSymbol.textContent = phase === 'found' ? '✦' : '↻';
  hint.textContent = copy[phase].hint;
  hint.hidden = !copy[phase].hint;
  replay.hidden = phase !== 'found';
  action.setAttribute('aria-disabled', String(phase === 'opening' || phase === 'closing'));
}

function canWind() {
  return phase === 'asleep' || phase === 'winding';
}

function wind(amount: number) {
  if (!canWind()) return;
  if (phase === 'asleep') setPhase('winding');
  progress = Math.min(1, progress + amount);
  meter.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
  if (progress === 1) {
    activePointer = undefined;
    setPhase('opening');
  }
}

function beginWind(event: PointerEvent) {
  if (!canWind() || event.button !== 0 || activePointer !== undefined) return;
  activePointer = event.pointerId;
  heldFor = 0;
  wind(1 / 8);
}

function wave() {
  if (phase !== 'found') return;
  scene?.wave();
  message.textContent = 'Santa waves hello!';
  experience.classList.remove('waving');
  void experience.offsetWidth;
  experience.classList.add('waving');
}

action.addEventListener('pointerdown', beginWind);
action.addEventListener('click', event => {
  if (phase === 'found') wave();
  else if (event.detail === 0) wind(1 / 8);
});
function stopWind(event: PointerEvent) {
  if (event.pointerId === activePointer) activePointer = undefined;
}
window.addEventListener('pointerup', stopWind);
window.addEventListener('pointercancel', stopWind);
window.addEventListener('blur', () => { activePointer = undefined; });

replay.addEventListener('click', () => {
  if (phase !== 'found') return;
  setPhase('closing');
  action.focus();
  progress = 0;
  meter.setAttribute('aria-valuenow', '0');
  experience.classList.remove('waving');
  scene?.reset();
});

void import('./scene').then(({ makeScene }) => {
  scene = makeScene(stage);
  const { canvas, hit } = scene;
  canvas.addEventListener('pointerdown', event => {
    if (canWind() && hit(event, 'key')) {
      canvas.setPointerCapture(event.pointerId);
      beginWind(event);
    } else if (phase === 'found' && event.button === 0 && hit(event, 'santa')) {
      wave();
    }
  });
  canvas.addEventListener('pointermove', event => {
    canvas.classList.toggle('can-interact', (canWind() && hit(event, 'key')) ||
      (phase === 'found' && hit(event, 'santa')));
  });
  canvas.addEventListener('lostpointercapture', stopWind);
}).catch(error => {
  console.warn('The 3D scene could not start. Using the illustrated music box.', error);
});
void setupMusic();

let lastFrame = performance.now();
function tick(now: number) {
  const dt = Math.min(.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (activePointer !== undefined) {
    heldFor += dt;
    if (heldFor > .13) wind(dt / 1.75);
  }
  const reduced = motion.matches;
  const previousProgress = displayedProgress;
  displayedProgress += (progress - displayedProgress) * (reduced ? 1 : 1 - Math.exp(-dt * 16));
  if (Math.abs(displayedProgress - progress) < .001) displayedProgress = progress;
  if (displayedProgress !== previousProgress) {
    experience.style.setProperty('--wind', String(displayedProgress));
    experience.style.setProperty('--key-turn', `-${displayedProgress * 1440}deg`);
  }

  if (phase === 'opening') {
    reveal = reduced ? 1 : Math.min(1, reveal + dt / 2.35);
    if (reveal === 1) {
      setPhase('found');
      scene?.wave();
    }
  } else if (phase === 'closing') {
    reveal = reduced ? 0 : Math.max(0, reveal - dt / .95);
    if (reveal === 0) setPhase('asleep');
  }
  scene?.render(dt, displayedProgress, reveal, phase === 'found');
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

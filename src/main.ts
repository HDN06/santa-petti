import './style.css';
import { setupMusic } from './systems/music';
import { mechanicalSound } from './systems/mechanical';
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
const closeBox = document.querySelector<HTMLButtonElement>('#close-box')!;
const replay = document.querySelector<HTMLButtonElement>('#replay')!;
const magic = document.querySelector<HTMLButtonElement>('#magic')!;
const magicPanel = document.querySelector<HTMLElement>('#magic-panel')!;
const wireframe = document.querySelector<HTMLInputElement>('#wireframe')!;
const meshCount = document.querySelector<HTMLElement>('#mesh-count')!;
const triangleCount = document.querySelector<HTMLElement>('#triangle-count')!;
const fullscreen = document.querySelector<HTMLButtonElement>('#fullscreen')!;
const info = document.querySelector<HTMLDialogElement>('#info')!;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const sound = mechanicalSound(document.querySelector<HTMLButtonElement>('#sfx')!);

let phase: Phase = 'asleep';
let progress = 0;
let displayedProgress = 0;
let reveal = 0;
let buttonPointer: number | undefined;
let heldFor = 0;
let dragKey: { pointer: number; x: number; y: number } | undefined;
let scene: ReturnType<typeof makeScene> | undefined;
let hasRevealed = false;
let replaying = false;
let lastStats = 0;
let latchPlayed = false;
let frame = 0;

const copy: Record<Phase, { message: string; action: string; hint: string }> = {
  asleep: { message: 'The music box is closed.', action: 'Wind the Music Box', hint: 'DRAG THE KEY OR HOLD THE BUTTON' },
  winding: { message: 'The key is winding.', action: 'Keep Winding…', hint: 'DRAG THE KEY OR HOLD THE BUTTON' },
  opening: { message: 'The lid is opening.', action: 'A Little Christmas Magic…', hint: '' },
  found: { message: 'Santa found. Merry Christmas!', action: 'Wave to Santa', hint: '' },
  closing: { message: 'The box is closing.', action: 'Closing the Box…', hint: '' },
};

function setPhase(next: Phase) {
  phase = next;
  if (phase === 'found') hasRevealed = true;
  experience.dataset.phase = phase;
  message.textContent = copy[phase].message;
  actionText.textContent = copy[phase].action;
  actionSymbol.textContent = phase === 'found' ? '✦' : '⚙';
  hint.textContent = canWind() && !scene && !experience.hasAttribute('data-loading')
    ? 'HOLD OR TAP THE BUTTON'
    : copy[phase].hint;
  hint.hidden = !copy[phase].hint || replaying;
  closeBox.hidden = phase !== 'found';
  replay.setAttribute('aria-disabled', String(!hasRevealed || phase === 'closing' || phase === 'opening' || replaying));
  action.setAttribute('aria-disabled', String(phase === 'opening' || phase === 'closing' || replaying));
  scene?.canvas.classList.toggle('can-orbit', phase === 'found');
}

function canWind() {
  return phase === 'asleep' || phase === 'winding';
}

function wind(amount: number) {
  if (!canWind()) return;
  if (phase === 'asleep') setPhase('winding');
  const before = progress;
  progress = Math.min(1, progress + amount);
  meter.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
  if (Math.floor(progress * 23) > Math.floor(before * 23)) sound.click();
  if (progress === 1) {
    buttonPointer = undefined;
    dragKey = undefined;
    replaying = false;
    latchPlayed = false;
    setPhase('opening');
  }
}

function wave() {
  if (phase !== 'found') return;
  scene?.wave();
  message.textContent = 'Santa waves hello!';
  const fallback = stage.querySelector<HTMLElement>('.fallback-santa');
  if (!stage.classList.contains('has-webgl') && fallback && !motion.matches) {
    fallback.animate([{ transform: 'translateY(-23%)' }, { transform: 'translateY(-38%) rotate(-9deg)' }, { transform: 'translateY(-23%)' }], { duration: 650 });
  }
}

action.addEventListener('pointerdown', event => {
  if (!canWind() || replaying || event.button !== 0 || buttonPointer !== undefined || dragKey) return;
  sound.unlock();
  buttonPointer = event.pointerId;
  heldFor = 0;
  wind(1 / 8);
});
action.addEventListener('click', event => {
  if (phase === 'found') wave();
  else if (event.detail === 0 && !replaying) {
    sound.unlock();
    wind(1 / 8);
  }
});
action.addEventListener('keydown', event => {
  if (phase !== 'found' || !scene) return;
  const operation = {
    ArrowLeft: () => scene?.orbit(39, 0),
    ArrowRight: () => scene?.orbit(-39, 0),
    ArrowUp: () => scene?.orbit(0, -22),
    ArrowDown: () => scene?.orbit(0, 22),
    '+': () => scene?.zoom(80),
    '=': () => scene?.zoom(80),
    '-': () => scene?.zoom(-80),
  }[event.key];
  if (!operation) return;
  event.preventDefault();
  operation();
});
function stopWind(event: PointerEvent) {
  if (event.pointerId === buttonPointer) buttonPointer = undefined;
  if (event.pointerId === dragKey?.pointer) dragKey = undefined;
}
window.addEventListener('pointerup', stopWind);
window.addEventListener('pointercancel', stopWind);
window.addEventListener('blur', () => { buttonPointer = undefined; dragKey = undefined; });

function close() {
  setPhase('closing');
  action.focus();
  progress = 0;
  meter.setAttribute('aria-valuenow', '0');
  scene?.reset();
}
closeBox.addEventListener('click', () => {
  if (phase === 'found') close();
});
replay.addEventListener('click', () => {
  if (replay.getAttribute('aria-disabled') === 'true') return;
  sound.unlock();
  replaying = true;
  if (phase === 'found') close();
  else setPhase('winding');
});

function attachScene(model: ReturnType<typeof makeScene>) {
  const { canvas, hit } = model;
  const touches = new Map<number, { x: number; y: number; moved: boolean; santa: boolean }>();
  function gap() {
    if (touches.size !== 2) return 0;
    const [first, second] = touches.values();
    return Math.hypot(first.x - second.x, first.y - second.y);
  }

  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    if (canWind() && !replaying && !dragKey && buttonPointer === undefined && hit(event, 'key')) {
      sound.unlock();
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add('is-dragging');
      dragKey = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
      wind(.04);
    } else if (phase === 'found' && touches.size < 2) {
      canvas.setPointerCapture(event.pointerId);
      touches.set(event.pointerId, { x: event.clientX, y: event.clientY, moved: false, santa: hit(event, 'santa') });
      if (touches.size === 2) touches.forEach(touch => { touch.moved = true; });
    }
  });

  canvas.addEventListener('pointermove', event => {
    if (dragKey?.pointer === event.pointerId) {
      const distance = Math.hypot(event.clientX - dragKey.x, event.clientY - dragKey.y);
      if (distance > 2) {
        dragKey.x = event.clientX;
        dragKey.y = event.clientY;
        wind(Math.min(48, distance) / (event.pointerType === 'touch' ? 245 : 335));
      }
      return;
    }
    const touch = touches.get(event.pointerId);
    if (touch && phase === 'found') {
      const x = event.clientX - touch.x;
      const y = event.clientY - touch.y;
      if (!touch.moved && Math.hypot(x, y) < 6) return;
      const before = gap();
      touch.moved = true;
      touch.x = event.clientX;
      touch.y = event.clientY;
      canvas.classList.add('is-dragging');
      if (touches.size === 2) model.zoom((gap() - before) * 4);
      else model.orbit(x, y);
      return;
    }
    const overKey = canWind() && hit(event, 'key');
    model.hoverKey(overKey);
    canvas.classList.toggle('can-interact', overKey || (phase === 'found' && hit(event, 'santa')));
  });

  function endScenePointer(event: PointerEvent) {
    const touch = touches.get(event.pointerId);
    if (event.type === 'pointerup' && touch?.santa && !touch.moved) wave();
    touches.delete(event.pointerId);
    stopWind(event);
    if (!touches.size && !dragKey) canvas.classList.remove('is-dragging');
  }
  canvas.addEventListener('pointerup', endScenePointer);
  canvas.addEventListener('pointercancel', endScenePointer);
  canvas.addEventListener('lostpointercapture', endScenePointer);
  canvas.addEventListener('pointerleave', () => {
    model.hoverKey(false);
    canvas.classList.remove('can-interact');
  });
  canvas.addEventListener('wheel', event => {
    if (phase !== 'found') return;
    event.preventDefault();
    model.zoom(-event.deltaY * (event.deltaMode === 1 ? 16 : 1));
  }, { passive: false });
}

magic.addEventListener('click', () => {
  magicPanel.hidden = !magicPanel.hidden;
  magic.setAttribute('aria-pressed', String(!magicPanel.hidden));
  scene?.wireframe(!magicPanel.hidden && wireframe.checked);
});
wireframe.addEventListener('change', () => { scene?.wireframe(wireframe.checked && !magicPanel.hidden); });
if (!document.fullscreenEnabled) fullscreen.hidden = true;
fullscreen.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await experience.requestFullscreen();
  } catch {
    message.textContent = 'Fullscreen is unavailable in this browser.';
  }
});
document.addEventListener('fullscreenchange', () => {
  fullscreen.setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen');
  fullscreen.title = fullscreen.getAttribute('aria-label')!;
});
document.querySelector('#about')!.addEventListener('click', () => info.showModal());

void import('./scene').then(({ makeScene }) => {
  const model = makeScene(stage);
  try {
    model.render(0, displayedProgress, reveal, phase === 'found');
  } catch (error) {
    model.dispose();
    model.canvas.remove();
    throw error;
  }
  scene = model;
  attachScene(model);
  model.wireframe(!magicPanel.hidden && wireframe.checked);
}).catch(error => {
  stage.classList.remove('has-webgl');
  wireframe.disabled = true;
  message.textContent = 'The illustrated music box is available. WebGL is unavailable.';
  console.warn('The 3D scene could not start. Using the illustrated music box.', error);
}).finally(() => {
  experience.removeAttribute('data-loading');
  if (!scene && canWind()) hint.textContent = 'HOLD OR TAP THE BUTTON';
});
void setupMusic();

let lastFrame = performance.now();
function tick(now: number) {
  const dt = Math.min(.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (buttonPointer !== undefined) {
    heldFor += dt;
    if (heldFor > .13) wind(dt / 1.67);
  }
  const reduced = motion.matches;
  if (replaying && canWind()) wind(reduced ? 1 : dt / .95);

  if (phase === 'opening') {
    reveal = reduced ? 1 : Math.min(1, reveal + dt / 2.65);
    if (reveal >= .10 && !latchPlayed) {
      sound.click(true);
      latchPlayed = true;
    }
    if (reveal === 1) {
      setPhase('found');
      scene?.wave();
    }
  } else if (phase === 'closing') {
    reveal = reduced ? 0 : Math.max(0, reveal - dt / 1.18);
    if (reveal === 0) setPhase(replaying ? 'winding' : 'asleep');
  }

  const previousProgress = displayedProgress;
  displayedProgress += (progress - displayedProgress) * (reduced ? 1 : 1 - Math.exp(-dt * 18));
  if (Math.abs(displayedProgress - progress) < .001) displayedProgress = progress;
  if (displayedProgress !== previousProgress) {
    experience.style.setProperty('--wind', String(displayedProgress));
    experience.style.setProperty('--key-turn', `-${displayedProgress * 1260}deg`);
  }
  scene?.render(dt, displayedProgress, reveal, phase === 'found');
  if (scene && !magicPanel.hidden && now - lastStats > 300) {
    const stats = scene.stats();
    meshCount.textContent = stats.objects.toLocaleString();
    triangleCount.textContent = stats.triangles.toLocaleString();
    lastStats = now;
  }
  frame = requestAnimationFrame(tick);
}
frame = requestAnimationFrame(tick);
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  cancelAnimationFrame(frame);
  scene?.dispose();
  sound.dispose();
});

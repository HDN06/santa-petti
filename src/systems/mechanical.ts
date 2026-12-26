import { preference, savePreference } from './music';

export function mechanicalSound(button: HTMLButtonElement) {
  let context: AudioContext | undefined;
  let impulse: AudioBuffer | undefined;
  let enabled = preference('sfx', 'true') === 'true';
  let lastClick = -1;

  function update() {
    button.setAttribute('aria-pressed', String(enabled));
    button.title = enabled ? 'Turn mechanical sound effects off' : 'Turn mechanical sound effects on';
  }

  function unlock() {
    if (!enabled || !window.AudioContext) return;
    try {
      context ??= new AudioContext();
      if (context.state === 'suspended') void context.resume().catch(() => {});
      if (!impulse) {
        const length = Math.ceil(context.sampleRate * .055);
        impulse = context.createBuffer(1, length, context.sampleRate);
        const signal = impulse.getChannelData(0);
        for (let i = 0; i < length; i++) signal[i] = (Math.random() * 2 - 1) * Math.exp(-6 * i / length);
      }
    } catch {
      // Audio may be unavailable in embedded browsers.
    }
  }

  button.addEventListener('click', () => {
    enabled = !enabled;
    savePreference('sfx', String(enabled));
    if (enabled) unlock();
    update();
  });
  update();

  return {
    unlock,
    click(latch = false) {
      if (!enabled || !context || !impulse || context.state !== 'running') return;
      const now = context.currentTime;
      if (!latch && now - lastClick < .043) return;
      lastClick = now;
      const source = context.createBufferSource();
      source.buffer = impulse;
      source.playbackRate.value = latch ? .66 : .9 + Math.random() * .24;
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = latch ? 880 : 2120;
      filter.Q.value = latch ? .72 : 1.12;
      const gain = context.createGain();
      gain.gain.value = latch ? .58 : .34;
      source.connect(filter).connect(gain).connect(context.destination);
      source.start();
      source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
    },
    dispose() { if (context) void context.close().catch(() => {}); },
  };
}

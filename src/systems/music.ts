const trackSources = [1, 2, 3].map(number => ({
  number,
  url: `${import.meta.env.BASE_URL}music/track-${number}.mp3`,
}));

export async function setupMusic() {
  const toggle = document.querySelector<HTMLButtonElement>('#music-toggle')!;
  const next = document.querySelector<HTMLButtonElement>('#music-next')!;
  const mute = document.querySelector<HTMLButtonElement>('#music-mute')!;
  const icon = document.querySelector<HTMLElement>('#music-icon')!;
  const buttonLabel = document.querySelector<HTMLElement>('#music-label')!;
  const status = document.querySelector<HTMLElement>('#audio-status')!;
  const available = await Promise.all(trackSources.map(async track => {
    try {
      const response = await fetch(track.url, { method: 'HEAD' });
      if (response.ok && response.headers.get('content-type')?.startsWith('audio/')) return track;
    } catch {
      return undefined;
    }
  }));
  const tracks = available.filter(track => track !== undefined);
  if (!tracks.length) {
    toggle.title = 'No background tracks available';
    return;
  }

  const audio = new Audio(tracks[0].url);
  audio.preload = 'none';
  audio.volume = .58;
  audio.loop = true;
  let index = 0;
  toggle.disabled = mute.disabled = false;
  next.disabled = tracks.length < 2;
  next.title = next.disabled ? 'Only one track available' : 'Next track';

  function sync() {
    const label = audio.paused ? 'Play music' : 'Stop music';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    icon.textContent = audio.paused ? '▶' : '■';
    buttonLabel.textContent = label;
    const muteLabel = audio.muted ? 'Unmute music' : 'Mute music';
    mute.setAttribute('aria-label', muteLabel);
    mute.setAttribute('aria-pressed', String(audio.muted));
    mute.title = muteLabel;
    mute.firstElementChild!.textContent = audio.muted ? '◖×' : '◖))';
  }

  function play() {
    audio.play().catch(error => {
      if (error?.name !== 'AbortError') status.textContent = `Track ${tracks[index].number} could not be played.`;
      sync();
    });
  }

  audio.addEventListener('play', () => {
    status.textContent = `Playing track ${tracks[index].number}.`;
    sync();
  });
  audio.addEventListener('pause', sync);
  audio.addEventListener('volumechange', sync);
  toggle.addEventListener('click', () => {
    if (audio.paused) play();
    else {
      audio.pause();
      audio.currentTime = 0;
      status.textContent = 'Music stopped.';
      sync();
    }
  });
  next.addEventListener('click', () => {
    const wasPlaying = !audio.paused;
    index = (index + 1) % tracks.length;
    audio.src = tracks[index].url;
    status.textContent = `Track ${tracks[index].number} selected.`;
    if (wasPlaying) play();
    sync();
  });
  mute.addEventListener('click', () => { audio.muted = !audio.muted; });
}

const trackSources = ['I', 'II', 'III'].map((number, index) => ({
  title: `Christmas Melody ${number}`,
  url: `${import.meta.env.BASE_URL}music/track-${index + 1}.mp3`,
}));

export function preference(key: string, value: string) {
  try { return localStorage.getItem(`santa-petti:${key}`) ?? value; }
  catch { return value; }
}

export function savePreference(key: string, value: string) {
  try { localStorage.setItem(`santa-petti:${key}`, value); }
  catch { /* The current session still retains the setting. */ }
}

function timeLabel(seconds: number) {
  const total = Math.floor(Number.isFinite(seconds) ? Math.max(0, seconds) : 0);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export async function setupMusic() {
  const player = document.querySelector<HTMLElement>('#player')!;
  const title = document.querySelector<HTMLElement>('#track-title')!;
  const time = document.querySelector<HTMLElement>('#music-time')!;
  const seek = document.querySelector<HTMLInputElement>('#music-seek')!;
  const volume = document.querySelector<HTMLInputElement>('#music-volume')!;
  const toggle = document.querySelector<HTMLButtonElement>('#music-toggle')!;
  const previous = document.querySelector<HTMLButtonElement>('#music-previous')!;
  const next = document.querySelector<HTMLButtonElement>('#music-next')!;
  const stop = document.querySelector<HTMLButtonElement>('#music-stop')!;
  const mute = document.querySelector<HTMLButtonElement>('#music-mute')!;
  const playerMute = document.querySelector<HTMLButtonElement>('#music-mute-player')!;
  const muteLabel = document.querySelector<HTMLElement>('#mute-label')!;
  const status = document.querySelector<HTMLElement>('#audio-status')!;
  const available = await Promise.all(trackSources.map(async track => {
    try {
      const response = await fetch(track.url, { method: 'HEAD', signal: AbortSignal.timeout(6500) });
      if (response.ok && response.headers.get('content-type')?.startsWith('audio/')) return track;
    } catch {
      return undefined;
    }
  }));
  const tracks = available.filter(track => track !== undefined);
  if (!tracks.length) {
    title.textContent = 'No music loaded';
    toggle.title = 'Add MP3s to the music folder';
    return;
  }

  const audio = new Audio();
  audio.preload = 'metadata';
  let index = 0;
  let requestedPlay = false;
  const savedVolume = Number(preference('volume', '.58'));
  audio.volume = Number.isFinite(savedVolume) ? Math.max(0, Math.min(savedVolume, 1)) : .58;
  audio.muted = preference('mute', 'false') === 'true';
  volume.value = String(audio.volume);
  toggle.disabled = mute.disabled = playerMute.disabled = volume.disabled = false;
  previous.disabled = next.disabled = tracks.length < 2;

  function syncTime() {
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    time.textContent = `${timeLabel(audio.currentTime)} / ${timeLabel(duration)}`;
    seek.disabled = duration <= 0;
    seek.max = String(duration || 1);
    seek.value = String(audio.currentTime);
    seek.setAttribute('aria-valuetext', timeLabel(audio.currentTime));
    stop.disabled = !requestedPlay && audio.paused && audio.currentTime === 0;
  }

  function syncControls() {
    const playing = !audio.paused && !audio.ended;
    player.dataset.playing = String(playing);
    toggle.title = playing ? 'Pause music' : 'Play music';
    toggle.setAttribute('aria-label', toggle.title);
    toggle.firstElementChild!.textContent = playing ? 'Ⅱ' : '▶';
    for (const control of [mute, playerMute]) {
      control.title = audio.muted ? 'Unmute music' : 'Mute music';
      control.setAttribute('aria-label', control.title);
      control.setAttribute('aria-pressed', String(audio.muted));
    }
    playerMute.textContent = audio.muted ? '◖×' : '◖))';
    muteLabel.textContent = audio.muted ? 'Unmute' : 'Mute';
    syncTime();
  }

  function play() {
    requestedPlay = true;
    syncControls();
    audio.play().catch(error => {
      if (error?.name === 'AbortError') return;
      requestedPlay = false;
      status.textContent = `${tracks[index].title} could not be played.`;
      syncControls();
    });
  }

  function load(offset: number, resume = false) {
    index = (index + offset + tracks.length) % tracks.length;
    title.textContent = tracks[index].title;
    audio.src = tracks[index].url;
    syncControls();
    if (resume) play();
  }

  audio.addEventListener('loadedmetadata', syncTime);
  audio.addEventListener('durationchange', syncTime);
  audio.addEventListener('timeupdate', syncTime);
  audio.addEventListener('play', syncControls);
  audio.addEventListener('pause', syncControls);
  audio.addEventListener('ended', () => {
    load(1, requestedPlay);
  });
  audio.addEventListener('error', () => {
    requestedPlay = false;
    status.textContent = `${tracks[index].title} is unavailable.`;
    syncControls();
  });
  audio.addEventListener('volumechange', syncControls);

  toggle.addEventListener('click', () => {
    if (audio.paused) play();
    else {
      requestedPlay = false;
      audio.pause();
    }
    syncControls();
  });
  stop.addEventListener('click', () => {
    requestedPlay = false;
    audio.pause();
    audio.currentTime = 0;
    syncControls();
  });
  previous.addEventListener('click', () => load(-1, requestedPlay));
  next.addEventListener('click', () => load(1, requestedPlay));
  seek.addEventListener('input', () => {
    audio.currentTime = seek.valueAsNumber;
    syncTime();
  });
  volume.addEventListener('input', () => {
    audio.volume = volume.valueAsNumber;
    savePreference('volume', volume.value);
  });
  for (const control of [mute, playerMute]) {
    control.addEventListener('click', () => {
      audio.muted = !audio.muted;
      savePreference('mute', String(audio.muted));
      syncControls();
    });
  }
  load(0);
}

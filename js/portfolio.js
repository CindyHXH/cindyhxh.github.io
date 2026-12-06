const links = Array.from(document.querySelectorAll('nav a[href^="#"]'));
const sections = links.map(link => document.querySelector(link.hash));
const header = document.querySelector('.masthead');

function updateNavigation() {
  const offset = header.offsetHeight + 40;
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= offset) current = section;
  }
  for (const link of links) {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();

const record = document.querySelector('.record-art');
const audio = document.getElementById('record-audio');
const musicStatus = document.getElementById('music-status');

record.addEventListener('click', async () => {
  if (!audio.paused) {
    audio.pause();
    return;
  }

  musicStatus.textContent = '';
  try {
    await audio.play();
  } catch (error) {
    if (error.name !== 'AbortError') musicStatus.textContent = 'Music could not play. Tap the cover to retry.';
  }
});

function updateRecordLabel() {
  record.setAttribute('aria-label', audio.paused ? 'Play music' : 'Pause music');
}
audio.addEventListener('play', updateRecordLabel);
audio.addEventListener('pause', updateRecordLabel);
audio.addEventListener('ended', updateRecordLabel);

const dialog = document.getElementById('video-dialog');
const player = document.getElementById('player');
const playerTitle = document.getElementById('video-title');
const playerSource = document.getElementById('player-source');

function openPlayer(event) {
  if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const link = event.currentTarget;
  playerTitle.textContent = link.dataset.title;
  playerSource.href = link.href;
  playerSource.textContent = link.dataset.sourceLabel;

  audio.pause();
  dialog.showModal();
  const frame = document.createElement('iframe');
  frame.title = link.dataset.title;
  frame.src = link.dataset.embed;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  frame.allowFullscreen = true;
  player.replaceChildren(frame);
}
for (const link of document.querySelectorAll('a[data-embed]')) {
  link.addEventListener('click', openPlayer);
}

dialog.addEventListener('close', () => {
  player.replaceChildren();
});

// Direct links to an archive section should also reveal its contents.
function revealArchiveSection() {
  const target = document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
}

document.querySelector('.profile-links a[href="#publications"]').addEventListener('click', () => {
  document.getElementById('publications').open = true;
});
window.addEventListener('hashchange', revealArchiveSection);
revealArchiveSection();

function enableRecordHover(artwork) {
  const surface = artwork.querySelector('.vinyl-surface');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const turnDuration = 5500;
  const spin = surface.animate(
    [{ transform: 'rotate(0turn)' }, { transform: 'rotate(1turn)' }],
    { duration: turnDuration, iterations: Infinity }
  );
  spin.pause();
  spin.playbackRate = 0;
  let rampFrame = 0;

  function changeSpeed(target) {
    cancelAnimationFrame(rampFrame);
    const startRate = spin.playbackRate;
    const duration = (target ? 450 : 750) * Math.abs(target - startRate);
    if (!duration) {
      if (target === 0) spin.pause();
      return;
    }
    const start = performance.now();
    spin.play();

    function ramp(now) {
      const progress = Math.max(0, Math.min((now - start) / duration, 1));
      spin.playbackRate = startRate + (target - startRate) * progress;
      if (progress < 1) rampFrame = requestAnimationFrame(ramp);
      else if (target === 0) spin.pause();
    }
    rampFrame = requestAnimationFrame(ramp);
  }

  artwork.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !reducedMotion.matches) {
      artwork.classList.add('is-hovered');
      changeSpeed(1);
    }
  });
  artwork.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') {
      artwork.classList.remove('is-hovered');
      changeSpeed(0);
    }
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      artwork.classList.remove('is-hovered');
      cancelAnimationFrame(rampFrame);
      spin.pause();
      spin.playbackRate = 0;
    }
  });
}

enableRecordHover(record);

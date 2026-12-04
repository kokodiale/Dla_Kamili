const cover = document.querySelector('#cover');
const question = document.querySelector('#question');
const rejected = document.querySelector('#rejected');
const celebration = document.querySelector('#celebration');
const toggle = document.querySelector('#motion-toggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const tracks = [...document.querySelectorAll('.film-track')];
const photosPerRow = 6;
const angles = [-4, 2, -2, 4, -3, 2];

let userPaused = false;
let hasOpened = false;

document.querySelector('#open-gift').addEventListener('click', () => {
  question.returnValue = '';
  question.showModal();
});

question.addEventListener('close', () => {
  if (question.returnValue === 'nie') {
    cover.hidden = true;
    rejected.hidden = false;
    document.body.classList.add('denied');
    rejected.querySelector('h1').focus();
  }

  if (question.returnValue === 'tak') {
    cover.hidden = true;
    celebration.hidden = false;
    hasOpened = true;
    buildCollage();
    setMotion();
    celebration.querySelector('h1').focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (!reducedMotion.matches) releaseConfetti();
  }
});

toggle.addEventListener('click', () => {
  userPaused = !userPaused;
  setMotion();
});

reducedMotion.addEventListener('change', () => {
  if (hasOpened) setMotion();
});

function buildCollage() {
  tracks.forEach((track, row) => {
    const group = document.createElement('div');
    group.className = 'film-group';
    for (let column = 0; column < photosPerRow; column += 1) {
      const number = row * photosPerRow + column + 1;
      const filename = String(number).padStart(2, '0');
      const card = document.createElement('figure');
      card.className = 'polaroid';
      card.style.setProperty('--angle', `${angles[(row + column) % angles.length]}deg`);
      const img = document.createElement('img');
      img.alt = `Zdjęcie urodzinowe ${number}`;
      img.decoding = 'async';
      img.addEventListener('error', () => {
        img.alt = '';
        img.src = `assets/kot-${column + 1}.webp`;
      }, { once: true });
      img.src = `zdjecia/${filename}.jpg`;
      card.append(img);
      group.append(card);
    }
    track.append(group);
  });
}

function updateLoop(track) {
  const row = track.parentElement;
  const group = track.firstElementChild;
  const firstSet = [...group.children].slice(0, photosPerRow);
  const card = firstSet[0];
  const gap = parseFloat(getComputedStyle(group).columnGap);
  const setWidth = (card.offsetWidth + gap) * photosPerRow;
  const repeats = Math.max(1, Math.ceil(row.clientWidth / setWidth));

  if (track.dataset.repeats !== String(repeats)) {
    track.dataset.repeats = repeats;
    for (const duplicate of group.querySelectorAll('[aria-hidden]')) duplicate.remove();
    for (let i = 1; i < repeats; i += 1) {
      for (const original of firstSet) {
        const duplicate = original.cloneNode(true);
        duplicate.setAttribute('aria-hidden', 'true');
        group.append(duplicate);
      }
    }
    const duplicateGroup = group.cloneNode(true);
    duplicateGroup.setAttribute('aria-hidden', 'true');
    track.replaceChildren(group, duplicateGroup);
  }

  row.style.setProperty('--duration', `${Math.round(setWidth * repeats / 29)}s`);
}

function setMotion() {
  const still = reducedMotion.matches;
  celebration.classList.toggle('paused', userPaused);
  toggle.hidden = still;
  toggle.textContent = userPaused ? 'Wznów kolaż' : 'Zatrzymaj kolaż';

  for (const track of tracks) {
    const row = track.parentElement;
    row.classList.toggle('still', still);
    row.classList.toggle('animating', !still);
    if (still) {
      track.querySelector(':scope > [aria-hidden]')?.remove();
      for (const duplicate of track.firstElementChild.querySelectorAll('[aria-hidden]')) duplicate.remove();
      delete track.dataset.repeats;
    } else {
      row.scrollLeft = 0;
      updateLoop(track);
    }
  }

  if (still) document.querySelector('#confetti').replaceChildren();
}

window.addEventListener('resize', () => {
  if (hasOpened && !reducedMotion.matches) tracks.forEach(updateLoop);
});

function releaseConfetti() {
  const layer = document.querySelector('#confetti');
  const colors = ['#486647', '#b09e65', '#c07e5d', '#a6a877', '#e4cb98'];
  const pieces = document.createDocumentFragment();

  for (let i = 0; i < 44; i += 1) {
    const piece = document.createElement('i');
    piece.style.setProperty('--position', `${Math.random() * 100}%`);
    piece.style.setProperty('--size', `${5 + Math.random() * 8}px`);
    piece.style.setProperty('--time', `${2.7 + Math.random() * 1.7}s`);
    piece.style.setProperty('--delay', `${Math.random() * .8}s`);
    piece.style.setProperty('--drift', `${Math.random() * 160 - 80}px`);
    piece.style.setProperty('--color', colors[i % colors.length]);
    piece.addEventListener('animationend', () => piece.remove(), { once: true });
    pieces.append(piece);
  }

  layer.append(pieces);
}

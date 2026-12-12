const trailLayer = document.querySelector('#trail-layer');
const hero = document.querySelector('.hero');
const densityButton = document.querySelector('.soundless-mark');
const trailImages = Array.from({ length: 9 }, (_, index) => `assets/trail/juno-${String(index + 1).padStart(2, '0')}.jpg`);
trailImages.forEach((src) => { const image = new Image(); image.src = src; });
let lastPoint = {x: -100, y: -100};
let trailIndex = 0;
let dense = false;

function addTrailCard(x, y) {
  const card = document.createElement('div');
  const visual = document.createElement('img');
  card.className = 'trail-card';
  card.dataset.n = String(trailIndex + 1).padStart(2, '0');
  card.style.left = `${x}px`;
  card.style.top = `${y}px`;
  card.style.setProperty('--r', `${-7 + Math.random() * 14}deg`);
  visual.src = trailImages[trailIndex % trailImages.length];
  visual.alt = '';
  visual.decoding = 'async';
  card.appendChild(visual);
  trailLayer.appendChild(card);
  trailIndex += 1;
  window.setTimeout(() => card.remove(), dense ? 1650 : 1400);
}

hero.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch') return;
  const rect = hero.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const distance = Math.hypot(x - lastPoint.x, y - lastPoint.y);
  if (distance > (dense ? 48 : 82)) {
    addTrailCard(x, y);
    lastPoint = {x, y};
  }
});

densityButton.addEventListener('click', () => {
  dense = !dense;
  densityButton.setAttribute('aria-pressed', String(dense));
  densityButton.textContent = dense ? 'DENSITY 02' : 'DENSITY 01';
});

const progress = document.querySelector('.progress span');
function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
}
window.addEventListener('scroll', updateProgress, {passive: true});
updateProgress();

// About film: relative horizontal mouse travel scrubs a permanently paused video.
const aboutSection = document.querySelector('.statement');
const aboutVideo = document.querySelector('.about-video');
const ABOUT_SCRUB_SENSITIVITY = 0.8;
const ABOUT_INITIAL_TIME = 1.67;
let aboutDuration = 0;
let aboutTargetTime = 0;
let aboutLastPointerX = null;
let aboutSeekInFlight = false;

function clampAboutTime(time) {
  return Math.min(Math.max(time, 0), Math.max(aboutDuration - .001, 0));
}

function chainAboutSeek() {
  if (!aboutDuration || aboutSeekInFlight) return;
  const nextTime = clampAboutTime(aboutTargetTime);
  if (Math.abs(aboutVideo.currentTime - nextTime) < .004) return;
  aboutSeekInFlight = true;
  aboutVideo.currentTime = nextTime;
}

aboutVideo.autoplay = false;
aboutVideo.pause();
aboutVideo.addEventListener('loadedmetadata', () => {
  aboutDuration = Number.isFinite(aboutVideo.duration) ? aboutVideo.duration : 0;
  aboutTargetTime = clampAboutTime(ABOUT_INITIAL_TIME);
  aboutVideo.pause();
  chainAboutSeek();
}, { once: true });
aboutVideo.addEventListener('play', () => aboutVideo.pause());
aboutVideo.addEventListener('seeked', () => {
  aboutSeekInFlight = false;
  aboutVideo.pause();
  if (Math.abs(aboutVideo.currentTime - aboutTargetTime) >= .004) chainAboutSeek();
});

aboutSection.addEventListener('pointerenter', (event) => {
  if (event.pointerType === 'touch') return;
  aboutLastPointerX = event.clientX;
});
aboutSection.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch' || !aboutDuration) return;
  if (aboutLastPointerX === null) { aboutLastPointerX = event.clientX; return; }
  const relativeX = event.clientX - aboutLastPointerX;
  aboutLastPointerX = event.clientX;
  if (!relativeX) return;
  const sectionWidth = Math.max(aboutSection.getBoundingClientRect().width, 1);
  aboutTargetTime = clampAboutTime(aboutTargetTime + (relativeX / sectionWidth) * aboutDuration * ABOUT_SCRUB_SENSITIVITY);
  chainAboutSeek();
});
aboutSection.addEventListener('pointerleave', () => { aboutLastPointerX = null; });

const lifeAlbum = document.querySelector('#life-album');
aboutSection.querySelector('.about-more').addEventListener('click', () => lifeAlbum.showModal());

const album = document.querySelector('.portfolio-album');
const albumSpread = album.querySelector('.album-spread');
const albumCaption = album.querySelector('.album-caption');
const albumLeaf = album.querySelector('.album-leaf');
const albumPlay = album.querySelector('.album-play');
const albumVideoJump = album.querySelector('.album-video-jump');
const albumCount = album.querySelector('.album-count');
const albumPrevious = album.querySelector('.album-prev');
const albumNext = album.querySelector('.album-next');
const albumPageBack = album.querySelector('.album-page-back');
const albumPageForward = album.querySelector('.album-page-forward');
const albumAdd = album.querySelector('.album-add');
const albumEdit = album.querySelector('.album-edit');
const albumStatus = album.querySelector('.album-status');
const albumEditor = document.querySelector('.album-editor');
const albumForm = albumEditor.querySelector('form');
const albumError = albumEditor.querySelector('.album-error');
const albumSave = albumEditor.querySelector('.album-save');
const albumFields = albumForm.elements;
const embeddedPhotos = [
  ['窗边自习', ['Beyond the open books,', 'the trees turn every page', 'of light.']],
  ['穿过树梢的夕阳', ['The sun slips through the trees.', 'One passerby takes home', 'a shadow twice their size.']],
  ['江边的蓝调时刻', ['Blue hour by the river.', 'The little bear holds still', 'while the city blinks.']],
  ['夜色中的红桥', ['The bridge draws a red line.', 'The river breaks it', 'into a hundred lights.']],
  ['桥洞里的城市', ['From under the arch,', 'the city fits inside', 'one curve of stone.']],
  ['秋树与小径', ['The path bends out of sight.', 'A few leaves go first,', 'carried by the wind.']],
  ['银杏树下', ['Under the ginkgo,', 'children gather gold', 'that weighs almost nothing.']],
  ['群山间的城', ['The town gathers in the valley.', 'Behind its last rooftops,', 'hills keep arriving.']],
  ['云垂在天际', ['The sky is almost all blue.', 'Low over the town,', 'a cloud forgets to move.']],
  ['一朵横过天际的云', ['A cloud crosses the sky', 'with no shore in sight', 'and all day to get there.']],
  ['花盆里的紫色小花', ['Beside the dark clay jar,', 'purple petals turn out', 'their little yellow lamps.']],
  ['雨后的红砖街角', ['A taxi turns by the red brick.', 'On the wet crossing,', 'its light keeps going.']],
  ['雨夜的街灯', ['Traffic thins.', 'The streetlights stay,', 'shining twice in the rain.']],
  ['红柱上的光影', ['The leaves keep moving.', 'Their shadows try on', 'every pillar in turn.']],
  ['芦苇与落日', ['The sun sinks into the trees.', 'The reeds keep a little gold', 'at the edge of the water.']],
  ['树荫里的街道', ['Under the yellowing trees,', 'a line of taxis waits.', 'The leaves have nowhere to be.']],
  ['秋日小巷', ['Sun finds the narrow lane', 'and spends what it has left', 'on walls and fallen leaves.']],
  ['绿顶教堂', ['Two green domes', 'hold the last of the blue.', 'Someone waits at the gate.']],
  ['水上的飞鸟', ['One bird takes the air.', 'The others let the waves', 'do the work of moving.']],
  ['树影与白柱', ['The white columns stand still.', 'Across their pale faces,', 'the tree draws and erases.']],
  ['绿荫下的红车', ['A red car drives away.', 'The trees lean over the road', 'until their branches meet.']],
  ['山间村落拼贴', ['Where the paper tears,', 'green hills give way', 'to roofs tucked close.']],
  ['猫咪的午后拼贴', ['One paw on a scrap of blue.', 'The cat lets the afternoon', 'slip past its whiskers.']],
  ['水下鱼群拼贴', ['The grasses lean with the current.', 'A school of bright fish', 'threads the gaps between them.']]
].map(([title, lines], index) => ({
  title,
  description: lines.join('\n'),
  src: 'assets/portfolio-photos/photo-' + String(index + 1).padStart(2, '0') + '.jpg'
}));
const localAlbumImages = new WeakMap();
const albumFilm = {
  title: '《一剪之间见民生》',
  description: '',
  bvid: 'BV1konPzpEdx'
};
let albumDatabase;
let albumWorks = [...embeddedPhotos, albumFilm];
let albumPage = 0;
let albumTurning = false;
let editingWork;

function openAlbumDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('juno-portfolio-album', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('works', { keyPath: 'id', autoIncrement: true });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function useAlbumStore(mode, action) {
  return new Promise((resolve, reject) => {
    const transaction = albumDatabase.transaction('works', mode);
    const request = action(transaction.objectStore('works'));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error || request.error);
  });
}

function getAlbumImage(work) {
  if (work.src) return work.src;
  if (!localAlbumImages.has(work.image)) {
    localAlbumImages.set(work.image, URL.createObjectURL(work.image));
  }
  return localAlbumImages.get(work.image);
}

function renderAlbumLeaf(leaf, work) {
  const image = leaf.querySelector('.album-image');
  const video = leaf.querySelector('.album-video');
  const isVideo = Boolean(work.bvid);
  image.hidden = isVideo;
  video.hidden = !isVideo;
  if (isVideo) {
    video.querySelector('a').href = 'https://www.bilibili.com/video/' + work.bvid + '/';
  } else {
    video.querySelector('iframe')?.remove();
    video.querySelector('.album-play').hidden = false;
    const source = getAlbumImage(work);
    if (image.getAttribute('src') !== source) image.src = source;
    image.alt = work.title;
  }
}

function renderAlbumCaption(page, work) {
  const poem = page.querySelector('.album-poem');
  const title = page.querySelector('.album-video-title');
  const isVideo = Boolean(work.bvid);
  poem.textContent = work.description;
  poem.hidden = !work.description;
  poem.lang = work.src ? 'en' : '';
  title.hidden = !isVideo && Boolean(work.description);
  title.textContent = title.hidden ? '' : work.title;
}

function showAlbumPage(index) {
  albumPage = index;
  const work = albumWorks[index];
  renderAlbumCaption(albumCaption, work);
  const isVideo = Boolean(work.bvid);
  albumSpread.classList.toggle('is-video-page', isVideo);
  if (isVideo) albumVideoJump.setAttribute('aria-current', 'page');
  else albumVideoJump.removeAttribute('aria-current');
  renderAlbumLeaf(albumLeaf, work);
  albumCount.textContent = (index + 1) + ' / ' + albumWorks.length;
  const focusedControl = document.activeElement;
  albumPrevious.disabled = albumPageBack.disabled = index === 0;
  albumNext.disabled = albumPageForward.disabled = index >= albumWorks.length - 1;
  if (focusedControl === albumPrevious && albumPrevious.disabled) albumNext.focus();
  if (focusedControl === albumNext && albumNext.disabled) albumPrevious.focus();
  if (isVideo && (focusedControl === albumPageBack || focusedControl === albumPageForward)) albumPlay.focus({ preventScroll: true });
  if (!isVideo && focusedControl === albumPageBack && albumPageBack.disabled) albumPageForward.focus();
  if (!isVideo && focusedControl === albumPageForward && albumPageForward.disabled) albumPageBack.focus();
  albumEdit.hidden = Boolean(work.src || work.bvid);
}

async function turnAlbumPage(step) {
  const nextPage = albumPage + step;
  if (albumTurning || nextPage < 0 || nextPage >= albumWorks.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    showAlbumPage(nextPage);
    return;
  }

  albumTurning = true;
  const nextWork = albumWorks[nextPage];
  const forward = step > 0;
  const sheet = document.createElement('div');
  sheet.className = forward ? 'album-turning-sheet' : 'album-turning-sheet is-backward';
  sheet.setAttribute('aria-hidden', 'true');
  sheet.inert = true;
  const photo = albumLeaf.cloneNode(true);
  const caption = albumCaption.cloneNode(true);
  photo.querySelector('iframe')?.remove();
  photo.querySelector('.album-play').hidden = false;
  const photoImage = photo.querySelector('.album-image');
  photoImage.loading = 'eager';
  if (forward) renderAlbumCaption(caption, nextWork);
  else renderAlbumLeaf(photo, nextWork);
  sheet.append(forward ? photo : caption, forward ? caption : photo);

  try {
    if (!nextWork.bvid) {
      const incoming = forward ? new Image() : photoImage;
      if (forward) incoming.src = getAlbumImage(nextWork);
      await incoming.decode().catch(() => {});
    }
    albumSpread.append(sheet);
    if (forward) renderAlbumLeaf(albumLeaf, nextWork);
    else renderAlbumCaption(albumCaption, nextWork);

    await sheet.animate([
      { transform: 'rotateY(0deg)' },
      { transform: `rotateY(${step * -82}deg)`, offset: .46 },
      { transform: `rotateY(${step * -180}deg)` }
    ], {
      duration: 600,
      easing: 'cubic-bezier(.38,.12,.22,1)',
      fill: 'forwards'
    }).finished.catch(() => {});
  } finally {
    showAlbumPage(nextPage);
    sheet.remove();
    albumTurning = false;
  }
}

function openAlbumEditor(work) {
  if (albumTurning) return;
  editingWork = work;
  albumForm.reset();
  albumEditor.querySelector('h2').textContent = work ? '编辑本页' : '添加作品';
  albumFields.image.required = !work;
  albumFields.title.value = work?.title || '';
  albumFields.description.value = work?.description || '';
  albumError.hidden = true;
  albumEditor.showModal();
}

albumPrevious.addEventListener('click', () => turnAlbumPage(-1));
albumNext.addEventListener('click', () => turnAlbumPage(1));
albumPageBack.addEventListener('click', () => turnAlbumPage(-1));
albumPageForward.addEventListener('click', () => turnAlbumPage(1));
albumVideoJump.addEventListener('click', () => {
  if (albumTurning) return;
  showAlbumPage(albumWorks.indexOf(albumFilm));
  (albumPlay.hidden ? albumLeaf.querySelector('iframe') : albumPlay).focus();
});
albumPlay.addEventListener('click', () => {
  const work = albumWorks[albumPage];
  if (albumTurning || !work.bvid || albumPlay.hidden) return;
  const player = document.createElement('iframe');
  const url = new URL('https://player.bilibili.com/player.html');
  url.search = new URLSearchParams({ bvid: work.bvid, autoplay: '1', danmaku: '0' });
  player.title = work.title + ' · B 站播放器';
  player.src = url.href;
  player.allow = 'autoplay; fullscreen; picture-in-picture';
  player.allowFullscreen = true;
  albumPlay.after(player);
  albumPlay.hidden = true;
  player.focus();
});
album.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  turnAlbumPage(event.key === 'ArrowLeft' ? -1 : 1);
});
albumAdd.addEventListener('click', () => openAlbumEditor());
albumEdit.addEventListener('click', () => openAlbumEditor(albumWorks[albumPage]));
albumEditor.querySelector('.album-cancel').addEventListener('click', () => albumEditor.close());
albumEditor.addEventListener('cancel', (event) => {
  if (albumSave.disabled) event.preventDefault();
});
albumForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const title = albumFields.title.value.trim();
  const description = albumFields.description.value.trim();
  const file = albumFields.image.files[0];
  const work = editingWork;
  albumError.hidden = true;
  if (!title) {
    albumError.textContent = '请填写作品标题。';
    albumError.hidden = false;
    albumFields.title.focus();
    return;
  }

  const cancel = albumEditor.querySelector('.album-cancel');
  albumSave.disabled = cancel.disabled = true;
  let errorMessage = '保存失败。请检查浏览器的可用空间后重试。';
  try {
    if (file) {
      errorMessage = '无法读取这张图片，请选择可在浏览器中打开的图片。';
      const preview = new Image();
      const source = URL.createObjectURL(file);
      try {
        preview.src = source;
        await preview.decode();
      } finally {
        URL.revokeObjectURL(source);
      }
    }
    errorMessage = '保存失败。请检查浏览器的可用空间后重试。';
    const entry = { ...work, title, description, image: file || work.image };
    entry.id = await useAlbumStore('readwrite', (store) => store.put(entry));
    if (work) albumWorks[albumPage] = entry;
    else albumWorks.splice(albumWorks.indexOf(albumFilm), 0, entry);
    showAlbumPage(work ? albumPage : albumWorks.indexOf(entry));
    if (file && work && localAlbumImages.has(work.image)) {
      URL.revokeObjectURL(localAlbumImages.get(work.image));
      localAlbumImages.delete(work.image);
    }
    albumEditor.close();
  } catch {
    albumError.textContent = errorMessage;
    albumError.hidden = false;
  } finally {
    albumSave.disabled = cancel.disabled = false;
  }
});

showAlbumPage(0);
openAlbumDatabase().then(async (database) => {
  albumDatabase = database;
  const savedWorks = await useAlbumStore('readonly', (store) => store.getAll());
  // The fish collage may already be present as an uncaptioned local upload.
  const localWorks = savedWorks.filter(work => work.description ||
    work.image?.name !== '微信图片_20261211131826_253_2.jpg' || work.image?.size !== 287641);
  const currentWork = albumWorks[albumPage];
  albumWorks.splice(albumWorks.indexOf(albumFilm), 0, ...localWorks);
  showAlbumPage(albumWorks.indexOf(currentWork));
  albumAdd.disabled = false;
}).catch(() => {
  albumStatus.textContent = '当前浏览器无法保存新添加的作品。';
  albumStatus.hidden = false;
});

// Work experience fan: every card stays visible; one card can open at a time.
const experienceCards = [...document.querySelectorAll('.experience-card')];
const experienceDetails = experienceCards.map(card => card.querySelector('.experience-details'));
const experienceStatus = document.querySelector('.experience-status');
const experienceTimeline = document.querySelector('.experience-timeline');
const timelineNodes = [...document.querySelectorAll('.timeline-node')];
const timelineThumb = document.querySelector('.timeline-thumb');
const timelinePoints = [
  { x: 8, y: 79 },
  { x: 36, y: 27 },
  { x: 64, y: 27 },
  { x: 92, y: 79 }
];
let selectedExperience = 0;

function selectExperience(index, { closeCards = true, announce = true } = {}) {
  selectedExperience = Math.max(0, Math.min(experienceCards.length - 1, index));
  experienceCards.forEach((card, cardIndex) => {
    card.classList.toggle('is-timeline-active', cardIndex === selectedExperience);
    if (closeCards) {
      card.classList.remove('is-flipped');
      card.setAttribute('aria-pressed', 'false');
      experienceDetails[cardIndex].inert = true;
    }
  });
  timelineNodes.forEach((node, nodeIndex) => {
    const active = nodeIndex === selectedExperience;
    node.classList.toggle('is-active', active);
    node.setAttribute('aria-pressed', String(active));
  });
  if (experienceTimeline) experienceTimeline.dataset.active = String(selectedExperience);
  if (timelineThumb) {
    const point = timelinePoints[selectedExperience];
    timelineThumb.style.setProperty('--thumb-x', `${point.x}%`);
    timelineThumb.style.setProperty('--thumb-y', `${point.y}%`);
  }
  if (announce && experienceStatus) {
    const time = timelineNodes[selectedExperience]?.textContent.trim();
    experienceStatus.textContent = `${String(selectedExperience + 1).padStart(2, '0')} / 04 · ${time} · 点击卡片查看详细经历`;
  }
}

function toggleExperienceCard(card) {
  selectExperience(experienceCards.indexOf(card), { closeCards: false, announce: false });
  const willOpen = !card.classList.contains('is-flipped');
  experienceCards.forEach((item, index) => {
    const open = item === card && willOpen;
    item.classList.toggle('is-flipped', open);
    item.setAttribute('aria-pressed', String(open));
    const details = experienceDetails[index];
    details.inert = !open;
    if (open) details.scrollTop = 0;
  });
  const number = card.querySelector('.experience-front .experience-kicker span:last-child').textContent.trim();
  experienceStatus.textContent = willOpen
    ? `${number} · 背面 / 详细经历描述`
    : 'ALL EXPERIENCE · 点击任意卡片查看详细经历';
}

experienceCards.forEach((card) => {
  card.addEventListener('click', (event) => {
    if (event.target.closest('[data-editor-key]') && document.body.classList.contains('is-editing')) return;
    if (card.classList.contains('is-flipped') && event.target.closest('.experience-details')) return;
    toggleExperienceCard(card);
  });
  card.addEventListener('keydown', (event) => {
    if (event.target !== card) return;
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggleExperienceCard(card); }
  });
});

timelineNodes.forEach((node) => {
  node.addEventListener('click', (event) => {
    event.stopPropagation();
    selectExperience(Number(node.dataset.experience));
  });
});

const experiencePhotoViewer = document.querySelector('.experience-photo-viewer');
const experiencePhotoTitle = experiencePhotoViewer.querySelector('h2');
const experiencePhotoSlides = experiencePhotoViewer.querySelector('.experience-photo-slides');
const experiencePhotoStatus = experiencePhotoViewer.querySelector('.experience-photo-status');
const experiencePhotoPrev = experiencePhotoViewer.querySelector('.experience-photo-prev');
const experiencePhotoNext = experiencePhotoViewer.querySelector('.experience-photo-next');
let experiencePhotoButtons = [];
let experiencePhotoIndex = 0;
let experiencePhotoTrigger;

function openPhotoViewer(buttons, index, title) {
  experiencePhotoTrigger = buttons[index];
  experiencePhotoButtons = buttons;
  experiencePhotoTitle.textContent = title;
  experiencePhotoSlides.replaceChildren(...buttons.map((thumbnail, slideIndex) => {
    const slide = document.createElement('div');
    const image = thumbnail.querySelector('img').cloneNode();
    image.loading = slideIndex === index ? 'eager' : 'lazy';
    image.draggable = false;
    slide.append(image);
    return slide;
  }));
  experiencePhotoViewer.classList.toggle('is-single', buttons.length === 1);
  experiencePhotoViewer.showModal();
  showExperiencePhoto(index);
}

function showExperiencePhoto(index, align = true) {
  if (index < 0 || index >= experiencePhotoButtons.length) return;
  experiencePhotoIndex = index;
  if (align) experiencePhotoSlides.scrollLeft = index * experiencePhotoSlides.clientWidth;
  const thumbnail = experiencePhotoButtons[index];
  const caption = thumbnail.closest('figure')?.querySelector('figcaption')?.textContent ?? thumbnail.querySelector('img').alt;
  const status = `${caption} · ${index + 1} / ${experiencePhotoButtons.length}`;
  if (experiencePhotoStatus.textContent !== status) experiencePhotoStatus.textContent = status;
  experiencePhotoPrev.setAttribute('aria-disabled', String(index === 0));
  experiencePhotoNext.setAttribute('aria-disabled', String(index === experiencePhotoButtons.length - 1));
  Array.from(experiencePhotoSlides.children).forEach((slide, slideIndex) => {
    slide.setAttribute('aria-hidden', String(slideIndex !== index));
  });
  experiencePhotoSlides.children[index].firstElementChild.loading = 'eager';
}

experienceDetails.forEach(details => {
  const buttons = Array.from(details.querySelectorAll('.experience-photo-open'));
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      openPhotoViewer(buttons, index, details.closest('.experience-back').querySelector('h3').textContent);
    });
  });
});

const lifePhotoButtons = Array.from(lifeAlbum.querySelectorAll('.life-album-photos button'));
lifePhotoButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    openPhotoViewer(lifePhotoButtons, index, lifeAlbum.querySelector('h2').textContent);
  });
});

function makePhotoButton(image) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'experience-photo-open';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-label', `放大查看：${image.alt}`);
  button.append(image);
  return button;
}

function bindPhotoGridViewer(gallery, title) {
  const buttons = [...gallery.querySelectorAll('.experience-photo-open')];
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => openPhotoViewer(buttons, index, title));
  });
}

// Match thumbnail heights based on the original image proportions, in reading order.
function layoutPhotoGrid(gallery, width) {
  const gap = parseFloat(getComputedStyle(gallery).rowGap);
  const compact = width < 460;
  const targetHeight = Math.min(244, width / (compact ? 2 : 3.35));
  let row = [];
  let totalRatio = 0;

  function placeRow() {
    const height = Math.min((width - gap * row.length) / totalRatio, targetHeight * 1.56);
    const tracks = Math.min(120, Math.round((height * totalRatio + gap * row.length) / width * 120));
    let ratioUsed = 0;
    let tracksUsed = 0;
    for (const { figure, ratio } of row) {
      ratioUsed += ratio;
      const nextTrack = Math.round(tracks * ratioUsed / totalRatio);
      figure.style.setProperty('--photo-tracks', nextTrack - tracksUsed);
      figure.style.setProperty('--photo-height', `${height}px`);
      tracksUsed = nextTrack;
    }
    row[0].figure.style.gridColumnStart = '1';
    row = [];
    totalRatio = 0;
  }

  for (const figure of gallery.children) {
    if (figure.tagName !== 'FIGURE') {
      if (row.length) placeRow();
      continue;
    }
    figure.style.removeProperty('grid-column-start');
    const image = figure.querySelector('img');
    const ratio = Math.max(.5, Math.min(2.25, Number(image.getAttribute('width')) / Number(image.getAttribute('height')) || 1));
    const hasNextPhoto = figure.nextElementSibling?.tagName === 'FIGURE';
    const possibleHeight = (width - gap * (row.length + 1)) / (totalRatio + ratio);
    const wouldShrinkRow = hasNextPhoto && possibleHeight < targetHeight * .84;
    const wouldShrinkPhoto = compact && possibleHeight * ratio < 56;
    if (row.length >= 2 && (wouldShrinkRow || wouldShrinkPhoto)) placeRow();
    row.push({ figure, ratio });
    totalRatio += ratio;
    if (!hasNextPhoto) placeRow();
  }
}

const photoGridWidths = new WeakMap();
const photoGridObserver = new ResizeObserver(entries => {
  for (const { target: gallery, contentRect: { width } } of entries) {
    if (!width || photoGridWidths.get(gallery) === width) continue;
    photoGridWidths.set(gallery, width);
    layoutPhotoGrid(gallery, width);
  }
});

function observePhotoGrid(gallery) {
  photoGridWidths.delete(gallery);
  photoGridObserver.unobserve(gallery);
  photoGridObserver.observe(gallery);
}

document.querySelectorAll('.life-album-photos, .experience-photo-grid').forEach(observePhotoGrid);

experiencePhotoSlides.addEventListener('scroll', () => {
  if (!experiencePhotoViewer.open || !experiencePhotoSlides.clientWidth) return;
  const index = Math.round(experiencePhotoSlides.scrollLeft / experiencePhotoSlides.clientWidth);
  if (index !== experiencePhotoIndex) showExperiencePhoto(index, false);
}, { passive: true });
experiencePhotoViewer.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  showExperiencePhoto(experiencePhotoIndex + (event.key === 'ArrowLeft' ? -1 : 1));
});
experiencePhotoPrev.addEventListener('click', () => showExperiencePhoto(experiencePhotoIndex - 1));
experiencePhotoNext.addEventListener('click', () => showExperiencePhoto(experiencePhotoIndex + 1));
experiencePhotoViewer.querySelector('.experience-photo-close').addEventListener('click', () => experiencePhotoViewer.close());
experiencePhotoViewer.addEventListener('close', () => {
  experiencePhotoTrigger?.focus({ preventScroll: true });
});

if (experienceTimeline && timelineThumb) {
  let draggingTimeline = false;
  const updateTimelineFromPointer = (clientX) => {
    const rect = experienceTimeline.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    const curveT = (x - 8) / 84;
    const y = 79 - 59 * 4 * curveT * (1 - curveT);
    timelineThumb.style.setProperty('--thumb-x', `${x}%`);
    timelineThumb.style.setProperty('--thumb-y', `${y}%`);
    const closest = timelinePoints.reduce((best, point, index) => (
      Math.abs(point.x - x) < Math.abs(timelinePoints[best].x - x) ? index : best
    ), 0);
    if (closest !== selectedExperience) selectExperience(closest);
  };
  experienceTimeline.addEventListener('pointerdown', (event) => {
    if (event.target.closest('.timeline-node')) return;
    draggingTimeline = true;
    experienceTimeline.classList.add('is-dragging');
    experienceTimeline.setPointerCapture(event.pointerId);
    updateTimelineFromPointer(event.clientX);
  });
  experienceTimeline.addEventListener('pointermove', (event) => {
    if (draggingTimeline) updateTimelineFromPointer(event.clientX);
  });
  const finishTimelineDrag = (event) => {
    if (!draggingTimeline) return;
    draggingTimeline = false;
    experienceTimeline.classList.remove('is-dragging');
    if (experienceTimeline.hasPointerCapture(event.pointerId)) experienceTimeline.releasePointerCapture(event.pointerId);
    selectExperience(selectedExperience);
  };
  experienceTimeline.addEventListener('pointerup', finishTimelineDrag);
  experienceTimeline.addEventListener('pointercancel', finishTimelineDrag);
  experienceTimeline.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    selectExperience((selectedExperience + direction + experienceCards.length) % experienceCards.length);
  });
  selectExperience(0, { announce: false });
}

const personalityCarousel = document.querySelector('.personality-carousel');
const personalityCards = Array.from(personalityCarousel.querySelectorAll('.personality-card'));
personalityCards.forEach(card => {
  const gallery = card.querySelector('.personality-back');
  gallery.querySelectorAll('img').forEach(image => image.replaceWith(makePhotoButton(image.cloneNode())));
  bindPhotoGridViewer(gallery, card.querySelector('.personality-trait h3').textContent);
});
const personalityPosition = document.querySelector('.personality-position');
const personalityPrev = document.querySelector('.personality-prev');
const personalityNext = document.querySelector('.personality-next');
let personalityIndex = 0;
let personalityDrag;
let suppressPersonalityClick = false;
let personalityWheelTime = -Infinity;

function setPersonalityFace(card, flipped) {
  const button = card.querySelector('.personality-flip');
  card.classList.toggle('is-flipped', flipped);
  card.querySelector('.personality-front').inert = flipped;
  card.querySelector('.personality-back').inert = !flipped;
  button.setAttribute('aria-pressed', String(flipped));
  button.setAttribute('aria-label', flipped ? '返回故事' : '查看配图');
  button.textContent = flipped ? '故事 ↻' : '配图 ↻';
}

personalityCarousel.addEventListener('click', event => {
  const card = event.target.closest('.personality-card');
  if (!card || document.body.classList.contains('is-editing') ||
      (event.detail > 0 && suppressPersonalityClick)) return;
  showPersonality(personalityCards.indexOf(card));
  setPersonalityFace(card, !card.classList.contains('is-flipped'));
});

function personalityOffset(card) {
  const end = personalityCarousel.scrollWidth - personalityCarousel.clientWidth;
  return Math.min(card.offsetLeft, end);
}

function showPersonality(index, animate = true) {
  const target = Math.max(0, Math.min(personalityCards.length - 1, index));
  const behavior = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant';
  personalityCarousel.scrollTo({ left: personalityOffset(personalityCards[target]), behavior });
}

personalityPrev.addEventListener('click', () => showPersonality(personalityIndex - 1));
personalityNext.addEventListener('click', () => showPersonality(personalityIndex + 1));
personalityCarousel.addEventListener('scroll', () => {
  if (!personalityCarousel.clientWidth) return;
  const position = personalityCarousel.scrollLeft;
  const closest = personalityCards.reduce((best, card) => (
    Math.abs(personalityOffset(card) - position) < Math.abs(personalityOffset(best) - position) ? card : best
  ));
  const index = personalityCards.indexOf(closest);
  if (index === personalityIndex) return;
  personalityIndex = index;
  personalityPosition.textContent = `${index + 1} / ${personalityCards.length}`;
  personalityPrev.setAttribute('aria-disabled', String(index === 0));
  personalityNext.setAttribute('aria-disabled', String(index === personalityCards.length - 1));
}, { passive: true });
personalityCarousel.addEventListener('keydown', event => {
  if (event.target !== personalityCarousel) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  showPersonality(personalityIndex + (event.key === 'ArrowRight' ? 1 : -1));
});
personalityCarousel.addEventListener('pointerdown', event => {
  suppressPersonalityClick = false;
  if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('[contenteditable="true"]')) return;
  personalityDrag = { id: event.pointerId, x: event.clientX, scroll: personalityCarousel.scrollLeft, index: personalityIndex };
});
personalityCarousel.addEventListener('pointermove', event => {
  if (personalityDrag?.id !== event.pointerId) return;
  const distance = event.clientX - personalityDrag.x;
  if (Math.abs(distance) < 5 && !personalityCarousel.hasPointerCapture(event.pointerId)) return;
  personalityCarousel.setPointerCapture(event.pointerId);
  personalityCarousel.classList.add('is-dragging');
  personalityCarousel.scrollLeft = personalityDrag.scroll - distance;
});
function finishPersonalityDrag(event) {
  if (personalityDrag?.id !== event.pointerId) return;
  const { x, index } = personalityDrag;
  const distance = event.clientX - x;
  const wasDragging = personalityCarousel.classList.contains('is-dragging');
  personalityDrag = undefined;
  personalityCarousel.classList.remove('is-dragging');
  if (wasDragging) {
    suppressPersonalityClick = true;
    const step = event.type === 'pointerup' && Math.abs(distance) >= 40 ? -Math.sign(distance) : 0;
    showPersonality(index + step);
  }
}
window.addEventListener('pointerup', finishPersonalityDrag);
window.addEventListener('pointercancel', finishPersonalityDrag);
personalityCarousel.addEventListener('lostpointercapture', finishPersonalityDrag);
personalityCarousel.addEventListener('wheel', event => {
  if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
      document.body.classList.contains('is-editing')) return;
  const target = personalityIndex + Math.sign(event.deltaY);
  if (target < 0 || target >= personalityCards.length) return;
  event.preventDefault();
  const now = performance.now();
  const elapsed = now - personalityWheelTime;
  personalityWheelTime = now;
  if (elapsed > 180) showPersonality(target);
}, { passive: false });

// Local content editor. Changes persist in this browser without changing the layout.
const EDITOR_STORAGE_KEY = 'juno-portfolio-content-v5';
const editableSelector = [
  '.brand span', '.site-header nav a', '.edition', '.hero h1', '.hero-bottom p', '.hero-link', '.pointer-note',
  '.ticker div', '.statement > p', '.statement h2', '.statement-note span', '.statement-note p',
  '.quick-facts dt', '.quick-facts dd', '.love-section header p', '.love-section h2',
  '.love-card span', '.love-card h3', '.love-card p', '.campus-intro p', '.campus-intro h2',
  '.campus-list article:not([data-campus-detail="skills"]) > span',
  '.campus-list article:not([data-campus-detail="skills"]) .campus-row-copy > p',
  '.campus-list article[data-campus-detail="volunteer"] .campus-detail-source',
  '.campus-list article:not([data-campus-detail="skills"]) h3',
  '.language-section header p', '.language-section h2',
  '.journey-section header p', '.journey-section h2', '.experience-card [data-editable]',
  '.work-head p', '.work-head h2',
  '.contact > p', '.contact > a', '.connect-details b', '.footer-row span'
].join(',');
// Keep retired fields' positions reserved so later sections retain their saved keys.
const editableNodes = [
  ...document.querySelectorAll(editableSelector),
  ...document.querySelectorAll('[data-campus-detail="skills"] [data-content-key], .certificate-index [data-content-key], .personality-section [data-content-key]')
];
const initialContent = {};
const importedDefaultContent = window.JUNO_DEFAULT_CONTENT || {};
const contactEmailLink = document.querySelector('.contact-email');
const contactEmailText = contactEmailLink.querySelector('b');
const contactHeadingLink = document.querySelector('.contact > a');

function updateContactEmail() {
  const address = contactEmailText.textContent.trim();
  const href = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) ? `mailto:${encodeURIComponent(address).replace('%40', '@')}` : '';
  for (const link of [contactEmailLink, contactHeadingLink]) {
    if (href) link.setAttribute('href', href);
    else link.removeAttribute('href');
  }
}

contactEmailText.addEventListener('input', updateContactEmail);

let retiredFields = 0;
editableNodes.forEach((node, index) => {
  const key = node.dataset.contentKey || 'content-' + String(index + 1 + retiredFields).padStart(3, '0');
  node.dataset.editorKey = key;
  if (Object.prototype.hasOwnProperty.call(importedDefaultContent, key)) node.innerHTML = importedDefaultContent[key];
  initialContent[key] = node.innerHTML;
  if (node.id === 'language-title') retiredFields += 7;
  if (node.id === 'work-title') retiredFields += 12;
});

function readSavedContent() {
  try { return JSON.parse(localStorage.getItem(EDITOR_STORAGE_KEY) || '{}'); }
  catch { return {}; }
}

function applyContent(content) {
  editableNodes.forEach((node) => {
    const key = node.dataset.editorKey;
    if (Object.prototype.hasOwnProperty.call(content, key)) node.innerHTML = content[key];
  });
  updateContactEmail();
}

function collectContent() {
  return Object.fromEntries(editableNodes.map((node) => [node.dataset.editorKey, node.innerHTML]));
}

function persistContent() {
  localStorage.setItem(EDITOR_STORAGE_KEY, JSON.stringify(collectContent()));
}

const savedContent = readSavedContent();
const legacyContentPlaceholders = {
  'personality-positive-copy': 'When plans change, I look for what I can do next. A little humor helps me keep things in perspective and enjoy the work along the way.',
  'personality-resilient-copy': 'I give myself time to learn what feels difficult. When I get stuck, I break the problem down, ask for feedback, and try again with a clearer idea of what to do.',
  'personality-brave-copy': 'I’m willing to speak up, ask the first question, and take on something unfamiliar. I can feel nervous and still take the first step.',
  'content-050': ['LANGUAGE SKILLS UNLOCKED&nbsp;', 'LANGUAGE SKILLS UNLOCKED', '证书与获奖'],
  'content-051': 'More ways to connect.',
  'content-116': ['Selected work', '我的一些作品'],
  'content-131': ['', 'YOUR@EMAIL.COM', 'your@email.com'],
  'content-132': ['', '添加社交链接', '微信 wang4811oba'],
  'content-133': ['', '添加简历下载'],
  'certificate-tem8-summary': '成绩等级 · 良好',
  'content-037': 'Learning beyond<br>the classroom.',
  'content-039': ['· CAMPUS', '研究生阶段 · CLASS LEADERSHIP'],
  'content-040': '社团与学生组织经历',
  'content-041': [
    '补充你的角色、负责事项，以及你真正推动了什么。',
    '<strong>我主动推动的事：</strong>以班长身份推动研究生入学迎新晚会从想法进入执行阶段，并持续跟进落地。<br><br><strong>待补充：</strong>请点击“编辑内容”，补充你具体负责的策划、沟通协调、现场执行以及最终成果。'
  ],
  'content-043': ['填写时间 · PROJECT', '港澳大学生巴渝文化研习营 · PROJECT LEAD'],
  'content-044': ['课程或团队项目', '港澳大学生巴渝文化研习营｜总负责人'],
  'content-045': [
    '说明项目目标、合作方式，以及你贡献的关键部分。',
    '<strong>我主动推动的事：</strong>作为总负责人统筹研习营整体推进，承担项目落地过程中的核心协调职责。<br><br><strong>待补充：</strong>请补充你主动设计或推动的日程、团队分工、资源协调、突发问题处理及项目成果。'
  ],
  'campus-volunteer-story': '<strong>参加过的活动</strong><br>可按活动逐项补充名称、时间和服务对象。<br><br><strong>我的分工与收获</strong><br>记录每项活动中自己负责的工作、提供的帮助，以及印象最深的一件事。',
  'campus-skills-story': '<strong>学习目标与方法</strong><br>可按技能逐项补充学习目标、练习方式和遇到的难点。<br><br><strong>实践与成果</strong><br>记录一次用上这项技能的实践，或补充能体现进步的笔记、作品和练习记录。'
};
Object.entries(legacyContentPlaceholders).forEach(([key, value]) => {
  if ([value].flat().includes(savedContent[key])) delete savedContent[key];
});
applyContent(savedContent);
const aboutLabel = document.querySelector('.statement > p');
if (aboutLabel && aboutLabel.textContent.trim().toUpperCase() === 'ALL ABOUT JUNO') aboutLabel.textContent = 'ALL ABOUT JUNO';
const aboutIntro = document.querySelector('.statement-note p');
if (aboutIntro && /^Hello,\s*I'm Wang Dan/i.test(aboutIntro.textContent.trim())) {
  const firstNode = aboutIntro.firstChild;
  if (firstNode?.nodeType === Node.TEXT_NODE) firstNode.remove();
  let removedBreaks = 0;
  while (aboutIntro.firstChild && removedBreaks < 2) {
    if (aboutIntro.firstChild.nodeName === 'BR') removedBreaks += 1;
    aboutIntro.firstChild.remove();
  }
}

const editor = document.createElement('aside');
editor.className = 'content-editor';
editor.setAttribute('aria-label', '内容编辑工具');
editor.innerHTML = '<button type="button" class="editor-toggle">编辑内容</button>' +
  '<div class="editor-actions" hidden><button type="button" class="editor-save">保存</button>' +
  '<button type="button" class="editor-export">导出</button><button type="button" class="editor-reset">恢复初始</button></div>' +
  '<span class="editor-status" aria-live="polite">浏览模式</span>';
document.body.appendChild(editor);

const toggleEditor = editor.querySelector('.editor-toggle');
const editorActions = editor.querySelector('.editor-actions');
const editorStatus = editor.querySelector('.editor-status');
let editMode = false;
let saveTimer;

function setEditMode(enabled) {
  editMode = enabled;
  document.body.classList.toggle('is-editing', enabled);
  if (enabled) personalityCards.forEach(card => setPersonalityFace(card, false));
  editableNodes.forEach((node) => {
    node.contentEditable = enabled ? 'true' : 'false';
    node.spellcheck = false;
  });
  editorActions.hidden = !enabled;
  toggleEditor.textContent = enabled ? '完成编辑' : '编辑内容';
  editorStatus.textContent = enabled ? '点击文字即可修改' : '浏览模式';
  if (!enabled) persistContent();
}

const certificateViewer = document.querySelector('.certificate-viewer');
const certificateEntries = [...document.querySelectorAll('.certificate-index button')];
const certificatePage = document.querySelector('#certificate-page');
const certificateTitle = document.querySelector('#certificate-page-title');
const certificateDescription = document.querySelector('.certificate-description');
const certificatePhoto = document.querySelector('.certificate-photo');
const certificateImage = certificatePhoto.querySelector('img');
const certificateMissing = document.querySelector('.certificate-no-photo');
const certificateCount = document.querySelector('.certificate-count');
let currentCertificate = 0;
let certificateTurn;

function showCertificate(index, direction = 0) {
  currentCertificate = (index + certificateEntries.length) % certificateEntries.length;
  const entry = certificateEntries[currentCertificate];
  const src = entry.dataset.certificateSrc;
  certificateEntries.forEach((button, position) => {
    if (position === currentCertificate) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
  certificateTitle.textContent = entry.querySelector('strong').textContent;
  certificateDescription.textContent = entry.querySelector('span').textContent;
  certificatePhoto.hidden = !src;
  certificateMissing.hidden = Boolean(src);
  if (src) {
    if (certificateImage.getAttribute('src') !== src) certificateImage.src = src;
    certificateImage.alt = certificateTitle.textContent;
  }
  certificateCount.textContent = '第 ' + (currentCertificate + 1) + ' 张，共 ' + certificateEntries.length + ' 张';

  certificateTurn?.cancel();
  if (direction && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    certificateTurn = certificatePage.animate([
      { opacity: 0.45, transform: 'perspective(1200px) rotateY(' + (direction > 0 ? -14 : 14) + 'deg)' },
      { opacity: 1, transform: 'perspective(1200px) rotateY(0deg)' }
    ], { duration: 280, easing: 'ease-out' });
  }
}

certificateEntries.forEach((entry, index) => {
  entry.addEventListener('click', () => {
    if (!editMode) showCertificate(index, index - currentCertificate);
  });
  entry.addEventListener('input', () => showCertificate(currentCertificate));
});
certificateViewer.querySelector('.certificate-prev').addEventListener('click', () => showCertificate(currentCertificate - 1, -1));
certificateViewer.querySelector('.certificate-next').addEventListener('click', () => showCertificate(currentCertificate + 1, 1));
certificateViewer.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  const step = event.key === 'ArrowRight' ? 1 : -1;
  showCertificate(currentCertificate + step, step);
});
showCertificate(0);

toggleEditor.addEventListener('click', () => setEditMode(!editMode));
editor.querySelector('.editor-save').addEventListener('click', () => {
  persistContent();
  editorStatus.textContent = '已保存到本机';
});

editor.querySelector('.editor-reset').addEventListener('click', () => {
  if (!window.confirm('恢复网站的初始文字？当前浏览器中的修改会被清除。')) return;
  localStorage.removeItem(EDITOR_STORAGE_KEY);
  applyContent(initialContent);
  showCertificate(currentCertificate);
  editorStatus.textContent = '已恢复初始内容';
});

editor.querySelector('.editor-export').addEventListener('click', () => {
  persistContent();
  const file = new Blob([JSON.stringify(collectContent(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'juno-website-content.json';
  link.click();
  URL.revokeObjectURL(url);
  editorStatus.textContent = '内容文件已导出';
});

editableNodes.forEach((node) => {
  node.addEventListener('input', () => {
    window.clearTimeout(saveTimer);
    editorStatus.textContent = '正在编辑';
    saveTimer = window.setTimeout(() => {
      persistContent();
      editorStatus.textContent = '已自动保存';
    }, 500);
  });
  node.addEventListener('paste', (event) => {
    event.preventDefault();
    document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
  });
});

document.addEventListener('click', (event) => {
  if (editMode && event.target.closest('[data-editor-key]')) event.preventDefault();
}, true);

const resumeDownload = document.querySelector('.resume-download');
let loadingResume = false;
resumeDownload.addEventListener('click', event => {
  if (event.defaultPrevented || location.protocol !== 'file:') return;
  event.preventDefault();
  if (loadingResume) return;
  loadingResume = true;
  const data = document.createElement('script');
  data.src = 'assets/wang-dan-resume-sale.js';
  data.onload = () => {
    const pdfBytes = Uint8Array.from(atob(window.junoResumePdf), char => char.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([pdfBytes], { type: 'application/pdf' }));
    delete window.junoResumePdf;
    data.remove();
    loadingResume = false;
    const link = document.createElement('a');
    link.href = url;
    link.download = resumeDownload.download;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  data.onerror = () => {
    data.remove();
    loadingResume = false;
    location.href = resumeDownload.href;
  };
  document.head.append(data);
});

document.addEventListener('keydown', (event) => {
  if (editMode && event.key === 'Escape') setEditMode(false);
});

// Things I Love — each card opens a small themed scrapbook archive.
const loveCards = [...document.querySelectorAll('.love-card')];
const loveLightbox = document.createElement('div');
loveLightbox.className = 'love-lightbox';
loveLightbox.setAttribute('role', 'dialog');
loveLightbox.setAttribute('aria-modal', 'true');
loveLightbox.setAttribute('aria-label', '主题内容');
loveLightbox.innerHTML = '<section class="love-lightbox-panel">' +
  '<button class="love-lightbox-close" type="button" aria-label="关闭主题内容">CLOSE ×</button>' +
  '<header><p>THINGS I LOVE / VISUAL ARCHIVE</p><h2></h2><div><span class="love-lightbox-note"></span><b></b></div></header>' +
  '<div class="love-lightbox-gallery photo-grid"></div>' +
  '<div class="love-music-player" hidden>' +
    '<button class="music-page-nav music-prev" type="button" aria-label="上一首"><i>←</i><span>PREV</span></button>' +
    '<button class="music-page-nav music-next" type="button" aria-label="下一首"><i>→</i><span>NEXT</span></button>' +
    '<div class="music-art"><img src="assets/music-player/out-of-time-cover.jpg" alt="Out of Time with Tomoko Aran 演唱会现场封面" /><span aria-hidden="true"></span></div>' +
    '<div class="music-console"><p class="music-kicker">NOW PLAYING / 01</p><h3>Out of time with Tomoko Aran</h3><p class="music-artist">The Weeknd × Tomoko Aran</p>' +
      '<div class="music-controls"><button class="music-play" type="button" aria-label="播放" aria-pressed="false"><i>▶</i><span>PLAY</span></button>' +
      '<div class="music-timeline"><input class="music-seek" type="range" min="0" max="45" value="0" step="0.05" aria-label="播放进度" /><div><time class="music-current">00:00</time><span>45 SEC PREVIEW</span><time class="music-duration">00:45</time></div></div></div>' +
      '<label class="music-volume">VOLUME <input type="range" min="0" max="1" value="0.8" step="0.05" aria-label="音量" /></label>' +
      '<p class="music-note">A favorite sound, saved like a page from a concert diary.</p></div>' +
    '<audio preload="metadata" src="assets/music-player/out-of-time-with-tomoko-aran.mp3"></audio>' +
  '</div></section>';
document.body.appendChild(loveLightbox);

const loveLightboxPanel = loveLightbox.querySelector('.love-lightbox-panel');
const loveLightboxKicker = loveLightbox.querySelector('.love-lightbox-panel>header>p');
const loveLightboxTitle = loveLightbox.querySelector('h2');
const loveLightboxNote = loveLightbox.querySelector('.love-lightbox-note');
const loveLightboxCount = loveLightbox.querySelector('header b');
const loveLightboxGallery = loveLightbox.querySelector('.love-lightbox-gallery');
const loveLightboxClose = loveLightbox.querySelector('.love-lightbox-close');
const loveMusicPlayer = loveLightbox.querySelector('.love-music-player');
const loveMusicAudio = loveMusicPlayer.querySelector('audio');
const musicPlayButton = loveMusicPlayer.querySelector('.music-play');
const musicPlayIcon = musicPlayButton.querySelector('i');
const musicPlayLabel = musicPlayButton.querySelector('span');
const musicSeek = loveMusicPlayer.querySelector('.music-seek');
const musicCurrent = loveMusicPlayer.querySelector('.music-current');
const musicVolume = loveMusicPlayer.querySelector('.music-volume input');
const musicKicker = loveMusicPlayer.querySelector('.music-kicker');
const musicTrackTitle = loveMusicPlayer.querySelector('.music-console h3');
const musicArtist = loveMusicPlayer.querySelector('.music-artist');
const musicPrev = loveMusicPlayer.querySelector('.music-prev');
const musicNext = loveMusicPlayer.querySelector('.music-next');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let activeLoveCard = null;
let loveLightboxBusy = false;
let activeMusicTrack = 0;
let musicPageBusy = false;
let musicSwipeStartX = null;
const musicPreviewEnd = 45;

const musicTracks = [
  {
    title: 'Out of time with Tomoko Aran',
    artist: 'The Weeknd × Tomoko Aran',
    audio: 'assets/music-player/out-of-time-with-tomoko-aran.mp3',
    cover: 'assets/music-player/out-of-time-cover.jpg',
    position: 'center 52%',
    accent: '#f0b24e',
    secondary: '#d75a2c',
    dark: '#29140a',
    text: '#fff7e9'
  },
  {
    title: 'Tell me (What is Love)',
    artist: '刘英镇 × D.O.',
    audio: 'assets/music-player/tell-me-what-is-love.mp3',
    cover: 'assets/music-player/tell-me-what-is-love-cover.jpg',
    position: 'center center',
    accent: '#9bd07b',
    secondary: '#dce8a9',
    dark: '#263820',
    text: '#fffdf1'
  }
];

const loveCollections = {
  cat: {
    note: 'CAT NOTES / 我镜头里的猫咪',
    images: [
      ['assets/cat-album/cat-01.jpg', '台阶上趴着的灰白猫咪', 1279, 1706],
      ['assets/cat-album/cat-02.jpg', '暖色阳光里的白色猫咪', 1706, 1279],
      ['assets/cat-album/cat-03.jpg', '树下坐着的黑色猫咪', 1279, 1706],
      ['assets/cat-album/cat-04.jpg', '猫窝里熟睡的橘猫', 1706, 1280],
      ['assets/cat-album/cat-05.jpg', '夜色中的白色猫咪特写', 1024, 1366],
      ['assets/cat-album/cat-06.jpg', '落叶旁戴项圈的橘猫', 1279, 1706],
      ['assets/cat-album/cat-07.jpg', '阳光下玩小车的灰色猫咪', 1280, 1755],
      ['assets/cat-album/cat-08.jpg', '鞋店门口仰望的白橘猫咪', 1279, 1706],
      ['assets/cat-album/cat-09.jpg', '绿植旁的三花猫咪', 1279, 1706]
    ]
  },
  music: {
    note: 'MUSIC NOTES / 音乐收藏',
    images: [
      ['assets/love/music.jpg', '戴耳机听音乐的猫'],
      ['assets/contact-trail/contact-02.jpg', 'Music is my drug 字体海报'],
      ['assets/contact-trail/contact-07.jpg', '戴耳机听歌的小狗']
    ]
  },
  reading: {
    note: 'READING NOTES / 我的阅读现场与摘录',
    images: [
      ['assets/reading-album/reading-01.jpg', '桌面上的书、笔记、耳机与随身物品', 4000, 3000],
      ['assets/reading-album/reading-02.jpg', '王小波作品书封', 2528, 2964],
      ['assets/reading-album/reading-03.jpg', '夜晚电子阅读页面', 1280, 1280],
      ['assets/reading-album/reading-04.jpg', '老陈家的儿女阅读摘录', 1125, 2230],
      ['assets/reading-album/reading-05.jpg', '书中关于阅读与思考的句子', 1280, 1280],
      ['assets/reading-album/reading-06.jpg', '恋爱的宇宙划线摘录', 1200, 1920],
      ['assets/reading-album/reading-07.jpg', '书本、笔记与电脑组成的学习桌面', 1706, 1279],
      ['assets/reading-album/reading-08.jpg', '小说内页与绿色划线', 1279, 1706],
      ['assets/reading-album/reading-09.jpg', '阳光下阅读并做红色划线', 1279, 1706],
      ['assets/reading-album/reading-10.jpg', '英文阅读页面与彩色标注', 1706, 1279]
    ]
  },
  social: {
    note: 'SOCIAL NOTES / 朋友、同学与共同经历',
    images: [
      ['assets/social-album/social-01.jpg', '登山时与朋友们的合照', 1707, 1280],
      ['assets/social-album/social-02.jpg', '和朋友们一起试穿彩色长裙', 1080, 1080],
      ['assets/social-album/social-03.jpg', '校园办公室里的合照', 1280, 1280],
      ['assets/social-album/social-04.jpg', '与朋友在餐厅自拍', 1706, 1279],
      ['assets/social-album/social-05.jpg', '和朋友们旅行途中合影', 1279, 1706],
      ['assets/social-album/social-06.jpg', '办公室里的同事合照', 1364, 1024],
      ['assets/social-album/social-07.jpg', '夜晚街头的镜面合影', 1279, 1706],
      ['assets/social-album/social-08.jpg', '校园集体参观留影', 1706, 1279],
      ['assets/social-album/social-09.jpg', '校园团队活动现场', 1920, 1280],
      ['assets/social-album/social-10.jpg', '活动现场的大合照', 1706, 1279],
      ['assets/social-album/social-11.jpg', '夜晚和朋友在校园散步', 1279, 1706],
      ['assets/social-album/social-12.jpg', '与朋友的近距离自拍', 1279, 1706],
      ['assets/social-album/social-13.jpg', '同学们在户外的集体合照', 1706, 1279],
      ['assets/social-album/social-14.jpg', '朋友聚会举杯的瞬间', 1280, 1707],
      ['assets/social-album/social-15.jpg', '户外活动中的朋友合照', 1280, 1600],
      ['assets/social-album/social-16.jpg', '树下与朋友们的自拍', 1280, 1024],
      ['assets/social-album/social-17.jpg', '公园里的个人留影', 1279, 2275],
      ['assets/social-album/social-18.jpg', '宿舍镜子里的朋友合照', 1279, 1706],
      ['assets/social-album/social-19.jpg', '生日聚餐与朋友们合影', 1706, 1279],
      ['assets/social-album/social-20.jpg', '聚会中的饮料与零食', 1280, 1707],
      ['assets/social-album/social-21.jpg', '校园里相互依靠的朋友背影', 1279, 1706]
    ]
  }
};

function loveCardAngle(card) {
  return [-1.2, .8, -.45, 1.1][loveCards.indexOf(card)] || 0;
}

function formatMusicTime(seconds) {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  return String(Math.floor(safeSeconds / 60)).padStart(2, '0') + ':' + String(Math.floor(safeSeconds % 60)).padStart(2, '0');
}

function syncMusicButton() {
  const playing = !loveMusicAudio.paused;
  musicPlayButton.setAttribute('aria-pressed', String(playing));
  musicPlayButton.setAttribute('aria-label', playing ? '暂停' : '播放');
  musicPlayIcon.textContent = playing ? 'Ⅱ' : '▶';
  musicPlayLabel.textContent = playing ? 'PAUSE' : 'PLAY';
  loveMusicPlayer.classList.toggle('is-playing', playing);
}

function stopLoveMusic(reset = false) {
  loveMusicAudio.pause();
  if (reset) {
    loveMusicAudio.currentTime = 0;
    musicSeek.value = '0';
    musicCurrent.textContent = '00:00';
  }
  syncMusicButton();
}

function renderMusicTrack(index) {
  activeMusicTrack = (index + musicTracks.length) % musicTracks.length;
  const track = musicTracks[activeMusicTrack];
  stopLoveMusic(true);
  musicTrackTitle.textContent = track.title;
  musicArtist.textContent = track.artist;
  musicKicker.textContent = 'NOW PLAYING / ' + String(activeMusicTrack + 1).padStart(2, '0') + ' · ' + String(musicTracks.length).padStart(2, '0');
  loveMusicAudio.src = track.audio;
  loveMusicAudio.load();
  loveLightboxPanel.style.setProperty('--music-bg', `url("${track.cover}")`);
  loveLightboxPanel.style.setProperty('--music-position', track.position);
  loveLightboxPanel.style.setProperty('--music-accent', track.accent);
  loveLightboxPanel.style.setProperty('--music-secondary', track.secondary);
  loveLightboxPanel.style.setProperty('--music-dark', track.dark);
  loveLightboxPanel.style.setProperty('--music-text', track.text);
}

async function changeMusicTrack(direction) {
  if (musicPageBusy || loveMusicPlayer.hidden) return;
  const nextIndex = (activeMusicTrack + direction + musicTracks.length) % musicTracks.length;
  if (reducedMotion.matches) {
    renderMusicTrack(nextIndex);
    return;
  }
  musicPageBusy = true;
  stopLoveMusic(true);
  const outgoing = loveLightboxPanel.animate([
    { transform: 'perspective(1200px) rotateY(0deg)', opacity: 1 },
    { transform: `perspective(1200px) rotateY(${direction > 0 ? -88 : 88}deg)`, opacity: .34 }
  ], { duration: 280, easing: 'cubic-bezier(.55,0,.8,.3)', fill: 'forwards' });
  try { await outgoing.finished; } catch (error) { /* animation cancelled */ }
  renderMusicTrack(nextIndex);
  outgoing.cancel();
  const incoming = loveLightboxPanel.animate([
    { transform: `perspective(1200px) rotateY(${direction > 0 ? 88 : -88}deg)`, opacity: .34 },
    { transform: 'perspective(1200px) rotateY(0deg)', opacity: 1 }
  ], { duration: 360, easing: 'cubic-bezier(.16,1,.3,1)' });
  try { await incoming.finished; } catch (error) { /* animation cancelled */ }
  musicPageBusy = false;
}

function openLoveLightbox(card) {
  if (editMode || loveLightboxBusy) return;
  const sourceRect = card.getBoundingClientRect();
  const title = card.querySelector('h3')?.textContent.trim() || '';
  const isMusic = title.toLowerCase() === 'music';
  const isReading = title.toLowerCase() === 'reading';
  const isSocial = title.toLowerCase() === 'social';
  const collection = loveCollections[title.toLowerCase()] || {
    note: title + ' / VISUAL NOTES',
    images: [[card.querySelector('img').currentSrc || card.querySelector('img').src, card.querySelector('img').alt]]
  };
  activeLoveCard = card;
  loveLightboxTitle.textContent = title;
  loveLightboxKicker.textContent = isMusic ? 'THINGS I LOVE / SOUND ARCHIVE' : isReading ? 'THINGS I LOVE / READING ARCHIVE' : isSocial ? 'THINGS I LOVE / PEOPLE ARCHIVE' : 'THINGS I LOVE / VISUAL ARCHIVE';
  loveLightboxNote.textContent = isMusic ? 'MUSIC NOTES / 喜欢的声音' : collection.note;
  loveLightboxCount.textContent = isMusic ? String(musicTracks.length).padStart(2, '0') + ' TRACKS' : String(collection.images.length).padStart(2, '0') + ' IMAGES';
  loveLightboxPanel.classList.toggle('is-music', isMusic);
  loveLightboxPanel.classList.toggle('is-reading', isReading);
  loveLightboxPanel.classList.toggle('is-social', isSocial);
  loveLightboxGallery.hidden = isMusic;
  loveMusicPlayer.hidden = !isMusic;
  if (isMusic) renderMusicTrack(activeMusicTrack);
  loveLightboxGallery.replaceChildren(...(isMusic ? [] : collection.images).map(([src, alt, width = 4, height = 3], index) => {
    const figure = document.createElement('figure');
    const image = document.createElement('img');
    const caption = document.createElement('figcaption');
    image.src = src;
    image.alt = alt;
    image.width = width;
    image.height = height;
    image.decoding = 'async';
    if (index > 1) image.loading = 'lazy';
    caption.textContent = String(index + 1).padStart(2, '0');
    figure.append(makePhotoButton(image), caption);
    return figure;
  }));
  loveLightbox.classList.add('is-open');
  if (!isMusic) {
    observePhotoGrid(loveLightboxGallery);
    bindPhotoGridViewer(loveLightboxGallery, title);
  }
  document.body.classList.add('love-lightbox-open');
  const targetRect = loveLightboxPanel.getBoundingClientRect();
  if (!reducedMotion.matches) {
    loveLightboxBusy = true;
    loveLightboxPanel.animate([
      {
        transform: `translate(${sourceRect.left - targetRect.left}px,${sourceRect.top - targetRect.top}px) scale(${sourceRect.width / targetRect.width},${sourceRect.height / targetRect.height}) rotate(${loveCardAngle(card)}deg)`,
        opacity: .36
      },
      { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 }
    ], { duration: 560, easing: 'cubic-bezier(.16,1,.3,1)' }).finished.finally(() => { loveLightboxBusy = false; });
    loveLightboxGallery.querySelectorAll('figure').forEach((figure, index) => {
      figure.animate([
        { transform: 'translateY(18px) rotate(-1deg)', opacity: 0 },
        { transform: 'translateY(0) rotate(0)', opacity: 1 }
      ], { duration: 420, delay: 120 + index * 55, fill: 'backwards', easing: 'cubic-bezier(.16,1,.3,1)' });
    });
  }
  loveLightboxClose.focus({ preventScroll: true });
}

function closeLoveLightbox() {
  if (!loveLightbox.classList.contains('is-open') || loveLightboxBusy) return;
  stopLoveMusic(true);
  const finish = () => {
    loveLightbox.classList.remove('is-open', 'is-closing');
    document.body.classList.remove('love-lightbox-open');
    activeLoveCard?.focus({ preventScroll: true });
    activeLoveCard = null;
    loveLightboxBusy = false;
  };
  if (reducedMotion.matches || !activeLoveCard) {
    finish();
    return;
  }
  loveLightboxBusy = true;
  loveLightbox.classList.add('is-closing');
  const targetRect = activeLoveCard.getBoundingClientRect();
  const sourceRect = loveLightboxPanel.getBoundingClientRect();
  loveLightboxPanel.animate([
    { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
    {
      transform: `translate(${targetRect.left - sourceRect.left}px,${targetRect.top - sourceRect.top}px) scale(${targetRect.width / sourceRect.width},${targetRect.height / sourceRect.height}) rotate(${loveCardAngle(activeLoveCard)}deg)`,
      opacity: .18
    }
  ], { duration: 380, easing: 'cubic-bezier(.55,0,.4,1)' }).finished.then(finish, finish);
}

loveCards.forEach((card) => {
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', '打开 ' + (card.querySelector('h3')?.textContent || '图片'));
  card.addEventListener('click', () => openLoveLightbox(card));
  card.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    openLoveLightbox(card);
  });
});
loveLightboxClose.addEventListener('click', closeLoveLightbox);
loveLightbox.addEventListener('click', (event) => {
  if (event.target === loveLightbox) closeLoveLightbox();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !experiencePhotoViewer.open && loveLightbox.classList.contains('is-open')) closeLoveLightbox();
  if (!loveMusicPlayer.hidden && loveLightbox.classList.contains('is-open') && event.key === 'ArrowLeft') changeMusicTrack(-1);
  if (!loveMusicPlayer.hidden && loveLightbox.classList.contains('is-open') && event.key === 'ArrowRight') changeMusicTrack(1);
});

musicPrev.addEventListener('click', () => changeMusicTrack(-1));
musicNext.addEventListener('click', () => changeMusicTrack(1));
loveLightboxPanel.addEventListener('pointerdown', (event) => {
  if (!loveLightboxPanel.classList.contains('is-music')) return;
  musicSwipeStartX = event.clientX;
});
loveLightboxPanel.addEventListener('pointerup', (event) => {
  if (musicSwipeStartX === null || !loveLightboxPanel.classList.contains('is-music')) return;
  const delta = event.clientX - musicSwipeStartX;
  musicSwipeStartX = null;
  if (Math.abs(delta) < 55) return;
  changeMusicTrack(delta < 0 ? 1 : -1);
});
loveLightboxPanel.addEventListener('pointercancel', () => { musicSwipeStartX = null; });

musicPlayButton.addEventListener('click', async () => {
  if (!loveMusicAudio.paused) {
    loveMusicAudio.pause();
    return;
  }
  if (loveMusicAudio.currentTime >= musicPreviewEnd) loveMusicAudio.currentTime = 0;
  try { await loveMusicAudio.play(); } catch (error) { console.warn('Audio playback was not started:', error); }
});
loveMusicAudio.addEventListener('play', syncMusicButton);
loveMusicAudio.addEventListener('pause', syncMusicButton);
loveMusicAudio.addEventListener('timeupdate', () => {
  if (loveMusicAudio.currentTime >= musicPreviewEnd) {
    stopLoveMusic(true);
    return;
  }
  musicSeek.value = String(Math.min(loveMusicAudio.currentTime, musicPreviewEnd));
  musicCurrent.textContent = formatMusicTime(loveMusicAudio.currentTime);
});
musicSeek.addEventListener('input', () => {
  loveMusicAudio.currentTime = Math.min(Number(musicSeek.value), musicPreviewEnd);
  musicCurrent.textContent = formatMusicTime(Number(musicSeek.value));
});
musicVolume.addEventListener('input', () => { loveMusicAudio.volume = Number(musicVolume.value); });
loveMusicAudio.volume = Number(musicVolume.value);

const contactSection = document.querySelector('.contact');
const contactTrailLayer = document.querySelector('#contact-trail-layer');
const contactTrailImages = Array.from({ length: 9 }, (_, index) => 'assets/contact-trail/contact-' + String(index + 1).padStart(2, '0') + '.jpg');
contactTrailImages.forEach((src) => { const image = new Image(); image.src = src; });
let contactTrailIndex = 0;
let contactLastPoint = { x: -100, y: -100 };

function addContactTrailIcon(x, y) {
  const icon = document.createElement('div');
  const image = document.createElement('img');
  icon.className = 'contact-trail-icon';
  image.src = contactTrailImages[contactTrailIndex % contactTrailImages.length];
  image.alt = '';
  image.decoding = 'async';
  icon.style.left = x + 'px';
  icon.style.top = y + 'px';
  icon.style.setProperty('--icon-r', (-10 + Math.random() * 20) + 'deg');
  icon.appendChild(image);
  contactTrailLayer.appendChild(icon);
  contactTrailIndex += 1;
  window.setTimeout(() => icon.remove(), 1700);
}

contactSection.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch' || editMode) return;
  const rect = contactSection.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const distance = Math.hypot(x - contactLastPoint.x, y - contactLastPoint.y);
  if (distance > 68) {
    addContactTrailIcon(x, y);
    contactLastPoint = { x, y };
  }
});

// Campus experiences use a one-line index and open into a full-page story.
const campusExperienceData = {
  welcome: {
    role: '研究生班长',
    galleryTitle: '《Try Everything》现场与幕后',
    images: [
      { src: 'assets/campus-welcome/stage.jpg', width: 1919, height: 1279, caption: '《Try Everything》舞台全景', alt: '演员身着动物造型服装在灯光下唱演' },
      { src: 'assets/campus-welcome/rehearsal.jpg', width: 275, height: 530, caption: '排练片段', alt: '排练时练习表演动作' },
      { src: 'assets/campus-welcome/costumes.jpg', width: 1280, height: 1708, caption: '节目造型', alt: '两位演员身着兔子和狐狸造型合影' },
      { src: 'assets/campus-welcome/cast.jpg', width: 1600, height: 1280, caption: '演出伙伴', alt: '戴着不同动物帽子的演员合影' },
      { src: 'assets/campus-welcome/welcome-group.jpg', width: 1920, height: 1080, caption: '2024级研究生迎新晚会合影', alt: '演员们在迎新晚会背景板前合影' }
    ]
  },
  bayu: {
    role: '项目负责人',
    workTitle: '统筹与现场执行',
    galleryTitle: '研习营现场与幕后',
    images: [
      { src: 'assets/campus-bayu/arrival-group.jpg', width: 1706, height: 1279, caption: '接待合影', alt: '研习营伙伴带着行李在重庆邮电大学接待牌旁合影' },
      { src: 'assets/campus-bayu/welcome-team.jpg', width: 1279, height: 1706, caption: '接待现场', alt: '三人在接待现场举着重庆邮电大学接待牌' },
      { src: 'assets/campus-bayu/crew-portrait.jpg', width: 1080, height: 1919, caption: '研习营期间留影', alt: '身穿重庆邮电大学校徽白衬衣的人像' },
      { src: 'assets/campus-bayu/camp-mementos.jpg', width: 1279, height: 1706, caption: '纪念品细节', alt: '窗前摆放的校园玩偶和马克杯礼盒' },
      { src: 'assets/campus-bayu/planning-desk.jpg', width: 1706, height: 1279, caption: '筹备记录', alt: '校园窗边的电脑与工作桌' },
      { src: 'assets/campus-bayu/coordination.jpg', width: 1706, height: 1279, caption: '现场沟通', alt: '在电脑旁接听电话的工作画面' },
      { src: 'assets/campus-bayu/venue-setup.jpg', width: 1706, height: 1279, caption: '现场布置', alt: '会场窗边摆放的重庆邮电大学礼袋和纪念品' },
      { src: 'assets/campus-bayu/camp-friends.jpg', width: 1706, height: 1279, caption: '研习营伙伴', alt: '研习营伙伴在会场内合影' },
      { src: 'assets/campus-bayu/ceremony-group.jpg', width: 1706, height: 1279, caption: '仪式合影', alt: '与会师生在仪式结束后合影，部分成员手持证书' },
      { src: 'assets/campus-bayu/summary-group.jpg', width: 2760, height: 1256, caption: '交流总结合影', alt: '研习营伙伴在集体合影留念及总结的投影前合影' }
    ]
  },
  volunteer: {
    role: '志愿服务',
    workTitle: '活动清单',
    galleryTitle: '志愿服务与活动留影',
    images: [
      { src: 'assets/campus-volunteer/conference.jpg', width: 2424, height: 1280, caption: '2024国际产学研用合作会议（重庆）', alt: '会议背景板前的合影' },
      { src: 'assets/campus-volunteer/embroidery.jpg', width: 1707, height: 1280, caption: '沙磁乱针绣展位', alt: '参加活动的伙伴在沙磁乱针绣展位合影' },
      { src: 'assets/campus-volunteer/nanshan.jpg', width: 1707, height: 1280, caption: '南山活动合影', alt: '四位伙伴在山上合影' },
      { src: 'assets/campus-volunteer/stage-group.jpg', width: 1630, height: 1080, caption: '舞台合影', alt: '参与活动的师生在舞台上合影' },
      { src: 'assets/campus-volunteer/admissions-badges.jpg', width: 1279, height: 1706, caption: '研究生招生考试工作证', alt: '几位工作人员手持重庆邮电大学研究生招生考试工作证' },
      { src: 'assets/campus-volunteer/time-card.jpg', width: 1279, height: 1706, caption: '现场计时提示牌', alt: '桌上的红色时间到提示牌' },
      { src: 'assets/campus-volunteer/filming-badges.jpg', width: 1279, height: 1706, caption: '枇杷园拍摄工作证', alt: '两张重庆邮电大学枇杷园拍摄工作证' },
      { src: 'assets/campus-volunteer/work-desk.jpg', width: 1279, height: 1706, caption: '文档处理记录', alt: '电脑屏幕上的英文文档' },
      { src: 'assets/campus-volunteer/ruihe-visit.jpg', width: 1706, height: 1279, caption: '瑞河储能产业园合影', alt: '外国语学院导学团队在瑞河储能产业园门前合影' },
      { src: 'assets/campus-volunteer/translation-group.jpg', width: 1706, height: 1279, caption: '瑞河储能翻译项目合影', alt: '项目成员在翻译项目结束后合影' },
      { src: 'assets/campus-volunteer/bayu-group.jpg', width: 1706, height: 1279, caption: '巴渝文化研习营合影', alt: '参与者手持证书在仪式现场合影' },
      { src: 'assets/campus-volunteer/volunteer-collage.jpg', width: 1197, height: 6252, caption: '青年志愿者协会残联活动纪实', alt: '残疾人综合服务中心的志愿服务现场、艺术活动与合影拼图' }
    ]
  },
  skills: {
    role: '自主学习',
    workTitle: '学习内容',
    galleryTitle: '学习记录与证书',
    images: [
      { src: 'assets/campus-skills/sql-operators.jpg', width: 1706, height: 1279, caption: '比较与逻辑运算符', alt: 'SQL 教程中的比较运算符和逻辑运算符', group: 'SQL 学习记录' },
      { src: 'assets/campus-skills/sql-union.jpg', width: 1706, height: 1279, caption: 'UNION 查询示例', alt: 'SQL 编辑器中的 UNION 查询及其结果' },
      { src: 'assets/campus-skills/sql-inner-join.jpg', width: 1706, height: 1279, caption: 'INNER JOIN 查询示例', alt: 'SQL 教程中的 INNER JOIN 示例及其结果' },
      { src: 'assets/campus-skills/english-translation.jpg', width: 4000, height: 3000, caption: '翻译阅读与练习', alt: '桌上的翻译教材、手写笔记和计时器', group: '英语学习记录' },
      { src: 'assets/campus-skills/english-textbook.jpg', width: 1279, height: 1706, caption: '英语教材阅读', alt: '英语教材上标记了阅读篇章中的生词' },
      { src: 'assets/campus-skills/english-reading.jpg', width: 3000, height: 4000, caption: '阅读理解练习', alt: '英语阅读理解材料上的手写标记' },
      { src: 'assets/campus-skills/english-grammar.jpg', width: 2992, height: 2856, caption: '语法学习', alt: '翻开的《语法俱乐部》' },
      { src: 'assets/campus-skills/english-tem4.jpg', width: 1080, height: 1080, caption: '专四真题练习与复盘', alt: '带有批注的英语专业四级历年真题' },
      { src: 'assets/campus-skills/english-certificates.jpg', width: 1256, height: 2760, caption: '2025年全国大学生单词大赛参赛及获奖证书', alt: '单词大赛参赛证书与初赛英语专业组二等奖证书' }
    ]
  }
};
const campusRows = [...document.querySelectorAll('[data-campus-detail]')];
const campusDetailPage = document.createElement('div');
campusDetailPage.className = 'campus-detail-page';
campusDetailPage.setAttribute('role', 'dialog');
campusDetailPage.setAttribute('aria-modal', 'true');
campusDetailPage.setAttribute('aria-hidden', 'true');
campusDetailPage.setAttribute('aria-labelledby', 'campus-detail-title');
campusDetailPage.innerHTML = '<div class="campus-detail-shell">' +
  '<nav class="campus-detail-nav"><button class="campus-detail-back" type="button">← 返回经历列表</button><span>CAMPUS EXPERIENCE / FULL STORY</span></nav>' +
  '<header class="campus-detail-hero"><div><p></p><h2 id="campus-detail-title"></h2></div><div class="campus-detail-role"><small>我的角色</small><strong></strong></div></header>' +
  '<section class="campus-detail-work"><header><h3></h3></header><div class="campus-detail-story"></div></section>' +
  '<section class="campus-detail-gallery-section"><header><h3></h3></header><div class="campus-detail-gallery photo-grid"></div></section>' +
  '</div>';
document.body.appendChild(campusDetailPage);

const campusDetailBack = campusDetailPage.querySelector('.campus-detail-back');
const campusDetailKicker = campusDetailPage.querySelector('.campus-detail-hero p');
const campusDetailTitle = campusDetailPage.querySelector('.campus-detail-hero h2');
const campusDetailRole = campusDetailPage.querySelector('.campus-detail-role strong');
const campusWorkTitle = campusDetailPage.querySelector('.campus-detail-work h3');
const campusDetailStory = campusDetailPage.querySelector('.campus-detail-story');
const campusGalleryTitle = campusDetailPage.querySelector('.campus-detail-gallery-section h3');
const campusDetailGallery = campusDetailPage.querySelector('.campus-detail-gallery');
let lastCampusTrigger = null;

function openCampusDetail(row) {
  if (!row || editMode) return;
  const detail = campusExperienceData[row.dataset.campusDetail];
  if (!detail) return;
  const titleNode = row.querySelector('h3');
  const kickerNode = row.querySelector('.campus-row-copy>p:first-child');
  const storyNode = row.querySelector('.campus-detail-source');
  campusDetailKicker.textContent = kickerNode?.textContent || 'CAMPUS EXPERIENCE';
  campusDetailTitle.textContent = titleNode?.textContent || '';
  campusDetailRole.textContent = detail.role;
  campusWorkTitle.textContent = detail.workTitle || '工作内容与推动事项';
  campusDetailStory.innerHTML = storyNode?.innerHTML || '';
  campusGalleryTitle.textContent = detail.galleryTitle || '活动现场';
  campusDetailGallery.replaceChildren();
  for (const photo of detail.images) {
    if (photo.group) {
      const heading = document.createElement('h4');
      heading.className = 'campus-gallery-group';
      heading.textContent = photo.group;
      campusDetailGallery.append(heading);
    }
    const figure = document.createElement('figure');
    const image = document.createElement('img');
    image.src = photo.src;
    image.width = photo.width;
    image.height = photo.height;
    image.alt = photo.alt;
    image.loading = 'lazy';
    const caption = document.createElement('figcaption');
    caption.textContent = photo.caption;
    figure.append(makePhotoButton(image), caption);
    campusDetailGallery.append(figure);
  }
  if (!detail.images.length) {
    const emptyGallery = document.createElement('div');
    emptyGallery.className = 'campus-gallery-empty';
    const message = document.createElement('p');
    message.textContent = detail.emptyText || '可添加这段经历对应的活动照片';
    emptyGallery.append(message);
    campusDetailGallery.append(emptyGallery);
  }
  lastCampusTrigger = row;
  campusDetailPage.classList.add('is-open');
  observePhotoGrid(campusDetailGallery);
  bindPhotoGridViewer(campusDetailGallery, campusGalleryTitle.textContent);
  campusDetailPage.setAttribute('aria-hidden', 'false');
  document.body.classList.add('campus-detail-open');
  campusDetailPage.scrollTop = 0;
  window.setTimeout(() => campusDetailBack.focus(), 80);
}

function closeCampusDetail() {
  if (!campusDetailPage.classList.contains('is-open')) return;
  campusDetailPage.classList.remove('is-open');
  campusDetailPage.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('campus-detail-open');
  lastCampusTrigger?.focus();
}

campusRows.forEach((row) => {
  row.addEventListener('pointermove', (event) => {
    const rect = row.getBoundingClientRect();
    row.style.setProperty('--row-x', (event.clientX - rect.left) + 'px');
    row.style.setProperty('--row-y', (event.clientY - rect.top) + 'px');
  });
  row.addEventListener('click', () => openCampusDetail(row));
  row.addEventListener('keydown', (event) => {
    if (editMode || event.target !== row || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    openCampusDetail(row);
  });
});
campusDetailBack.addEventListener('click', closeCampusDetail);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !experiencePhotoViewer.open && campusDetailPage.classList.contains('is-open')) closeCampusDetail();
});
const campusDetailKey = new URLSearchParams(location.search).get('campus-detail');
if (campusDetailKey) openCampusDetail(campusRows.find(row => row.dataset.campusDetail === campusDetailKey));

function startCursorGlow() {
  const canvas = document.querySelector('#cursor-glow');
  const context = canvas.getContext('2d');
  if (!context) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const lifetime = 720;
  const maxPoints = 112;
  const points = [];
  let frame = 0;
  let lastMove;
  let width = 0;
  let height = 0;
  let pixelRatio = 0;

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    points.length = 0;
    lastMove = undefined;
    context.clearRect(0, 0, width, height);
  }

  function draw(now) {
    frame = 0;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    if (width !== canvas.clientWidth || height !== canvas.clientHeight || scale !== pixelRatio) {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      pixelRatio = scale;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.lineCap = 'round';
    }
    context.clearRect(0, 0, width, height);
    while (points.length && now - points[0].time >= lifetime) points.shift();
    if (!points.length) {
      lastMove = undefined;
      return;
    }

    drawTrail(now, '155, 96, 225', .4, 6, 8);
    drawTrail(now, '101, 42, 179', .86, 1, 4);

    const tip = points.at(-1);
    const opacity = Math.min(1, Math.max(0, 1 - (now - tip.time) / lifetime));
    const glow = context.createRadialGradient(tip.x, tip.y, 1, tip.x, tip.y, 15);
    glow.addColorStop(0, 'rgba(110, 42, 201, ' + (.86 * opacity) + ')');
    glow.addColorStop(.38, 'rgba(151, 88, 230, ' + (.52 * opacity) + ')');
    glow.addColorStop(1, 'rgba(186, 136, 250, 0)');
    context.fillStyle = glow;
    context.fillRect(tip.x - 15, tip.y - 15, 30, 30);
    frame = requestAnimationFrame(draw);
  }

  function drawTrail(now, stroke, opacity, baseWidth, extraWidth) {
    points.forEach((point, index) => {
      const previous = points[index - 1];
      if (!point.connect || !previous) return;
      const strength = Math.max(0, 1 - (now - previous.time) / lifetime);
      context.beginPath();
      context.moveTo(previous.x, previous.y);
      context.lineTo(point.x, point.y);
      context.strokeStyle = 'rgba(' + stroke + ', ' + (opacity * strength) + ')';
      context.lineWidth = baseWidth + extraWidth * strength;
      context.stroke();
    });
  }

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
    const next = { x: event.clientX, y: event.clientY, time: performance.now() };
    const previous = lastMove;
    const distance = previous ? Math.hypot(next.x - previous.x, next.y - previous.y) : 0;
    const connect = Boolean(previous && next.time - previous.time < 120 && distance < 180);
    if (connect && distance < 3) return;

    if (connect) {
      const steps = Math.ceil(distance / 9);
      for (let step = 1; step <= steps; step += 1) {
        const progress = step / steps;
        points.push({
          x: previous.x + (next.x - previous.x) * progress,
          y: previous.y + (next.y - previous.y) * progress,
          time: previous.time + (next.time - previous.time) * progress,
          connect: true
        });
      }
    } else {
      points.push(next);
    }
    if (points.length > maxPoints) points.splice(0, points.length - maxPoints);
    lastMove = next;
    if (!frame) frame = requestAnimationFrame(draw);
  }, { capture: true, passive: true });

  document.addEventListener('pointerout', (event) => {
    if (!event.relatedTarget) lastMove = undefined;
  });
  window.addEventListener('blur', reset);
  reducedMotion.addEventListener('change', reset);
}

startCursorGlow();

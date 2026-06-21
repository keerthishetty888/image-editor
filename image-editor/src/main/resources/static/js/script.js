/* ─────────────────────────────────────────────────
   Lumina Image Editor — script.js
   ───────────────────────────────────────────────── */

// ── App state ────────────────────────────────────
const state = {
  rotation: 0,
  scale:    1,
  flipH:    false,
  sepia:    false,
  bw:       false,
  negative: false,
  blur:     false,
  sharp:    false,
};

// ── DOM refs ─────────────────────────────────────
const mainImg    = document.getElementById('mainImg');
const fileInput  = document.getElementById('fileInput');
const emptyState = document.getElementById('emptyState');

const sldBr  = document.getElementById('sldBr');
const sldCon = document.getElementById('sldCon');
const sldSat = document.getElementById('sldSat');
const sldHue = document.getElementById('sldHue');

const brVal  = document.getElementById('brVal');
const conVal = document.getElementById('conVal');
const satVal = document.getElementById('satVal');
const hueVal = document.getElementById('hueVal');

const chipZoom = document.getElementById('chipZoom');
const chipRot  = document.getElementById('chipRot');
const chipFx   = document.getElementById('chipFx');
const chipBr   = document.getElementById('chipBr');
const chipCon  = document.getElementById('chipCon');
const expBadge = document.getElementById('expBadge');

const statName = document.getElementById('statName');
const statSize = document.getElementById('statSize');
const statDims = document.getElementById('statDims');
const statType = document.getElementById('statType');

const infoList  = document.getElementById('infoList');
const favStrip  = document.getElementById('favStrip');
const histogram = document.getElementById('histogram');
const favCount  = document.getElementById('favCount');

let favs = 0;
let currentFile = null;


// ── File upload ──────────────────────────────────
fileInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;

  currentFile = file;
  const url = URL.createObjectURL(file);

  mainImg.onload = () => {
    updateFileInfo(file);
    generateHistogram();
  };

  mainImg.src = url;
  mainImg.classList.add('loaded');
  emptyState.style.display = 'none';
  resetFilters(false);
  applyFilters();
});


// ── Slider listeners ─────────────────────────────
[sldBr, sldCon, sldSat, sldHue].forEach(s =>
  s.addEventListener('input', applyFilters)
);


// ── Effect button listeners ───────────────────────
document.getElementById('btnSepia').addEventListener('click', () => toggle('sepia',    'btnSepia'));
document.getElementById('btnBW')   .addEventListener('click', () => toggle('bw',       'btnBW'));
document.getElementById('btnNeg')  .addEventListener('click', () => toggle('negative', 'btnNeg'));
document.getElementById('btnBlur') .addEventListener('click', () => toggle('blur',     'btnBlur'));
document.getElementById('btnSharp').addEventListener('click', () => toggle('sharp',    'btnSharp'));

function toggle(key, id) {
  state[key] = !state[key];
  document.getElementById(id).classList.toggle('on', state[key]);
  applyFilters();
}


// ── Left toolbar listeners ───────────────────────
document.getElementById('tbRotate') .addEventListener('click', () => {
  state.rotation = (state.rotation + 90) % 360;
  applyFilters();
});
document.getElementById('tbFlip')   .addEventListener('click', () => {
  state.flipH = !state.flipH;
  applyFilters();
});
document.getElementById('tbZoomIn') .addEventListener('click', () => {
  state.scale = Math.min(state.scale + 0.1, 3);
  applyFilters();
});
document.getElementById('tbZoomOut').addEventListener('click', () => {
  state.scale = Math.max(state.scale - 0.1, 0.2);
  applyFilters();
});
document.getElementById('tbReset')  .addEventListener('click', () => resetFilters(true));


// ── Panel / nav listeners ────────────────────────
document.getElementById('btnReset')   .addEventListener('click', () => resetFilters(true));
document.getElementById('btnExport')  .addEventListener('click', exportImage);
document.getElementById('navSaveBtn') .addEventListener('click', exportImage);
document.getElementById('navFavBtn')  .addEventListener('click', addFavorite);


// ── Apply CSS filters + transform ────────────────
function applyFilters() {
  const br  = sldBr.value;
  const con = sldCon.value;
  const sat = sldSat.value;
  const hue = sldHue.value;

  const sepia         = state.sepia    ? 100 : 0;
  const bw            = state.bw       ? 100 : 0;
  const neg           = state.negative ? 100 : 0;
  const blur          = state.blur     ? 2.5 : 0;
  const contrastPunch = state.sharp ? 150               : con;
  const satPunch      = state.sharp ? Math.max(sat, 130) : sat;

  mainImg.style.filter =
    `brightness(${br}%) contrast(${contrastPunch}%) saturate(${satPunch}%) ` +
    `hue-rotate(${hue}deg) sepia(${sepia}%) grayscale(${bw}%) ` +
    `invert(${neg}%) blur(${blur}px)`;

  const flipX = state.flipH ? -1 : 1;
  mainImg.style.transform =
    `rotate(${state.rotation}deg) scale(${state.scale * flipX}, ${state.scale})`;

  // Update value labels
  brVal.textContent  = br;
  conVal.textContent = con;
  satVal.textContent = sat;
  hueVal.textContent = hue + '°';

  // Update HUD chips
  chipZoom.textContent = Math.round(state.scale * 100) + '%';
  chipRot.textContent  = state.rotation + '°';
  chipBr.textContent   = br;
  chipCon.textContent  = con;
  expBadge.textContent = `${br}/${con}`;

  // Active effects list
  const active = [];
  if (state.sepia)    active.push('Sepia');
  if (state.bw)       active.push('B&W');
  if (state.negative) active.push('Neg');
  if (state.blur)     active.push('Blur');
  if (state.sharp)    active.push('Punch');
  chipFx.textContent = active.length ? active.join(', ') : 'None';
}


// ── Reset all adjustments ────────────────────────
function resetFilters() {
  state.rotation = 0;
  state.scale    = 1;
  state.flipH    = false;
  state.sepia    = false;
  state.bw       = false;
  state.negative = false;
  state.blur     = false;
  state.sharp    = false;

  ['btnSepia', 'btnBW', 'btnNeg', 'btnBlur', 'btnSharp'].forEach(id =>
    document.getElementById(id).classList.remove('on')
  );

  sldBr.value  = 100;
  sldCon.value = 100;
  sldSat.value = 100;
  sldHue.value = 0;

  applyFilters();
}


// ── Update file info panel ───────────────────────
function updateFileInfo(file) {
  const kb = (file.size / 1024).toFixed(1);
  const w  = mainImg.naturalWidth;
  const h  = mainImg.naturalHeight;

  statName.textContent = file.name.length > 18
    ? file.name.slice(0, 15) + '...'
    : file.name;
  statSize.textContent = kb + ' KB';
  statDims.textContent = `${w} × ${h}`;
  statType.textContent = file.type.split('/')[1].toUpperCase();

  infoList.innerHTML = `
    <div class="info-row">
      <span class="info-key">Name</span>
      <span class="info-val">${file.name}</span>
    </div>
    <div class="info-row">
      <span class="info-key">Type</span>
      <span class="info-val">${file.type}</span>
    </div>
    <div class="info-row">
      <span class="info-key">Size</span>
      <span class="info-val">${kb} KB</span>
    </div>
    <div class="info-row">
      <span class="info-key">Dims</span>
      <span class="info-val">${w} × ${h}px</span>
    </div>
    <div class="info-row">
      <span class="info-key">Aspect</span>
      <span class="info-val">${aspectRatio(w, h)}</span>
    </div>
  `;
}

function aspectRatio(w, h) {
  const g = gcd(w, h);
  return `${w / g}:${h / g}`;
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}


// ── Decorative tone histogram ────────────────────
function generateHistogram() {
  histogram.innerHTML = '';
  for (let i = 0; i < 32; i++) {
    const bar = document.createElement('div');
    bar.className = 'hist-bar';
    bar.style.height = Math.round(8 + Math.random() * 32) + 'px';
    histogram.appendChild(bar);
  }
}


// ── Export edited image as PNG ───────────────────
function exportImage() {
  if (!mainImg.src || !mainImg.naturalWidth) {
    alert('Load a photo first.');
    return;
  }

  const canvas = document.createElement('canvas');
  const ctx    = canvas.getContext('2d');

  const sideways = Math.abs(state.rotation % 180) === 90;
  const w = mainImg.naturalWidth  * state.scale;
  const h = mainImg.naturalHeight * state.scale;

  canvas.width  = sideways ? h : w;
  canvas.height = sideways ? w : h;

  const blurScale = mainImg.naturalWidth / (mainImg.clientWidth || mainImg.naturalWidth);
  const br  = sldBr.value;
  const con = state.sharp ? 150                        : sldCon.value;
  const sat = state.sharp ? Math.max(sldSat.value, 130) : sldSat.value;
  const hue = sldHue.value;
  const blur = state.blur ? 2.5 * blurScale : 0;

  ctx.filter =
    `brightness(${br}%) contrast(${con}%) saturate(${sat}%) ` +
    `hue-rotate(${hue}deg) ` +
    `sepia(${state.sepia    ? 100 : 0}%) ` +
    `grayscale(${state.bw   ? 100 : 0}%) ` +
    `invert(${state.negative ? 100 : 0}%) ` +
    `blur(${blur}px)`;

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(state.rotation * Math.PI / 180);
  if (state.flipH) ctx.scale(-1, 1);
  ctx.drawImage(mainImg, -w / 2, -h / 2, w, h);

  const link = document.createElement('a');
  link.href     = canvas.toDataURL('image/png');
  link.download = 'lumina-export.png';
  link.click();
}


// ── Add current photo to favorites ───────────────
function addFavorite() {
  if (!currentFile) {
    alert('Load a photo first.');
    return;
  }

  // Remove empty placeholder if present
  const empty = document.getElementById('favEmpty');
  if (empty) empty.remove();

  const card = document.createElement('div');
  card.className = 'fav-card';
  card.innerHTML = `
    <img src="${mainImg.src}" alt="${currentFile.name}">
    <button class="fav-del" type="button" title="Remove">×</button>
  `;

  card.querySelector('.fav-del').addEventListener('click', () => {
    card.remove();
    favs--;
    favCount.textContent = favs;

    if (favs === 0) {
      const placeholder = document.createElement('div');
      placeholder.className = 'fav-empty';
      placeholder.id = 'favEmpty';
      placeholder.textContent = 'No favorites yet.';
      favStrip.appendChild(placeholder);
    }
  });

  favStrip.appendChild(card);
  favs++;
  favCount.textContent = favs;
}


// ── Nav tab switching (cosmetic) ─────────────────
document.querySelectorAll('.nav-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
  });
});


// ── Initialise ───────────────────────────────────
applyFilters();
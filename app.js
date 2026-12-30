const A = [
  ['a1', 'A. I', 'Penyidik'],
  ['a2', 'A. II', 'Penuntut Umum'],
  ['a3', 'A. III', 'Pengadilan Negeri'],
  ['a4', 'A. IV', 'Pengadilan Tinggi'],
  ['a5', 'A. V', 'Mahkamah Agung']
];
const B = [
  ['b1', 'BI', 'Pidana > 1 tahun'],
  ['b2a', 'BIIa', 'Pidana 3–12 bulan'],
  ['b2b', 'BIIb', 'Pidana ≤ 3 bulan'],
  ['b3', 'B III', 'Kurungan / denda'],
  ['b3s', 'B.IIIs', 'Subsidair'],
  ['sh', 'S.H.', 'Seumur hidup'],
  ['mt', 'MT.', 'Pidana mati']
];
const P = [
  ['ter', 'Terorisme'],
  ['nar', 'Narkotika'],
  ['kor', 'Korupsi'],
  ['psi', 'Psikotropika'],
  ['kes', 'Kesehatan'],
  ['um', 'Pidana Umum'],
  ['mati', 'Pidana Mati'],
  ['psh', 'Pidana SH']
];

const steps = [
  {
    id: 'umum',
    nav: 'Info Umum',
    heroLead: 'Data',
    heroAccent: 'Info Umum',
    title: 'Info umum',
    desc: 'Atur tanggal laporan, kapasitas hunian, dan warga binaan yang berada di luar Lapas.',
    fields: [
      ['kap', 'Kapasitas', 'Daya tampung normal'],
      ['luar', 'Di luar Lapas', 'Bon / RS / sidang']
    ]
  },
  {
    id: 'tahanan',
    nav: 'Tahanan',
    heroLead: 'Register A',
    heroAccent: 'Tahanan',
    title: 'A. Tahanan',
    desc: 'Rincian jumlah tahanan berdasarkan golongan Register A.',
    fields: A
  },
  {
    id: 'napi',
    nav: 'Napi',
    heroLead: 'Register B',
    heroAccent: 'Narapidana',
    title: 'B. Narapidana',
    desc: 'Rincian jumlah narapidana berdasarkan golongan Register B.',
    fields: B
  },
  {
    id: 'pidana',
    nav: 'Pidana',
    heroLead: 'Rincian',
    heroAccent: 'Tindak Pidana',
    title: 'Tindak pidana',
    desc: 'Klasifikasi penghuni berdasarkan jenis tindak pidana.',
    fields: P.map(([k, label]) => [k, label, ''])
  },
  {
    id: 'lainnya',
    nav: 'Lainnya',
    heroLead: 'Data',
    heroAccent: 'Lainnya',
    title: 'Lainnya',
    desc: 'Data jenis kelamin, WNA, residivis, pemeriksaan akhir, serta ekspor laporan.',
    fields: [
      ['lk', 'Laki-laki', 'Harus cocok dgn total'],
      ['pr', 'Perempuan', 'Harus cocok dgn total'],
      ['wna', 'WNA', 'Warga negara asing'],
      ['res', 'Residivis', 'Narapidana berulang']
    ]
  }
];

const SAMPLE_DATA = {
  kap: '338',
  luar: '6',
  a1: '18',
  a2: '24',
  a3: '31',
  a4: '7',
  a5: '4',
  b1: '246',
  b2a: '58',
  b2b: '22',
  b3: '11',
  b3s: '14',
  sh: '3',
  mt: '1',
  ter: '2',
  nar: '148',
  kor: '9',
  psi: '16',
  kes: '27',
  um: '233',
  mati: '1',
  psh: '3',
  wna: '2',
  res: '64',
  lk: '427',
  pr: '12'
};

const KEY = 'isiHunian';
const THEME_KEY = 'silasum_theme';
const $ = id => document.getElementById(id);
const nf = new Intl.NumberFormat('id-ID');
const fmt = v => nf.format(v);

function getLocalISODate(offsetDays = 0) {
  const dt = new Date();
  dt.setDate(dt.getDate() + offsetDays);
  return new Date(dt - dt.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
}

function formatLongDate(iso) {
  if (!iso) return '-';
  const parsed = new Date(iso + 'T00:00:00');
  if (Number.isNaN(parsed.getTime())) return '-';
  return parsed.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

let data = {};
try {
  data = JSON.parse(localStorage.getItem(KEY)) || {};
} catch (e) {}

const todayISO = getLocalISODate(0);
const yesterdayISO = getLocalISODate(-1);
data.tgl = todayISO;

let saveTimer = null;
const autosavePill = $('autosave-status');
const autosaveText = $('autosave-text');

function persist() {
  autosavePill.classList.add('is-saving');
  autosaveText.textContent = 'Menyimpan...';
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {}
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    autosavePill.classList.remove('is-saving');
    const now = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    autosaveText.textContent = `Tersimpan ${now}`;
  }, 300);
}

// Toast helper
const toastContainer = $('toast-container');
function showToast(message, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast is-${type}`;
  const icon =
    type === 'success'
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
      : type === 'error' || type === 'warn'
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>';
  el.innerHTML = `${icon}<span></span>`;
  el.querySelector('span').textContent = message;
  toastContainer.appendChild(el);
  setTimeout(() => {
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 220);
  }, 2900);
}

// Theme toggle (default light mode matching reference)
$('theme-toggle').onclick = () => {
  const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (e) {}
};

// Build navigation (Beranda + 5 steps)
const navItems = [
  { key: 'home', label: 'Beranda' },
  ...steps.map((s, idx) => ({ key: String(idx), label: s.nav, stepIdx: idx }))
];

const topNav = $('top-nav');
const mobileNavStrip = $('mobile-nav-strip');

function renderNavButtons(container) {
  container.innerHTML = navItems
    .map(
      item =>
        `<button type="button" class="nav-link" data-route="${item.key}">${item.label}<span class="nav-link-dot" data-dot="${item.key}" hidden></span></button>`
    )
    .join('');
}

renderNavButtons(topNav);
renderNavButtons(mobileNavStrip);

// Build dynamic form
const form = $('form');
form.innerHTML = steps
  .map((s, i) => {
    const dateBlock =
      i === 0
        ? `<div class="date-field-card">
            <div class="date-field-meta">
              <label for="f-tgl">Tanggal laporan</label>
              <small>Pilih tanggal laporan harian yang akan dicetak</small>
            </div>
            <div class="date-controls">
              <div class="quick-date-btns">
                <button type="button" class="mini-btn" data-set-date="${todayISO}">Hari Ini</button>
                <button type="button" class="mini-btn" data-set-date="${yesterdayISO}">Kemarin</button>
              </div>
              <input id="f-tgl" type="date" data-k="tgl">
            </div>
          </div>`
        : '';

    const fieldsHtml = s.fields
      .map(
        ([k, label, hint]) => `
        <div class="field-row" data-field-wrap="${k}">
          <div class="field-label-wrap">
            <label class="field-label" for="f-${k}">${label}</label>
            ${hint ? `<span class="field-hint">${hint}</span>` : ''}
          </div>
          <div class="stepper">
            <button type="button" class="stepper-btn" data-step-target="${k}" data-step-delta="-1" aria-label="Kurangi ${label}">&minus;</button>
            <input id="f-${k}" type="number" min="0" inputmode="numeric" data-k="${k}" placeholder="0">
            <button type="button" class="stepper-btn" data-step-target="${k}" data-step-delta="1" aria-label="Tambah ${label}">+</button>
          </div>
        </div>`
      )
      .join('');

    const helperBar =
      s.id === 'pidana' || s.id === 'lainnya'
        ? `<div class="step-helper-bar" id="helper-${s.id}"></div>`
        : '';

    return `
      <fieldset data-step-index="${i}">
        <div class="fieldset-head">
          <div>
            <h2 class="fieldset-title">${i + 1}. ${s.title}</h2>
            <p class="fieldset-desc">${s.desc}</p>
          </div>
          <span class="subtotal-pill" id="subtotal-${s.id}" hidden></span>
        </div>
        <div class="fields-grid">${dateBlock}${fieldsHtml}</div>
        ${helperBar}
      </fieldset>`;
  })
  .join('');

const sets = [...form.children];
const inputs = [...form.querySelectorAll('input')];
const quickDateBtns = [...form.querySelectorAll('[data-set-date]')];

function syncQuickDateButtons() {
  quickDateBtns.forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.setDate === data.tgl);
  });
}

function setFieldValue(key, rawVal) {
  const inp = form.querySelector(`input[data-k="${key}"]`);
  if (!inp) return;
  if (inp.type === 'number') {
    const clean = rawVal === '' ? '' : String(Math.max(0, parseInt(rawVal, 10) || 0));
    inp.value = clean;
    if (clean === '') delete data[key];
    else data[key] = clean;
  } else {
    inp.value = rawVal;
    data[key] = rawVal;
  }
}

let activeView = 'home'; // 'home' or 0..4

inputs.forEach((inp, idx) => {
  inp.value = data[inp.dataset.k] ?? '';
  inp.addEventListener('focus', () => {
    if (inp.type === 'number' && inp.value !== '') inp.select();
  });
  inp.addEventListener('input', () => {
    if (inp.type === 'number' && inp.value !== '') {
      const parsed = parseInt(inp.value, 10);
      if (!Number.isNaN(parsed) && parsed < 0) inp.value = '0';
    }
    data[inp.dataset.k] = inp.value;
    if (inp.dataset.k === 'tgl') syncQuickDateButtons();
    persist();
    draw();
  });
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const nextInp = inputs[idx + 1];
      if (nextInp) {
        const nextStepIdx = Number(nextInp.closest('fieldset').dataset.stepIndex);
        if (activeView !== nextStepIdx) navigate(nextStepIdx, false);
        setTimeout(() => nextInp.focus(), 25);
      } else if (typeof activeView === 'number' && activeView < steps.length - 1) {
        navigate(activeView + 1);
      }
    }
  });
});

syncQuickDateButtons();

quickDateBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    setFieldValue('tgl', btn.dataset.setDate);
    syncQuickDateButtons();
    persist();
    draw();
    showToast(`Tanggal diatur ke ${formatLongDate(data.tgl)}`, 'info');
  });
});

// Tactile − / + stepper with hold-to-repeat
let holdTimer = null;
let holdInterval = null;

function clearHold() {
  clearTimeout(holdTimer);
  clearInterval(holdInterval);
}

function bumpField(key, delta) {
  const cur = Math.max(0, parseInt(data[key], 10) || 0);
  const next = Math.max(0, cur + delta);
  setFieldValue(key, next === 0 && delta < 0 ? '' : String(next));
  persist();
  draw();
}

form.addEventListener('pointerdown', e => {
  const btn = e.target.closest('.stepper-btn');
  if (!btn) return;
  e.preventDefault();
  const key = btn.dataset.stepTarget;
  const delta = Number(btn.dataset.stepDelta);
  bumpField(key, delta);
  clearHold();
  holdTimer = setTimeout(() => {
    holdInterval = setInterval(() => bumpField(key, delta), 75);
  }, 380);
});

['pointerup', 'pointerleave', 'pointercancel'].forEach(evt => {
  document.addEventListener(evt, clearHold);
});

// Canvas setup (exact 3800 × 2500 print layout preserved)
const cv = $('c');
const x = cv.getContext('2d');
const NAVY = '#0d2b45';
const GREY = '#4a5668';
const U = 'https://silasum-lpsumedang.vercel.app/';
const PANEL_BG = 'rgba(255, 255, 255, 0.90)';

const logos = ['logo1.png', 'logo2.png'].map(f => {
  const m = new Image();
  m.crossOrigin = 'anonymous';
  m.onload = () => draw();
  m.src = U + f;
  return m;
});

const bgImg = new Image();
bgImg.crossOrigin = 'anonymous';
bgImg.onload = () => draw();
bgImg.src = 'bg.jpg';

const n = k => Math.max(0, parseInt(data[k], 10) || 0);
const sum = l => l.reduce((s, [k]) => s + n(k), 0);

function text(s, a, b, size, color, bold, align) {
  x.fillStyle = color || NAVY;
  x.font = (bold ? 'bold ' : '') + size + 'px "Segoe UI",Arial,sans-serif';
  x.textAlign = align || 'left';
  x.textBaseline = 'middle';
  x.fillText(String(s), a, b);
}

function box(a, b, w, h, fill, r, stroke) {
  x.beginPath();
  x.roundRect(a, b, w, h, r || 0);
  if (fill) {
    x.fillStyle = fill;
    x.fill();
  }
  if (stroke) {
    x.strokeStyle = stroke;
    x.lineWidth = 2;
    x.stroke();
  }
}

function panel(a, b, w, h, title) {
  box(a, b, w, h, PANEL_BG, 10);
  box(a, b, w, 66, NAVY, [10, 10, 0, 0]);
  box(a, b, w, h, null, 10, NAVY);
  text(title, a + 25, b + 38, 25, '#fff', true);
}

function val(v, right, y, unit) {
  text(unit, right, y, 25, GREY, false, 'right');
  const w = x.measureText(unit).width;
  text(v, right - w, y, 25, NAVY, true, 'right');
}

function rows(list, y) {
  list.forEach(([l, v, u], i) => {
    const t = y + i * 42;
    text(l, 1340, t, 25);
    text(':', 1570, t, 25, NAVY, true);
    val(v, 1834, t, u || ' Orang');
  });
}

function register(a, title, list) {
  box(a, 599, 313, 468, PANEL_BG, 8);
  box(a, 599, 313, 53, '#cbd5e1', [8, 8, 0, 0]);
  text(title, a + 156, 630, 22, NAVY, true, 'center');
  list.forEach(([k, l], i) => {
    const y = 680 + i * 45.5;
    text(l, a + 10, y, 25);
    text(':', a + 124, y, 25, NAVY, true);
    val(n(k), a + 290, y, ' Orang');
  });
  box(a, 1012, 313, 55, NAVY, [0, 0, 8, 8]);
  box(a, 599, 313, 468, null, 8, NAVY);
  text('JUMLAH:  ' + sum(list), a + 10, 1040, 24, '#fff', true);
  text('Orang', a + 291, 1040, 24, '#fff', true, 'right');
}

function drawFallbackBackground() {
  const grad = x.createLinearGradient(0, 0, 1900, 1250);
  grad.addColorStop(0, '#f4f7fb');
  grad.addColorStop(1, '#e8eef5');
  x.fillStyle = grad;
  x.fillRect(0, 0, 1900, 1250);

  x.save();
  x.fillStyle = 'rgba(13, 43, 69, 0.035)';
  x.beginPath();
  x.arc(1850, 120, 320, 0, Math.PI * 2);
  x.fill();
  x.beginPath();
  x.arc(90, 1180, 280, 0, Math.PI * 2);
  x.fill();
  x.restore();
}

// Navigation controller (moves single live canvas cleanly between Beranda & Sidebar)
const viewHome = $('view-home');
const viewForm = $('view-form');
const homeCanvasSlot = $('home-canvas-slot');
const sideCanvasSlot = $('side-canvas-slot');
const heroBadge = $('hero-badge');
const heroTitle = $('hero-title');
const heroDesc = $('hero-desc');
const progressFill = $('progress-fill');
const stepIndicator = $('step-indicator');
const prevBtn = $('prev');
const nextBtn = $('next');
const finalActions = $('final-actions');

function navigate(route, scrollTop = true) {
  activeView = route === 'home' ? 'home' : Math.max(0, Math.min(steps.length - 1, Number(route)));
  const isHome = activeView === 'home';

  viewHome.hidden = !isHome;
  viewForm.hidden = isHome;

  // Move single canvas to active slot
  if (isHome) {
    if (cv.parentElement !== homeCanvasSlot) homeCanvasSlot.appendChild(cv);
    heroBadge.textContent = 'LAPORAN HARIAN';
    heroTitle.innerHTML = 'Laporan <span class="text-emerald">Isi Hunian</span>';
    heroDesc.textContent =
      'Pantau dan kelola data harian warga binaan secara realtime di Lapas Kelas IIB Sumedang untuk pelaporan yang cepat dan akurat.';
  } else {
    if (cv.parentElement !== sideCanvasSlot) sideCanvasSlot.appendChild(cv);
    const s = steps[activeView];
    heroBadge.textContent = `LANGKAH ${activeView + 1} DARI ${steps.length}`;
    heroTitle.innerHTML = `${s.heroLead} <span class="text-emerald">${s.heroAccent}</span>`;
    heroDesc.textContent = s.desc;

    sets.forEach((f, j) => {
      f.hidden = j !== activeView;
    });
    progressFill.style.width = ((activeView + 1) / steps.length) * 100 + '%';
    stepIndicator.textContent = `Langkah ${activeView + 1} dari ${steps.length}`;
    prevBtn.textContent = activeView === 0 ? '← Beranda' : '← Kembali';
    nextBtn.disabled = activeView === steps.length - 1;
    finalActions.hidden = activeView !== steps.length - 1;
  }

  // Highlight active nav links on desktop & mobile strips
  const routeStr = String(activeView);
  document.querySelectorAll('.nav-link').forEach(btn => {
    const active = btn.dataset.route === routeStr;
    btn.classList.toggle('is-active', active);
    if (active && btn.closest('#mobile-nav-strip')) {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  });

  if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('click', e => {
  const navTrigger = e.target.closest('[data-route]');
  if (navTrigger) {
    navigate(navTrigger.dataset.route);
    return;
  }
  const cardNav = e.target.closest('[data-nav]');
  if (cardNav) {
    navigate(Number(cardNav.dataset.nav));
    return;
  }
  const jump = e.target.closest('[data-jump-step]');
  if (jump) {
    jumpToField(Number(jump.dataset.jumpStep), jump.dataset.jumpField);
  }
});

$('brand-home').onclick = () => navigate('home');
$('back-to-home').onclick = () => navigate('home');
prevBtn.onclick = () => {
  if (activeView === 0) navigate('home');
  else navigate(activeView - 1);
};
nextBtn.onclick = () => {
  if (typeof activeView === 'number' && activeView < steps.length - 1) navigate(activeView + 1);
};

function jumpToField(stepIdx, fieldKey) {
  navigate(stepIdx, false);
  setTimeout(() => {
    const wrap = form.querySelector(`[data-field-wrap="${fieldKey}"]`);
    const inp = form.querySelector(`input[data-k="${fieldKey}"]`);
    if (wrap) {
      wrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
      wrap.classList.remove('is-highlight');
      void wrap.offsetWidth;
      wrap.classList.add('is-highlight');
    }
    if (inp) inp.focus();
  }, 60);
}

function computeMetrics() {
  const tah = sum(A);
  const nap = sum(B);
  const tot = tah + nap;
  const kap = n('kap');
  const luar = n('luar');
  const dalam = Math.max(0, tot - luar);
  const pidTot = sum(P);
  const lk = n('lk');
  const pr = n('pr');
  const genderTot = lk + pr;
  const hp = kap ? Math.round((tot / kap) * 100) : 0;
  const over = kap && tot > kap ? Math.round(((tot - kap) / kap) * 100) : 0;
  return { tah, nap, tot, kap, luar, dalam, pidTot, lk, pr, genderTot, hp, over };
}

function getValidations(m) {
  const issues = [];
  const hasAny = m.tot > 0 || m.genderTot > 0 || m.luar > 0 || m.pidTot > 0;

  if (m.luar > m.tot) {
    issues.push({
      msg: `Di luar Lapas (${fmt(m.luar)}) melebihi jumlah penghuni (${fmt(m.tot)}).`,
      stepIdx: 0,
      field: 'luar',
      cta: 'Perbaiki'
    });
  }
  if (hasAny && m.genderTot !== m.tot) {
    issues.push({
      msg: `Laki-laki + perempuan (${fmt(m.genderTot)}) belum sama dengan jumlah penghuni (${fmt(m.tot)}).`,
      stepIdx: 4,
      field: 'lk',
      cta: 'Cek Lainnya'
    });
  }
  if (m.pidTot > 0 && m.pidTot !== m.tot) {
    issues.push({
      msg: `Total tindak pidana (${fmt(m.pidTot)}) belum sama dengan jumlah penghuni (${fmt(m.tot)}).`,
      stepIdx: 3,
      field: 'um',
      cta: 'Cek Pidana'
    });
  }
  return issues;
}

function draw() {
  const m = computeMetrics();

  // Render exact 3800 × 2500 print canvas (scale 2x from 1900 × 1250 design coordinates)
  x.setTransform(2, 0, 0, 2, 0, 0);

  if (bgImg.complete && bgImg.naturalWidth) {
    x.drawImage(bgImg, 0, 0, 1900, 1250);
  } else {
    drawFallbackBackground();
  }

  box(48, 48, 1804, 159, NAVY, 8);
  logos.forEach((img, i) => {
    if (img.complete && img.naturalWidth) {
      const s = 84 / Math.max(img.naturalWidth, img.naturalHeight);
      const w = img.naturalWidth * s;
      const h = img.naturalHeight * s;
      x.drawImage(img, 132 + i * 108 - w / 2, 127 - h / 2, w, h);
    }
  });
  text('Silasum', 316, 114, 42, '#fff', true);
  text('Laporan Harian Lapas Kelas IIB Sumedang', 316, 163, 24, '#cbd5e1');

  box(48, 242, 1804, 54, PANEL_BG, 8);
  text('📅', 66, 269, 30);
  text('Tanggal: ' + formatLongDate(data.tgl), 112, 270, 30, NAVY, true);
  box(48, 300, 1804, 3, NAVY);

  [
    ['KAPASITAS', m.kap],
    ['JUMLAH PENGHUNI', m.tot],
    ['DI DALAM LAPAS', m.dalam],
    ['DI LUAR LAPAS', m.luar]
  ].forEach(([t, v], i) => {
    const a = 48 + i * 456.5;
    const w = 434.5;
    const c = a + w / 2;
    box(a, 337, w, 141, PANEL_BG, 10);
    box(a, 337, w, 57, NAVY, [10, 10, 0, 0]);
    box(a, 337, w, 141, null, 10, NAVY);
    text(t, c, 371, 22, '#fff', true, 'center');
    text(v, c, 440, 30, NAVY, true, 'center');
  });

  panel(48, 513, 686, 574, 'RINCIAN TAHANAN & NARAPIDANA');
  register(69, 'REGISTER A (TAHANAN)', A);
  register(400, 'REGISTER B (NAPI)', B);

  panel(768, 513, 520, 574, 'TINDAK PIDANA');
  P.forEach(([k, l], i) => {
    const y = 620 + i * 61;
    text(l, 790, y, 25);
    text(':', 1010, y, 25, NAVY, true);
    val(n(k), 1268, y, ' Orang');
  });

  panel(1322, 513, 530, 207, 'RINGKASAN PENGHUNI');
  rows(
    [
      ['Tahanan', m.tah],
      ['Narapidana', m.nap],
      ['Over Kapasitas', m.over, ' %']
    ],
    611
  );

  panel(1322, 740, 530, 165, 'JENIS KELAMIN');
  rows(
    [
      ['Laki-laki', m.lk],
      ['Perempuan', m.pr]
    ],
    838
  );

  panel(1322, 925, 530, 162, 'DATA LAINNYA');
  rows(
    [
      ['WNA', n('wna')],
      ['Residivis', n('res')]
    ],
    1020
  );

  box(48, 1142, 1804, 86, PANEL_BG, 10);
  x.setLineDash([6, 5]);
  x.strokeStyle = '#cbd5e1';
  x.beginPath();
  x.moveTo(64, 1146);
  x.lineTo(1836, 1146);
  x.stroke();
  x.setLineDash([]);
  text('Lapas Kelas IIB Sumedang', 950, 1173, 24, GREY, true, 'center');
  text('Tertib - Agamis - Humanis - Unggul', 950, 1207, 24, GREY, false, 'center');

  // Update Home Hub Cards
  const isOver = m.hp > 100;
  const isNear = m.hp >= 90 && m.hp <= 100;
  const tahPct = m.tot ? Math.round((m.tah / m.tot) * 100) : 0;
  const napPct = m.tot ? 100 - tahPct : 0;

  $('home-date-text').textContent = formatLongDate(data.tgl);
  $('card-kap-val').textContent = fmt(m.kap);
  $('card-kap-sub').textContent = m.kap
    ? m.tot <= m.kap
      ? `Tersisa ${fmt(m.kap - m.tot)} slot dari daya tampung`
      : `Over ${fmt(m.tot - m.kap)} orang (+${m.over}%) dari kapasitas`
    : 'Daya tampung normal & di luar Lapas';

  const kapBadge = $('card-kap-badge');
  kapBadge.className = `live-badge ${isOver ? 'is-over' : isNear ? 'is-warn' : 'is-ok'}`;
  kapBadge.innerHTML = `<span class="badge-dot"></span>${isOver ? 'OVER' : isNear ? 'PENUH' : 'NORMAL'}`;

  $('card-tot-val').textContent = fmt(m.tot);
  $('card-tot-sub').textContent = `Di dalam ${fmt(m.dalam)} · Di luar ${fmt(m.luar)} orang`;
  const totBadge = $('card-tot-badge');
  totBadge.textContent = `${m.hp}%`;
  totBadge.className = `live-badge ${isOver ? 'is-over' : isNear ? 'is-warn' : 'is-neutral'}`;

  $('card-tah-sub').textContent = `Total ${fmt(m.tah)} orang · Golongan A.I – A.V`;
  $('card-tah-badge').innerHTML = m.tah
    ? `<span class="badge-dot"></span>${fmt(m.tah)} ORG`
    : '<span class="badge-dot"></span>LIVE';

  $('card-nap-sub').textContent = `Total ${fmt(m.nap)} orang · Golongan BI – MT.`;
  $('card-nap-badge').innerHTML = m.nap
    ? `<span class="badge-dot"></span>${fmt(m.nap)} ORG`
    : '<span class="badge-dot"></span>LIVE';

  // Meter card
  const meterFill = $('meter-fill');
  meterFill.style.width = Math.min(100, m.hp) + '%';
  meterFill.classList.toggle('is-over', isOver);
  meterFill.classList.toggle('is-warn', isNear);
  $('meter-ratio').textContent = `${fmt(m.tot)} / ${fmt(m.kap)} Orang (${m.hp}%)`;
  $('meter-bar-wrap').setAttribute('aria-valuenow', String(Math.min(100, m.hp)));
  $('meter-comp-text').textContent = `Tahanan ${tahPct}% (${fmt(m.tah)}) · Narapidana ${napPct}% (${fmt(m.nap)})`;
  $('meter-over-text').textContent = isOver
    ? `Over kapasitas +${m.over}%`
    : isNear
      ? 'Status: Hampir Penuh'
      : 'Status: Normal';

  // Menu lainnya badges
  $('card-pid-sub').textContent = `8 kategori · Terisi ${fmt(m.pidTot)} orang`;
  const pidBadge = $('card-pid-badge');
  pidBadge.textContent = `${fmt(m.pidTot)} / ${fmt(m.tot)}`;
  pidBadge.className = `live-badge ${
    m.tot > 0 && m.pidTot === m.tot ? 'is-ok' : m.pidTot > 0 ? 'is-warn' : 'is-neutral'
  }`;

  $('card-lain-sub').textContent = `L ${fmt(m.lk)} · P ${fmt(m.pr)} · WNA ${fmt(n('wna'))} · Res ${fmt(n('res'))}`;
  const lainBadge = $('card-lain-badge');
  lainBadge.textContent = m.tot > 0 && m.genderTot === m.tot ? 'COCOK' : `${fmt(m.genderTot)} / ${fmt(m.tot)}`;
  lainBadge.className = `live-badge ${
    m.tot > 0 && m.genderTot === m.tot ? 'is-ok' : m.genderTot > 0 ? 'is-warn' : 'is-neutral'
  }`;

  // Sidebar mini stats
  $('ms-kap').textContent = fmt(m.kap);
  $('ms-tot').textContent = fmt(m.tot);
  $('ms-hp').textContent = `${m.hp}%`;

  // Per-step subtotal pills & helper bars
  const subUmum = $('subtotal-umum');
  subUmum.hidden = !(m.kap || m.luar);
  subUmum.textContent = `Kap: ${fmt(m.kap)} · Luar: ${fmt(m.luar)}`;

  const subTah = $('subtotal-tahanan');
  subTah.hidden = false;
  subTah.textContent = `Total: ${fmt(m.tah)} Orang`;

  const subNap = $('subtotal-napi');
  subNap.hidden = false;
  subNap.textContent = `Total: ${fmt(m.nap)} Orang`;

  const subPid = $('subtotal-pidana');
  subPid.hidden = false;
  subPid.textContent = `Total: ${fmt(m.pidTot)} / ${fmt(m.tot)}`;
  subPid.classList.toggle('is-mismatch', m.pidTot > 0 && m.pidTot !== m.tot);

  const helperPid = $('helper-pidana');
  if (m.tot === 0 && m.pidTot === 0) {
    helperPid.className = 'step-helper-bar';
    helperPid.innerHTML = 'Isi jumlah Tahanan &amp; Narapidana terlebih dahulu untuk mencocokkan total tindak pidana.';
  } else if (m.pidTot === m.tot) {
    helperPid.className = 'step-helper-bar is-ok';
    helperPid.innerHTML = `<strong>Cocok!</strong> Total tindak pidana (${fmt(m.pidTot)}) sama dengan total penghuni (${fmt(m.tot)}).`;
  } else {
    const diff = m.tot - m.pidTot;
    helperPid.className = 'step-helper-bar is-warn';
    helperPid.innerHTML = `Selisih tindak pidana: <strong>${diff > 0 ? 'Kurang ' + fmt(diff) : 'Lebih ' + fmt(Math.abs(diff))} orang</strong> dari total penghuni (${fmt(m.tot)}).`;
  }

  const subLain = $('subtotal-lainnya');
  subLain.hidden = false;
  subLain.textContent = `L + P: ${fmt(m.genderTot)} / ${fmt(m.tot)}`;
  subLain.classList.toggle('is-mismatch', m.genderTot > 0 && m.genderTot !== m.tot);

  const helperLain = $('helper-lainnya');
  if (m.tot === 0 && m.genderTot === 0) {
    helperLain.className = 'step-helper-bar';
    helperLain.innerHTML = 'Pastikan penjumlahan <strong>Laki-laki + Perempuan</strong> sama dengan total penghuni.';
  } else if (m.genderTot === m.tot) {
    helperLain.className = 'step-helper-bar is-ok';
    helperLain.innerHTML = `<strong>Cocok!</strong> Laki-laki (${fmt(m.lk)}) + Perempuan (${fmt(m.pr)}) = ${fmt(m.genderTot)} Orang.`;
  } else {
    const diff = m.tot - m.genderTot;
    helperLain.className = 'step-helper-bar is-warn';
    helperLain.innerHTML = `Selisih jenis kelamin: <strong>${diff > 0 ? 'Kurang ' + fmt(diff) : 'Lebih ' + fmt(Math.abs(diff))} orang</strong> dari total penghuni (${fmt(m.tot)}).`;
  }

  // Warnings & nav amber dot indicators
  const issues = getValidations(m);
  const issueSteps = new Set(issues.map(it => String(it.stepIdx)));
  document.querySelectorAll('[data-dot]').forEach(dot => {
    dot.hidden = !issueSteps.has(dot.dataset.dot);
  });

  const warnContainer = $('warn-container');
  if (issues.length === 0) {
    warnContainer.hidden = true;
    warnContainer.innerHTML = '';
  } else {
    warnContainer.hidden = false;
    warnContainer.innerHTML = issues
      .map(
        it => `
        <button type="button" class="warn-item" data-jump-step="${it.stepIdx}" data-jump-field="${it.field}">
          <span class="warn-item-left">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
              <path d="M12 9v4M12 17h.01"/>
            </svg>
            <span>${it.msg}</span>
          </span>
          <span class="warn-cta">${it.cta} &rarr;</span>
        </button>`
      )
      .join('');
  }

  // Final checklist
  const checks = [
    {
      ok: m.kap > 0,
      text: m.kap > 0 ? `Kapasitas terisi (${fmt(m.kap)} orang)` : 'Kapasitas hunian belum diisi',
      stepIdx: 0,
      field: 'kap'
    },
    {
      ok: m.tot > 0,
      text: m.tot > 0 ? `Total penghuni terhitung (${fmt(m.tot)} orang)` : 'Belum ada data Tahanan / Narapidana',
      stepIdx: 1,
      field: 'a1'
    },
    {
      ok: m.luar <= m.tot,
      text: m.luar <= m.tot ? `Penghuni di luar Lapas valid (${fmt(m.luar)} orang)` : 'Di luar Lapas melebihi total penghuni',
      stepIdx: 0,
      field: 'luar'
    },
    {
      ok: m.tot > 0 && m.pidTot === m.tot,
      text:
        m.tot > 0 && m.pidTot === m.tot
          ? 'Rincian tindak pidana cocok dengan total penghuni'
          : `Tindak pidana (${fmt(m.pidTot)}) belum cocok (${fmt(m.tot)})`,
      stepIdx: 3,
      field: 'um'
    },
    {
      ok: m.tot > 0 && m.genderTot === m.tot,
      text:
        m.tot > 0 && m.genderTot === m.tot
          ? `Jenis kelamin cocok (${fmt(m.lk)} L + ${fmt(m.pr)} P)`
          : `Laki-laki + Perempuan (${fmt(m.genderTot)}) belum cocok (${fmt(m.tot)})`,
      stepIdx: 4,
      field: 'lk'
    }
  ];

  $('checklist').innerHTML = checks
    .map(
      c => `
      <li class="check-row ${c.ok ? 'is-ok' : 'is-warn'}">
        <span class="check-row-left">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            ${
              c.ok
                ? '<path d="M20 6 9 17l-5-5"/>'
                : '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>'
            }
          </svg>
          <span>${c.text}</span>
        </span>
        ${c.ok ? '' : `<button type="button" class="check-jump" data-jump-step="${c.stepIdx}" data-jump-field="${c.field}">Isi</button>`}
      </li>`
    )
    .join('');

  if (!$('preview-modal').hidden) {
    try {
      $('preview-modal-img').src = cv.toDataURL('image/jpeg', 0.85);
    } catch (e) {}
  }
}

// Download JPG
function downloadJPG() {
  draw();
  try {
    cv.toBlob(
      blob => {
        if (!blob) {
          showToast('Gagal membuat file JPG.', 'error');
          return;
        }
        const fileName = `Laporan_Harian_WBP_${data.tgl || todayISO}.jpg`;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        showToast(`Berhasil mengunduh ${fileName}`, 'success');
      },
      'image/jpeg',
      0.92
    );
  } catch (err) {
    showToast('Ekspor gambar terblokir CORS. Pastikan logo/bg.jpg mengizinkan akses.', 'error');
  }
}

['jpg', 'jpg-quick', 'jpg-home', 'jpg-modal'].forEach(id => {
  $(id).onclick = downloadJPG;
});

// Copy WhatsApp summary
function buildWhatsAppText() {
  const m = computeMetrics();
  return [
    `*SILASUM — LAPORAN HARIAN ISI HUNIAN*`,
    `Lapas Kelas IIB Sumedang`,
    `Tanggal: ${formatLongDate(data.tgl)}`,
    ``,
    `• Kapasitas: *${fmt(m.kap)}* Orang`,
    `• Total Penghuni: *${fmt(m.tot)}* Orang (${m.hp}%)`,
    `• Di Dalam Lapas: ${fmt(m.dalam)} Orang`,
    `• Di Luar Lapas: ${fmt(m.luar)} Orang`,
    `• Over Kapasitas: ${m.over}%`,
    ``,
    `*Rincian Golongan:*`,
    `• Tahanan (Reg. A): ${fmt(m.tah)} Orang`,
    `• Narapidana (Reg. B): ${fmt(m.nap)} Orang`,
    ``,
    `*Jenis Kelamin & Lainnya:*`,
    `• Laki-laki: ${fmt(m.lk)} Orang`,
    `• Perempuan: ${fmt(m.pr)} Orang`,
    `• WNA: ${fmt(n('wna'))} Orang`,
    `• Residivis: ${fmt(n('res'))} Orang`,
    ``,
    `_Tertib - Agamis - Humanis - Unggul_`
  ].join('\n');
}

async function copyWhatsApp() {
  const textOut = buildWhatsAppText();
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(textOut);
    } else {
      const ta = document.createElement('textarea');
      ta.value = textOut;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast('Ringkasan laporan siap ditempel ke WhatsApp!', 'success');
  } catch (e) {
    showToast('Gagal menyalin teks. Izinkan akses clipboard.', 'error');
  }
}

['copy-wa', 'copy-wa-quick'].forEach(id => {
  $(id).onclick = copyWhatsApp;
});

// Preview modal (Lightbox)
const previewModal = $('preview-modal');
function openPreviewModal() {
  draw();
  try {
    $('preview-modal-img').src = cv.toDataURL('image/jpeg', 0.88);
  } catch (e) {
    showToast('Pratinjau resolusi penuh diblokir oleh kebijakan CORS gambar.', 'warn');
    return;
  }
  previewModal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closePreviewModal() {
  previewModal.hidden = true;
  document.body.style.overflow = '';
}

['home-open-preview', 'home-canvas-btn', 'btn-zoom-home', 'side-canvas-btn', 'btn-zoom-preview'].forEach(id => {
  $(id).onclick = openPreviewModal;
});
$('close-preview-modal').onclick = closePreviewModal;
previewModal.addEventListener('click', e => {
  if (e.target === previewModal) closePreviewModal();
});

// Reset modal
const resetModal = $('reset-modal');
function openResetModal() {
  resetModal.hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeResetModal() {
  resetModal.hidden = true;
  document.body.style.overflow = '';
}

$('home-reset-btn').onclick = openResetModal;
$('close-reset-modal').onclick = closeResetModal;
$('cancel-reset').onclick = closeResetModal;
resetModal.addEventListener('click', e => {
  if (e.target === resetModal) closeResetModal();
});

$('confirm-reset').onclick = () => {
  inputs.forEach(inp => {
    if (inp.type === 'number') {
      inp.value = '';
      delete data[inp.dataset.k];
    }
  });
  persist();
  draw();
  closeResetModal();
  showToast('Semua angka laporan telah dikosongkan.', 'info');
};

// Load sample data
$('home-sample-btn').onclick = () => {
  Object.entries(SAMPLE_DATA).forEach(([k, v]) => setFieldValue(k, v));
  persist();
  draw();
  showToast('Data contoh dimuat! Semua kartu dan pratinjau terbarui.', 'success');
};

// Keyboard Escape closes modals
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!previewModal.hidden) closePreviewModal();
    if (!resetModal.hidden) closeResetModal();
  }
});

// Isi dengan URL Web App Apps Script (berakhiran /exec)
const SCRIPT_URL = '';
const saveBtn = $('save');
const statusEl = $('status');

async function saveToSpreadsheet() {
  if (!SCRIPT_URL) {
    statusEl.className = 'status-msg is-error';
    statusEl.textContent = 'SCRIPT_URL di app.js belum diisi. Masukkan URL Web App Apps Script Anda.';
    showToast('SCRIPT_URL di app.js belum diisi.', 'warn');
    return;
  }
  saveBtn.disabled = true;
  statusEl.className = 'status-msg';
  statusEl.textContent = 'Menyimpan ke Spreadsheet...';
  try {
    const r = await fetch(SCRIPT_URL, { method: 'POST', body: JSON.stringify(data) });
    const res = await r.json();
    statusEl.className = 'status-msg is-ok';
    statusEl.textContent = res.message || 'Berhasil disimpan ke Spreadsheet.';
    showToast(res.message || 'Data tersimpan ke Spreadsheet!', 'success');
  } catch (e) {
    statusEl.className = 'status-msg is-error';
    statusEl.textContent = 'Gagal menghubungi spreadsheet. Periksa internet dan pengaturan Web App.';
    showToast('Gagal menyimpan ke Spreadsheet.', 'error');
  }
  saveBtn.disabled = false;
}

saveBtn.onclick = saveToSpreadsheet;
$('home-save-sheet').onclick = () => {
  navigate(4);
  saveToSpreadsheet();
};

// Init on Beranda (matching reference screenshot)
navigate('home', false);
draw();

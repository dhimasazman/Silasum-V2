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
    title: 'Info umum',
    desc: 'Atur tanggal laporan, kapasitas hunian, dan warga binaan di luar Lapas.',
    fields: [
      ['kap', 'Kapasitas', 'Daya tampung normal'],
      ['luar', 'Di luar Lapas', 'Bon / RS / sidang']
    ]
  },
  {
    id: 'tahanan',
    title: 'A. Tahanan',
    desc: 'Rincian jumlah tahanan berdasarkan golongan Register A.',
    fields: A
  },
  {
    id: 'napi',
    title: 'B. Narapidana',
    desc: 'Rincian jumlah narapidana berdasarkan golongan Register B.',
    fields: B
  },
  {
    id: 'pidana',
    title: 'Tindak pidana',
    desc: 'Klasifikasi penghuni berdasarkan jenis tindak pidana.',
    fields: P.map(([k, label]) => [k, label, ''])
  },
  {
    id: 'lainnya',
    title: 'Lainnya',
    desc: 'Data jenis kelamin serta keterangan khusus WNA dan residivis.',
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
  }, 320);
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

// Theme toggle
$('theme-toggle').onclick = () => {
  const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (e) {}
};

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
          <div class="fieldset-title-group">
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

const inputs = [...form.querySelectorAll('input')];
const dateInput = $('f-tgl');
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

inputs.forEach((inp, idx) => {
  inp.value = data[inp.dataset.k] ?? '';
  inp.addEventListener('focus', () => {
    if (inp.type === 'number' && inp.value !== '') {
      inp.select();
    }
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
        const nextSet = nextInp.closest('fieldset');
        const nextStepIdx = Number(nextSet.dataset.stepIndex);
        if (nextStepIdx !== step) show(nextStepIdx);
        setTimeout(() => nextInp.focus(), 20);
      } else if (step < steps.length - 1) {
        show(step + 1);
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

// Tactile − / + stepper buttons with press-and-hold repeat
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

// Navigation & step references
const sets = [...form.children];
const tabs = $('tabs');
const prev = $('prev');
const next = $('next');
const mPrev = $('m-prev');
const mNext = $('m-next');
const finalActions = $('final-actions');
const progressFill = $('progress-fill');
const stepIndicator = $('step-indicator');
let step = 0;

tabs.innerHTML = steps
  .map(
    (s, i) => `
    <button type="button" class="tab-btn" role="tab" data-i="${i}" aria-selected="${i === 0}">
      <span class="tab-num" data-tab-num="${i}">${i + 1}</span>
      <span>${s.title}</span>
      <span class="tab-count" data-tab-count="${i}" hidden>0</span>
    </button>`
  )
  .join('');

function show(i) {
  step = Math.max(0, Math.min(steps.length - 1, i));
  sets.forEach((f, j) => {
    f.hidden = j !== step;
  });
  [...tabs.children].forEach((b, j) => {
    const active = j === step;
    b.setAttribute('aria-selected', active ? 'true' : 'false');
    if (active) {
      b.setAttribute('aria-current', 'step');
      b.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    } else {
      b.removeAttribute('aria-current');
    }
  });
  progressFill.style.width = ((step + 1) / steps.length) * 100 + '%';
  stepIndicator.textContent = `Langkah ${step + 1} dari ${steps.length}`;
  prev.disabled = !step;
  mPrev.disabled = !step;
  next.disabled = step === steps.length - 1;
  mNext.disabled = step === steps.length - 1;
  finalActions.hidden = step !== steps.length - 1;
}

function jumpToField(stepIdx, fieldKey) {
  show(stepIdx);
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

tabs.addEventListener('click', e => {
  const btn = e.target.closest('[data-i]');
  if (btn) show(Number(btn.dataset.i));
});

prev.onclick = mPrev.onclick = () => show(step - 1);
next.onclick = mNext.onclick = () => show(step + 1);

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

  // Update Summary Stats & Occupancy Meter
  $('sk').textContent = fmt(m.kap);
  $('sk-sub').textContent = m.kap
    ? m.tot <= m.kap
      ? `Sisa ${fmt(m.kap - m.tot)} slot`
      : `Lebih ${fmt(m.tot - m.kap)} orang`
    : 'Daya tampung belum diisi';

  $('sp').textContent = fmt(m.tot);
  $('sp-sub').textContent = `Tahanan ${fmt(m.tah)} · Napi ${fmt(m.nap)}`;

  $('sh').textContent = `${m.hp}%`;
  $('sh-sub').textContent = `Di dalam ${fmt(m.dalam)} · Luar ${fmt(m.luar)}`;

  $('header-date-text').textContent = formatLongDate(data.tgl);

  const statusCard = $('status-card');
  const isOver = m.hp > 100;
  const isNear = m.hp >= 90 && m.hp <= 100;
  statusCard.classList.toggle('is-over', isOver);
  statusCard.classList.toggle('is-warn', isNear);
  statusCard.classList.toggle('is-normal', !isOver && !isNear);

  if (isOver) {
    $('ss').textContent = 'Over';
    $('ss-sub').textContent = `+${m.over}% di atas kapasitas`;
  } else if (isNear) {
    $('ss').textContent = 'Hampir Penuh';
    $('ss-sub').textContent = 'Mendekati batas kapasitas';
  } else {
    $('ss').textContent = 'Normal';
    $('ss-sub').textContent = m.kap ? 'Sesuai kapasitas' : 'Menunggu data';
  }

  const meterFill = $('meter-fill');
  meterFill.style.width = Math.min(100, m.hp) + '%';
  meterFill.classList.toggle('is-over', isOver);
  meterFill.classList.toggle('is-warn', isNear);
  $('meter-ratio').textContent = `${fmt(m.tot)} / ${fmt(m.kap)} Orang (${m.hp}%)`;
  $('meter-bar-wrap').setAttribute('aria-valuenow', String(Math.min(100, m.hp)));

  // Composition bar in preview
  const tahPct = m.tot ? Math.round((m.tah / m.tot) * 100) : 0;
  const napPct = m.tot ? 100 - tahPct : 0;
  $('comp-tah').style.width = tahPct + '%';
  $('comp-nap').style.width = napPct + '%';
  $('comp-text').textContent = `${tahPct}% / ${napPct}%`;
  $('comp-tah-n').textContent = fmt(m.tah);
  $('comp-nap-n').textContent = fmt(m.nap);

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
  subPid.classList.toggle('is-match', m.tot > 0 && m.pidTot === m.tot);
  subPid.classList.toggle('is-mismatch', m.pidTot > 0 && m.pidTot !== m.tot);

  const helperPid = $('helper-pidana');
  if (m.tot === 0 && m.pidTot === 0) {
    helperPid.className = 'step-helper-bar';
    helperPid.innerHTML = '<span>Isi jumlah tahanan &amp; narapidana terlebih dahulu untuk mencocokkan total tindak pidana.</span>';
  } else if (m.pidTot === m.tot) {
    helperPid.className = 'step-helper-bar is-ok';
    helperPid.innerHTML = `<span><strong>Cocok!</strong> Total tindak pidana (${fmt(m.pidTot)}) sama dengan total penghuni (${fmt(m.tot)}).</span>`;
  } else {
    const diff = m.tot - m.pidTot;
    helperPid.className = 'step-helper-bar is-warn';
    helperPid.innerHTML = `<span>Selisih tindak pidana: <strong>${diff > 0 ? 'Kurang ' + fmt(diff) : 'Lebih ' + fmt(Math.abs(diff))} orang</strong> dari total penghuni (${fmt(m.tot)}).</span>`;
  }

  const subLain = $('subtotal-lainnya');
  subLain.hidden = false;
  subLain.textContent = `L + P: ${fmt(m.genderTot)} / ${fmt(m.tot)}`;
  subLain.classList.toggle('is-match', m.tot > 0 && m.genderTot === m.tot);
  subLain.classList.toggle('is-mismatch', m.genderTot > 0 && m.genderTot !== m.tot);

  const helperLain = $('helper-lainnya');
  if (m.tot === 0 && m.genderTot === 0) {
    helperLain.className = 'step-helper-bar';
    helperLain.innerHTML = '<span>Pastikan penjumlahan <strong>Laki-laki + Perempuan</strong> sama dengan total penghuni.</span>';
  } else if (m.genderTot === m.tot) {
    helperLain.className = 'step-helper-bar is-ok';
    helperLain.innerHTML = `<span><strong>Cocok!</strong> Laki-laki (${fmt(m.lk)}) + Perempuan (${fmt(m.pr)}) = ${fmt(m.genderTot)} Orang.</span>`;
  } else {
    const diff = m.tot - m.genderTot;
    helperLain.className = 'step-helper-bar is-warn';
    helperLain.innerHTML = `<span>Selisih jenis kelamin: <strong>${diff > 0 ? 'Kurang ' + fmt(diff) : 'Lebih ' + fmt(Math.abs(diff))} orang</strong> dari total penghuni (${fmt(m.tot)}).</span>`;
  }

  // Stepper tab status indicators
  const tabTotals = [m.kap || m.luar, m.tah, m.nap, m.pidTot, m.genderTot || n('wna') || n('res')];
  const issues = getValidations(m);
  const issueSteps = new Set(issues.map(it => it.stepIdx));

  steps.forEach((s, i) => {
    const btn = tabs.children[i];
    const numEl = btn.querySelector(`[data-tab-num="${i}"]`);
    const countEl = btn.querySelector(`[data-tab-count="${i}"]`);
    const filled = tabTotals[i] > 0;
    const hasIssue = issueSteps.has(i);
    btn.classList.toggle('is-filled', filled && !hasIssue);
    btn.classList.toggle('has-issue', hasIssue);
    numEl.textContent = filled && !hasIssue && i !== step ? '✓' : String(i + 1);
    const showBadge = i >= 1 && i <= 3 && tabTotals[i] > 0;
    countEl.hidden = !showBadge;
    if (showBadge) countEl.textContent = fmt(tabTotals[i]);
  });

  // Actionable warnings banner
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

  // Final step verification checklist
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
          : `Tindak pidana (${fmt(m.pidTot)}) belum cocok dengan penghuni (${fmt(m.tot)})`,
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

  // Keep lightbox image synced if open
  if (!$('preview-modal').hidden) {
    try {
      $('preview-modal-img').src = cv.toDataURL('image/jpeg', 0.85);
    } catch (e) {}
  }
}

document.addEventListener('click', e => {
  const jump = e.target.closest('[data-jump-step]');
  if (!jump) return;
  jumpToField(Number(jump.dataset.jumpStep), jump.dataset.jumpField);
});

// Download JPG handler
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
    showToast('Ekspor gambar terblokir CORS. Pastikan logo/bg.jpg mengizinkan akses atau jalankan lewat server.', 'error');
  }
}

['jpg', 'jpg-quick', 'jpg-modal'].forEach(id => {
  $(id).onclick = downloadJPG;
});

// Copy WhatsApp summary text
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
    showToast('Ringkasan siap ditempel ke WhatsApp!', 'success');
  } catch (e) {
    showToast('Gagal menyalin teks. Coba izinkan akses clipboard.', 'error');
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
    showToast('Pratinjau gambar resolusi penuh tidak dapat ditampilkan karena batas keamanan CORS gambar.', 'warn');
    return;
  }
  previewModal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closePreviewModal() {
  previewModal.hidden = true;
  document.body.style.overflow = '';
}

['preview-trigger', 'btn-zoom-preview', 'm-preview'].forEach(id => {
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

$('reset').onclick = openResetModal;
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

// Load sample demo data
$('btn-sample').onclick = () => {
  Object.entries(SAMPLE_DATA).forEach(([k, v]) => setFieldValue(k, v));
  persist();
  draw();
  showToast('Data contoh berhasil dimuat. Silakan lihat pratinjau!', 'success');
};

// Keyboard Escape to close modals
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

saveBtn.onclick = async () => {
  if (!SCRIPT_URL) {
    statusEl.className = 'status-msg is-error';
    statusEl.textContent = 'SCRIPT_URL di app.js belum diisi. Silakan masukkan URL Web App Apps Script Anda.';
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
};

// Init
show(0);
draw();

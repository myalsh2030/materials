// أطلس البنى المجهرية — micro-id · u5l7
//
// لماذا هذه المحاكاة؟ محطتا المعمل S6 (الفحص المجهري) وS13 (التشخيص الأعمى) تقومان
// على مهارة واحدة: أن ينظر المتدرب إلى حقل مجهري فيقرأ منه الأطوار ونسبة الكربون
// والمعالجة التي مرّت على القطعة. المهارة كانت بلا تمرين، فهذا هو تمرينها.
//
// البنية **تُولَّد إجرائيًا** ولا تُستورد صورة: خلايا فورونوي للحبيبات، وصفائح متناوبة
// للبيرلايت، وشبكة سمنتيت على الحدود، وإبر متقاطعة للمارتنسايت. ونِسَب المكوّنات تُحسب
// بقاعدة الرافعة من أرقام SPEC، والرسم يعكس المحسوب فعليًا: الحبيبات تُخصَّص للبيرلايت
// بمساحاتها حتى تبلغ الكسر المحسوب.
//
// الأداء: الحقل كله يُرسَم مرة واحدة على لوحة مُخبَّأة (offscreen) ويُعاد توليده فقط عند
// تغيّر العيّنة أو المكبّر أو الثيم أو المقاس — لا شكل واحد يُرسَم داخل حلقة الإطارات.
// ومنطق المهام كله في معالجات النقر، لا في حلقة الرسم ولا في مؤقّت مربوط بها.
import { SimKit, label, withAlpha } from './simkit.js';
import { el } from '../ui.js';

// ═══ أرقام SPEC القانونية — مصدر كل نسبة في هذا الملف ═══
const C_F = 0.022;   // أقصى ذوبان للكربون في الفرايت
const C_E = 0.77;    // اليوتكتويد
const C_A = 2.11;    // أقصى ذوبان في الأوستنيت (حدّ الصلب)
const C_C = 6.67;    // السمنتيت Fe₃C
const MARGIN = 0.05; // هامش قبول التقدير المعلَن

// قاعدة الرافعة: من %C إلى كسور المكوّنات المرئية تحت المجهر
function phases(c) {
  const raw = c <= C_E ? (c - C_F) / (C_E - C_F) : (C_C - c) / (C_C - C_E);
  const pearl = Math.min(1, Math.max(0, raw));
  return {
    pearl,                                   // البيرلايت
    freeFer: c <= C_E ? 1 - pearl : 0,       // الفرايت الحر (تحت يوتكتويدي)
    netCem: c > C_E ? 1 - pearl : 0,         // شبكة السمنتيت الثانوي (فوق يوتكتويدي)
    totFer: (C_C - c) / (C_C - C_F),         // إجمالي الفرايت (فرايت حر + فرايت البيرلايت)
  };
}

// حزمة الحالات المغلقة — مدى التوليد كله 0.15…1.10 %C (صلب، دون 2.11)
const CASES = [
  { t: 'ann',  lo: 0.15, hi: 0.62 },              // مخمَّر تحت يوتكتويدي: فرايت + جزر بيرلايت
  { t: 'ann',  lo: C_E,  hi: C_E, allP: true },   // حقل كله بيرلايت شرائحي
  { t: 'norm', lo: 0.25, hi: 0.60 },              // معادَل: بيرلايت أنعم وحبيبات أصغر
  { t: 'qch',  lo: 0.40, hi: 0.95 },              // مصلَّد غير مراجَع: إبر مارتنسايت
  { t: 'tmp',  lo: 0.45, hi: 1.00 },              // مصلَّد ومراجَع: مارتنسايت مستعدل
  { t: 'ann',  lo: 0.85, hi: 1.10 },              // فوق يوتكتويدي: بيرلايت + شبكة سمنتيت
];
const DIAG_OF = { ann: 'ann', norm: 'norm', qch: 'qch', tmp: 'tmp' };
const BEST_ACT = { ann: 'qt', norm: 'none', qch: 'temper', tmp: 'none' };

// ─────────── أدوات ───────────
const ltr = s => '⁦' + s + '⁩';           // عزل القيم اللاتينية داخل <text>
const pc = v => (v * 100).toFixed(1) + '%';

function rng32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// سطوع اللون — لاختيار أي لوني اللوحة يمثّل الطور الفاتح في الوضعين
function lum(col) {
  const s = String(col).trim();
  const m = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(s);
  let n;
  if (m) {
    const h = m[1].length === 3 ? m[1].replace(/./g, x => x + x) : m[1];
    n = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  } else n = (s.match(/[\d.]+/g) || [128, 128, 128]).map(Number);
  return (0.299 * n[0] + 0.587 * n[1] + 0.114 * n[2]) / 255;
}
// الفرايت فاتح والبيرلايت داكن في الوضعين — الألوان من kit.pal حصرًا
function tones(p) { return lum(p.text) >= lum(p.bg) ? { L: p.text, D: p.bg } : { L: p.bg, D: p.text }; }

// ─────────── هندسة الحبيبات: خلايا فورونوي بقصّ أنصاف المستويات ───────────
function clipHalf(poly, a, b) {
  const nx = b[0] - a[0], ny = b[1] - a[1];
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const dp = (p[0] - mx) * nx + (p[1] - my) * ny;
    const dq = (q[0] - mx) * nx + (q[1] - my) * ny;
    if (dp <= 0) out.push(p);
    if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) {
      const t = dp / (dp - dq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  }
  return out;
}
function areaOf(poly) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    s += p[0] * q[1] - q[0] * p[1];
  }
  return Math.abs(s) / 2;
}
const rectOf = poly => poly.reduce((r, [x, y]) =>
  [Math.min(r[0], x), Math.min(r[1], y), Math.max(r[2], x), Math.max(r[3], y)], [1e9, 1e9, -1e9, -1e9]);
function pathPoly(c, poly) {
  c.beginPath(); c.moveTo(poly[0][0], poly[0][1]);
  for (let i = 1; i < poly.length; i++) c.lineTo(poly[i][0], poly[i][1]);
  c.closePath();
}
// صفائح البيرلايت: خطوط متوازية داخل الحبيبة — تباعدها يدل على نعومة البيرلايت
function lamellae(c, poly, gap, col, ang) {
  const [x0, y0, x1, y1] = rectOf(poly);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const R = Math.hypot(x1 - x0, y1 - y0) / 2 + gap;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  c.save(); pathPoly(c, poly); c.clip();
  c.strokeStyle = col; c.lineWidth = gap * 0.46; c.lineCap = 'butt';
  c.beginPath();
  for (let t = -R; t <= R; t += gap) {
    c.moveTo(cx - ca * R - sa * t, cy - sa * R + ca * t);
    c.lineTo(cx + ca * R - sa * t, cy + sa * R + ca * t);
  }
  c.stroke(); c.restore();
}

// ─────────── توليد الحقل المجهري كاملًا على لوحة مُخبَّأة ───────────
function buildField(cv, w, h, s, zoom, T, dpr) {
  cv.width = Math.max(1, Math.round(w * dpr));
  cv.height = Math.max(1, Math.round(h * dpr));
  const c = cv.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const rnd = rng32(s.seed + zoom);
  const k = zoom === 400 ? 4 : 1;                 // معامل التكبير الهندسي
  c.fillStyle = T.L; c.fillRect(0, 0, w, h);      // أرضية مصقولة = الطور الفاتح

  if (s.t === 'qch' || s.t === 'tmp') {
    // مارتنسايت: إبر/صفائح متقاطعة بزوايا حادة — عددها محدود عمدًا
    const tempered = s.t === 'tmp';
    c.fillStyle = withAlpha(T.D, tempered ? 0.42 : 0.24);
    c.fillRect(0, 0, w, h);
    const angs = [-1.05, -0.52, 0.52, 1.05];
    c.lineCap = 'round';
    for (let i = zoom === 400 ? 70 : 130; i > 0; i--) {
      const x = rnd() * w, y = rnd() * h, len = (12 + rnd() * 44) * (k > 1 ? 2.4 : 1);
      const a = angs[(rnd() * 4) | 0] + (rnd() - 0.5) * 0.22;
      c.strokeStyle = withAlpha(T.D, (tempered ? 0.22 : 0.5) + rnd() * 0.35);
      c.lineWidth = (1.1 + rnd() * 2.4) * (k > 1 ? 2 : 1);
      c.beginPath();
      c.moveTo(x - Math.cos(a) * len / 2, y - Math.sin(a) * len / 2);
      c.lineTo(x + Math.cos(a) * len / 2, y + Math.sin(a) * len / 2);
      c.stroke();
    }
    c.fillStyle = withAlpha(T.D, 0.75);
    for (let i = tempered ? 90 : 0; i > 0; i--) {   // كربيدات دقيقة مترسّبة بالمراجعة
      c.beginPath();
      c.arc(rnd() * w, rnd() * h, (0.7 + rnd() * 1.3) * (k > 1 ? 2.2 : 1), 0, Math.PI * 2);
      c.fill();
    }
    return cv;
  }

  // حبيبات متعددة الأضلاع بحدود واضحة — عددها يتبع المعالجة لا ثابتًا: التبريد
  // البطيء داخل الفرن (مخمَّر) يمهل الحبيبات لتنمو فتُخشِّن، والتبريد في الهواء
  // (معادَل) يحبس النمو فتُنعِّم — نفس الفارق الذي يُنعّم به تباعد شرائح البيرلايت (gap تحت)
  const nBase = zoom === 400 ? 8 : 30;
  const n = Math.max(4, Math.round(nBase * (s.t === 'norm' ? 1.5 : 0.6)));
  const seeds = [];
  for (let i = 0; i < n; i++) seeds.push([(rnd() * 1.3 - 0.15) * w, (rnd() * 1.3 - 0.15) * h]);
  const rect = [[0, 0], [w, 0], [w, h], [0, h]];
  const cells = seeds.map(a => {
    let poly = rect;
    for (const b of seeds) { if (b !== a && poly.length >= 3) poly = clipHalf(poly, a, b); }
    return poly;
  }).filter(p => p.length >= 3);

  // تخصيص الحبيبات للبيرلايت بمساحاتها حتى تبلغ الكسر المحسوب بقاعدة الرافعة
  const areas = cells.map(areaOf);
  const total = areas.reduce((x, y) => x + y, 0) || 1;
  const target = s.ph.pearl * total;
  const order = cells.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {     // خلط فيشر-ييتس
    const j = (rnd() * (i + 1)) | 0;
    [order[i], order[j]] = [order[j], order[i]];
  }
  const isP = new Array(cells.length).fill(false);
  let cum = 0;
  for (const i of order) if (cum + areas[i] / 2 <= target) { isP[i] = true; cum += areas[i]; }
  const gap = (s.t === 'norm' ? 3.4 : 6) * k;      // معادَل ⇒ بيرلايت أنعم ⇒ خطوط أكثف
  cells.forEach((poly, i) => {
    if (isP[i]) {
      c.save(); pathPoly(c, poly); c.fillStyle = withAlpha(T.D, 0.16); c.fill(); c.restore();
      lamellae(c, poly, gap, withAlpha(T.D, 0.88), rnd() * Math.PI);
    }
    c.save(); pathPoly(c, poly);
    c.strokeStyle = withAlpha(T.D, 0.55); c.lineWidth = 1.2; c.stroke(); c.restore();
  });
  // شبكة السمنتيت الثانوي على حدود الحبيبات — سُمكها من الكسر المحسوب
  if (s.ph.netCem > 0) {
    c.save();
    c.strokeStyle = T.L; c.lineWidth = 1.4 + 26 * s.ph.netCem; c.lineJoin = 'round';
    cells.forEach(poly => { pathPoly(c, poly); c.stroke(); });
    c.restore();
  }
  return cv;
}

// ═════════════════════════════ التركيب ═════════════════════════════
export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.66 });
  const read = kit.readout();
  const done = new Set();
  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id); ctx.completeMission(id);
  };

  let zoom = 100, sNo = 0, sample = null, sIdx = -1;
  let reported = false, diagOk = false, lastKey = '';
  let flash = '', flashCol = null, flashTo = 0;
  const say = (t, ok) => { flash = t; flashCol = ok ? kit.pal.ok : kit.pal.bad; flashTo = performance.now() + 2800; };

  // صف اختيار مغلق ومعلَن — multi ⇒ تبديل متعدد، وإلا اختيار واحد (النشط ممتلئ لا باهت)
  function picker(title, opts, multi, onPick) {
    const set = new Set();
    const paint = () => btns.forEach((b, i) => { b.className = `btn sm ${set.has(opts[i].v) ? '' : 'secondary'}`; });
    const btns = opts.map(o => el('button', {
      class: 'btn sm secondary', html: o.h,
      onclick: () => {
        if (!multi) set.clear();
        set.has(o.v) ? set.delete(o.v) : set.add(o.v);
        paint(); onPick?.(o.v);
      },
    }));
    kit.controls.append(el('div', { class: 'sim-row', style: 'flex-wrap:wrap' }, el('label', {}, title), btns));
    return { set, reset() { set.clear(); paint(); } };
  }

  // ① تسمية الأطوار — فضاء إجابات مغلق ومعلَن
  const phRow = picker('١) الأطوار الظاهرة', [
    { v: 'fer', h: 'فرايت حرّ' }, { v: 'pearl', h: 'بيرلايت' },
    { v: 'cem', h: 'شبكة سمنتيت' }, { v: 'mart', h: 'مارتنسايت' },
  ], true);
  kit.buttons([{
    label: 'أبلغ الأطوار', cls: 'ghost',
    onclick: () => {
      const truth = sample.t === 'qch' || sample.t === 'tmp' ? ['mart']
        : sample.c > C_E ? ['pearl', 'cem']
          : sample.ph.freeFer > 0.02 ? ['fer', 'pearl'] : ['pearl'];
      const got = [...phRow.set];
      const ok = got.length === truth.length && truth.every(v => phRow.set.has(v));
      say(ok ? 'تسمية مطابقة للحقل ✓' : 'أعد النظر: عدد الأطوار في الحقل ' + ltr(String(truth.length)), ok);
    },
  }]);

  // ② تقدير نسبة الكربون — يبدأ من 0.00 ومدى التوليد 0.15…1.10 (الفرق فوق الهامش)
  const est = kit.slider({ label: '٢) تقديرك %C', min: 0, max: 1.4, step: 0.01, value: 0, unit: '%C', fmt: v => v.toFixed(2) });
  kit.buttons([{
    label: 'أبلغ التقدير', cls: 'ghost',
    onclick: () => {
      reported = true; lastKey = '';
      const d = Math.abs(est.value - sample.c);
      if (d > MARGIN) { say('خارج الهامش — قِس نسبة البيرلايت في الحقل ثم أعد التقدير', false); return; }
      complete('estimate-c-005');
      if (sample.full && Math.abs(est.value - C_E) < 0.005) complete('pearlite-077');
      say('داخل الهامش ✓ الفرق ' + ltr(d.toFixed(2)), true);
    },
  }]);

  // ③ التشخيص — قائمة مغلقة
  const diagRow = picker('٣) التشخيص', [
    { v: 'ann', h: 'مخمَّر' }, { v: 'norm', h: 'معادَل' },
    { v: 'qch', h: 'مصلَّد غير مراجَع' }, { v: 'tmp', h: 'مصلَّد ومراجَع' },
  ], false, v => {
    const truth = DIAG_OF[sample.t];
    diagOk = v === truth;
    if (!diagOk) { say('لا يطابق ما في الحقل — راجع شكل الأطوار وتباعد الشرائح', false); return; }
    say('تشخيص صحيح ✓', true);
    if (sample.t === 'qch') complete('id-martensite');
    if (sample.t === 'ann' && sample.c < C_E) complete('id-annealed');
  });

  // ④ القرار — قائمة مغلقة
  const actRow = picker('٤) القرار', [
    { v: 'temper', h: 'مراجعة' }, { v: 'qt', h: 'تصليد ثم مراجعة' },
    { v: 'anneal', h: 'تخمير' }, { v: 'none', h: 'لا إجراء' },
  ], false, v => {
    if (v === 'temper' && diagOk && sample.t === 'qch') {
      complete('decide-temper');
      return say('صحيح: المراجعة تخفض القصافة وتُبقي أكثر الصلادة', true);
    }
    const ok = v === BEST_ACT[sample.t];
    say(ok ? 'قرار مناسب لهذه البنية ✓' : 'أعد النظر: القرار يتبع التشخيص لا العكس', ok);
  });

  // العيّنة والمكبّر
  function setSample(i) {
    const k = CASES[i]; sIdx = i; sNo++;
    const c = k.lo === k.hi ? k.lo : Math.round((k.lo + Math.random() * (k.hi - k.lo)) * 100) / 100;
    sample = { t: k.t, c, full: !!k.allP, seed: (Math.random() * 1e9) | 0, ph: phases(c) };
    reported = false; diagOk = false; lastKey = '';
    phRow.reset(); diagRow.reset(); actRow.reset();
  }
  const zBtns = [];
  const paintZoom = () => zBtns.forEach((b, i) => { b.className = `btn sm ${[100, 400][i] === zoom ? '' : 'secondary'}`; });
  const nextBtn = el('button', {
    class: 'btn sm amber', html: 'عيّنة جديدة 🔬',
    onclick: () => { let j; do { j = (Math.random() * CASES.length) | 0; } while (j === sIdx); setSample(j); },
  });
  [100, 400].forEach(z => zBtns.push(el('button', {
    class: 'btn sm secondary', html: `مكبّر <span class="ltr">${z}×</span>`,
    onclick: () => { zoom = z; paintZoom(); lastKey = ''; },
  })));
  kit.controls.append(el('div', { class: 'sim-row', style: 'flex-wrap:wrap' }, nextBtn, zBtns));
  kit.controls.append(el('div', { class: 'small muted' , html:
    'اقرأ الحقل: أرضية فاتحة + جزر مخطّطة ⇒ فرايت وبيرلايت · شرائح متباعدة ⇒ تبريد بطيء (مخمَّر) · '
    + 'شرائح دقيقة وحبيبات أنعم ⇒ معادَل · إبر متقاطعة ⇒ مصلَّد · شبكة فاتحة على الحدود ⇒ سمنتيت ثانوي. '
    + 'كل العيّنات صلب دون <span class="ltr">2.11% C</span>، وهامش قبول التقدير <span class="ltr">±0.05% C</span>.' }));
  paintZoom(); setSample(0);

  // ─────────── حلقة الرسم (عرض خالص، بلا منطق مهام) ───────────
  const off = document.createElement('canvas');
  let fieldKey = '';
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  kit.loop((c) => {
    const { W, H } = kit, p = kit.pal, T = tones(p);
    c.fillStyle = p.bg; c.fillRect(0, 0, W, H);
    const fx = 14, fy = 30, fw = Math.max(40, W - 28), fh = Math.max(40, H - fy - 42);

    const key = [Math.round(fw), Math.round(fh), zoom, sample.seed, T.L, T.D].join('|');
    if (key !== fieldKey) { fieldKey = key; buildField(off, fw, fh, sample, zoom, T, dpr); }
    c.drawImage(off, fx, fy, fw, fh);
    c.save(); c.strokeStyle = p.line; c.lineWidth = 1.4; c.strokeRect(fx + 0.5, fy + 0.5, fw - 1, fh - 1); c.restore();

    label(c, `المكبّر ${ltr(zoom + '×')}`, fx + 4, 16, { size: 12.5, color: p.text2, align: 'left' });
    label(c, `عيّنة ${ltr('#' + sNo)}`, fx + fw - 4, 16, { size: 12.5, color: p.badge });

    // شريط المقياس — محسوب من أبعاد الحقل ومجال الرؤية
    const fovUm = zoom === 400 ? 225 : 900;
    const pxUm = fw / fovUm;
    const barUm = zoom === 400 ? 50 : 200;
    const bw = barUm * pxUm, bx = fx + 14, by = fy + fh - 14;
    c.fillStyle = withAlpha(T.L, 0.82); c.fillRect(bx - 7, by - 20, bw + 14, 27);
    c.fillStyle = T.D; c.fillRect(bx, by, bw, 4);
    label(c, ltr(barUm + ' µm'), bx + bw / 2, by - 8, { size: 11.5, color: T.D, align: 'center' });

    if (performance.now() < flashTo) {
      c.save(); c.fillStyle = withAlpha(p.bg, 0.86);
      c.fillRect(fx + fw * 0.08, fy + 8, fw * 0.84, 26); c.restore();
      label(c, flash, fx + fw / 2, fy + 21, { size: 13, color: flashCol, align: 'center', weight: 800 });
    }

    const key2 = `${sNo}|${zoom}|${est.value}|${reported}`;
    if (key2 !== lastKey) {
      lastKey = key2;
      const items = [
        { label: 'المكبّر', value: `${zoom}×`, color: p.text2 },
        { label: 'تقديرك', value: `${est.value.toFixed(2)}% C`, color: p.water },
      ];
      const hyp = sample.c > C_E;
      if (reported) items.push(
        { label: 'الحقيقية', value: `${sample.c.toFixed(2)}% C`, color: p.amber },
        { label: 'البيرلايت', value: pc(sample.ph.pearl), color: p.ok },
        { label: hyp ? 'شبكة سمنتيت' : 'فرايت حرّ', value: pc(hyp ? sample.ph.netCem : sample.ph.freeFer), color: p.badge });
      read.set(items);
    }
  });

  // kit.destroy يوقف الحلقة ويفكّ resize وIntersectionObserver واشتراك الثيم ويفرّغ الحاوية بأزرارها
  return {
    destroy() {
      kit.destroy();
      off.width = off.height = 0;      // تحرير ذاكرة اللوحة المُخبَّأة
      flashTo = 0; fieldKey = ''; sample = null;
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// protect — مختبر الوقاية ومعدل التآكل · u6l4
//
// معادلة واحدة تحكم كل شيء: CPR = 87.6·W/(ρ·A·t) (K=87.6 القانوني — D-03).
// الطرق الأربع كلها تُعاد صياغتها بالمعادلة نفسها فلا رقم يُكتب باليد:
//   · التغطية تُنقص الوزن الفعّال المتآكل بنسبة كفاءتها، وخدشها يُركّز الفقد
//     كله في مساحة ضئيلة (٥٪) فيقفز المعدل الموضعي — تُرسَم النقطتان معًا.
//   · الجلفنة: الزنك (ρ=7.14) أنشط من الحديد فيصير هو العيّنة المتآكلة بدل
//     الأنبوب؛ عمر الحماية = سُمك طلائه ÷ معدل تآكله محسوبًا بالمعادلة نفسها.
//   · الحماية الكاثودية: أنود المغنسيوم الذبيح (ρ=1.74) يتآكل بدل الأنبوب؛
//     كتلته تتحوّل حجمًا فسُمكًا (حجم÷مساحة) ثم عمرًا بالمعادلة ذاتها —
//     فيتحقّق فعليًا أن «العمر يتناسب مع كتلة الأنود».
//   · تعديل التصميم: يوسّع المساحة الفعّالة عند نقطة الارتطام فيخفّض التركّز.
// لا مؤقّت في هذا الملف: كل المهام حالات فورية تُفحص عند تغيّر منزلق أو زر،
// والحركة على اللوحة (تدفّق الجسيمات) تجميلية بحتة عبر dt في حلقة الرسم.
// ═══════════════════════════════════════════════════════════════════════════
import { SimKit, label, withAlpha } from './simkit.js';
import { el, shuffled } from '../ui.js';

const K = 87.6;                // ثابت CPR القانوني
const RHO_ZN = 7.14, RHO_MG = 1.74;   // كثافات مرجعية (g/cm³) — كالزئبق/الماء في مختبر الكثافة
const SCRATCH_FRAC = 0.05;     // الخدش يكشف 5% فقط من مساحة الطلاء
const DESIGN_K = 1.6;          // تعديل تصميم الكوع يوسّع المساحة الفعّالة عند الارتطام
const POOL = 32;               // جسيمات التآكل — أقل من 40 إلزامًا

const LTR = s => '⁦' + s + '⁩';
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const cpr = (w, rho, area, t) => K * w / (rho * area * t);
const yrs = (th, thMin, rate) => Math.max(0, th - thMin) / Math.max(rate, 1e-9);

function verdict(rate) {
  if (rate < 0.05) return { t: 'ممتاز', c: 'ok' };
  if (rate < 0.5) return { t: 'جيد', c: 'water' };
  if (rate < 1.5) return { t: 'ضعيف', c: 'amber' };
  return { t: 'خطر', c: 'bad' };
}

const GUARDS = [
  { id: 'coat', name: 'تغطية بدهان' },
  { id: 'galv', name: 'جلفنة' },
  { id: 'cp', name: 'حماية كاثودية بآنود مغنيسيوم' },
  { id: 'design', name: 'تعديل التصميم' },
];
const SCENARIOS = [
  { text: 'ماسورة صلب مدفونة تحت الأرض ترطبها التربة باستمرار', ok: 'cp' },
  // الجلفنة لا الدهان: الصاج المعرَّض للخدش والاحتكاك في العراء يفقد دهانه فينكشف الحديد،
  // أما الزنك فيبقى آنودًا يحمي ما انكشف. وهذا ما يقوله درس u6l4 نصًّا — والتعارض بين
  // المحاكاة والدرس رصده وكيل تأليف الحصة الرابعة عشرة.
  { text: 'صاج سقف معرَّض للأمطار، ويُخدش بالمناولة فينكشف الحديد', ok: 'galv' },
  { text: 'كوع تصريف يتآكل بارتطام تيار السائل عليه بزاوية حادة', ok: 'design' },
];

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// منزلق مصغّر يُبنى داخل حاوية مستقلة — لإتاحة إضافة/إزالة منزلقات كل طريقة وقاية
function mkSlider(parent, { label: lbl, min, max, step = 1, value, unit = '', fmt, oninput }) {
  const out = el('output');
  const input = el('input', { type: 'range', min, max, step, value });
  const show = v => { out.textContent = (fmt ? fmt(v) : v) + (unit ? ' ' + unit : ''); };
  input.addEventListener('input', () => { show(+input.value); oninput?.(+input.value); });
  show(value);
  parent.append(el('div', { class: 'sim-row' }, el('label', {}, lbl), input, out));
}

function methodStats(w, t, rho, area, th, thMin, coatEff, znThick, mgMass) {
  const rate0 = cpr(w, rho, area, t);
  const life0 = yrs(th, thMin, rate0);
  const coatRate = rate0 * (1 - coatEff / 100);
  const coatLife = yrs(th, thMin, coatRate);
  const scratchRate = cpr(w, rho, area * SCRATCH_FRAC, t);
  const scratchLife = yrs(th, thMin, scratchRate);
  const znRate = cpr(w, RHO_ZN, area, t);
  const znLife = znThick / znRate;
  // الزنك آنودٌ يتآكل أولًا؛ عمر القطعة المحمية = عمر طلاء الزنك ثم عمر الفولاذ نفسه بعده
  const galvLife = znLife + life0;
  const mgRate = cpr(w, RHO_MG, area, t);
  const mgThickMm = ((mgMass * 1000) / RHO_MG / area) * 10;   // كتلة→حجم→سُمك (مم)
  const cpLife = mgThickMm / mgRate;
  const designRate = cpr(w, rho, area * DESIGN_K, t);
  const designLife = yrs(th, thMin, designRate);
  return { rate0, life0, coatRate, coatLife, scratchRate, scratchLife, znRate, znLife, galvLife, mgRate, cpLife, designRate, designLife };
}

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.78 });
  const read = kit.readout();
  const done = new Set();
  let flash = 0;
  const complete = id => { if (done.has(id) || ctx.isMissionDone?.(id)) return; done.add(id); flash = 1; ctx.completeMission(id); };

  let msg = '', msgAt = 0, msgOk = true, lastKey = '';
  const say = (t, ok = true) => { msg = t; msgAt = performance.now(); msgOk = ok; };

  let guard = null;      // بلا اختيار افتراضيًا
  let scratch = false;
  let seen6 = false;
  let coatEff = 80, znThick = 0.08, mgMass = 5;

  // ── المنزلقات الأساسية: كلها مدخلات معادلة CPR ────────────────────────────
  const wS = kit.slider({ label: 'الوزن المفقود W', min: 50, max: 500, step: 10, value: 100, unit: 'mg', oninput: checkAll });
  const tS = kit.slider({ label: 'زمن التعرّض t', min: 50, max: 500, step: 10, value: 100, unit: 'h', oninput: checkAll });
  const rS = kit.slider({ label: 'الكثافة ρ', min: 2.00, max: 9.00, step: 0.01, value: 8.00, unit: 'g/cm³', fmt: v => v.toFixed(2), oninput: checkAll });
  const aS = kit.slider({
    label: 'المساحة المعرّضة A', min: 1, max: 12, step: 1, value: 8, unit: 'cm²',
    oninput: v => { if (v === 6) seen6 = true; if (v === 5 && seen6) complete('area-5-not-6'); checkAll(); },
  });
  const thS = kit.slider({ label: 'السُّمك الحالي', min: 4, max: 12, step: 0.5, value: 9, unit: 'mm', fmt: v => v.toFixed(1), oninput: checkAll });
  const tmS = kit.slider({ label: 'أقلّ سُمك مسموح', min: 2, max: 8, step: 0.5, value: 3, unit: 'mm', fmt: v => v.toFixed(1), oninput: checkAll });

  function checkAll() {
    const w = wS.value, t = tS.value, rho = rS.value, area = aS.value, th = thS.value, thMin = tmS.value;
    const rate = cpr(w, rho, area, t);
    if (near(w, 200) && near(t, 200) && near(rho, 7.87, 0.001) && near(area, 5)) complete('cpr-book-223');
    if (near(th, 5, 0.001) && near(thMin, 4, 0.001) && Math.abs(rate - 2.23) < 0.01) complete('life-045');
    if (rate >= 0.05 && rate <= 0.5) complete('rate-good');
  }

  // ── طرق الوقاية: زر لكل طريقة + منزلقها الخاص إن وُجد ─────────────────────
  const extraWrap = el('div', { class: 'sim-row', style: 'flex-wrap:wrap' });
  const guardBtns = kit.buttons([
    { label: 'بلا حماية', onclick: () => setGuard(null) },
    ...GUARDS.map(g => ({ label: g.name, onclick: () => setGuard(g.id) })),
  ]);
  kit.controls.append(extraWrap);
  const paintGuard = () => guardBtns.forEach((b, i) => {
    const id = i === 0 ? null : GUARDS[i - 1].id;
    b.className = `btn sm ${guard === id ? '' : 'secondary'}`;
  });
  function setGuard(id) { guard = id; scratch = false; paintGuard(); renderExtra(); }
  function renderExtra() {
    extraWrap.innerHTML = '';
    if (guard === 'coat') {
      mkSlider(extraWrap, { label: 'كفاءة الطلاء', min: 0, max: 99, step: 1, value: coatEff, unit: '%', oninput: v => { coatEff = v; } });
      const scBtn = el('button', {
        class: `btn sm ${scratch ? '' : 'secondary'}`,
        onclick: () => { scratch = !scratch; scBtn.className = `btn sm ${scratch ? '' : 'secondary'}`; },
      }, 'اخدش الطلاء');
      extraWrap.append(scBtn);
    } else if (guard === 'galv') {
      mkSlider(extraWrap, { label: 'سُمك طلاء الزنك', min: 0.02, max: 0.20, step: 0.01, value: znThick, unit: 'mm', fmt: v => v.toFixed(2), oninput: v => { znThick = v; } });
    } else if (guard === 'cp') {
      mkSlider(extraWrap, { label: 'كتلة الأنود الذبيح', min: 2, max: 20, step: 1, value: mgMass, unit: 'kg', oninput: v => { mgMass = v; } });
    }
  }
  paintGuard();

  // ── تدريب القرار (مهمة guard-three): ثلاث حالات متتابعة بلا خطأ ──────────
  let quizOrder = shuffled([0, 1, 2]), quizPos = 0, streak = 0;
  const quizText = el('div', { class: 'small muted' });
  const streakChip = el('span', { class: 'chip' });
  const quizBtnsWrap = el('div', { class: 'sim-row', style: 'flex-wrap:wrap' });
  function renderQuiz() {
    const sc = SCENARIOS[quizOrder[quizPos]];
    quizText.textContent = 'اختر طريقة الوقاية المناسبة لحالة: ' + sc.text;
    streakChip.innerHTML = 'متتابعة: <span class="ltr">' + streak + '/3</span>';
    quizBtnsWrap.innerHTML = '';
    GUARDS.forEach(g => quizBtnsWrap.append(el('button', {
      class: 'btn sm secondary',
      onclick: () => {
        if (g.id === sc.ok) { streak++; say('اختيار صحيح ✓'); if (streak >= 3) complete('guard-three'); }
        else { streak = 0; say('أعد النظر — هذه الحالة تحتاج طريقة أخرى', false); }
        quizPos++;
        if (quizPos >= quizOrder.length) { quizOrder = shuffled([0, 1, 2]); quizPos = 0; }
        renderQuiz();
      },
    }, g.name)));
  }
  kit.controls.append(el('div', { class: 'sim-row', style: 'align-items:center' }, el('b', {}, 'تدريب القرار'), streakChip));
  kit.controls.append(quizText, quizBtnsWrap);
  renderQuiz();

  // ── جسيمات التآكل: مسبح ثابت الحجم (< 40) يُعاد تدويره ───────────────────
  const parts = Array.from({ length: POOL }, () => ({ active: false, x: 0, y: 0, vx: 0, vy: 0, r: 0, life: 0, max: 1, src: 'pipe' }));
  let accPipe = 0, accScratch = 0, accAnode = 0;
  function spawn(src, x, y) {
    const p = parts.find(p => !p.active);
    if (!p) return;
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
    p.active = true; p.x = x; p.y = y; p.src = src;
    p.vx = Math.cos(ang) * (8 + Math.random() * 14); p.vy = Math.sin(ang) * (8 + Math.random() * 14);
    p.r = 1.3 + Math.random() * 1.6; p.life = 0; p.max = 0.7 + Math.random() * 0.7;
  }

  kit.loop((g, dt) => {
    const W = kit.W, H = kit.H, P = kit.pal;
    const w = wS.value, t = tS.value, rho = rS.value, area = aS.value, th = thS.value, thMin = tmS.value;
    const st = methodStats(w, t, rho, area, th, thMin, coatEff, znThick, mgMass);

    g.fillStyle = withAlpha(P.text, .03); g.fillRect(0, 0, W, H);

    // ═ الأنبوب المدفون ═
    const groundY = H * 0.16, pipeY = H * 0.24, pipeH = Math.max(24, H * 0.15);
    g.fillStyle = withAlpha(P.text, .06); g.fillRect(0, groundY, W, H - groundY);
    g.strokeStyle = withAlpha(P.text, .3); g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(0, groundY); g.lineTo(W, groundY); g.stroke();
    label(g, 'سطح الأرض', 6, groundY - 8, { size: 10, color: P.text2, align: 'left' });

    const px0 = W * 0.04, px1 = W * 0.46;
    g.fillStyle = withAlpha(P.text, .16); rr(g, px0, pipeY, px1 - px0, pipeH, pipeH * 0.28); g.fill();
    if (guard === 'coat') { g.fillStyle = withAlpha(P.water, .3); rr(g, px0, pipeY, px1 - px0, pipeH, pipeH * 0.28); g.fill(); }
    g.strokeStyle = withAlpha(P.text, .5); g.lineWidth = 1.6; rr(g, px0, pipeY, px1 - px0, pipeH, pipeH * 0.28); g.stroke();
    label(g, 'ماسورة فولاذ مدفونة', (px0 + px1) / 2, pipeY - 9, { size: 10.5, color: P.text2, align: 'center' });

    const scratchX = px0 + (px1 - px0) * 0.66, scratchY = pipeY + pipeH * 0.5;
    if (guard === 'coat' && scratch) { g.fillStyle = P.bad; g.beginPath(); g.arc(scratchX, scratchY, 4, 0, Math.PI * 2); g.fill(); }

    const anodeX = px1 + 18, anodeY = pipeY + pipeH / 2;
    let anodeRate = 0;
    if (guard === 'galv') {
      anodeRate = st.znRate;
      g.fillStyle = withAlpha(P.text2, .55); g.fillRect(anodeX - 7, pipeY, 14, pipeH);
      label(g, 'زنك', anodeX, pipeY - 8, { size: 10, color: P.text2, align: 'center' });
    } else if (guard === 'cp') {
      anodeRate = st.mgRate;
      g.fillStyle = withAlpha(P.badge, .55); g.fillRect(anodeX - 9, pipeY - 5, 18, pipeH + 10);
      label(g, 'مغنسيوم', anodeX, pipeY - 13, { size: 10, color: P.badge, align: 'center' });
    }

    let pipeRate = st.rate0, scratchRate = 0;
    if (guard === 'coat') { pipeRate = st.coatRate; scratchRate = scratch ? st.scratchRate : 0; }
    else if (guard === 'galv' || guard === 'cp') pipeRate = 0;
    else if (guard === 'design') pipeRate = st.designRate;

    accPipe += dt * clamp(pipeRate * 3.5, 0, 9);
    while (accPipe >= 1) { spawn('pipe', px0 + Math.random() * (px1 - px0), pipeY + Math.random() * pipeH); accPipe -= 1; }
    accScratch += dt * clamp(scratchRate * 0.5, 0, 9);
    while (accScratch >= 1) { spawn('scratch', scratchX, scratchY); accScratch -= 1; }
    accAnode += dt * clamp(anodeRate * 2, 0, 9);
    while (accAnode >= 1) { spawn('anode', anodeX, anodeY); accAnode -= 1; }

    parts.forEach(p => {
      if (!p.active) return;
      p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 16 * dt;
      if (p.life >= p.max) { p.active = false; return; }
      const a = 1 - p.life / p.max;
      g.fillStyle = withAlpha(p.src === 'anode' ? P.badge : p.src === 'scratch' ? P.bad : P.amber, a * .9);
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
    });

    // ═ شريط مقارنة عمر الطرق ═
    const bx0 = W * 0.56, bx1 = W - 8, by0 = 12;
    const bars = [
      { id: null, name: 'بلا حماية', v: st.life0 },
      { id: 'coat', name: 'تغطية', v: guard === 'coat' && scratch ? st.scratchLife : st.coatLife },
      { id: 'galv', name: 'جلفنة (زنك ثم فولاذ)', v: st.galvLife },
      { id: 'cp', name: 'كاثودية', v: st.cpLife },
      { id: 'design', name: 'تصميم', v: st.designLife },
    ];
    const rowH = Math.max(18, (H - by0 - 8) / bars.length);
    bars.forEach((b, i) => {
      const y = by0 + i * rowH, frac = Math.sqrt(clamp(b.v, 0, 40)) / Math.sqrt(40);
      g.fillStyle = withAlpha(P.text, .1); g.fillRect(bx0, y + 3, bx1 - bx0, rowH - 8);
      g.fillStyle = guard === b.id ? P.ok : withAlpha(P.water, .6);
      g.fillRect(bx0, y + 3, Math.max(2, (bx1 - bx0) * frac), rowH - 8);
      label(g, b.name, bx0 - 4, y + rowH / 2, { size: 9.5, color: P.text2, align: 'right' });
      // القيمة المعروضة الفعلية دومًا (المقياس البصري وحده محدود عند 40 لعدم تفجير طول الشريط)
      label(g, LTR(b.v.toFixed(2) + ' yr'), bx1 - 4, y + rowH / 2, { size: 9.5, color: P.text, align: 'left' });
    });

    // ═ حكم المعدل الحالي ═
    const v = verdict(st.rate0);
    label(g, 'المعدل ' + LTR(st.rate0.toFixed(2) + ' mm/yr') + ' — ' + v.t, W / 2, H - 16, { size: 12, color: P[v.c], align: 'center', weight: 800 });

    if (msg && performance.now() - msgAt < 3200)
      label(g, msg, W / 2, H - 32, { size: 11, color: msgOk ? P.ok : P.bad, align: 'center' });
    if (flash > 0) {
      g.strokeStyle = withAlpha(P.ok, flash * .8); g.lineWidth = 3; g.strokeRect(2, 2, W - 4, H - 4);
      flash = Math.max(0, flash - dt * 1.2);
    }

    const key = `${w}|${t}|${rho}|${area}|${th}|${thMin}|${guard}|${coatEff}|${znThick}|${mgMass}|${scratch}`;
    if (key !== lastKey) {
      lastKey = key;
      const diff56 = Math.abs(cpr(w, rho, 6, t) - cpr(w, rho, 5, t));
      const items = [
        { label: 'المعدل CPR', value: st.rate0.toFixed(2) + ' mm/yr', color: P.amber },
        { label: 'الحكم', value: v.t, color: P[v.c] },
        { label: 'العمر بلا حماية', value: (st.life0 >= 99 ? '+99' : st.life0.toFixed(2)) + ' سنة', color: P.water },
        { label: 'فرق A=6 وA=5', value: diff56.toFixed(3) + ' mm/yr', color: P.badge },
      ];
      if (guard === 'coat' && scratch) items.push({ label: 'المعدل الموضعي عند الخدش', value: st.scratchRate.toFixed(2) + ' mm/yr', color: P.bad });
      read.set(items);
    }
  });

  return { destroy() { kit.destroy(); } };
}

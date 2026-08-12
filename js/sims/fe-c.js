// مخطط الحديد-الكربون التفاعلي — u4l5 · sim: fe-c
//
// كل رقم هنا من «جدول الأرقام القانوني» (SPEC §7) حصرًا، والتصحيحات المقيَّدة في
// book-errors.json مطبَّقة في الشيفرة بلا استثناء:
//   T-10 → أقصى ذوبان الكربون في الأوستنيت 2.11 %C عند 1147°C (لا 2% عند 727°C).
//   T-11 → دلتا-فرايت δ بناؤه BCC (الحقيبة تقول FCC، والصواب BCC كالفرايت α).
//   T-12 → نسب قاعدة الرافعة تُعرَض مضروبةً في 100 (الحقيبة طبعتها كسورًا مع علامة %).
//   T-14 → سقف محور الكربون 6.67 %C عند Fe₃C (لا «65%»).
//   D-01 → تُعتمد أرقام الحقيبة 2.11 / 1147 لا أرقام المراجع الأخرى.
// ولا رقم نسبةٍ مكتوب باليد: كل النسب من قاعدة الرافعة المحسوبة أدناه.
import { SimKit, label, withAlpha } from './simkit.js';

// ── الأرقام القانونية ──
const CA = 0.022;    // أقصى ذوبان الكربون في الفرايت α
const CE = 0.77;     // اليوتكتويد
const TE = 727;      // خط A1 (اليوتكتويد)
const CG = 2.11;     // أقصى ذوبان الكربون في الأوستنيت γ = حدّ الصلب
const TEU = 1147;    // خط اليوتكتيك
const CEU = 4.30;    // اليوتكتيك
const CC = 6.67;     // السمنتيت Fe₃C — سقف محور الكربون
const TA3 = 912;     // α ⇄ γ في الحديد النقي
const TD = 1394;     // γ ⇄ δ
// مرساتُ رسمٍ فقط (لا تُعرَض للمتدرب رقمًا): انصهار الحديد النقي · انصهار Fe₃C · طرف δ
const TFE = 1538, TFC = 1227, CD = 0.09;
const TMIN = 400, TMAX = 1600, TSPAN = TMAX - TMIN;
const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

const lerp = (a, b, k) => a + (b - a) * k;
const LT = s => '⁦' + s + '⁩';             // عزل قيمة لاتينية داخل سياق RTL
const pc = v => LT(v.toFixed(1) + '%');
const near = (a, b, tol) => Math.abs(a - b) <= tol;

// ── حدود المخطط: تركيب الحدّ عند حرارة معطاة ──
const cAlphaMax = T => (T >= TE ? lerp(CA, 0, (T - TE) / (TA3 - TE)) : CA); // α/(α+γ) و α/(α+Fe₃C)
const cA3 = T => lerp(CE, 0, (T - TE) / (TA3 - TE));                        // γ/(α+γ)
const cAcm = T => lerp(CE, CG, (T - TE) / (TEU - TE));                      // γ/(γ+Fe₃C)
const cSol = T => lerp(CG, 0, (T - TEU) / (TFE - TEU));                     // خط التجمّد
const cLiq = T => lerp(CEU, 0, (T - TEU) / (TFE - TEU));                    // الانصهار الأيسر
const cLiqR = T => lerp(CEU, CC, (T - TEU) / (TFC - TEU));                  // الانصهار الأيمن

// طورٌ واحد
const one = (name, ar, key, pn) => ({ name, ar, key, tie: null, phases: [{ n: pn || name, w: 100 }] });
// طوران: قاعدة الرافعة محسوبةً — W(الطور عند c1) = (c2 − c) / (c2 − c1) × 100
function two(name, ar, key, n1, c1, n2, c2, c) {
  const w2 = (c - c1) / (c2 - c1) * 100;
  return { name, ar, key, tie: [c1, c2], phases: [{ n: n1, w: 100 - w2 }, { n: n2, w: w2 }] };
}

// الأطوار الموجودة عند (نسبة الكربون، الحرارة) ونسبها
function analyze(c, T) {
  // طرف المحور: المركّب Fe₃C وحده — لا خليط
  if (c >= CC && T <= TFC)
    return one('Fe₃C', `سمنتيت <span class="ltr">Fe₃C</span> — مركّب كيميائي صلادته وقصافته عاليتان`, 'cem', 'سمنتيت Fe₃C');
  // الخطّان اللاتغيّريان: تفاعل عند حرارة واحدة، وتُقرأ عندهما بنية ما تحتهما مباشرةً
  if (T === TE && c > CA)
    return two('خط A1', `خط اليوتكتويد <span class="ltr">A1</span> — الأوستنيت ⇦ بيرلايت (فرايت + سمنتيت)`, 'ac',
      'فرايت α', CA, 'سمنتيت Fe₃C', CC, c);
  if (T === TEU && c > CG)
    return two('خط اليوتكتيك', 'خط اليوتكتيك — السائل ⇦ أوستنيت + سمنتيت', 'gc',
      'أوستنيت γ', CG, 'سمنتيت Fe₃C', CC, c);
  if (T > TEU) {
    const cs = cSol(T), cl = cLiq(T);
    if (c <= cs) {
      return (T >= TD && c <= CD)
        ? one('δ', `دلتا-فرايت <span class="ltr">δ</span> — بناؤه <span class="ltr">BCC</span>`, 'd', 'دلتا-فرايت δ')
        : one('γ', `أوستنيت <span class="ltr">γ</span> — بناؤه <span class="ltr">FCC</span>`, 'g', 'أوستنيت γ');
    }
    if (c <= cl) return two('L + γ', 'سائل + أوستنيت', 'Lg', 'أوستنيت γ', cs, 'سائل L', cl, c);
    const cr = cLiqR(T);
    if (c <= cr) return one('L', `سائل <span class="ltr">L</span>`, 'L', 'سائل L');
    return two('L + Fe₃C', 'سائل + سمنتيت', 'Lc', 'سائل L', cr, 'سمنتيت Fe₃C', CC, c);
  }
  if (T >= TE) {
    if (T <= TA3 && c <= cAlphaMax(T)) return one('α', `فرايت <span class="ltr">α</span> — بناؤه <span class="ltr">BCC</span>`, 'a', 'فرايت α');
    if (T <= TA3 && c <= cA3(T))
      return two('α + γ', 'فرايت + أوستنيت', 'ag', 'فرايت α', cAlphaMax(T), 'أوستنيت γ', cA3(T), c);
    if (c <= cAcm(T)) return one('γ', `أوستنيت <span class="ltr">γ</span> — بناؤه <span class="ltr">FCC</span>`, 'g', 'أوستنيت γ');
    return two('γ + Fe₃C', 'أوستنيت + سمنتيت', 'gc', 'أوستنيت γ', cAcm(T), 'سمنتيت Fe₃C', CC, c);
  }
  if (c <= CA) return one('α', `فرايت <span class="ltr">α</span> — بناؤه <span class="ltr">BCC</span>`, 'a', 'فرايت α');
  return two('α + Fe₃C', 'فرايت + سمنتيت', 'ac', 'فرايت α', CA, 'سمنتيت Fe₃C', CC, c);
}

// البنية المجهرية عند حرارة الغرفة 25°C (مكوّنات لا أطوار) — بقاعدة الرافعة كذلك
function room(c) {
  let r;
  if (c <= CA) r = [{ n: 'فرايت', w: 100 }];
  else if (c < CE) r = [
    { n: 'فرايت أوّلي', w: (CE - c) / (CE - CA) * 100 },
    { n: 'بيرلايت', w: (c - CA) / (CE - CA) * 100 },
  ];
  else if (c <= CG) r = [
    { n: 'بيرلايت', w: (CC - c) / (CC - CE) * 100 },
    { n: 'سمنتيت ثانوي', w: (c - CE) / (CC - CE) * 100 },
  ];
  else return null; // حديد زهر — خارج نطاق الصلب
  return r.filter(x => x.w >= 0.05);
}

// ── المهام (المعرّفات من registry.js حرفيًا) ──
const MISSIONS = [
  { id: 'eutectoid-077', ok: (c, T) => near(c, CE, 0.005) && near(T, TE, 2),
    say: 'اليوتكتويد: تحت هذه النقطة يتحوّل الأوستنيت كله إلى <b>بيرلايت</b> — فرايت وسمنتيت شرائحيان.' },
  { id: 'austenite-211', ok: (c, T) => near(c, CG, 0.005) && near(T, TEU, 2),
    say: 'أقصى ذوبان للكربون في الأوستنيت <span class="ltr">2.11% C</span> عند <span class="ltr">1147°C</span> — وهو حدّ الصلب، وما فوقه حديد زهر.' },
  { id: 'ferrite-0022', ok: (c, T) => near(c, CA, 0.0005) && near(T, TE, 2),
    say: 'هذا أقصى ما يذوب من الكربون في الفرايت <span class="ltr">α</span> — ولذلك يظهر السمنتيت فيما زاد عنه.' },
  { id: 'cementite-667', ok: (c, T) => c >= CC - 0.005 && T <= TEU,
    say: 'أقصى يمين المحور: المركّب هنا هو السمنتيت <span class="ltr">Fe₃C</span> وحده — صلادة عالية وقصافة عالية.' },
  { id: 'eutectic-430', ok: (c, T) => near(c, CEU, 0.005) && near(T, TEU, 2),
    say: 'اليوتكتيك: سائل ⇦ أوستنيت + سمنتيت عند <span class="ltr">1147°C</span>. أما اليوتكتويد فتحوّل صلبٍ إلى صلب عند خط <span class="ltr">A1</span>.' },
];

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.68 });
  const read = kit.readout();
  const off = document.createElement('canvas');
  const done = new Set();
  let lastW = 0, lastH = 0, palRef = null, lastKey = '', pulse = 0, msg = '';

  // هندسة اللوحة — البرهان الحسابي لحصر مناطق النقر داخل [0..W]×[0..H]:
  //   X(c) = 46 + (c/6.67)·(W−62) ⇒ لكل c في [0, 6.67]:  46 ≤ X ≤ W−16  ⊂ [0, W]
  //   Y(T) = 16 + ((1600−T)/1200)·(H−50) ⇒ لكل T في [400, 1600]: 16 ≤ Y ≤ H−34 ⊂ [0, H]
  //   وبنسبة ratio = 0.68 فإن H = 0.68·W، وأصغر عرض عملي W = 280 يعطي H = 190
  //   ⇒ PW = 218 > 0 و PH = 140 > 0، فكل نقطة من المخطط قابلة للنقر وداخل اللوحة.
  const geo = () => ({ PX: 46, PY: 16, PW: kit.W - 62, PH: kit.H - 50 });

  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return false;
    done.add(id); pulse = 1; ctx.completeMission(id); return true;
  };

  // ── التحكمات ──
  const cSl = kit.slider({ label: 'نسبة الكربون', min: 0, max: CC, step: 0.001, value: 1.600, unit: '%C', fmt: v => v.toFixed(3) });
  const tSl = kit.slider({ label: 'درجة الحرارة', min: TMIN, max: TMAX, step: 1, value: 1500, unit: '°C' });
  kit.buttons([[CA, '0.022'], [CE, '0.77'], [CG, '2.11'], [CEU, '4.30'], [CC, '6.67']]
    .map(([v, t]) => ({ label: t + '% C', onclick: () => cSl.set(v) })));
  kit.buttons([
    { label: 'خط A1 · 727°C', onclick: () => tSl.set(TE) },
    { label: 'خط اليوتكتيك · 1147°C', onclick: () => tSl.set(TEU) },
  ]);
  const [btn] = kit.buttons([{ label: '📋 أبلغ القراءة', cls: 'secondary', onclick: () => report() }]);

  const info = document.createElement('div');
  info.className = 'small';
  const flash = document.createElement('div');
  flash.className = 'small';
  kit.controls.append(info, flash);

  // ── منطق المهام: مؤقّت مستقل عن حلقة الرسم، وdwell بطوابع performance.now() ──
  const DWELL = 700;
  let holdId = '', holdAt = 0, ready = false, btnKey = '';
  const matchId = () => {
    const c = cSl.value, T = tSl.value;
    const m = MISSIONS.find(x => x.ok(c, T));
    return m ? m.id : '';
  };
  const timer = setInterval(() => {
    const id = matchId(), now = performance.now();
    if (id !== holdId) { holdId = id; holdAt = now; }
    ready = !!id && (now - holdAt) >= DWELL && !(done.has(id) || ctx.isMissionDone?.(id));
    const key = ready ? '1' : (id ? '2' : '0');
    if (key !== btnKey) {
      btnKey = key;
      btn.textContent = ready ? '📋 أبلغ القراءة الآن' : '📋 أبلغ القراءة';
      btn.className = 'btn sm ' + (ready ? '' : 'secondary');
    }
  }, 140);

  function report() {
    const id = matchId();
    if (!id) { msg = 'ثبّت النقطة على إحدى العلامات الخمس على محور الكربون ثم أبلغ القراءة.'; return; }
    if (!ready && !(done.has(id) || ctx.isMissionDone?.(id))) {
      msg = 'أبقِ النقطة ثابتة على العلامة لحظةً واقرأ الأطوار، ثم أبلغ.'; return;
    }
    msg = (complete(id) ? '✅ ' : '') + MISSIONS.find(x => x.id === id).say;
  }

  // ── النقر على المخطط: كل منطقة قابلة للنقر، مع جذب لطيف نحو العلامات القانونية ──
  const onDown = e => {
    const { PX, PY, PW, PH } = geo();
    if (PW <= 0 || PH <= 0) return;
    const r = kit.canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (kit.W / r.width);
    const y = (e.clientY - r.top) * (kit.H / r.height);
    if (x < PX || x > PX + PW || y < PY || y > PY + PH) return;
    let c = (x - PX) / PW * CC, T = TMAX - (y - PY) / PH * TSPAN;
    for (const k of [CA, CE, CG, CEU, CC]) if (Math.abs(c - k) < 0.08) c = k;
    for (const k of [TE, TEU]) if (Math.abs(T - k) < 14) T = k;
    cSl.set(Math.min(CC, Math.max(0, +c.toFixed(3))));
    tSl.set(Math.min(TMAX, Math.max(TMIN, Math.round(T))));
  };
  kit.canvas.addEventListener('pointerdown', onDown);

  // ── الخلفية الثابتة: مناطق الأطوار والحدود والمحاور (تُبنى عند تغيّر المقاس أو الثيم) ──
  function build() {
    const W = kit.W, H = kit.H;
    const { PX, PY, PW, PH } = geo();
    if (PW < 60 || PH < 60) return;
    const k = dpr();
    off.width = Math.round(W * k); off.height = Math.round(H * k);
    const o = off.getContext('2d');
    o.setTransform(k, 0, 0, k, 0, 0);
    const p = kit.pal;
    const X = c => PX + c / CC * PW, Y = T => PY + (TMAX - T) / TSPAN * PH;
    o.fillStyle = p.bg; o.fillRect(0, 0, W, H);
    const F = {
      L: withAlpha(p.water, .34), Lg: withAlpha(p.water, .17), Lc: withAlpha(p.water2, .20),
      d: withAlpha(p.badge, .38), g: withAlpha(p.amber, .24), a: withAlpha(p.ok, .38),
      ag: withAlpha(p.ok, .16), gc: withAlpha(p.amber, .12), ac: withAlpha(p.badge, .14),
      cem: withAlpha(p.text, .30),
    };
    for (let x = 0; x < PW; x += 3) {
      for (let y = 0; y < PH; y += 3) {
        const c = (x + 1.5) / PW * CC, T = TMAX - (y + 1.5) / PH * TSPAN;
        o.fillStyle = F[analyze(c, T).key];
        o.fillRect(PX + x, PY + y, 3, 3);
      }
    }
    // الخطان اللاتغيّريان + فاصل الصلب عن الزهر
    o.save();
    o.strokeStyle = p.text; o.lineWidth = 1.7; o.lineCap = 'round';
    o.beginPath(); o.moveTo(X(0), Y(TE)); o.lineTo(X(CC), Y(TE)); o.stroke();
    o.beginPath(); o.moveTo(X(CG), Y(TEU)); o.lineTo(X(CC), Y(TEU)); o.stroke();
    o.setLineDash([5, 4]); o.lineWidth = 1.2; o.strokeStyle = withAlpha(p.text, .55);
    o.beginPath(); o.moveTo(X(CG), Y(TMIN)); o.lineTo(X(CG), Y(TEU)); o.stroke();
    o.restore();
    // إطار اللوحة
    o.strokeStyle = p.line; o.lineWidth = 1;
    o.strokeRect(PX + .5, PY + .5, PW, PH);
    // تدريج المحاور
    for (const T of [TMIN, 600, TE, 900, TEU, 1400, TMAX]) {
      const y = Y(T);
      o.strokeStyle = withAlpha(p.text, .28);
      o.beginPath(); o.moveTo(PX - 4, y); o.lineTo(PX, y); o.stroke();
      label(o, LT(String(T)), PX - 7, y, { size: 10.5, color: p.text2, align: 'right', weight: 700 });
    }
    for (const c of [0, CE, CG, CEU, CC]) {
      const x = X(c);
      o.strokeStyle = withAlpha(p.text, .28);
      o.beginPath(); o.moveTo(x, PY + PH); o.lineTo(x, PY + PH + 4); o.stroke();
      label(o, LT(c === 0 ? '0' : c.toFixed(2)), x, PY + PH + 12, { size: 10.5, color: p.text2, align: 'center' });
    }
    label(o, 'الحرارة ' + LT('°C'), PX - 7, PY - 6, { size: 10.5, color: p.text2, align: 'right' });
    label(o, 'نسبة الكربون ' + LT('%C'), PX + PW, PY + PH + 25, { size: 11, color: p.text2, align: 'right' });
    label(o, 'صلب', X(CG / 2), PY + PH + 25, { size: 11, color: p.text2, align: 'center' });
    label(o, 'حديد زهر', X((CG + CC) / 2), PY + PH + 25, { size: 11, color: p.text2, align: 'center' });
    // وسوم المناطق
    const tag = (t, c, T, col, sz) =>
      label(o, t, X(c), Y(T), { size: sz || 12, color: col, align: 'center', weight: 800 });
    tag('سائل L', 3.0, 1470, p.text);
    tag('L + γ', 1.9, 1300, p.text);
    tag('L + Fe₃C', 5.7, 1190, p.text, 11);
    tag('γ', 1.0, 1010, p.text, 15);
    tag('γ + Fe₃C', 3.6, 950, p.text);
    tag('α + Fe₃C', 3.6, 560, p.text);
    label(o, 'α + γ', X(0.05), Y(795), { size: 10.5, color: p.text, align: 'left', weight: 800 });
    // δ و α شريطان ضيقان: وسم خارجي بخط دلالة
    o.strokeStyle = withAlpha(p.text, .5); o.lineWidth = 1;
    o.beginPath(); o.moveTo(X(0.05), Y(1450)); o.lineTo(X(0.62), Y(1470)); o.stroke();
    label(o, LT('δ') + ' (BCC)', X(0.66), Y(1470), { size: 10.5, color: p.text, align: 'left', weight: 800 });
    o.beginPath(); o.moveTo(X(0.011), Y(600)); o.lineTo(X(0.55), Y(620)); o.stroke();
    label(o, LT('α') + ' (BCC)', X(0.60), Y(620), { size: 10.5, color: p.text, align: 'left', weight: 800 });
    // العلامات الخمس
    const mark = (c, T, t) => {
      o.save();
      o.strokeStyle = p.badge; o.lineWidth = 1.8;
      o.beginPath(); o.arc(X(c), Y(T), 4.5, 0, Math.PI * 2); o.stroke();
      o.restore();
      label(o, t, X(c), Y(T) - 12, { size: 10, color: p.badge, align: 'center', weight: 800 });
    };
    mark(CA, TE, LT('0.022'));
    mark(CE, TE, LT('E'));
    mark(CG, TEU, LT('2.11'));
    mark(CEU, TEU, LT('F'));
    mark(CC, TE, LT('Fe₃C'));
  }

  // ── حلقة الرسم: عرض فقط، بلا منطق مهام ──
  kit.loop((o, dt) => {
    const W = kit.W, H = kit.H;
    if (W !== lastW || H !== lastH || palRef !== kit.pal) {
      lastW = W; lastH = H; palRef = kit.pal; build();
    }
    const { PX, PY, PW, PH } = geo();
    if (PW < 60 || PH < 60) return;
    o.drawImage(off, 0, 0, W, H);
    const p = kit.pal;
    const X = c => PX + c / CC * PW, Y = T => PY + (TMAX - T) / TSPAN * PH;
    const c = cSl.value, T = tSl.value, r = analyze(c, T);
    const px = X(c), py = Y(T);
    const clamp = x => Math.min(PX + PW - 26, Math.max(PX + 26, x));
    // خطا الإسقاط على المحورين
    o.save();
    o.setLineDash([3, 3]); o.lineWidth = 1; o.strokeStyle = withAlpha(p.text, .5);
    o.beginPath();
    o.moveTo(PX, py); o.lineTo(px, py);
    o.moveTo(px, py); o.lineTo(px, PY + PH);
    o.stroke();
    o.restore();
    // خط الرافعة الأفقي بين تركيبَي الطورين
    if (r.tie) {
      const x1 = X(r.tie[0]), x2 = X(r.tie[1]);
      o.save();
      o.strokeStyle = p.amber; o.lineWidth = 2.2; o.lineCap = 'round';
      o.beginPath(); o.moveTo(x1, py); o.lineTo(x2, py); o.stroke();
      for (const x of [x1, x2]) { o.beginPath(); o.moveTo(x, py - 6); o.lineTo(x, py + 6); o.stroke(); }
      o.restore();
      label(o, r.phases[0].n, clamp(x1), py - 26, { size: 11, color: p.ok, align: 'center' });
      label(o, pc(r.phases[0].w), clamp(x1), py - 13, { size: 12.5, color: p.ok, align: 'center', weight: 800 });
      label(o, r.phases[1].n, clamp(x2), py + 16, { size: 11, color: p.water, align: 'center' });
      label(o, pc(r.phases[1].w), clamp(x2), py + 29, { size: 12.5, color: p.water, align: 'center', weight: 800 });
    }
    // النقطة الحالية
    if (pulse > 0) {
      o.save();
      o.strokeStyle = withAlpha(p.ok, pulse * .8); o.lineWidth = 3;
      o.beginPath(); o.arc(px, py, 6 + (1 - pulse) * 18, 0, Math.PI * 2); o.stroke();
      o.restore();
      pulse = Math.max(0, pulse - dt * 1.2);
    }
    o.save();
    o.fillStyle = p.bad; o.strokeStyle = p.text; o.lineWidth = 1.6;
    o.beginPath(); o.arc(px, py, 5.5, 0, Math.PI * 2); o.fill(); o.stroke();
    o.restore();
    label(o, r.name, PX + PW - 6, PY + 12, { size: 15, color: p.text, align: 'right', weight: 800 });

    // ── القراءات الحية ──
    const key = `${c}|${T}`;
    if (key !== lastKey) {
      lastKey = key;
      const items = [{ label: 'المنطقة', value: LT(r.name), color: p.amber }];
      for (const ph of r.phases) items.push({ label: ph.n, value: pc(ph.w) });
      read.set(items);
      const rm = room(c);
      let h = `<b>${r.ar}</b> عند <span class="ltr">${c.toFixed(3)}% C</span> و<span class="ltr">${T}°C</span>`;
      if (r.tie) {
        h += ` — قاعدة الرافعة بين <span class="ltr">${r.tie[0].toFixed(3)}% C</span>`
           + ` و<span class="ltr">${r.tie[1].toFixed(2)}% C</span>`;
      }
      h += rm
        ? `<br><b>البنية عند حرارة الغرفة <span class="ltr">25°C</span>:</b> `
          + rm.map(x => `${x.n} <span class="ltr">${x.w.toFixed(1)}%</span>`).join(' + ')
        : `<br>حديد زهر: التركيبة فوق <span class="ltr">2.11% C</span> — خارج نطاق الصلب.`;
      info.innerHTML = h;
    }
    if (flash.dataset.m !== msg) {
      flash.dataset.m = msg;
      flash.innerHTML = msg;
      flash.style.color = msg.startsWith('✅') ? p.ok : p.text2;
    }
  });

  return {
    destroy() {
      clearInterval(timer);
      kit.canvas.removeEventListener('pointerdown', onDown);
      info.remove();
      flash.remove();
      kit.destroy();
    },
  };
}

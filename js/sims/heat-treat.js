// ═══════════════════════════════════════════════════════════════════════════
// heat-treat — الفرن الافتراضي · u5l2 (التخمير) + u5l5 (التصليد)
//
// محرّك واحد يولّد كل رقم: الخطوط الحرجة ← بلوغ الأوسْتَنة ← البنية ← الصلادة.
// لا جدول صلادة مكتوب باليد، ولا رقم مثبَّت في نص.
// سقف الظهور (SPEC §7): معامل الزمن-الحرارة يعمل داخل الشيفرة لتوليد صلادة
// المراجعة، ولا يظهر للمتدرب اسمه ولا صيغته ولا أي لوغاريتم — المعروض: حرارة،
// زمن، بنية، صلادة.
// فصل الدرسين: مهام `ann-` تشترط «داخل الفرن»، ومهام `qch-` تشترط «ماء» أو
// «زيت» — شرطان متنافيان فلا تُنجَز مهمة درسٍ من الآخر.
// ═══════════════════════════════════════════════════════════════════════════
import { SimKit, label, withAlpha } from './simkit.js';

// ── الأرقام القانونية (SPEC §7) ──────────────────────────────────────────
const A1 = 727;          // الخط الحرج السفلي — ثابت
const T_FE = 912;        // تحوّل الحديد النقي
const EUT = 0.77;        // اليوتكتويد
const ACM_C = 2.11, ACM_T = 1147;

const LTR = s => '⁦' + s + '⁩';               // عزل القيم اللاتينية
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const a3 = c => (c >= EUT ? A1 : T_FE - (T_FE - A1) * (c / EUT));
const acm = c => (c <= EUT ? A1 : A1 + (ACM_T - A1) * ((c - EUT) / (ACM_C - EUT)));
const austT = c => (c < EUT ? a3(c) : A1);              // عتبة الأوسْتَنة
const recT = c => (c >= EUT ? 780 : Math.round((a3(c) + 50) / 5) * 5);
const soakReq = mm => (30 * mm) / 25;                   // قاعدة الحقيبة (L-07)
const hAnn = c => 3 + 27 * c;                           // بيرلايت خشن مخمَّر
const hMar = c => 68 - 60.06 * Math.exp(-4.482 * c);    // مارتنسايت تام

// أوساط التبريد: fm = نصيب المارتنسايت · fine = نعومة البيرلايت · tau = ثابت زمني (د)
const MEDIA = [
  { id: 'furnace', name: 'داخل الفرن', fm: 0.00, fine: 0.00, tau: 90 },
  { id: 'air', name: 'هواء ساكن', fm: 0.10, fine: 0.55, tau: 12 },
  { id: 'oil', name: 'زيت', fm: 0.45, fine: 0.80, tau: 1.2 },
  { id: 'water', name: 'ماء', fm: 0.88, fine: 0.95, tau: 0.4 },
  { id: 'brine', name: 'محلول ملحي', fm: 1.00, fine: 1.00, tau: 0.28 },
];

const rng = seed => { let a = seed >>> 0; return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296); };

function structName(c, m, fA) {
  const part = fA < 0.985 ? ' + فرايت لم يتحوّل' : '';
  if (m.fm >= 0.85) return 'مارتنسايت إبري' + part;
  if (m.fm >= 0.30) return 'بنية وسطية: مارتنسايت + بيرلايت ناعم' + part;
  if (m.fine >= 0.30) return (c < EUT ? 'فرايت + بيرلايت ناعم' : 'بيرلايت ناعم + سمنتيت') + part;
  if (c < EUT - 0.01) return 'فرايت + بيرلايت خشن' + part;
  return (c > EUT + 0.01 ? 'بيرلايت خشن + سمنتيت شبكي' : 'بيرلايت خشن') + part;
}

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.66 });
  const read = kit.readout();

  const done = new Set();
  let flash = 0, msg = '', msgAt = 0, lastKey = '';
  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id); flash = 1; ctx.completeMission(id);
  };
  const say = t => { msg = t; msgAt = performance.now(); };

  // ── حالة العيّنة ────────────────────────────────────────────────────────
  let sample, lastRun = null;
  const rec = { water: null, oil: null };   // آخر دورة بكل وسط (للمقارنة)
  const fresh = () => {
    sample = { fm: 0, fine: 0, cold: true, name: 'حبيبات مشوَّهة — مشكَّلة على البارد', hrc: hAnn(cS.value) + 12 };
    lastRun = null;
  };

  // ── التحكمات ───────────────────────────────────────────────────────────
  const cS = kit.slider({
    label: 'نسبة الكربون', min: 0.10, max: 1.40, step: 0.01, value: 0.20, unit: '%C',
    fmt: v => v.toFixed(2), oninput: () => { fresh(); cyc = null; },
  });
  const tS = kit.slider({ label: 'حرارة الفرن', min: 400, max: 1000, step: 5, value: 500, unit: '°C' });
  const thS = kit.slider({ label: 'سُمك القطعة', min: 5, max: 60, step: 5, value: 10, unit: 'mm' });
  const skS = kit.slider({ label: 'زمن الإبقاء', min: 0, max: 90, step: 1, value: 0, unit: 'دقيقة' });

  let mi = 1;                                     // الافتراضي: هواء ساكن
  const mBtns = kit.buttons(MEDIA.map((m, i) => ({
    label: m.name, onclick: () => { mi = i; paint(); },
  })));
  const paint = () => mBtns.forEach((b, i) => { b.className = `btn sm ${i === mi ? '' : 'secondary'}`; });

  // ── الدورة: مؤقّت مستقل عن حلقة الرسم بطوابع performance.now ────────────
  let cyc = null;
  const DUR = 2800;
  const timer = setInterval(() => {
    if (!cyc || cyc.over) return;
    cyc.p = clamp((performance.now() - cyc.t0) / DUR, 0, 1);
    if (cyc.p >= 1) { cyc.over = true; finish(); }
  }, 60);

  function simulate() {
    const c = cS.value, T = tS.value, m = MEDIA[mi];
    const tA = austT(c);
    const fA = T >= tA ? 1 : (T > A1 && c < EUT ? (T - A1) / (tA - A1) : 0);
    const req = soakReq(thS.value);
    const ratio = req > 0 ? clamp(skS.value / req, 0, 1) : 1;
    const back = 0.25 * (1 - ratio);              // إبقاء ناقص ⇒ رجوع نحو الحالة السابقة
    const before = sample.hrc;
    let hrc, name, fm = sample.fm, fine = sample.fine, cold = sample.cold, kind;

    if (fA <= 0) {
      if (sample.fm >= 0.30 && T >= 400 && T < A1) {
        // مراجعة: معامل الزمن-الحرارة داخلي فقط — لا يُعرض للمتدرب
        const hours = Math.max(skS.value, 1) / 60;
        const idx = (T + 273) * (20 + Math.log10(hours));
        const keep = clamp(1 - (idx - 8460) / 19500, 0, 1);
        const floor = hAnn(c);
        hrc = floor + (before - floor) * keep;
        name = 'مارتنسايت مراجَع'; kind = 'temper';
      } else {
        hrc = before; name = sample.name; kind = 'none';
      }
    } else {
      fm = m.fm * fA; fine = m.fine; cold = false;
      const hp = hAnn(c) * (1 + 0.45 * m.fine);
      const ideal = fA * (m.fm * hMar(c) + (1 - m.fm) * hp) + (1 - fA) * hAnn(c);
      hrc = ideal + (before - ideal) * back;
      name = structName(c, m, fA); kind = 'transform';
    }
    // thick/soak تُلتقط هنا (لحظة بدء الدورة) لا في finish() — كي لا يُحكَم على دورة
    // بمنزلقين حرّكهما المتدرب أثناء التشغيل بعد بدئها
    return { c, T, m, fA, req, ratio, before, hrc, name, fm, fine, cold, kind, thick: thS.value, soak: skS.value };
  }

  function finish() {
    const r = cyc.res;
    sample = { fm: r.fm, fine: r.fine, cold: r.cold, name: r.name, hrc: r.hrc };
    lastRun = r;
    if (r.m.id === 'water' || r.m.id === 'oil') rec[r.m.id] = r;

    const ann = r.m.id === 'furnace';                       // شرط درس التخمير
    if (ann && Math.abs(r.c - 1.10) <= 0.005 && r.T === 780) complete('ann-furnace-780');
    if (ann && r.thick === 40 && r.soak === 48) complete('ann-soak-48');
    // شرط درس التصليد: ماء أو زيت — متنافٍ مع شرط التخمير أعلاه
    if (r.m.id === 'water' && Math.abs(r.c - 1.20) <= 0.005 && r.T === 800 && r.fm >= 0.5)
      complete('qch-water-120');

    if (r.kind === 'none') say('لم تبلغ الحرارة الخط الحرج ⇒ لا تحوّل: البنية كما هي مهما بُرِّدت');
    else if (r.ratio < 1) say('الإبقاء دون ناتج القاعدة — لم تتشرّب الحرارة كامل المقطع');
    else say('اكتملت الدورة: اقرأ البنية والصلادة على يسار اللوحة');
  }

  // ── الأزرار ────────────────────────────────────────────────────────────
  kit.buttons([
    {
      label: '▶ شغّل الدورة', onclick: () => {
        cyc = { t0: performance.now(), p: 0, over: false, res: simulate() };
      },
    },
    {
      label: '📋 أبلغ القراءة', cls: 'ghost', onclick: () => {
        if (!lastRun) return say('شغّل دورة أولًا ثم أبلغ القراءة');
        const b = lastRun.before.toFixed(0), a = lastRun.hrc.toFixed(0);
        say(`الصلادة قبل ${LTR(b + ' HRC')} ← بعد ${LTR(a + ' HRC')}`);
        if (lastRun.m.id === 'furnace' && Math.abs(lastRun.c - 0.45) <= 0.005 && lastRun.hrc < lastRun.before - 0.5)
          complete('ann-soften-045');
      },
    },
    {
      label: '⚖ قارن الماء والزيت', cls: 'ghost', onclick: () => {
        const w = rec.water, o = rec.oil;
        if (!w || !o) return say('شغّل الدورة بالماء ثم أعدها بالزيت، ثم قارن');
        if (Math.abs(w.c - o.c) > 0.005 || w.T !== o.T) return say('اضبط الدورتين على نسبة الكربون والحرارة نفسها');
        say(`الماء ${LTR(w.hrc.toFixed(0) + ' HRC')} · الزيت ${LTR(o.hrc.toFixed(0) + ' HRC')} — الزيت أبطأ تبريدًا فأقلّ خطرًا للتشقّق`);
        if (w.fm >= 0.3 && o.fm >= 0.3) complete('qch-oil-compare');
      },
    },
    { label: '↺ عيّنة جديدة', cls: 'secondary', onclick: () => { fresh(); cyc = null; say('عيّنة جديدة: حالتها كما وردت من التشكيل على البارد'); } },
  ]);

  fresh(); paint();

  // ── الرسم ──────────────────────────────────────────────────────────────
  kit.loop((g, dt) => {
    const W = kit.W, H = kit.H, P = kit.pal;
    const c = cS.value, T = tS.value, m = MEDIA[mi];
    const tA = austT(c), req = soakReq(thS.value);
    const x0 = 44, x1 = Math.max(x0 + 110, W * 0.58), y0 = 26, y1 = H - 58;
    const ty = t => y1 - (clamp(t, 0, 1050) / 1050) * (y1 - y0);
    const bandH = x0 + (x1 - x0) * 0.36, bandS = x0 + (x1 - x0) * 0.58;

    g.fillStyle = withAlpha(P.text, 0.05);
    g.fillRect(x0, y0, x1 - x0, y1 - y0);

    // محور الحرارة
    g.strokeStyle = withAlpha(P.text, .35); g.lineWidth = 1; g.setLineDash([]);
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y1); g.lineTo(x1, y1); g.stroke();
    for (let t = 200; t <= 1000; t += 200) {
      g.strokeStyle = withAlpha(P.text, .10);
      g.beginPath(); g.moveTo(x0, ty(t)); g.lineTo(x1, ty(t)); g.stroke();
      label(g, LTR(String(t)), x0 - 5, ty(t), { size: 10, color: P.text2 });
    }
    label(g, '°C', x0 - 5, y0 + 4, { size: 10, color: P.text2 });

    // الخطوط الحرجة المولَّدة من نسبة الكربون
    g.setLineDash([6, 4]); g.lineWidth = 1.4;
    g.strokeStyle = P.amber;
    g.beginPath(); g.moveTo(x0, ty(A1)); g.lineTo(x1, ty(A1)); g.stroke();
    label(g, LTR('A₁ = 727°C'), x1 - 4, ty(A1) - 9, { size: 10.5, color: P.amber });
    const upper = c < EUT ? a3(c) : acm(c);
    g.strokeStyle = P.badge;
    g.beginPath(); g.moveTo(x0, ty(upper)); g.lineTo(x1, ty(upper)); g.stroke();
    label(g, LTR((c < EUT ? 'A₃ = ' : 'Acm = ') + upper.toFixed(0) + '°C'), x1 - 4, ty(upper) + 9, { size: 10.5, color: P.badge });
    g.setLineDash([]);

    // منحنى الدورة: تسخين ← إبقاء ← تبريد (كله من القيم المحسوبة)
    const tau = m.tau;
    const curve = u => {
      if (u <= 0.36) return 25 + (T - 25) * (u / 0.36);
      if (u <= 0.58) return T;
      return 25 + (T - 25) * Math.exp(-(((u - 0.58) / 0.42) * 60) / tau);
    };
    const px = u => x0 + (x1 - x0) * u;
    const path = (upTo, style) => {
      g.beginPath();
      for (let i = 0; i <= 90; i++) {
        const u = (i / 90) * upTo;
        const X = px(u), Y = ty(curve(u));
        i === 0 ? g.moveTo(X, Y) : g.lineTo(X, Y);
      }
      g.setLineDash(style === 'plan' ? [4, 4] : []);
      g.lineWidth = style === 'plan' ? 1.2 : 2.6;
      g.strokeStyle = style === 'plan' ? withAlpha(P.text2, .8) : P.bad;
      g.stroke(); g.setLineDash([]);
    };
    path(1, 'plan');
    if (cyc) {
      path(cyc.p, 'live');
      const X = px(cyc.p), Y = ty(curve(cyc.p));
      g.fillStyle = P.amber;
      g.beginPath(); g.arc(X, Y, 4.5 + (cyc.over ? 0 : 1.5), 0, Math.PI * 2); g.fill();
    }

    // أشرطة المراحل تحت المحور
    [[x0, bandH, 'تسخين ' + LTR(((T - 25) / 15).toFixed(0) + ' د')],
     [bandH, bandS, 'إبقاء ' + LTR(skS.value + ' د')],
     [bandS, x1, 'تبريد ' + LTR('60 د')]].forEach(([a, b, txt], i) => {
      g.fillStyle = withAlpha(i === 2 ? P.water : P.amber, .18);
      g.fillRect(a, y1 + 4, b - a, 12);
      label(g, txt, (a + b) / 2, y1 + 11, { size: 9.5, color: P.text2, align: 'center' });
    });

    // ── لوحة العيّنة ─────────────────────────────────────────────────────
    const rx = Math.min(W - 10, x1 + 14), rw = W - 10 - rx;
    if (rw > 70) {
      const s = Math.min(rw, (y1 - y0) * 0.45);
      label(g, 'العيّنة تحت المجهر', W - 10, y0 + 6, { size: 11.5, color: P.text });
      micro(g, P, rx, y0 + 16, s, sample, c);
      let yy = y0 + 16 + s + 14;
      wrap(sample.name, rw, 11.5).forEach(ln => { label(g, ln, W - 10, yy, { size: 11.5, color: P.ok }); yy += 15; });

      // مقياس الصلادة
      yy += 4;
      label(g, 'الصلادة', W - 10, yy, { size: 11, color: P.text2 }); yy += 14;
      const bw = rw, bx = W - 10 - bw;
      g.fillStyle = withAlpha(P.text, .12); g.fillRect(bx, yy, bw, 10);
      g.fillStyle = P.bad; g.fillRect(bx, yy, bw * clamp(sample.hrc / 70, 0, 1), 10);
      if (lastRun) {
        const bxp = bx + bw * clamp(lastRun.before / 70, 0, 1);
        g.strokeStyle = P.text2; g.lineWidth = 2;
        g.beginPath(); g.moveTo(bxp, yy - 3); g.lineTo(bxp, yy + 13); g.stroke();
      }
      yy += 24;
      label(g, LTR(sample.hrc.toFixed(0) + ' HRC'), W - 10, yy, { size: 15, color: P.bad });
      if (lastRun) label(g, 'قبل: ' + LTR(lastRun.before.toFixed(0) + ' HRC'), W - 10 - rw * 0.52, yy, { size: 10.5, color: P.text2, align: 'right' });
    }

    // إرشاد وحالة
    label(g, 'الموصى به ' + LTR(recT(c) + '°C') + ' · الإبقاء ' + LTR(req.toFixed(0) + ' د'),
      W - 10, 11, { size: 10.5, color: P.text2 });
    const hint = T >= tA
      ? 'الحرارة فوق عتبة الأوسْتَنة ⇒ التحوّل ممكن'
      : 'الحرارة دون ' + LTR(c < EUT ? 'A₃' : 'A₁') + ' ⇒ لا تحوّل مهما كان وسط التبريد';
    label(g, hint, W / 2, y1 + 30, { size: 11, color: T >= tA ? P.ok : P.bad, align: 'center' });

    if (msg && performance.now() - msgAt < 5200)
      label(g, msg, W / 2, y1 + 46, { size: 11.5, color: flash > 0 ? P.ok : P.text2, align: 'center' });
    if (flash > 0) {
      g.strokeStyle = withAlpha(P.ok, flash * .8); g.lineWidth = 3;
      g.strokeRect(2, 2, W - 4, H - 4);
      flash = Math.max(0, flash - dt * 1.2);
    }

    const key = `${c}|${T}|${thS.value}|${skS.value}|${mi}|${sample.hrc.toFixed(1)}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'الكربون', value: c.toFixed(2) + ' %C', color: P.badge },
        { label: 'عتبة الأوسْتَنة', value: tA.toFixed(0) + ' °C', color: P.amber },
        { label: 'الإبقاء المطلوب', value: `(30 × ${thS.value}) ÷ 25 = ${req.toFixed(0)} د`, color: P.water },
        { label: 'الوسط', value: m.name, color: P.text },
        { label: 'الصلادة', value: sample.hrc.toFixed(0) + ' HRC', color: P.bad },
      ]);
    }
  });

  return { destroy() { clearInterval(timer); cyc = null; kit.destroy(); } };
}

// ── لفّ النص العربي على عرض اللوحة ────────────────────────────────────────
function wrap(text, w, size) {
  const max = Math.max(6, Math.floor(w / (size * 0.52)));
  const out = []; let ln = '';
  for (const word of text.split(' ')) {
    if ((ln + ' ' + word).trim().length > max) { if (ln) out.push(ln); ln = word; }
    else ln = (ln ? ln + ' ' : '') + word;
  }
  if (ln) out.push(ln);
  return out.slice(0, 2);
}

// ── الحقل المجهري: يُرسم من نصيب المارتنسايت ونعومة البيرلايت ─────────────
function micro(g, P, x, y, s, st, c) {
  g.save();
  g.beginPath(); g.rect(x, y, s, s); g.clip();
  g.fillStyle = withAlpha(P.text, .09); g.fillRect(x, y, s, s);
  const r = rng(Math.round(c * 100) * 37 + Math.round(st.fm * 100) * 7 + Math.round(st.fine * 100) * 3 + (st.cold ? 11 : 0));
  if (st.cold) {
    g.strokeStyle = withAlpha(P.text2, .65); g.lineWidth = 1.1;
    for (let i = 0; i < 26; i++) {
      g.beginPath(); g.ellipse(x + r() * s, y + r() * s, s * 0.17, s * 0.035, 0, 0, Math.PI * 2); g.stroke();
    }
  } else if (st.fm >= 0.30) {
    const n = 22 + Math.round(st.fm * 34);
    g.strokeStyle = withAlpha(P.badge, .9); g.lineWidth = 1.3;
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI, len = s * (0.09 + r() * 0.15), cx = x + r() * s, cy = y + r() * s;
      g.beginPath();
      g.moveTo(cx - Math.cos(a) * len, cy - Math.sin(a) * len);
      g.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
      g.stroke();
    }
  } else {
    const gap = st.fine >= 0.3 ? 2.6 : 4.6;
    const islands = 3 + Math.round((c / EUT) * 9);
    g.strokeStyle = withAlpha(P.text2, .45); g.lineWidth = 1;
    for (let i = 0; i < 9; i++) {
      g.beginPath(); g.arc(x + r() * s, y + r() * s, s * (0.10 + r() * 0.12), 0, Math.PI * 2); g.stroke();
    }
    for (let i = 0; i < islands; i++) {
      const cx = x + r() * s, cy = y + r() * s, rad = s * (0.07 + r() * 0.09), a = r() * Math.PI;
      g.save();
      g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.clip();
      g.strokeStyle = withAlpha(P.text, .75); g.lineWidth = 1;
      for (let k = -rad; k <= rad; k += gap) {
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * rad - Math.sin(a) * k, cy + Math.sin(a) * rad + Math.cos(a) * k);
        g.lineTo(cx - Math.cos(a) * rad - Math.sin(a) * k, cy - Math.sin(a) * rad + Math.cos(a) * k);
        g.stroke();
      }
      g.restore();
    }
  }
  g.restore();
  g.strokeStyle = withAlpha(P.text, .45); g.lineWidth = 1;
  g.strokeRect(x, y, s, s);
}

// مولّد منحنيات التبريد Pb-Sn — كل نقطة على المنحنى مخرَج حلٍّ عددي.
//
// المحرّك واحد لكل التركيبات: تبريد نيوتن مع حرارة كامنة تتحرر بين خط الانصهار
// وخط التجمد. الهضبة ليست حالة خاصة مبرمَجة، بل **نتيجة**: حين يتساوى الخطان
// (معدن نقي أو يوتكتيك) ينعدم مدى التجمد فيتحرر الكامن عند درجة واحدة فتستوي
// الهضبة؛ وحين يتسع المدى يتحرر تدريجيًا فيقلّ الميل بين انكسارين. وهذا بالضبط
// أهم تعلّم في المحاكاة: اليوتكتيك يتجمّد كالمعدن النقي.
// ممنوع عرض معادلة نيوتن للمتدرب (SPEC §7) — تبقى داخل هذا الملف.
// لا مناطق نقر على اللوحة ألبتة: كل تفاعل عبر منزلقات وأزرار DOM.
import { SimKit, label, withAlpha } from './simkit.js';

// أرقام جدول SPEC القانوني وحدها
const T_PB = 327, T_SN = 232, T_EU = 183, C_EU = 61.9;
const S_SN_IN_PB = 19.2, S_PB_IN_SN = 2.5;
// معاملات المحرّك: المحيط · مكافئ الحرارة الكامنة بالدرجات (L/c) · خطوة التكامل
const T_AMB = 25, L_EQ = 90, DT = 0.25, SUPERHEAT = 50;
const Y_MIN = 120, Y_MAX = 400, REVEAL_MS = 3200;

/** خط الانصهار: من انصهار الرصاص هبوطًا إلى اليوتكتيك ثم صعودًا إلى القصدير */
export function liquidus(sn) {
  return sn <= C_EU
    ? T_PB - (T_PB - T_EU) * sn / C_EU
    : T_EU + (T_SN - T_EU) * (sn - C_EU) / (100 - C_EU);
}

/** خط التجمد: حدّا الذوبان الصلب طرفًا، والخط الأفقي لليوتكتيك وسطًا */
export function solidus(sn) {
  if (sn <= S_SN_IN_PB) return T_PB - (T_PB - T_EU) * sn / S_SN_IN_PB;
  if (sn >= 100 - S_PB_IN_SN) return T_SN - (T_SN - T_EU) * (100 - sn) / S_PB_IN_SN;
  return T_EU;
}

/**
 * الحل العددي: يولّد سلسلة (زمن، حرارة، طور) من فوق خط الانصهار حتى برود الجامد.
 * الطور: 0 سائل · 1 تجمّد · 2 جامد. لا رقم مكتوب باليد في المخرَج.
 */
export function solve(sn, rate) {
  const tl = liquidus(sn), ts = solidus(sn), range = Math.max(0, tl - ts);
  const k = 0.0016 * rate;                 // ثابت التبريد النسبي
  const stop = ts - 35;
  let T = tl + SUPERHEAT, t = 0, latent = 0, guard = 0;
  const pts = [];
  while (T > stop && guard++ < 40000) {
    const ph = T > tl ? 0 : (latent < L_EQ ? 1 : 2);
    pts.push({ t, T, ph });
    const dQ = k * (T - T_AMB) * DT;        // الحرارة المفقودة بمكافئها الدرجي
    if (ph === 1) {
      if (range > 0.05) {                   // المدى واسع: الكامن يتوزع على المدى
        T = Math.max(ts, T - dQ / (1 + L_EQ / range));
        latent = L_EQ * (tl - T) / range;
      } else {                              // المدى منعدم: الكامن كله عند درجة واحدة
        latent += dQ;
      }
    } else {
      T = Math.max(stop - 1, T - dQ);
      if (ph === 0 && T < tl) T = tl;        // نقطة الانكسار تُسجَّل على الخط تمامًا
    }
    t += DT;
  }
  const iA = pts.findIndex(p => p.ph === 1);
  const iB = pts.findIndex(p => p.ph === 2);
  const tA = iA >= 0 ? pts[iA].T : tl, tB = iB >= 0 ? pts[iB].T : ts;
  // الهضبة حالة خاصة حقيقية لا سماحية عددية: تتحقق فقط حين يتساوى خطّا الانصهار
  // والتجمّد تمامًا (معدن نقي أو يوتكتيك) فيتجمّد المحلول عند درجة واحدة بالضبط.
  return { pts, sn, rate, iA, iB, tA, tB, tMax: t, plateau: tA === tB };
}

const near = (a, b, e = 0.05) => Math.abs(a - b) <= e;
const lat = s => '⁦' + s + '⁩';   // عزل اتجاهي للقيم اللاتينية داخل اللوحة

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.66 });
  const read = kit.readout();

  let series = null, revealed = 0, recAt = 0, ready = false;
  let markA = false, markB = false, claim = false;
  let msg = 'اضبط التركيبة ثم اضغط «سجّل المنحنى»', msgUntil = 0, msgOk = false;
  const done = new Set();

  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    ctx.completeMission(id);
  };
  const flash = (text, ok = false) => {
    msg = text; msgOk = ok; msgUntil = performance.now() + 4200;
  };
  const invalidate = () => {
    series = null; revealed = 0; ready = false; markA = markB = claim = false;
  };

  // ───────── التحكمات ─────────
  const snSl = kit.slider({
    label: 'نسبة القصدير', min: 0, max: 100, step: 0.1, value: 30, unit: '% Sn',
    fmt: v => v.toFixed(1), oninput: invalidate,
  });
  const rateSl = kit.slider({
    label: 'سرعة التبريد', min: 1, max: 10, step: 1, value: 5, unit: '/10', oninput: invalidate,
  });

  // الأزرار الجاهزة: الرقم اللاتيني معزول بـ span.ltr (يُحقن بعد الإنشاء لأن
  // kit.buttons يمرّر النص عقدةً نصية لا HTML)
  const PRESETS = [
    { label: 'رصاص نقي', v: 0 },
    { label: 'سبيكة لحام <span class="ltr">40% Sn</span>', v: 40 },
    { label: 'يوتكتيك <span class="ltr">61.9% Sn</span>', v: C_EU },
    { label: 'قصدير نقي', v: 100 },
  ];
  kit.buttons(PRESETS.map(p => ({
    label: '', cls: 'ghost', onclick: () => { snSl.set(p.v); flash('اضغط «سجّل المنحنى» لتوليد نقاطه'); },
  }))).forEach((b, i) => { b.innerHTML = PRESETS[i].label; });

  kit.buttons([
    {
      label: '⚫ سجّل المنحنى', cls: '', onclick: () => {
        series = solve(snSl.value, rateSl.value);
        revealed = 1; ready = false; markA = markB = claim = false;
        recAt = performance.now();
        flash('المزدوجة الحرارية تقرأ… انتظر اكتمال التجمّد');
      },
    },
    { label: '🔶 علّم بداية التجمّد', cls: 'secondary', onclick: () => { if (guardRec()) markA = true; } },
    { label: '🔷 علّم نهاية التجمّد', cls: 'secondary', onclick: () => { if (guardRec()) markB = true; } },
    { label: '📋 أبلغ القراءة', cls: 'secondary', onclick: () => { if (guardRec()) claim = true; } },
  ]);

  function guardRec() {
    if (!series) { flash('لا منحنى بعد — اضغط «سجّل المنحنى» أولًا'); return false; }
    if (!ready) { flash('انتظر اكتمال التسجيل حتى نهاية التجمّد'); return false; }
    return true;
  }

  // ───────── منطق المهام: مؤقّت مستقل عن حلقة الرسم ─────────
  const timer = setInterval(() => {
    if (series && !ready) {
      const p = Math.min(1, (performance.now() - recAt) / REVEAL_MS);
      revealed = Math.max(1, Math.round(p * series.pts.length));
      if (p >= 1) { ready = true; flash('اكتمل التسجيل — اقرأ الانكسارات ثم أبلغ', true); }
    }
    if (series && ready) {
      const s = series;
      if (markA && markB && near(s.sn, 40)) complete('alloy-40-marks');
      if (claim) {
        claim = false;
        if (s.plateau && near(s.sn, 0) && near(s.tA, T_PB, 1)) {
          complete('pure-lead-327');
          flash('هضبة أفقية عند ⁦327.0°C⁩ — رصاص نقي يتجمّد عند درجة واحدة', true);
        } else if (s.plateau && near(s.sn, 100) && near(s.tA, T_SN, 1)) {
          complete('pure-tin-232');
          flash('هضبة أفقية عند ⁦232.0°C⁩ — قصدير نقي', true);
        } else if (s.plateau && near(s.sn, C_EU) && near(s.tA, T_EU, 1)) {
          complete('eutectic-183');
          flash('هضبة واحدة عند ⁦183.0°C⁩ — اليوتكتيك يتجمّد كالمعدن النقي', true);
        } else if (s.plateau) {
          flash('هضبة لكنها ليست تركيبة المهمة — اضبط ⁦0⁩ أو ⁦61.9⁩ أو ⁦100 %Sn⁩');
        } else {
          flash('لا هضبة هنا: انكساران يعنيان سبيكة تتجمّد على مدى حراري');
        }
      }
    }
    readout();
  }, 90);

  function readout() {
    const P = kit.pal, sn = snSl.value;
    const items = [
      { label: 'التركيبة', value: `${sn.toFixed(1)}% Sn / ${(100 - sn).toFixed(1)}% Pb`, color: P.water },
      { label: 'سرعة التبريد', value: `${rateSl.value}/10`, color: P.text2 },
    ];
    if (series && ready) {
      items.push({ label: 'بداية التجمّد', value: `${series.tA.toFixed(1)}°C`, color: P.amber });
      items.push({ label: 'نهاية التجمّد', value: `${series.tB.toFixed(1)}°C`, color: P.badge });
      // دقة أعلى من بداية/نهاية التجمّد كي لا يبدو مدى ضئيل (قرب اليوتكتيك مثلًا) صفرًا زائفًا
      items.push({ label: 'مدى التجمّد', value: `${(series.tA - series.tB).toFixed(2)}°C`, color: P.text2 });
      items.push({ label: 'الشكل', value: series.plateau ? 'هضبة واحدة' : 'انكساران', color: series.plateau ? P.ok : P.bad });
    } else {
      items.push({ label: 'الحالة', value: series ? 'التسجيل جارٍ…' : 'لا منحنى مسجَّل', color: P.text2 });
    }
    read.set(items);
  }
  readout();

  // ───────── حلقة الرسم: عرض خالص، بلا منطق مهام ─────────
  kit.loop((c) => {
    const W = kit.W, H = kit.H, P = kit.pal;
    // مستطيل اللوحة داخل الحدود يقينًا: x ∈ [48, W−16] · y ∈ [50, H−34]
    const padL = 48, padR = 16, padT = 50, padB = 34;
    const x0 = padL, x1 = W - padR, y0 = padT, y1 = H - padB;
    const px = t => x0 + (t / (series?.tMax || 1)) * (x1 - x0);
    const py = T => y0 + (Y_MAX - T) / (Y_MAX - Y_MIN) * (y1 - y0);

    c.fillStyle = withAlpha(P.text, 0.04);
    c.fillRect(x0, y0, x1 - x0, y1 - y0);

    // شبكة وقيم المحور الرأسي
    c.setLineDash([]);
    for (let T = 150; T <= Y_MAX; T += 50) {
      const y = py(T);
      c.strokeStyle = withAlpha(P.text, 0.09); c.lineWidth = 1;
      c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      label(c, lat(String(T)), x0 - 7, y, { size: 11, color: P.text2, align: 'right', weight: 600 });
    }
    // قيم المحور الأفقي (الزمن بالثواني كما في جدول التجربة)
    for (let i = 0; i <= 4; i++) {
      const t = (series?.tMax || 60) * i / 4, x = x0 + (x1 - x0) * i / 4;
      label(c, lat(String(Math.round(t))), x, y1 + 12, { size: 11, color: P.text2, align: 'center', weight: 600 });
    }
    c.strokeStyle = withAlpha(P.text, 0.5); c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0, y1); c.lineTo(x1, y1); c.stroke();
    label(c, 'الزمن (ث)', (x0 + x1) / 2, y1 + 26, { size: 12, color: P.text2, align: 'center' });
    label(c, 'درجة الحرارة (°C)', 2, y0 - 18, { size: 12, color: P.text2, align: 'left' });

    // مفتاح الألوان — سطر مستقل فوق اللوحة كي لا يتراكب مع الرسالة
    const keys = [['سائل', P.water], ['تجمّد', P.amber], ['جامد', P.badge]];
    keys.forEach(([txt, col], i) => {
      const x = x1 - 6 - i * 64, y = y0 - 18;
      c.strokeStyle = col; c.lineWidth = 3; c.beginPath();
      c.moveTo(x - 14, y); c.lineTo(x, y); c.stroke();
      label(c, txt, x - 18, y, { size: 11.5, color: col, align: 'right' });
    });

    if (series) {
      const pts = series.pts, n = Math.min(revealed, pts.length);
      let i = 0;
      c.lineWidth = 2.8; c.lineCap = 'round'; c.lineJoin = 'round';
      while (i < n - 1) {
        const ph = pts[i].ph;
        c.strokeStyle = ph === 0 ? P.water : ph === 1 ? P.amber : P.badge;
        c.beginPath(); c.moveTo(px(pts[i].t), py(pts[i].T));
        let j = i + 1;
        while (j < n && pts[j].ph === ph) { c.lineTo(px(pts[j].t), py(pts[j].T)); j++; }
        if (j < n) c.lineTo(px(pts[j].t), py(pts[j].T));   // وصل الانكسار بلا فجوة
        c.stroke();
        i = j;
      }
      // مؤشّر المزدوجة الحرارية على آخر نقطة مقروءة
      const last = pts[Math.max(0, n - 1)];
      c.fillStyle = P.ok;
      c.beginPath(); c.arc(px(last.t), py(last.T), 4.2, 0, Math.PI * 2); c.fill();

      // خطوط الانكسار: تظهر فقط بعد أن يبلغها التسجيل
      const brk = (idx, txt, col, on) => {
        if (idx < 0 || idx >= n) return;
        const p = pts[idx], y = py(p.T);
        c.strokeStyle = withAlpha(col, 0.55); c.lineWidth = 1.3; c.setLineDash([6, 5]);
        c.beginPath(); c.moveTo(x0, y); c.lineTo(px(p.t), y); c.stroke();
        c.setLineDash([]);
        label(c, lat(p.T.toFixed(1) + '°C'), px(p.t) + 8, y - 11, { size: 12, color: col, align: 'left' });
        if (on) {
          c.fillStyle = col;
          c.beginPath(); c.arc(px(p.t), y, 5.5, 0, Math.PI * 2); c.fill();
          label(c, txt, px(p.t) + 8, y + 6, { size: 11.5, color: col, align: 'left' });
        }
      };
      brk(series.iA, 'بداية التجمّد', P.amber, markA);
      brk(series.iB, 'نهاية التجمّد', P.badge, markB);

      if (ready) {
        const verdict = series.plateau ? 'هضبة واحدة: تجمّد عند درجة واحدة' : 'انكساران: تجمّد على مدى حراري';
        label(c, verdict, x0 + 8, y0 + 14, { size: 12.5, color: series.plateau ? P.ok : P.amber, align: 'left' });
      }
    }

    if (performance.now() < msgUntil || !series) {
      label(c, msg, W / 2, 14, { size: 12.5, color: msgOk ? P.ok : P.text2, align: 'center' });
    }
  });

  return {
    destroy() {
      clearInterval(timer);
      series = null;
      kit.destroy();
    },
  };
}

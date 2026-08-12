// مخطط الأطوار الثنائي المتجانس Cu-Ni وقاعدة الرافعة — خط ربط أفقي يُقرأ آنيًا
// ═══════════════════════════════════════════════════════════════════════════
// المنحنيان (الانصهار Liquidus فوق، والتجمد Solidus تحت) دالتا قوى ناعمتان لا خطيتان
// من (0%Ni, 1085°C) إلى (100%Ni, 1453°C) — استُوفي بمنحنى لا بخط مستقيم لأن الشكل
// (8.5) في T10.md عدسي منحنٍ لا مستقيم. الأُسّان P_LIQ/P_SOL معايَران حسابيًا على نقطتَي
// مثال T10 §2-2-4 المحلول: عند 1300°C يقطع خط الانصهار 45% Ni وخط التجمد 58% Ni
// (ينتج عنده عند تركيبة 53% Ni: 38.5% سائل و61.5% جامد — هذا ناتج حساب لا رقم مكتوب باليد).
// كل نسبة معروضة = حاصل قاعدة الرافعة × 100 مع علامة % (تصحيح T-12: الحقيبة تطبع الكسر
// نفسه بدل ضربه في 100).
import { SimKit, label, withAlpha } from './simkit.js';

const TCU = 1085, TNI = 1453, DT = TNI - TCU;     // حدّا الانصهار من جدول SPEC القانوني في registry.js
const P_LIQ = 1.48577, P_SOL = 1.01355;           // معايَران على 45%/58% @ 1300°C (T10.md، الشكل 10.5)
const ISO = s => `⁦${s}⁩`;              // عزل اتجاهي للمقاطع اللاتينية داخل نص عربي على الكانفاس
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// تركيبة %Ni حيث يقطع الخط الأفقي عند حرارة t كلًّا من خط الانصهار وخط التجمد
function cLiq(t) { return 100 * Math.pow(clamp((t - TCU) / DT, 0, 1), P_LIQ); }
function cSol(t) { return 100 * Math.pow(clamp((t - TCU) / DT, 0, 1), P_SOL); }
// الاتجاه المعكوس: حرارة الانصهار/التجمد عند تركيبة معيّنة (لتلوين الأعمدة الرأسية الثلاثة)
function tLiq(c) { return TCU + DT * Math.pow(clamp(c, 0, 100) / 100, 1 / P_LIQ); }
function tSol(c) { return TCU + DT * Math.pow(clamp(c, 0, 100) / 100, 1 / P_SOL); }

// قاعدة الرافعة الكاملة: يُرجع الطور وتركيبتَي طرفَي خط الربط ونسبتيه المئويتين
// W_L = (C_S − C0)/(C_S − C_L) · W_α = (C0 − C_L)/(C_S − C_L) · مضروبتان في 100 هنا (تصحيح T-12)
function lever(w0, t) {
  if (t <= TCU) return { phase: 'alpha', cL: 0, cS: 0, wL: 0, wA: 100 };
  if (t >= TNI) return { phase: 'L', cL: 100, cS: 100, wL: 100, wA: 0 };
  const cL = cLiq(t), cS = cSol(t);
  if (w0 <= cL) return { phase: 'L', cL, cS, wL: 100, wA: 0 };
  if (w0 >= cS) return { phase: 'alpha', cL, cS, wL: 0, wA: 100 };
  const wL = (cS - w0) / (cS - cL) * 100;
  return { phase: 'two', cL, cS, wL, wA: 100 - wL };
}

function dot(c, x, y, color, r = 4.5) {
  c.save();
  c.fillStyle = color;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  c.strokeStyle = withAlpha(color, 0.4); c.lineWidth = 1; c.stroke();
  c.restore();
}

function drawCurve(c, fn, X, Y, color) {
  c.save();
  c.strokeStyle = color; c.lineWidth = 2.2; c.lineJoin = 'round';
  c.beginPath();
  for (let tt = 1000; tt <= 1500; tt += 5) {
    const px = X(fn(tt)), py = Y(tt);
    if (tt === 1000) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.stroke();
  c.restore();
}

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.72 });
  const read = kit.readout();
  const done = new Set();
  let pulse = 0;
  let lastKey = '';

  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    pulse = 1;
    ctx.completeMission(id);
  };

  // القيم الافتراضية (عقد ملزم): 20% Ni و1450°C — نقطة سائل صرف، لا تُنجز أي مهمة عند الفتح
  let w0 = 20, t = 1450;
  let msg = '', msgAt = 0, msgOk = true;
  const say = (txt, ok = true) => { msg = txt; msgAt = performance.now(); msgOk = ok; };

  const w0Sl = kit.slider({
    label: 'التركيبة', min: 0, max: 100, step: 1, value: w0, unit: '% Ni',
    oninput: v => { w0 = v; },
  });
  const tSl = kit.slider({
    label: 'الحرارة', min: 1000, max: 1500, step: 1, value: t, unit: '°C',
    oninput: v => { t = v; },
  });
  kit.buttons([{
    label: 'مثال الحقيبة 53%/1300° 📖', cls: 'ghost',
    onclick: () => { w0Sl.set(53); tSl.set(1300); },
  }]);

  // منطق المهام يُفحص فقط عند فعل إبلاغ صريح — لا أثناء سحب المنزلقين (كما في fe-c.js)
  function report() {
    const r = lever(w0, t);
    const before = done.size;
    if (w0 === 53 && t === 1300) complete('lever-53-1300');
    if (r.phase === 'two') complete('two-phase-in');
    if (r.phase === 'alpha') complete('all-solid');
    if (r.phase === 'two' && Math.abs(r.wL - 50) <= 5) complete('fifty-fifty');
    say(done.size > before ? '✅ أُبلغت القراءة' : 'لا قراءة مطابقة لأي مهمة هنا — عدّل التركيبة أو الحرارة ثم أبلغ', done.size > before);
  }
  kit.buttons([{ label: '📋 أبلغ القراءة', cls: 'secondary', onclick: () => report() }]);

  kit.loop((c, dt) => {
    const W = kit.W, H = kit.H;
    const mL = 58, mR = 14, mT = 16, mB = 32;
    const X0 = mL, X1 = W - mR, Y0 = H - mB, Y1 = mT;
    const X = pct => X0 + (clamp(pct, 0, 100) / 100) * (X1 - X0);
    const Y = temp => Y0 - ((clamp(temp, 1000, 1500) - 1000) / 500) * (Y0 - Y1);

    // ===== خلفية المناطق الثلاث بمسح أعمدة رأسية =====
    const step = 3;
    for (let px = X0; px <= X1; px += step) {
      const cpct = clamp(((px - X0) / (X1 - X0)) * 100, 0, 100);
      const yLiq = Y(tLiq(cpct)), ySol = Y(tSol(cpct));
      c.fillStyle = withAlpha(kit.pal.water, 0.16);
      c.fillRect(px, Y1, step + 0.6, yLiq - Y1);
      c.fillStyle = withAlpha(kit.pal.amber, 0.13);
      c.fillRect(px, yLiq, step + 0.6, ySol - yLiq);
      c.fillStyle = withAlpha(kit.pal.badge, 0.16);
      c.fillRect(px, ySol, step + 0.6, Y0 - ySol);
    }

    // ===== شبكة وإطار =====
    c.strokeStyle = withAlpha(kit.pal.text, 0.14); c.lineWidth = 1;
    for (let g = 0; g <= 100; g += 20) { const x = X(g); c.beginPath(); c.moveTo(x, Y0); c.lineTo(x, Y1); c.stroke(); }
    for (let g = 1000; g <= 1500; g += 100) { const y = Y(g); c.beginPath(); c.moveTo(X0, y); c.lineTo(X1, y); c.stroke(); }
    c.strokeStyle = withAlpha(kit.pal.text, 0.4); c.lineWidth = 1.4;
    c.strokeRect(X0, Y1, X1 - X0, Y0 - Y1);

    // ===== خطا الانصهار والتجمد =====
    drawCurve(c, cLiq, X, Y, kit.pal.text);
    drawCurve(c, cSol, X, Y, kit.pal.text2);

    // ===== وسوم المناطق =====
    label(c, `سائل ${ISO('(L)')}`, X(50), Y(1478), { size: 12.5, color: kit.pal.water, align: 'center', weight: 800 });
    label(c, ISO('α + L'), X(50), Y(1293), { size: 12, color: kit.pal.amber, align: 'center', weight: 800 });
    label(c, `جامد ${ISO('(α)')}`, X(50), Y(1022), { size: 12.5, color: kit.pal.badge, align: 'center', weight: 800 });

    // ===== نقطتا انصهار المعدنين النقيين =====
    dot(c, X(0), Y(TCU), kit.pal.text2, 3);
    dot(c, X(100), Y(TNI), kit.pal.text2, 3);
    label(c, ISO('Cu 1085°'), X(0) + 6, Y(TCU) - 10, { size: 10, color: kit.pal.text2, align: 'left' });
    label(c, ISO('Ni 1453°'), X(100) - 6, Y(TNI) - 10, { size: 10, color: kit.pal.text2, align: 'right' });

    // ===== خط الربط وقاعدة الرافعة =====
    const r = lever(w0, t);
    const y = Y(t);
    if (r.phase === 'two') {
      c.save();
      c.setLineDash([6, 4]);
      c.strokeStyle = withAlpha(kit.pal.text, 0.65); c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(X(r.cL), y); c.lineTo(X(r.cS), y); c.stroke();
      c.restore();
      dot(c, X(r.cL), y, kit.pal.water, 5);
      dot(c, X(r.cS), y, kit.pal.badge, 5);
      label(c, ISO(`${r.cL.toFixed(1)}%`), X(r.cL), y - 13, { size: 11, color: kit.pal.water, align: 'center' });
      label(c, ISO(`${r.cS.toFixed(1)}%`), X(r.cS), y - 13, { size: 11, color: kit.pal.badge, align: 'center' });
    }
    dot(c, X(w0), y, pulse > 0 ? kit.pal.ok : kit.pal.amber, 5.5);
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.4);

    if (msg && performance.now() - msgAt < 3200)
      label(c, msg, (X0 + X1) / 2, 9, { size: 10.5, color: msgOk ? kit.pal.ok : kit.pal.bad, align: 'center' });

    // ===== محاور مرقّمة =====
    for (let g = 0; g <= 100; g += 20) label(c, ISO(String(g)), X(g), Y0 + 16, { size: 10, color: kit.pal.text2, align: 'center' });
    label(c, ISO('% Ni'), X1, Y0 + 16, { size: 10, color: kit.pal.text2, align: 'left' });
    for (let g = 1000; g <= 1500; g += 100) label(c, ISO(String(g)), X0 - 8, Y(g), { size: 10, color: kit.pal.text2, align: 'right' });
    label(c, ISO('°C'), X0 - 8, Y1 - 8, { size: 10, color: kit.pal.text2, align: 'right' });

    // ===== القراءات الحية =====
    const key = `${w0}|${t}`;
    if (key !== lastKey) {
      lastKey = key;
      const items = [
        { label: 'التركيبة', value: `${w0}% Ni`, color: kit.pal.amber },
        { label: 'الحرارة', value: `${t}°C`, color: kit.pal.text2 },
        { label: 'الطور', value: r.phase === 'L' ? 'سائل L' : r.phase === 'alpha' ? 'جامد α' : 'سائل + جامد α+L', color: kit.pal.text },
      ];
      if (r.phase === 'two') {
        items.push({ label: 'تركيب السائل C_L', value: `${r.cL.toFixed(1)}% Ni`, color: kit.pal.water });
        items.push({ label: 'تركيب الجامد C_S', value: `${r.cS.toFixed(1)}% Ni`, color: kit.pal.badge });
      }
      items.push({ label: 'نسبة السائل W_L', value: `${r.wL.toFixed(1)}%`, color: kit.pal.water });
      items.push({ label: 'نسبة الجامد W_α', value: `${r.wA.toFixed(1)}%`, color: kit.pal.badge });
      read.set(items);
    }
  });

  return { destroy() { kit.destroy(); } };
}

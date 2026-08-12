// نقطة اليوتكتيك — مخطط الرصاص-القصدير الثنائي: u4l4
// الأرقام كلها من SPEC (لا اختراع): انصهار الرصاص 327°C · انصهار القصدير 232°C ·
// اليوتكتيك E عند 61.9% Sn و183°C · أقصى ذوبان قصدير في رصاص 19.2% (النقطة B) ·
// أقصى ذوبان رصاص في قصدير 2.5% ⇒ النقطة G عند 97.5% Sn (100 − 2.5).
import { SimKit, label, arrow, withAlpha } from './simkit.js';

const PB_T = 327, SN_T = 232, EU_T = 183, EU_W = 61.9, B_W = 19.2, G_W = 97.5;
const iso = s => `⁦${s}⁩`; // عزل اتجاهي للاتيني/اليوناني داخل سياق عربي (RTL)

// ===== فيزياء المخطط: خطا الانصهار والتجمّد كل منهما قطعتا خط مستقيم =====
function liquidus(w) {
  return w <= EU_W
    ? PB_T - (PB_T - EU_T) * (w / EU_W)
    : EU_T + (SN_T - EU_T) * ((w - EU_W) / (100 - EU_W));
}
function solidus(w) {
  if (w <= B_W) return PB_T - (PB_T - EU_T) * (w / B_W);
  if (w < G_W) return EU_T;
  return EU_T + (SN_T - EU_T) * ((w - G_W) / (100 - G_W));
}
function freezingRange(w) { return liquidus(w) - solidus(w); }

// تركيبتا الطورين على خطي الانصهار/التجمّد عند حرارة معيّنة (لقاعدة الرافعة)
const liqWLeft = t => EU_W * (PB_T - t) / (PB_T - EU_T);
const liqWRight = t => EU_W + (t - EU_T) / (SN_T - EU_T) * (100 - EU_W);
const solWLeft = t => B_W * (PB_T - t) / (PB_T - EU_T);
const solWRight = t => G_W + (t - EU_T) / (SN_T - EU_T) * (100 - G_W);

// تصنيف نقطة (w %Sn، t °C) إلى منطقة طور، وحدود المزيج اللدن إن وُجد
function classify(w, t) {
  const liq = liquidus(w), sol = solidus(w);
  if (t > liq) return { r: 'L' };
  if (t <= sol) {
    if (w < B_W) return { r: 'a' };
    if (w > G_W) return { r: 'b' };
    return { r: 'ab' };
  }
  return w <= EU_W
    ? { r: 'aL', wL: liqWLeft(t), wS: solWLeft(t) }
    : { r: 'bL', wL: liqWRight(t), wS: solWRight(t) };
}

// قاعدة الرافعة — نِسَب الأطوار% محسوبة هنا حصرًا، لا رقم مكتوب باليد
function leverPct(info, w) {
  if (info.r === 'aL') {
    const span = info.wL - info.wS || 1;
    return [['نسبة السائل', (w - info.wS) / span * 100], [`نسبة ${iso('α')}`, (info.wL - w) / span * 100]];
  }
  if (info.r === 'bL') {
    const span = info.wS - info.wL || 1;
    return [['نسبة السائل', (info.wS - w) / span * 100], [`نسبة ${iso('β')}`, (w - info.wL) / span * 100]];
  }
  if (info.r === 'ab') {
    const span = G_W - B_W;
    return [[`نسبة ${iso('α')}`, (G_W - w) / span * 100], [`نسبة ${iso('β')}`, (w - B_W) / span * 100]];
  }
  return [];
}

const SYM = { L: 'L', aL: 'α + L', bL: 'β + L', a: 'α', b: 'β', ab: 'α + β' };
const REGION_DESC = {
  L: 'المنطقة: سائل بالكامل',
  aL: `المنطقة: ${iso('α')} أوّلي + سائل متبقٍ`,
  bL: `المنطقة: ${iso('β')} أوّلي + سائل متبقٍ`,
  a: `المنطقة: صلب ${iso('α')} وحده (غني بالرصاص)`,
  b: `المنطقة: صلب ${iso('β')} وحده (غني بالقصدير)`,
  ab: `المنطقة: صلب ${iso('α + β')} يوتكتيكي`,
};
const near = (v, target, tol) => Math.abs(v - target) <= tol;

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.72 });
  const read = kit.readout();

  const done = new Set();
  const visited = { pb: false, sn: false, e: false };
  let pulse = 0;

  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    pulse = 1;
    ctx.completeMission(id);
  };

  // منطق المهام مستقل عن حلقة الرسم (الحلقة تتوقف خارج الشاشة) — مؤقّت مستقل بطوابع performance.now()
  function checkMissions() {
    const w = wSl.value, t = tSl.value;
    if (near(w, EU_W, 0.05) && near(t, EU_T, 0.5)) { complete('eutectic-E'); visited.e = true; }
    if (near(w, B_W, 0.05) && near(t, EU_T, 0.5)) complete('solubility-19');
    if (near(w, 40, 0.05) && near(t, EU_T, 0.5)) complete('pasty-40');
    if (near(w, 0, 0.05) && near(t, PB_T, 0.5)) visited.pb = true;
    if (near(w, 100, 0.05) && near(t, SN_T, 0.5)) visited.sn = true;
    if (visited.pb && visited.sn && visited.e) complete('lowest-melt');
  }
  const missionTimer = setInterval(checkMissions, 140);

  const wSl = kit.slider({ label: 'التركيبة %Sn', min: 0, max: 100, step: 0.1, value: 20.0, unit: '%Sn', fmt: v => v.toFixed(1) });
  kit.buttons([
    { label: '19.2', cls: 'ghost', onclick: () => wSl.set(19.2) },
    { label: '40', cls: 'ghost', onclick: () => wSl.set(40) },
    { label: '61.9 E', cls: 'ghost', onclick: () => wSl.set(61.9) },
    { label: '97.5', cls: 'ghost', onclick: () => wSl.set(97.5) },
  ]);
  const tSl = kit.slider({ label: 'الحرارة', min: 100, max: 400, step: 1, value: 350, unit: '°C' });

  // مواضع تسمية ثابتة داخل كل منطقة — لا تعتمد على موضع المتدرب
  const TAGS = [
    { w: 50, t: 372, r: 'L' }, { w: 8, t: 292, r: 'aL' }, { w: 85, t: 205, r: 'bL' },
    { w: 8, t: 200, r: 'a' }, { w: 99, t: 195, r: 'b' }, { w: 55, t: 135, r: 'ab' },
  ];

  kit.loop((c, dt) => {
    const W = kit.W, H = kit.H, pal = kit.pal;
    const w = wSl.value, t = tSl.value;

    const mL = 50, mR = 14, mT = 24, mB = 34;
    const pw = W - mL - mR, ph = H - mT - mB;
    const xOf = ww => mL + ww / 100 * pw;
    const yOf = tt => mT + (1 - (tt - 100) / 300) * ph;

    // ===== خلفية المناطق: تلوين عمودي حسب خطي الانصهار والتجمّد =====
    const step = 3;
    for (let x = mL; x <= mL + pw; x += step) {
      const ww = (x - mL) / pw * 100;
      const yLiq = yOf(liquidus(ww)), ySol = yOf(solidus(ww)), yTop = mT, yBot = mT + ph;
      c.fillStyle = withAlpha(pal.water, 0.28);
      c.fillRect(x, yTop, step, Math.max(0, yLiq - yTop));
      if (ySol > yLiq) {
        c.fillStyle = withAlpha(pal.amber, 0.26);
        c.fillRect(x, yLiq, step, ySol - yLiq);
      }
      const solColor = ww < B_W ? pal.ok : ww > G_W ? pal.badge : pal.water2;
      c.fillStyle = withAlpha(solColor, 0.28);
      const ySolid = Math.max(ySol, yLiq);
      c.fillRect(x, ySolid, step, Math.max(0, yBot - ySolid));
    }

    // ===== خطا الانصهار (Liquidus) والتجمّد/الإذابة (Solidus) =====
    const poly = (pts, color, width) => {
      c.save(); c.strokeStyle = color; c.lineWidth = width; c.setLineDash([]);
      c.beginPath(); pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.stroke(); c.restore();
    };
    poly([[xOf(0), yOf(PB_T)], [xOf(EU_W), yOf(EU_T)], [xOf(100), yOf(SN_T)]], pal.text, 2.4);
    poly([[xOf(0), yOf(PB_T)], [xOf(B_W), yOf(EU_T)], [xOf(G_W), yOf(EU_T)], [xOf(100), yOf(SN_T)]], pal.text2, 1.8);

    // ===== نقاط مرجعية معلَّمة =====
    const dot = (ww, tt, tag) => {
      const px = xOf(ww), py = yOf(tt);
      c.fillStyle = pal.text; c.beginPath(); c.arc(px, py, 2.6, 0, Math.PI * 2); c.fill();
      label(c, tag, px, py - 11, { size: 11, color: pal.text2, align: 'center' });
    };
    dot(0, PB_T, iso('A')); dot(B_W, EU_T, iso('B')); dot(EU_W, EU_T, iso('E'));
    dot(G_W, EU_T, iso('G')); dot(100, SN_T, iso('F'));

    // ===== تسميات المناطق (رمز لاتيني/يوناني معزول فقط — بلا خلط عربي) =====
    for (const g of TAGS) label(c, iso(SYM[g.r]), xOf(g.w), yOf(g.t), { size: 12.5, color: pal.text2, align: 'center', weight: 800 });

    // ===== المحاور =====
    label(c, iso('Pb'), xOf(0), mT + ph + 20, { size: 12, color: pal.text2, align: 'center' });
    label(c, iso('Sn'), xOf(100), mT + ph + 20, { size: 12, color: pal.text2, align: 'center' });
    for (const tt of [100, 200, 300, 400]) label(c, iso(`${tt}°`), mL - 8, yOf(tt), { size: 10.5, color: pal.text2, align: 'right' });
    for (const ww of [0, 20, 40, 60, 80, 100]) label(c, iso(`${ww}`), xOf(ww), mT + ph + 8, { size: 10, color: pal.text2, align: 'center' });

    // ===== مدى التجمّد عند التركيبة الحالية =====
    const fr = freezingRange(w);
    const px = xOf(w), yLiqP = yOf(liquidus(w)), ySolP = yOf(solidus(w));
    // «يتجمّد كمعدن نقي» حكمٌ عند اليوتكتيك بالضبط (fr = 0 حسابيًا) فقط — لا لأي مدى صغير آخر
    if (fr > 0) {
      arrow(c, px, ySolP, px, yLiqP, { color: pal.bad, width: 2 });
      label(c, iso(`${fr.toFixed(2)}°C`), px + 9, (yLiqP + ySolP) / 2, { size: 11.5, color: pal.bad, align: 'left' });
    } else {
      c.fillStyle = pal.ok; c.beginPath(); c.arc(px, yLiqP, 4, 0, Math.PI * 2); c.fill();
      label(c, iso('0°C'), px + 9, yLiqP - 7, { size: 11.5, color: pal.ok, align: 'left' });
      label(c, 'يتجمّد كمعدن نقي!', px + 9, yLiqP + 8, { size: 11, color: pal.ok, align: 'left' });
    }

    // ===== نقطة الحالة الحالية =====
    const py = yOf(t);
    c.save();
    c.strokeStyle = withAlpha(pal.text, 0.5); c.setLineDash([4, 4]); c.lineWidth = 1;
    c.beginPath(); c.moveTo(mL, py); c.lineTo(px, py); c.lineTo(px, mT + ph); c.stroke();
    c.restore();
    c.fillStyle = pulse > 0 ? pal.ok : pal.text;
    c.beginPath(); c.arc(px, py, pulse > 0 ? 7 + 3 * pulse : 6, 0, Math.PI * 2); c.fill();
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.4);

    // ===== القراءات الحية =====
    const info = classify(w, t);
    const items = [
      { label: REGION_DESC[info.r], value: SYM[info.r], color: pal.amber },
      { label: 'مدى التجمّد', value: `${fr.toFixed(1)}°C`, color: fr > 1 ? pal.bad : pal.ok },
    ];
    for (const [lbl, val] of leverPct(info, w)) items.push({ label: lbl, value: `${val.toFixed(1)}%`, color: pal.water });
    read.set(items);
  });

  return { destroy() { clearInterval(missionTimer); kit.destroy(); } };
}

// الخلية الجلفانية: من يذوب ومن يُحمى؟ — قطبان في إلكتروليت، اتصال معدني، وجهد خلية محسوب
// تصحيح خطأي الكتاب (book-errors.json): T-18 جهد الحديد سالب لا موجب، وT-19 جهد الخلية
// العامل = جهد الكاثود ناقص جهد الآنود وهو موجب دائمًا (ليس بالجمع ولا سالبًا).
import { SimKit, label, withAlpha, waterGrad } from './simkit.js';
import { el } from '../ui.js';

// السلسلة الكهروكيميائية (فولت مقابل الهيدروجين) — جدول (1.7) في الكتاب النظري
const ELECTRODES = [
  { sym: 'Au', ar: 'الذهب', E: 1.420 },
  { sym: 'Ag', ar: 'الفضة', E: 0.800 },
  { sym: 'Cu', ar: 'النحاس', E: 0.340 },
  { sym: 'Pb', ar: 'الرصاص', E: -0.126 },
  { sym: 'Sn', ar: 'القصدير', E: -0.136 },
  { sym: 'Ni', ar: 'النيكل', E: -0.250 },
  { sym: 'Fe', ar: 'الحديد', E: -0.44 }, // خطأ الكتاب T-18: مطبوعة موجبة — والصحيح سالبة
  { sym: 'Cr', ar: 'الكروم', E: -0.744 },
  { sym: 'Zn', ar: 'الزنك', E: -0.763 },
  { sym: 'Al', ar: 'الألمنيوم', E: -1.662 },
  { sym: 'Mg', ar: 'المغنيسيوم', E: -2.363 },
];
const IDX_FE = ELECTRODES.findIndex(m => m.sym === 'Fe');

const DWELL_MS = 650;   // زمن ثبات الحالة قبل احتساب المهمة (طوابع زمنية لا تراكم dt)
const ELECTRON_N = 44;  // عدد الإلكترونات المتحركة على السلك — إلزامًا 40 فأكثر

// عزل بصري لقيمة لاتينية داخل رسم نصي بسياق RTL — يمنع انقلاب الإشارة بصريًا
const iso = s => `⁦${s}⁩`;
const fmtV = v => (Math.abs(v) >= 1 ? v.toFixed(2) : v.toFixed(3));
const fmtPot = v => `${v >= 0 ? '+' : ''}${v.toFixed(3)}`;

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.66 });
  const read = kit.readout();

  let elA = IDX_FE, elB = IDX_FE; // القطبان — كلاهما حديد افتراضيًا ⇒ فرق جهد صفر
  let link = false;               // الاتصال المعدني: مفتوح افتراضيًا
  let dip = false;                // القطبان غير مغمورين افتراضيًا
  let pulse = 0;
  let lastKey = '';
  const done = new Set();

  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    pulse = 1;
    ctx.completeMission(id);
  };

  const pairIs = (x, y) => {
    const s = new Set([ELECTRODES[elA].sym, ELECTRODES[elB].sym]);
    return s.size === 2 && s.has(x) && s.has(y);
  };
  const diffMv = () => Math.abs(ELECTRODES[elA].E - ELECTRODES[elB].E) * 1000;

  // ===== لوحة التحكم =====
  kit.controls.append(el('div', { style: 'font-size:12px; font-weight:800; color:var(--c-text2)' }, 'القطب الأول'));
  const btnsA = kit.buttons(ELECTRODES.map((m, i) => ({
    label: `${m.ar} ${m.sym}`,
    onclick: () => { elA = i; paintA(); },
  })));
  const paintA = () => btnsA.forEach((b, i) => { b.className = `btn sm ${i === elA ? '' : 'secondary'}`; });
  paintA();

  kit.controls.append(el('div', { style: 'font-size:12px; font-weight:800; color:var(--c-text2); margin-top:2px' }, 'القطب الثاني'));
  const btnsB = kit.buttons(ELECTRODES.map((m, i) => ({
    label: `${m.ar} ${m.sym}`,
    onclick: () => { elB = i; paintB(); },
  })));
  const paintB = () => btnsB.forEach((b, i) => { b.className = `btn sm ${i === elB ? '' : 'secondary'}`; });
  paintB();

  const [linkBtn] = kit.buttons([{ cls: 'secondary', label: 'أغلق الاتصال المعدني', onclick: () => { link = !link; paintLink(); } }]);
  const paintLink = () => {
    linkBtn.textContent = link ? 'اقطع الاتصال المعدني' : 'أغلق الاتصال المعدني';
    linkBtn.className = `btn sm ${link ? '' : 'secondary'}`;
  };
  paintLink();

  const [dipBtn] = kit.buttons([{ cls: 'secondary', label: 'اغمر القطبين في الإلكتروليت', onclick: () => { dip = !dip; paintDip(); } }]);
  const paintDip = () => {
    dipBtn.textContent = dip ? 'ارفع القطبين من المحلول' : 'اغمر القطبين في الإلكتروليت';
    dipBtn.className = `btn sm ${dip ? '' : 'secondary'}`;
  };
  paintDip();

  kit.controls.append(el('div', {
    style: 'font-size:12.5px; line-height:1.75; color:var(--c-text2); background:var(--c-surface2);' +
      'border:1px solid var(--c-border2); border-radius:10px; padding:9px 12px; margin-top:4px',
  },
    el('div', {}, '🔩 مسمار فولاذي في شفة نحاسية: الحديد أنود فيتآكل بسرعة عند اتصاله مباشرة بالنحاس المبلول.'),
    el('div', { style: 'margin-top:4px' }, '🛢️ أنبوب مدفون: يُحمى بأنود ذبيح من الزنك أو المغنيسيوم يتآكل بدلًا منه.'),
  ));

  // قضيب قطب واحد: اسم + جهده فوقه، ولون يميّز الآنود المتآكل من الكاثود المحمي عند نشاط الخلية
  function drawRod(c, x, top, bot, m, isAnode, isCathode, active) {
    c.fillStyle = active && isAnode ? withAlpha(kit.pal.bad, 0.85)
      : active && isCathode ? withAlpha(kit.pal.ok, 0.85)
      : withAlpha(kit.pal.text, 0.55);
    c.fillRect(x - 9, top, 18, bot - top);
    c.strokeStyle = withAlpha(kit.pal.text, 0.5);
    c.lineWidth = 1;
    c.strokeRect(x - 9, top, 18, bot - top);
    label(c, `${m.ar} ${m.sym}`, x, top - 20, { size: 12, color: kit.pal.text, align: 'center' });
    label(c, iso(`${fmtPot(m.E)} V`), x, top - 6, { size: 11, color: kit.pal.text2, align: 'center' });
    if (active) label(c, isAnode ? 'يتآكل' : 'محمي', x, bot + 15, { size: 11.5, color: isAnode ? kit.pal.bad : kit.pal.ok, align: 'center' });
  }

  // ===== مؤقّت مستقل لفحص المهام — منفصل عن حلقة الرسم، ودون بلوغ ذاتي عند الفتح =====
  const missions = [
    { id: 'zn-cu-110', test: () => link && dip && pairIs('Zn', 'Cu') },
    { id: 'zn-ni-0513', test: () => link && dip && pairIs('Zn', 'Ni') },
    { id: 'fe-cu-anode', test: () => link && dip && pairIs('Fe', 'Cu') },
    { id: 'open-circuit', test: () => dip && !link && elA !== elB },
    { id: 'under-50mv', test: () => elA !== elB && diffMv() < 50 },
  ];
  const since = {};
  const timer = setInterval(() => {
    const now = performance.now();
    for (const m of missions) {
      if (done.has(m.id) || ctx.isMissionDone?.(m.id)) { done.add(m.id); continue; }
      if (m.test()) {
        if (since[m.id] == null) since[m.id] = now;
        else if (now - since[m.id] >= DWELL_MS) complete(m.id);
      } else since[m.id] = null;
    }
  }, 150);

  // ===== حلقة الرسم =====
  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H;
    const A = ELECTRODES[elA], B = ELECTRODES[elB];
    const same = elA === elB;
    const anodeIsA = !same && A.E < B.E;
    const anode = same ? null : (anodeIsA ? A : B);
    const cathode = same ? null : (anodeIsA ? B : A);
    const emf = same ? 0 : cathode.E - anode.E;
    const mv = same ? 0 : diffMv();
    const active = !same && dip && link && mv >= 50;

    const tankW = W * 0.6, tankH = H * 0.42;
    const tankX = (W - tankW) / 2, tankY = H * 0.42;
    const postAx = tankX + tankW * 0.26, postBx = tankX + tankW * 0.74;
    const rodTop = tankY - H * 0.15, rodBot = tankY + tankH - 10;
    const wireY = rodTop - 12;

    // الحوض
    c.fillStyle = withAlpha(kit.pal.text, 0.045);
    c.fillRect(tankX, tankY, tankW, tankH);
    c.strokeStyle = withAlpha(kit.pal.text, 0.35);
    c.lineWidth = 1.4;
    c.strokeRect(tankX, tankY, tankW, tankH);

    // الإلكتروليت
    if (dip) {
      c.fillStyle = waterGrad(c, tankY + 5, tankY + tankH - 4);
      c.fillRect(tankX + 3, tankY + 5, tankW - 6, tankH - 9);
      label(c, 'إلكتروليت', tankX + tankW / 2, tankY + tankH - 13, { size: 11, color: kit.pal.text2, align: 'center' });
    } else {
      label(c, 'وعاء جاف — لم يُغمر القطبان', tankX + tankW / 2, tankY + tankH / 2, { size: 12, color: kit.pal.text2, align: 'center' });
    }

    drawRod(c, postAx, rodTop, rodBot, A, anode === A, cathode === A, active);
    drawRod(c, postBx, rodTop, rodBot, B, anode === B, cathode === B, active);

    // السلك العلوي — متصل إن link، ومفتوح بفجوة واضحة إن لم يكن
    const midX = (postAx + postBx) / 2;
    c.strokeStyle = link ? kit.pal.text : kit.pal.text2;
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(postAx, rodTop); c.lineTo(postAx, wireY);
    c.lineTo(link ? postBx : midX - 13, wireY);
    c.stroke();
    if (!link) {
      c.beginPath(); c.moveTo(midX - 13, wireY); c.lineTo(midX - 3, wireY - 9); c.stroke();
      c.beginPath(); c.moveTo(midX + 13, wireY); c.lineTo(midX + 3, wireY - 9); c.stroke();
      c.beginPath(); c.moveTo(midX + 13, wireY); c.lineTo(postBx, wireY); c.lineTo(postBx, rodTop); c.stroke();
    } else {
      c.beginPath(); c.moveTo(postBx, wireY); c.lineTo(postBx, rodTop); c.stroke();
    }

    // إلكترونات متحركة على السلك من الآنود إلى الكاثود — تظهر فقط عند خلية نشطة فعليًا
    if (active) {
      const fromX = anode === A ? postAx : postBx, toX = anode === A ? postBx : postAx;
      for (let i = 0; i < ELECTRON_N; i++) {
        const ph = ((t * 0.5) + i / ELECTRON_N) % 1;
        const x = fromX + (toX - fromX) * ph;
        c.fillStyle = kit.pal.amber;
        c.beginPath(); c.arc(x, wireY, 2.4, 0, Math.PI * 2); c.fill();
      }
      label(c, iso('e⁻'), midX, wireY - 13, { size: 12, color: kit.pal.amber, align: 'center' });

      // كاتيونات مهاجرة في المحلول من الآنود نحو الكاثود
      const ax = anode === A ? postAx : postBx, cxp = anode === A ? postBx : postAx;
      for (let i = 0; i < 14; i++) {
        const ph = ((t * 0.3) + i / 14) % 1;
        const x = ax + (cxp - ax) * ph;
        const y = tankY + tankH * 0.6 + Math.sin(ph * Math.PI) * 9;
        c.fillStyle = withAlpha(kit.pal.badge, 0.85);
        c.beginPath(); c.arc(x, y, 2, 0, Math.PI * 2); c.fill();
      }
    }

    // رسالة حالة الخلية أعلى اللوحة
    let msg, mcolor;
    if (same) { msg = 'نفس المعدن على الطرفين: لا فرق جهد ولا تآكل'; mcolor = kit.pal.text2; }
    else if (!dip) { msg = 'اغمر القطبين في الإلكتروليت'; mcolor = kit.pal.amber; }
    else if (!link) { msg = 'الدائرة مفتوحة: التآكل متوقف رغم فرق الجهد'; mcolor = kit.pal.amber; }
    else if (mv < 50) { msg = `فرق الجهد ${iso(Math.round(mv) + ' mV')} دون حد ٥٠ — لا خلية فعّالة`; mcolor = kit.pal.text2; }
    else { msg = 'خلية تآكل نشطة: الإلكترونات تسري من الآنود إلى الكاثود'; mcolor = kit.pal.bad; }
    label(c, msg, W / 2, 16, { size: 12.5, color: pulse > 0 ? kit.pal.ok : mcolor, align: 'center' });
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.3);

    // القراءات الحية
    const key = `${elA}|${elB}|${link}|${dip}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'الآنود (يتآكل)', value: same ? '—' : anode.sym, color: kit.pal.bad },
        { label: 'الكاثود (محمي)', value: same ? '—' : cathode.sym, color: kit.pal.ok },
        { label: 'جهد الخلية', value: same ? '0.00 V' : `${fmtV(emf)} V`, color: kit.pal.amber },
        { label: 'فرق الجهد', value: `${Math.round(mv)} mV`, color: !same && mv < 50 ? kit.pal.bad : kit.pal.text2 },
      ]);
    }
  });

  return {
    destroy() {
      clearInterval(timer);
      kit.destroy();
    },
  };
}

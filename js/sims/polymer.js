// تلين أم تتفحّم؟ مختبر اختيار اللدينة — محاكاة قرار هندسي لا آلية بلمرة.
// اللدن حراريًا: سلاسل تربطها روابط ثانوية ضعيفة ← تلين بالحرارة وتُعاد صياغتها.
// المتصلّد حراريًا: تشابك تساهمي دائم ← لا يلين، بل يتفحّم فوق حدّه.
// الإيلاستومير: تشابك خفيف ← استطالة كبيرة ثم ارتداد.
// عتبتا التليين والتفحّم داخليتان للمحرك فقط (لا تُعرضان كرقم مادة حقيقي) — العقد يشترط
// كليهما ≤300°C وسقف المنزلق 400°C. الرقم اللاتيني الوحيد المسند هنا: استطالة الإيلاستومير 100–500%.
import { SimKit, label, withAlpha } from './simkit.js';
import { el } from '../ui.js';

const SOFTEN = 130; // عتبة تليين داخلية (محرّك فقط)
const CHAR = 260;   // عتبة تفحّم داخلية (محرّك فقط)
const LTR = s => '⁦' + s + '⁩'; // عزل اتجاهي للاتيني داخل نص عربي (بطاقات/تسميات نصّية لا HTML)

// عقد registry.js: sample — 0=PVC ·1=PE (لدنان حراريًا) ·2=متصلّد حراريًا ·3=إيلاستومير
const SAMPLES = [
  { name: 'بولي فينيل كلوريد', sym: 'PVC', kind: 'tp', bond: 'روابط ثانوية ضعيفة بين السلاسل', reform: 'يُعاد تشكيله دون تغيّر كيميائي' },
  { name: 'بولي إيثيلين', sym: 'PE', kind: 'tp', bond: 'روابط ثانوية ضعيفة بين السلاسل', reform: 'يُعاد تشكيله دون تغيّر كيميائي' },
  { name: 'متصلّد حراريًا', sym: 'TS', kind: 'ts', bond: 'تشابك تساهمي دائم بين السلاسل', reform: 'لا يُعاد تشكيله — يتفحّم فوق حدّه' },
  { name: 'إيلاستومير', sym: 'EL', kind: 'el', bond: 'تشابك خفيف بين السلاسل', reform: 'يرتد إلى شكله بعد إفلاته' },
];

// قرار التطبيق: قائمة حالات مغلقة — إجابة صحيحة واحدة معلَّلة بالسلوك الحراري المعروض
const CASES = [
  { text: 'عازل وصلة كهربائية داخل علبة تسخن باستمرار', ok: s => s.kind === 'ts',
    why: 'المتصلّد حراريًا لا يلين مهما تكررت دورات الحرارة، فيبقى عازلًا — يتفحّم فقط فوق حدّه' },
  { text: `حلقة إحكام ${LTR('O-ring')} على عمود دوّار`, ok: s => s.kind === 'el',
    why: 'الإيلاستومير وحده يستطيل مع اهتزاز العمود ثم يرتد فيحافظ على الإحكام' },
  { text: 'ماسورة صرف', ok: s => s.kind === 'tp',
    why: 'اللدن حراريًا يُشكَّل ماسورة بسهولة، وحرارة الصرف بعيدة عن حدّ تليينه' },
  { text: 'صندوق يُعاد تدويره', ok: s => s.kind === 'tp',
    why: 'اللدن حراريًا وحده يلين فيُعاد صهره وتشكيله دون تغيّر كيميائي' },
];

// أسباب استبعاد المتصلّد حراريًا عن حلقة الإحكام — قائمة مغلقة، سبب واحد صحيح (الفهرس 0)
const REASONS = [
  'لأنه لا يستطيل ولا يرتد إلى شكله بعد الشد',
  'لأنه أرخص من الإيلاستومير',
  'لأنه لا يقاوم الماء',
];

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.72 });
  const read = kit.readout();

  let sample = 0, temp = 20, strain = 0, visTemp = 20, visStrain = 0;
  let maxStrain = 0, caseIdx = null, reasonIdx = null, charred = false;
  const heatedSeen = new Set();  // عيّنات جُرِّب تسخينها فعليًا (تُشترط لقرار العلبة الساخنة)
  const tpWasSoft = new Set();   // عيّنات لدنة عبرت عتبة التليين
  const tpReturned = new Set();  // عيّنات لدنة لانت ثم عادت وبُرِّدت تحت العتبة
  let pulse = 0, badFlash = 0, note = '';

  const done = new Set();
  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id); pulse = 1; ctx.completeMission(id);
  };

  // ===== أزرار اختيار العيّنة =====
  const sBtns = SAMPLES.map((s, i) => ({
    label: `${s.name} ${LTR(s.sym)}`,
    onclick: () => {
      sample = i; strain = 0; maxStrain = 0; strainSl.set(0);
      // تبديل العيّنة يصفّر الحالة الحرارية — تُشترط إعادة تسخين فعلية فتُصبح المهام قابلة للبلوغ
      charred = false;
      tempSl.set(20);
      paintS();
    },
  }));
  const sButtons = kit.buttons(sBtns);
  const paintS = () => sButtons.forEach((b, i) => { b.className = `btn sm ${i === sample ? '' : 'secondary'}`; });
  paintS();

  // ===== منزلق حرارة الاختبار =====
  const tempSl = kit.slider({
    label: 'حرارة الاختبار', min: 20, max: 400, step: 5, value: 20, unit: '°C',
    oninput: v => {
      temp = v;
      const s = SAMPLES[sample];
      if (temp > 20) heatedSeen.add(sample);
      if (s.kind === 'tp') {
        if (temp > SOFTEN) tpWasSoft.add(sample);
        if (tpWasSoft.has(sample) && temp <= SOFTEN) tpReturned.add(sample);
      } else if (s.kind === 'ts' && temp > CHAR) {
        charred = true;
      }
    },
  });

  // ===== منزلق شدّ الإيلاستومير — استطالة موثّقة 100–500% =====
  const strainSl = kit.slider({
    label: 'شدّ العيّنة', min: 0, max: 600, step: 10, value: 0, unit: '%',
    oninput: v => { strain = v; if (v > maxStrain) maxStrain = v; },
  });

  const [releaseBtn] = kit.buttons([{
    label: 'أفلت العيّنة', cls: 'secondary',
    onclick: () => {
      if (SAMPLES[sample].kind === 'el' && maxStrain >= 500) { complete('elastomer-500'); note = '✅ ارتدت الإيلاستومير إلى شكلها بعد الإفلات'; }
      strain = 0; maxStrain = 0; strainSl.set(0);
    },
  }]);

  const [reportBtn] = kit.buttons([{
    label: 'أبلغ الحالة الحرارية', cls: 'secondary',
    onclick: () => {
      const s = SAMPLES[sample];
      if (s.kind === 'tp' && tpReturned.has(sample) && temp <= SOFTEN) { complete('soften-and-return'); note = '✅ عادت صلبة بلا تغيّر كيميائي'; }
      else if (s.kind === 'ts' && charred) { complete('char-thermoset'); note = '✅ لم تلن؛ تفحّمت فوق حدّها'; }
      else note = 'لم تكتمل الدورة بعد — سخّن ثم برّد، أو ارفع الحرارة أكثر';
    },
  }]);

  // ===== لوحة القرار الهندسي =====
  kit.controls.append(el('div', { class: 'sim-row', style: 'font-weight:700; margin-top:4px' }, 'قرار هندسي: أي مادة تصلح لهذا الموضع؟'));
  const cButtons = kit.buttons(CASES.map((cs, i) => ({ label: cs.text, onclick: () => { caseIdx = i; note = ''; paintC(); } })));
  const paintC = () => cButtons.forEach((b, i) => { b.className = `btn sm ${i === caseIdx ? '' : 'secondary'}`; });

  kit.controls.append(el('div', { class: 'sim-row', style: 'font-weight:700; margin-top:4px' }, 'إن اخترت الحلقة الدوّارة: علّل استبعاد المتصلّد حراريًا'));
  const rButtons = kit.buttons(REASONS.map((r, i) => ({ label: r, onclick: () => { reasonIdx = i; paintR(); } })));
  const paintR = () => rButtons.forEach((b, i) => { b.className = `btn sm ${i === reasonIdx ? '' : 'secondary'}`; });

  const [approveBtn] = kit.buttons([{
    label: 'اعتمد المادة ✅',
    onclick: () => {
      if (caseIdx == null) { note = 'اختر الحالة أولًا'; return; }
      const s = SAMPLES[sample], cs = CASES[caseIdx];
      if (!cs.ok(s)) { note = `❌ ${s.name} لا تصلح هنا: ${cs.why}`; badFlash = 1; return; }
      note = `✅ ${cs.why}`; pulse = 1;
      if (caseIdx === 0 && heatedSeen.size >= 2) complete('decide-hot-box');
      if (caseIdx === 1 && reasonIdx === 0) complete('decide-oring');
    },
  }]);

  let lastKey = '';
  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H, pal = kit.pal;
    visTemp += (temp - visTemp) * Math.min(1, dt * 3);
    visStrain += (strain - visStrain) * Math.min(1, dt * 5);
    const s = SAMPLES[sample];
    const heat = Math.max(0, Math.min(1, (visTemp - 20) / 380));
    const softAmt = s.kind === 'tp' ? Math.max(0, Math.min(1, (visTemp - (SOFTEN - 50)) / 90)) : 0;
    const charAmt = s.kind === 'ts' ? (charred ? Math.max(0.55, Math.min(1, (visTemp - (CHAR - 50)) / 90)) : Math.max(0, Math.min(1, (visTemp - (CHAR - 50)) / 90))) : 0;

    // توهّج حراري خلفي
    c.fillStyle = withAlpha(pal.bad, 0.04 + heat * 0.13);
    c.fillRect(0, 0, W, H);

    // ===== حجرة الاختبار =====
    const bx = W * 0.06, by = H * 0.12, bw = W * 0.88, bh = H * 0.5;
    c.strokeStyle = pulse > 0 ? withAlpha(pal.ok, 0.4 + 0.5 * pulse) : withAlpha(pal.text, 0.5);
    c.lineWidth = pulse > 0 ? 2.4 : 1.4;
    c.strokeRect(bx, by, bw, bh);
    label(c, `${s.name} — ${s.bond}`, bx + bw / 2, by - 12, { size: 12.5, color: pal.text, align: 'center', weight: 700 });

    // ===== سلاسل البوليمر: ٦ سلاسل × ٨ ذرات = ٤٨ جسيمًا =====
    const NCH = 6, NAT = 8;
    const rowGap = bh / (NCH + 1);
    const rows = [];
    for (let r = 0; r < NCH; r++) {
      const cy = by + rowGap * (r + 1);
      const pts = [];
      for (let i = 0; i < NAT; i++) {
        const fx = i / (NAT - 1);
        let x, y;
        if (s.kind === 'el') {
          const stretchFrac = Math.min(1, visStrain / 500);
          const amp = 13 * (1 - stretchFrac * 0.85);
          const spanW = (bw - 24) * (0.35 + 0.65 * stretchFrac);
          x = bx + 12 + fx * spanW;
          y = cy + Math.sin(fx * Math.PI * 5) * amp + Math.sin(t * 1.6 + r) * 1.4;
        } else if (s.kind === 'ts') {
          x = bx + 12 + fx * (bw - 24);
          y = cy + Math.sin(fx * Math.PI * 2 + r * 0.9) * 5;
          if (charAmt > 0) { y += Math.sin(i * 13 + r * 7) * charAmt * 4; x += Math.sin(i * 5 + r * 3) * charAmt * 3; }
        } else {
          x = bx + 12 + fx * (bw - 24) + Math.sin(t * 0.6 + r * 1.3) * 22 * softAmt;
          y = cy + Math.sin(fx * Math.PI * 3 + r * 0.7) * 6 * (1 - softAmt * 0.4) + Math.sin(t * 0.9 + r + i) * 2.4 * softAmt;
        }
        pts.push([x, y]);
      }
      rows.push(pts);
    }

    // روابط بين السلاسل: كثيفة وثابتة للمتصلّد (تتكسّر تفحّمًا) وخفيفة ومتباعدة للإيلاستومير
    if (s.kind === 'ts') {
      for (let r = 0; r < NCH - 1; r++) {
        for (let i = 1; i < NAT - 1; i += 2) {
          c.strokeStyle = withAlpha(pal.ok, 0.55 * (1 - charAmt));
          c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(...rows[r][i]); c.lineTo(...rows[r + 1][i]); c.stroke();
          if (charAmt > 0.2) {
            c.strokeStyle = withAlpha(pal.bad, charAmt);
            c.lineWidth = 1.8;
            const mx = (rows[r][i][0] + rows[r + 1][i][0]) / 2, my = (rows[r][i][1] + rows[r + 1][i][1]) / 2;
            c.beginPath(); c.moveTo(rows[r][i][0], rows[r][i][1]); c.lineTo(mx + 3, my - 3); c.lineTo(rows[r + 1][i][0], rows[r + 1][i][1]); c.stroke();
          }
        }
      }
    } else if (s.kind === 'el') {
      for (let r = 0; r < NCH - 1; r += 2) {
        c.save(); c.setLineDash([3, 4]);
        c.strokeStyle = withAlpha(pal.badge, 0.4);
        c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(...rows[r][3]); c.lineTo(...rows[r + 1][3]); c.stroke();
        c.restore();
      }
    }

    // خطوط السلاسل والذرات
    for (let r = 0; r < NCH; r++) {
      const pts = rows[r];
      const lineColor = s.kind === 'ts' ? (charAmt > 0.4 ? pal.bad : pal.ok) : s.kind === 'el' ? pal.badge : pal.water;
      c.strokeStyle = withAlpha(lineColor, 0.6);
      c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]);
      c.stroke();
      c.fillStyle = lineColor;
      for (const [x, y] of pts) { c.beginPath(); c.arc(x, y, 3.1, 0, Math.PI * 2); c.fill(); }
    }

    if (s.kind === 'el') label(c, 'استطالة موثّقة حتى ' + LTR('500%'), bx + bw / 2, by + bh + 14, { size: 11.5, color: pal.text2, align: 'center' });

    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.3);
    if (badFlash > 0) badFlash = Math.max(0, badFlash - dt * 1.3);
    if (badFlash > 0) { c.strokeStyle = withAlpha(pal.bad, badFlash); c.lineWidth = 3; c.strokeRect(3, 3, W - 6, H - 6); }

    if (note) label(c, note, W / 2, H - 10, { size: 12, color: note.startsWith('❌') ? pal.bad : pal.ok, align: 'center', weight: 700 });

    const key = `${sample}|${temp}|${Math.round(strain)}|${caseIdx}|${reasonIdx}|${note}`;
    if (key !== lastKey) {
      lastKey = key;
      const stLabel = s.kind === 'ts' ? (charAmt >= 0.55 ? 'متفحّمة — كسِرة' : charAmt > 0.15 ? 'ساخنة لكن صلبة' : 'صلبة')
        : s.kind === 'tp' ? (softAmt >= 0.6 ? 'لانت: تشبه العجينة' : softAmt > 0.15 ? 'بدأت تلين' : 'صلبة')
          : (strain > 400 ? 'مستطيلة بشدة' : strain > 50 ? 'مشدودة' : 'مسترخية');
      read.set([
        { label: 'العيّنة', value: s.name, color: pal.text },
        { label: 'الرابطة', value: s.bond, color: pal.amber },
        { label: 'الحالة', value: stLabel, color: pal.water },
        { label: 'إعادة التشكيل', value: s.reform, color: pal.badge },
      ]);
    }
  });

  return { destroy() { kit.destroy(); } };
}

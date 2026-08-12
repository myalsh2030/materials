// مستكشف الخلية البلورية — BCC · FCC · HCP بإسقاط متساوي القياس محسوب على canvas ثنائي
//
// عقد الأرقام: لا رقم قراءة مكتوب باليد في هذا الملف. كل ما يراه المتدرب مولَّد:
//   · العدد التناسقي: يُعدّ فعلًا من جوار ذرة الأصل في شبكة 3×3×3 مولَّدة من متجهات الشبكة.
//   · نصف القطر بوحدة الرسم = نصف أقرب مسافة بين ذرتين ⇒ منه يخرج a تلقائيًا:
//     BCC ‏a = 4R/√3 · FCC ‏a = 4R/√2 · HCP ‏a = 2R (وc = a√(8/3)).
//   · العدد الفعلي = مجموع أنصبة ذرات الخلية (⅛ ركن · ½ وجه · ⅙ ركن سداسي · 1 داخلية).
//   · APF = n·(4/3)πR³ ÷ حجم الخلية  ⇒ 0.68 · 0.74 · 0.74 والفراغ 32% · 26% · 26%.
// الألوان من kit.pal حصرًا (تدعم الوضعين)، ومنطق المهام في مؤقّت مستقل عن حلقة الرسم.
import { SimKit, label, withAlpha } from './simkit.js';

const SQ2 = Math.sqrt(2), SQ3 = Math.sqrt(3), CA = Math.sqrt(8 / 3), TAU = Math.PI * 2;

// أركان المكعب الثمانية (بت لكل محور) وأضلاعه الاثنا عشر
const CORN = Array.from({ length: 8 }, (_, i) => [i & 1, (i >> 1) & 1, (i >> 2) & 1]);
const CUBE_E = [];
for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) CUBE_E.push([CORN[i], CORN[i | b]]);
const FACE = [[.5, .5, 0], [.5, .5, 1], [.5, 0, .5], [.5, 1, .5], [0, .5, .5], [1, .5, .5]];

// المنشور السداسي: رؤوس القاعدة، وأضلاعه، ومواضع الطبقة الوسطى الثلاثة
const HEX = Array.from({ length: 6 }, (_, k) => [Math.cos(k * Math.PI / 3), Math.sin(k * Math.PI / 3)]);
const HEX_E = [
  ...HEX.map((v, k) => [[v[0], v[1], 0], [HEX[(k + 1) % 6][0], HEX[(k + 1) % 6][1], 0]]),
  ...HEX.map((v, k) => [[v[0], v[1], CA], [HEX[(k + 1) % 6][0], HEX[(k + 1) % 6][1], CA]]),
  ...HEX.map(v => [[v[0], v[1], 0], [v[0], v[1], CA]]),
];
const MID = [1, 5, 9].map(k => [Math.cos(k * Math.PI / 6) / SQ3, Math.sin(k * Math.PI / 6) / SQ3]);

// role: 0 ركن (مشترك) · 1 ذرة كاملة داخل الخلية · 2 وجه أو قاعدة (نصف)
const SYS = [
  {
    key: 'BCC', ar: 'مكعبي مركزي الجسم', rel: 'a = 4R/√3', metals: 'حديد · تنجستن · صوديوم',
    vecs: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], basis: [[0, 0, 0], [.5, .5, .5]],
    atoms: [...CORN.map(p => ({ p, f: 1 / 8, role: 0 })), { p: [.5, .5, .5], f: 1, role: 1 }],
    edges: CUBE_E, ctr: [.5, .5, .5],
    parts: [{ tag: 'أركان', n: 8, f: 1 / 8, role: 0 }, { tag: 'مركز الجسم', n: 1, f: 1, role: 1 }],
    vol: a => a * a * a,
  },
  {
    key: 'FCC', ar: 'مكعبي مركزي الوجه', rel: 'a = 4R/√2', metals: 'ألومنيوم · نحاس · رصاص',
    vecs: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], basis: [[0, 0, 0], [.5, .5, 0], [.5, 0, .5], [0, .5, .5]],
    atoms: [...CORN.map(p => ({ p, f: 1 / 8, role: 0 })), ...FACE.map(p => ({ p, f: 1 / 2, role: 2 }))],
    edges: CUBE_E, ctr: [.5, .5, .5],
    parts: [{ tag: 'أركان', n: 8, f: 1 / 8, role: 0 }, { tag: 'أوجه', n: 6, f: 1 / 2, role: 2 }],
    vol: a => a * a * a,
  },
  {
    key: 'HCP', ar: 'سداسي محكم التعبئة', rel: 'a = 2R · c = a√(8/3)', metals: 'خارصين · تيتانيوم · مغنيسيوم',
    vecs: [[1, 0, 0], [.5, SQ3 / 2, 0], [0, 0, CA]], basis: [[0, 0, 0], [.5, SQ3 / 6, CA / 2]],
    atoms: [
      ...HEX.flatMap(v => [{ p: [v[0], v[1], 0], f: 1 / 6, role: 0 }, { p: [v[0], v[1], CA], f: 1 / 6, role: 0 }]),
      { p: [0, 0, 0], f: 1 / 2, role: 2 }, { p: [0, 0, CA], f: 1 / 2, role: 2 },
      ...MID.map(v => ({ p: [v[0], v[1], CA / 2], f: 1, role: 1 })),
    ],
    edges: HEX_E, ctr: [0, 0, CA / 2],
    parts: [
      { tag: 'أركان', n: 12, f: 1 / 6, role: 0 }, { tag: 'قاعدتان', n: 2, f: 1 / 2, role: 2 },
      { tag: 'الطبقة الوسطى', n: 3, f: 1, role: 1 },
    ],
    vol: a => 3 * SQ3 / 2 * a * a * (CA * a),
  },
];

// مسح شبكة 3×3×3 حول ذرة الأصل: منه العدد التناسقي ونصف القطر بوحدة الرسم ونصف قطر الإحاطة
function probe(s) {
  if (s._p) return s._p;
  const [v1, v2, v3] = s.vecs; const d = [];
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) for (const b of s.basis) {
    const q = [0, 1, 2].map(t => i * v1[t] + j * v2[t] + k * v3[t] + b[t]);
    const r = Math.hypot(q[0], q[1], q[2]);
    if (r > 1e-9) d.push(r);
  }
  const near = Math.min(...d);
  const rDraw = near / 2;
  const rad = Math.max(...s.atoms.map(a => Math.hypot(...a.p.map((v, t) => v - s.ctr[t])))) + rDraw;
  return (s._p = { cn: d.filter(x => x < near * 1.0001).length, rDraw, rad });
}

// كل القراءات من R ونوع النظام — لا رقم ثابت
function info(i, R) {
  const s = SYS[i], { cn, rDraw } = probe(s);
  const n = s.parts.reduce((t, p) => t + p.n * p.f, 0);
  const a = R / rDraw;
  const apf = n * (4 / 3) * Math.PI * R ** 3 / s.vol(a);
  return { s, cn, n, a, c: CA * a, apf, gap: (1 - apf) * 100 };
}

const frac = f => (f === 1 ? '1' : f === .5 ? '½' : f === .125 ? '⅛' : '⅙');
const round2 = v => Math.round(v * 100) / 100;

const ISO_L = '⁦', ISO_R = '⁩'; // عزل ثنائي الاتجاه لأرقام/رموز محايدة داخل سياق RTL (مثل miller.js symText)
// نص صف المعادلة (أرقام + × + كسر + =) على canvas داخل سياق RTL — بلا عزل ينعكس ترتيبه
function mixLabel(c, text, x, y, { size = 13, color } = {}) {
  c.save();
  c.direction = 'ltr';
  c.font = `700 ${size}px Cairo, sans-serif`;
  c.fillStyle = color;
  c.textAlign = 'right';
  c.textBaseline = 'middle';
  c.fillText(ISO_L + text + ISO_R, x, y);
  c.restore();
}

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.66 });
  const read = kit.readout();

  let sysIdx = 0;              // 0=BCC (الافتراضي) · 1=FCC · 2=HCP
  let dissect = false;         // زر «شرّح الخلية» — مطفأ عند الفتح
  let cmpOn = false;           // زر «قارن الفراغ» — لم يُضغط
  const seen = new Set([0]);   // الأنظمة المزارة
  let yaw = Math.PI / 4, pitch = Math.atan(1 / SQ2);   // الزاوية الأيزومترية الحقيقية
  let spin = true, pulse = 0, toast = '', lastKey = '';
  let sysSince = performance.now(), dissectSince = 0;
  const done = new Set();

  const complete = (id, msg) => {
    if (done.has(id)) return;
    done.add(id);
    if (ctx.isMissionDone?.(id)) return;
    pulse = 1; toast = msg;
    ctx.completeMission(id);
  };

  // ─────────────── التحكمات ───────────────
  const sysBtns = kit.buttons(SYS.map((s, i) => ({
    label: s.key,
    onclick: () => { sysIdx = i; seen.add(i); sysSince = performance.now(); if (i === 0 && dissect) dissectSince = performance.now(); paint(); },
  })));
  const actBtns = kit.buttons([
    { label: 'شرّح الخلية', onclick: () => { dissect = !dissect; dissectSince = dissect ? performance.now() : 0; paint(); } },
    { label: 'قارن الفراغ', onclick: () => { cmpOn = !cmpOn; paint(); } },
    { label: 'أعد الزاوية', cls: 'ghost', onclick: () => { yaw = Math.PI / 4; pitch = Math.atan(1 / SQ2); } },
  ]);
  const rSl = kit.slider({
    label: 'نصف قطر الذرة', min: 0.08, max: 0.2, step: 0.002, value: 0.124,
    unit: 'nm', fmt: v => v.toFixed(3),
  });
  function paint() {
    sysBtns.forEach((b, i) => { b.className = `btn sm ${i === sysIdx ? '' : 'secondary'}`; });
    actBtns[0].className = `btn sm ${dissect ? '' : 'secondary'}`;
    actBtns[1].className = `btn sm ${cmpOn ? '' : 'secondary'}`;
  }
  paint();

  // ─────────────── تدوير الخلية باللمس والفأرة ───────────────
  const cv = kit.canvas;
  cv.style.touchAction = 'pan-y';   // التمرير الرأسي للصفحة يبقى للمستخدم
  cv.style.cursor = 'grab';
  let drag = null;
  const onDown = e => { drag = { x: e.clientX, y: e.clientY }; spin = false; cv.style.cursor = 'grabbing'; cv.setPointerCapture?.(e.pointerId); };
  const onMove = e => {
    if (!drag) return;
    yaw += (e.clientX - drag.x) * 0.011;
    pitch = Math.min(1.45, Math.max(0.08, pitch - (e.clientY - drag.y) * 0.009));
    drag.x = e.clientX; drag.y = e.clientY;
  };
  const onUp = () => { drag = null; cv.style.cursor = 'grab'; };
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointercancel', onUp);
  window.addEventListener('pointerup', onUp);

  // ─────────────── مؤقّت المهام (مستقل عن حلقة الرسم) ───────────────
  const check = () => {
    const now = performance.now(), m = info(sysIdx, rSl.value);
    if (sysIdx === 0 && dissect && now - dissectSince > 900 && Math.abs(m.n - 2) < 1e-6)
      complete('dissect-bcc', 'نصيب الخلية من ذراتها = ٢ ذرة');
    if (sysIdx === 1 && now - sysSince > 800 && Math.abs(m.apf - 0.74) < 0.005)
      complete('fcc-apf-074', 'أربع ذرات وجوار اثنا عشر ومعامل ازدحام ٠٫٧٤');
    if (sysIdx === 2 && now - sysSince > 800 && Math.abs(m.n - 6) < 1e-6)
      complete('hcp-6', 'السداسي محكم التعبئة: العدد الفعلي ٦ ذرات');
    if (cmpOn && seen.has(0) && seen.has(1))
      complete('void-compare', 'الفراغ: مركزي الجسم أوسع من مركزي الوجه');
  };
  const timer = setInterval(check, 250);

  // ─────────────── الإسقاط ───────────────
  // دوران حول المحور الرأسي ثم ميل حول محور الشاشة الأفقي؛ عند (٤٥° · ٣٥٫٢٦°)
  // تتساوى إسقاطات المحاور الثلاثة فيكون العرض متساوي القياس تمامًا.
  const proj = (p, k) => {
    const X = p[0] * k.cy - p[1] * k.sy, Y = p[0] * k.sy + p[1] * k.cy, Z = p[2];
    return { x: k.ox + k.s * X, y: k.oy + k.s * (Y * k.sp - Z * k.cp), d: Y * k.cp + Z * k.sp };
  };

  function ball(c, x, y, r, col, f) {
    const g = c.createRadialGradient(x - r * .35, y - r * .35, r * .12, x, y, r);
    g.addColorStop(0, withAlpha(col, .96)); g.addColorStop(1, withAlpha(col, .42));
    c.save();
    if (f < 1) { c.strokeStyle = withAlpha(col, .26); c.lineWidth = 1; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
    c.fillStyle = g; c.beginPath();
    if (f < 1) { c.moveTo(x, y); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * f); c.closePath(); }
    else c.arc(x, y, r, 0, TAU);
    c.fill();
    c.strokeStyle = withAlpha(col, .85); c.lineWidth = 1.1; c.stroke();
    c.restore();
  }

  // ─────────────── حلقة الرسم ───────────────
  kit.loop((c, dt) => {
    const W = kit.W, H = kit.H, P = kit.pal, R = rSl.value, m = info(sysIdx, R), s = m.s;
    const roleCol = [P.water, P.amber, P.badge];
    if (spin) yaw += dt * 0.3;
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 0.5);

    // مساحة الرسم — محسوبة لتبقى داخل [0..W]×[0..H] عند كل زاوية
    const panel = dissect, strip = cmpOn ? 46 : 0;
    const boxW = (panel ? 0.52 : 0.72) * W, boxH = H - 64 - strip;
    const k = {
      cy: Math.cos(yaw), sy: Math.sin(yaw), sp: Math.sin(pitch), cp: Math.cos(pitch),
      ox: panel ? W * 0.30 : W * 0.44, oy: 44 + boxH / 2,
      s: Math.min(boxW, boxH) / (2 * probe(s).rad),
    };
    const cen = p => [p[0] - s.ctr[0], p[1] - s.ctr[1], p[2] - s.ctr[2]];

    label(c, s.ar, W / 2, 15, { size: 13.5, color: P.text, align: 'center' });
    label(c, s.rel, W / 2, 32, { size: 12, color: P.amber, align: 'center' });

    // هيكل الخلية خلف الذرات ثم أمامها بشفافية — يعطي إحساس القفص المجسم
    const edges = s.edges.map(([p, q]) => [proj(cen(p), k), proj(cen(q), k)]);
    const wire = (al, w) => {
      c.save(); c.strokeStyle = withAlpha(P.text, al); c.lineWidth = w; c.beginPath();
      for (const [A, B] of edges) { c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); }
      c.stroke(); c.restore();
    };
    wire(.42, 1.3);

    // الذرات من الأبعد إلى الأقرب
    const rp = probe(s).rDraw * k.s;
    const list = s.atoms.map(a => ({ q: proj(cen(a.p), k), a })).sort((u, v) => v.q.d - u.q.d);
    for (const { q, a } of list) ball(c, q.x, q.y, rp, roleCol[a.role], dissect ? a.f : 1);
    wire(.16, 1.1);

    // لوحة التشريح: نصيب الخلية من كل مجموعة ذرات — تباعد يتقلّص مع قصر اللوحة
    if (panel) {
      const rows = [['نصيب الخلية', P.text, 12, false]];
      for (const p of s.parts) {
        rows.push([p.tag, P.text2, 11, false]);
        rows.push([`${p.n} × ${frac(p.f)} = ${round2(p.n * p.f)}`, roleCol[p.role], 12.5, true]);
      }
      rows.push([`العدد الفعلي = ${m.n.toFixed(0)}`, P.ok, 13, false]);
      const gp = Math.min(20, (H - 60) / rows.length);
      rows.forEach((r, i) => {
        const y = 48 + i * gp, opt = { size: r[2], color: r[1] };
        if (r[3]) mixLabel(c, r[0], W - 10, y, opt); else label(c, r[0], W - 10, y, opt);
      });
    }

    // شريط مقارنة الفراغ: النسبتان محسوبتان من APF لكل نظام
    if (cmpOn) {
      const ready = seen.has(0) && seen.has(1);
      if (!ready) label(c, 'زر النظامين أولًا ليكتمل وجه المقارنة', W / 2, H - 22, { size: 12, color: P.amber, align: 'center' });
      else [0, 1].forEach((si, r) => {
        const g = info(si, R).gap, y = H - 36 + r * 22, len = (g / 40) * W * 0.42;
        label(c, SYS[si].key, W - 10, y, { size: 12, color: P.text2 });
        c.fillStyle = withAlpha(si === sysIdx ? P.ok : P.text2, .55);
        c.fillRect(W - 54 - len, y - 7, len, 14);
        label(c, `${Math.round(g)}%`, W - 60 - len, y, { size: 12.5, color: si === sysIdx ? P.ok : P.text2 });
      });
    } else {
      label(c, spin ? 'اسحب اللوحة بإصبعك لتدوير الخلية' : `من معادنه: ${s.metals}`,
        10, H - 12, { size: 11.5, color: P.text2, align: 'left' });
    }

    if (pulse > 0 && toast) {
      c.save(); c.globalAlpha = Math.min(1, pulse * 1.6);
      label(c, `✅ ${toast}`, W / 2, H - (cmpOn ? 56 : 30), { size: 12.5, color: P.ok, align: 'center' });
      c.restore();
    }

    // القراءات الحية — تُكتب فقط عند تغيّر القيم
    const key = `${sysIdx}|${R}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'النظام', value: s.key, color: P.text },
        { label: 'العدد التناسقي', value: m.cn, color: P.water },
        { label: 'العدد الفعلي', value: m.n.toFixed(0), color: P.badge },
        { label: 'معامل الازدحام <span class="ltr">APF</span>', value: m.apf.toFixed(2), color: P.amber },
        { label: 'الفراغ', value: `${Math.round(m.gap)}%`, color: P.ok },
        { label: 'ضلع الخلية <span class="ltr">a</span>', value: `${m.a.toFixed(3)} nm`, color: P.text2 },
        ...(sysIdx === 2 ? [{ label: 'الارتفاع <span class="ltr">c</span>', value: `${m.c.toFixed(3)} nm`, color: P.text2 }] : []),
      ]);
    }
  });

  return {
    destroy() {
      clearInterval(timer);
      cv.removeEventListener('pointerdown', onDown);
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointercancel', onUp);
      window.removeEventListener('pointerup', onUp);
      kit.destroy();
    },
  };
}

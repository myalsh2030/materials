// مصنع العيوب: شبكة ذرية 10×10 يزرع فيها المتدرب أربعة عيوب نقطية بيده،
// ويرى تشوّه الجيران حول كل عيب — إزاحة محسوبة من قرب/بُعد وحجم العيب، لا مرسومة يدويًا.
// عقد الألوان: كل لون من kit.pal حصرًا (يدعم الوضعين) — ممنوع hex صلب.
import { SimKit, label, withAlpha } from './simkit.js';

const N = 10;                       // شبكة 10×10 = 100 موضع ذري (ضمن سقف 16×16)
const TOOLS = [
  { label: 'فراغ' },
  { label: 'إقحام متجانس' },
  { label: 'ذرة إبدالية' },
  { label: 'ذرة مقحمة غريبة' },
];
const HINTS = [
  'انقر على ذرة داخل الشبكة لإزالتها وتكوين فراغ',
  'انقر داخل نقطة الفجوة الرمادية بين أربع ذرات لزرع إقحام متجانس',
  'انقر على ذرة داخل الشبكة لتجربة إحلال الذرة الغريبة محلّها',
  'انقر داخل نقطة الفجوة الرمادية لزرع الذرة الغريبة الصغيرة',
];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.85 });
  const read = kit.readout();
  kit.canvas.style.touchAction = 'manipulation'; // النقر يبقى عاملًا، وتمرير الصفحة الطبيعي يعود

  let tool = 0;                     // 0 فراغ · 1 إقحام متجانس · 2 إبدالية · 3 مقحمة غريبة
  let dia = 70;                     // % قطر الذرة الغريبة نسبةً لذرة الأساس — 70 خارج نافذة القبول 85..115
  const sites = Array.from({ length: N * N }, () => ({ type: 'atom' })); // atom|vacant|sub
  const inter = new Map();          // 'i-j' → {kind:'self'} أو {kind:'foreign', dia}
  const activeDefects = [];         // إزاحة الجيران تُحسب من هذه القائمة — i,j شبكيان دومًا
  const flashes = [];               // {x,y,ok,ts} وميض قبول/رفض مؤقّت بطابع performance.now()
  const counters = { vacancies: 0, selfInt: 0, subOk: 0, subRejected: 0, interOk: 0 };
  const done = new Set();

  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    ctx.completeMission(id);
  };

  const syncReadout = () => read.set([
    { label: 'فراغات', value: counters.vacancies, color: kit.pal.bad },
    { label: 'إقحام متجانس', value: counters.selfInt, color: kit.pal.amber },
    { label: 'إبدالية مقبولة', value: counters.subOk, color: kit.pal.badge },
    { label: 'إبدالية مرفوضة', value: counters.subRejected, color: kit.pal.bad },
    { label: 'مقحمة غريبة', value: counters.interOk, color: kit.pal.badge },
  ]);
  syncReadout();

  // ───── الهندسة: تُحسب من W/H الحيّين كل إطار، فتضمن حسابيًا وقوع الشبكة داخل [0..W]×[0..H] ─────
  // spacing = min(availW, availH)/(N-1) ⇒ gridW,gridH ≤ availW,availH دومًا ⇒ originX/Y ≥ الهامش ⇒ لا تجاوز
  function geometry() {
    const W = kit.W, H = kit.H, top = 46, marginY = 16;
    const marginX = Math.max(22, W * 0.06);
    const availW = W - marginX * 2, availH = H - top - marginY * 2;
    const spacing = Math.max(8, Math.min(availW, availH) / (N - 1));
    const gridW = spacing * (N - 1);
    const originX = (W - gridW) / 2;
    const originY = top + marginY + Math.max(0, availH - gridW) / 2;
    return { W, H, top, spacing, originX, originY, r: spacing * 0.32 };
  }
  const latticePos = (i, j, g) => [g.originX + i * g.spacing, g.originY + j * g.spacing];
  const interPos = (i, j, g) => [g.originX + (i + 0.5) * g.spacing, g.originY + (j + 0.5) * g.spacing];

  function computeDisplacement(i, j, g) {
    const [x0, y0] = latticePos(i, j, g);
    const maxDist = g.spacing * 1.55, mag = g.spacing * 0.16;
    let dx = 0, dy = 0;
    for (const d of activeDefects) {
      const [dx0, dy0] = d.inter ? interPos(d.i, d.j, g) : latticePos(d.i, d.j, g);
      const dd = Math.hypot(x0 - dx0, y0 - dy0);
      if (dd <= 0.001 || dd >= maxDist) continue;
      const f = 1 - dd / maxDist;
      dx += (x0 - dx0) / dd * d.str * f * mag;
      dy += (y0 - dy0) / dd * d.str * f * mag;
    }
    const cap = g.spacing * 0.34;
    return [clamp(dx, -cap, cap), clamp(dy, -cap, cap)];
  }

  // ───── زرع العيوب (تُستدعى من مستمع نقر واحد — لا مهام في المؤقّت) ─────
  function plantVacancy(idx, x, y) {
    const s = sites[idx];
    if (s.type !== 'atom') return;
    s.type = 'vacant';
    const i = idx % N, j = Math.floor(idx / N);
    activeDefects.push({ i, j, str: -0.55, inter: false });
    counters.vacancies++;
    flashes.push({ x, y, ok: true, ts: performance.now() });
    if (counters.vacancies >= 3) complete('vacancy-3');
  }

  function plantSubstitutional(idx, x, y) {
    const s = sites[idx];
    if (s.type !== 'atom') return;
    const i = idx % N, j = Math.floor(idx / N);
    if (Math.abs(dia - 100) <= 15) {
      s.type = 'sub'; s.dia = dia;
      activeDefects.push({ i, j, str: clamp((dia - 100) / 100, -0.6, 0.9), inter: false });
      counters.subOk++;
      flashes.push({ x, y, ok: true, ts: performance.now() });
      complete('substitute-ok');
    } else {
      counters.subRejected++;
      flashes.push({ x, y, ok: false, ts: performance.now() });
      // نص المهمة وعقدها في registry.js يشترطان رفع القطر إلى 130% تحديدًا — لا أي قطر مرفوض
      if (dia >= 130) complete('substitute-out');
    }
  }

  function plantSelfInterstitial(i, j, x, y) {
    const key = `${i}-${j}`;
    if (inter.has(key)) return;
    inter.set(key, { kind: 'self' });
    activeDefects.push({ i, j, str: 0.9, inter: true });
    counters.selfInt++;
    flashes.push({ x, y, ok: true, ts: performance.now() });
    complete('self-interstitial');
  }

  function plantForeignInterstitial(i, j, x, y) {
    const key = `${i}-${j}`;
    if (inter.has(key)) return;
    inter.set(key, { kind: 'foreign', dia });
    activeDefects.push({ i, j, str: 0.3, inter: true });
    counters.interOk++;
    flashes.push({ x, y, ok: true, ts: performance.now() });
    if (dia === 60) complete('interstitial-60');
  }

  function onClick(e) {
    const rect = kit.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const mx = (e.clientX - rect.left) * (kit.W / rect.width);
    const my = (e.clientY - rect.top) * (kit.H / rect.height);
    if (mx < 0 || mx > kit.W || my < 0 || my > kit.H) return;   // خارج اللوحة — تجاهل
    const g = geometry();
    if (tool === 0 || tool === 2) {
      let best = -1, bd = Infinity;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const [x, y] = latticePos(i, j, g), d = Math.hypot(mx - x, my - y);
        if (d < bd) { bd = d; best = j * N + i; }
      }
      if (best < 0 || bd > g.r * 1.7) return;
      const [x, y] = latticePos(best % N, Math.floor(best / N), g);
      (tool === 0 ? plantVacancy : plantSubstitutional)(best, x, y);
    } else {
      let bi = -1, bj = -1, bd = Infinity;
      for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
        const [x, y] = interPos(i, j, g), d = Math.hypot(mx - x, my - y);
        if (d < bd) { bd = d; bi = i; bj = j; }
      }
      if (bi < 0 || bd > g.r * 1.5) return;
      const [x, y] = interPos(bi, bj, g);
      (tool === 1 ? plantSelfInterstitial : plantForeignInterstitial)(bi, bj, x, y);
    }
    syncReadout();
  }
  kit.canvas.addEventListener('click', onClick);

  // ───── التحكمات ─────
  const toolBtns = kit.buttons(TOOLS.map((td, i) => ({
    label: td.label, onclick: () => { tool = i; paintTools(); },
  })));
  function paintTools() { toolBtns.forEach((b, i) => { b.className = `btn sm ${i === tool ? '' : 'secondary'}`; }); }
  paintTools();

  kit.slider({ label: 'قطر الذرة الغريبة', min: 60, max: 130, step: 5, value: dia, unit: '%', oninput: v => { dia = v; } });

  kit.buttons([{
    label: 'أعد ضبط الشبكة', cls: 'ghost',
    onclick: () => {
      sites.forEach(s => { s.type = 'atom'; delete s.dia; });
      inter.clear(); activeDefects.length = 0; flashes.length = 0;
      counters.vacancies = counters.selfInt = counters.subOk = counters.subRejected = counters.interOk = 0;
      syncReadout();
    },
  }]);

  // ───── الرسم ─────
  function dot(c, x, y, r, { fill, stroke, dash } = {}) {
    c.save();
    c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
    if (dash) c.setLineDash(dash);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.6; c.stroke(); }
    c.restore();
  }

  kit.loop((c, dt, t) => {
    const g = geometry(), p = kit.pal;

    // نقاط الفجوات الإرشادية عند أدوات الإقحام فقط
    if (tool === 1 || tool === 3) {
      for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
        if (inter.has(`${i}-${j}`)) continue;
        const [x, y] = interPos(i, j, g);
        dot(c, x, y, 2.4, { fill: withAlpha(p.text2, 0.4) });
      }
    }

    // ذرات الشبكة (المشوَّهة بالإزاحة المحسوبة) والفراغات والذرات الإبدالية
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const s = sites[j * N + i], [bx, by] = latticePos(i, j, g);
      if (s.type === 'atom') {
        const [dx, dy] = computeDisplacement(i, j, g);
        dot(c, bx + dx, by + dy, g.r, { fill: withAlpha(p.text, 0.88), stroke: p.line });
      } else if (s.type === 'vacant') {
        dot(c, bx, by, g.r, { stroke: p.bad, dash: [3, 3] });
      } else if (s.type === 'sub') {
        dot(c, bx, by, g.r * (s.dia / 100), { fill: p.badge, stroke: p.text });
      }
    }

    // ذرات الإقحام (المتجانسة والغريبة) في مواضعها البينية
    for (const [key, v] of inter) {
      const [i, j] = key.split('-').map(Number), [x, y] = interPos(i, j, g);
      if (v.kind === 'self') dot(c, x, y, g.r * 0.9, { fill: p.amber, stroke: p.text });
      else dot(c, x, y, g.r * (v.dia / 100) * 0.85, { fill: p.badge, stroke: p.text });
    }

    // وميض القبول/الرفض — عمره من طابع performance.now() لا من تراكم dt
    for (let k = flashes.length - 1; k >= 0; k--) {
      const f = flashes[k], age = performance.now() - f.ts;
      if (age > 620) { flashes.splice(k, 1); continue; }
      const r = g.r * (1 + age / 620 * 1.3), a = 1 - age / 620;
      dot(c, f.x, f.y, r, { stroke: withAlpha(f.ok ? p.ok : p.bad, a) });
    }

    // مؤشر نسبي لإجهاد الخضوع — اتجاهي بلا صيغة كمّية
    const total = counters.vacancies + counters.selfInt + counters.subOk + counters.interOk;
    const ratio = Math.min(1, total / 15);
    const barX = g.originX, barW = g.W - 2 * g.originX, barY = 18;
    c.save();
    c.fillStyle = p.line; c.fillRect(barX, barY, barW, 8);
    c.fillStyle = p.amber; c.fillRect(barX, barY, barW * ratio, 8);
    c.restore();
    const lvl = ratio < 0.3 ? 'منخفض' : ratio < 0.7 ? 'متوسط' : 'مرتفع';
    label(c, `مؤشر إجهاد الخضوع النسبي: ${lvl}`, g.W / 2, 8, { size: 11.5, align: 'center', color: p.text2 });

    label(c, HINTS[tool], g.W / 2, g.H - 9, { size: 11, align: 'center', color: p.text2 });
  });

  return {
    destroy() {
      kit.canvas.removeEventListener('click', onClick);
      kit.destroy();
    },
  };
}

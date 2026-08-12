// البساط الذي يتحرك: انزلاق الانخلاع الحرفي، وأثر حجم الحبيبة والشوائب والتشكيل على البارد
// يخدم درسي u3l2 (الانخلاعات وحركتها) و u3l3 (حدود الحبيبات والتصلد بالتشكيل)
// سقف الظهور (SPEC §7): لا صيغة ولا اسم للعلاقة بين الحبيبة والمقاومة تُعرَض للمتدرب —
// مؤشّر نسبي فقط («حبيبة أنعم ← مقاومة أعلى»)، والحساب الداخلي يبقى داخل الشيفرة.
import { SimKit, label, withAlpha } from './simkit.js';

// ═══════════ محرك العتبة (داخلي فقط — لا يظهر كصيغة ولا كاسم قانون) ═══════════
// حالة مرجعية: حبيبة 120µm · صفر شوائب · صفر تمريرات ⇒ عتبة 20
// أقسى حالة: حبيبة 10µm · 5% شوائب · 5 تمريرات ⇒ عتبة 80 (سقف تصميمي أقل من سقف المنزلق 100)
const THRESH_REF = 20, THRESH_WORST = 80;
const GRAIN_REF = 120, GRAIN_WORST = 10, SOLUTE_WORST = 5, PASSES_WORST = 5;
function grainFactor(g) { return THRESH_REF * Math.sqrt(GRAIN_REF / g); }
const REMAIN = THRESH_WORST - grainFactor(GRAIN_WORST);
const SOLUTE_SLOPE = REMAIN * 0.6 / SOLUTE_WORST;
const PASSES_SLOPE = REMAIN * 0.4 / PASSES_WORST;
function threshold(g, s, p) { return grainFactor(g) + SOLUTE_SLOPE * s + PASSES_SLOPE * p; }

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.68 });
  const read = kit.readout();
  kit.canvas.style.touchAction = 'auto'; // لا نقر ولا سحب على هذه اللوحة — يبقى تمرير الصفحة طبيعيًا

  let stress = 0, grain = 120, solute = 0, passes = 0;
  let dislX = 0;        // موضع نصف المستوى الإضافي 0..1 عبر عرض البلورة
  let slipEvents = 0;   // عدد درجات الانزلاق المُحدَثة
  let pulse = 0, annealFlash = 0;
  let grainChangedAt = performance.now(); // آخر لحظة تغيّر فيها منزلق الحبيبة — لمنع إنجاز grain-fine20 أثناء السحب العابر
  let lastKey = '';
  const done = new Set();

  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    ctx.completeMission(id);
  };

  // مواضع زخرفية ثابتة لذرات الشوائب وعُقد التشابك — عشوائية بصرية فقط، لا تدخل الفيزياء
  const soluteSpots = Array.from({ length: 10 }, () => ({ col: 1.5 + Math.random() * 9, row: 1 + Math.random() * 6 }));
  const tangleSpots = Array.from({ length: 5 }, () => ({ col: 1 + Math.random() * 10, row: 1 + Math.random() * 6.5 }));

  kit.slider({ label: 'إجهاد القص المسلّط', min: 0, max: 100, step: 5, value: stress, oninput: v => stress = v });
  const grainSl = kit.slider({
    label: 'حجم الحبيبة', min: 10, max: 200, step: 10, value: grain, unit: 'µm',
    oninput: v => { grain = v; grainChangedAt = performance.now(); },
  });
  kit.slider({ label: 'نسبة الذرات الغريبة', min: 0, max: 5, step: 0.5, value: solute, unit: '%', fmt: v => v.toFixed(1), oninput: v => solute = v });

  function doAnneal() {
    if (passes >= 1) complete('anneal-back');
    passes = 0;
    grainSl.set(Math.min(200, grain + 40)); // set() يحدّث العرض ويستدعي oninput فيُحدَّث grain وgrainChangedAt تلقائيًا
    annealFlash = 1;
  }

  kit.buttons([
    { label: 'مرّر تشكيلًا على البارد ▶', onclick: () => { if (passes < 5) passes++; } },
    { label: 'خمّر القطعة 🔥', cls: 'ghost', onclick: doAnneal },
  ]);

  const GRID_COLS = 12, GRID_ROWS = 9, SLIP_ROW = 4;

  // ─────────────── مؤقّت المهام: مستقل عن حلقة الرسم وعن ظهور اللوحة على الشاشة ───────────────
  // كل نداءات complete() هنا حصرًا، والزمن من فروق performance.now() لا من dt المتراكم في الحلقة —
  // فلا تتجمّد المهام إذا خرجت اللوحة عن حدود الشاشة (simkit يوقف حلقة الرسم عندئذٍ، لا هذا المؤقّت).
  let lastTick = performance.now();
  function tick() {
    const now = performance.now();
    const dtReal = Math.min((now - lastTick) / 1000, 0.5); // سقف يمنع قفزة ضخمة بعد تأخّر التبويب
    lastTick = now;

    const thr = threshold(grain, solute, passes);
    const excess = stress - thr;
    if (excess > 0) dislX = Math.min(1, dislX + (0.12 + excess / 45) * dtReal);
    if (dislX >= 1) {
      slipEvents++;
      pulse = 1;
      complete('slip-move');
      if (solute >= 3 - 1e-9) complete('solute-pin');
      dislX = 0;
    }
    // grain-fine20 لا يشترط شوط انزلاق كاملًا — نصّها في registry.js يطلب تصغير الحبيبة فقط،
    // مع مهلة استقرار قصيرة على المنزلق كي لا تُنجَز أثناء السحب العابر
    if (grain <= 20 && now - grainChangedAt > 600) complete('grain-fine20');
    if (passes >= 3) complete('cold-work-3');
  }
  const timer = setInterval(tick, 250);

  kit.loop((c, dt) => {
    const W = kit.W, H = kit.H;
    const thr = threshold(grain, solute, passes);
    const pureThr = threshold(grain, 0, passes); // نفس الحبيبة والتمريرات بلا شوائب — للمقارنة

    // ===== الهندسة =====
    const gL = 40, gR = W - 40, gT = 50, gB = H - 72;
    const colGap = (gR - gL) / (GRID_COLS - 1);
    const rowGap = (gB - gT) / (GRID_ROWS - 1);
    const atomR = Math.max(2, Math.min(colGap, rowGap) * 0.17);
    const slipY = gT + SLIP_ROW * rowGap;

    c.save();
    c.fillStyle = withAlpha(kit.pal.text, 0.03);
    c.fillRect(gL - 10, gT - 10, gR - gL + 20, gB - gT + 20);

    // حدود الحبيبات — كلما صغرت الحبيبة كثرت الحدود المرسومة
    const nB = Math.max(1, Math.min(7, Math.round(9 - grain / 25)));
    c.setLineDash([5, 4]);
    c.strokeStyle = withAlpha(kit.pal.badge, 0.45);
    c.lineWidth = 1.4;
    for (let i = 1; i <= nB; i++) {
      const x = gL + (gR - gL) * i / (nB + 1);
      c.beginPath(); c.moveTo(x, gT - 8); c.lineTo(x, gB + 8); c.stroke();
    }
    c.setLineDash([]);

    // ذرات غريبة (شوائب) — تُكشف تدريجيًا مع المنزلق
    const nSolute = Math.round(solute / 5 * soluteSpots.length);
    c.fillStyle = kit.pal.amber;
    for (let i = 0; i < nSolute; i++) {
      const sp = soluteSpots[i];
      const x = gL + sp.col * colGap, y = gT + sp.row * rowGap;
      c.beginPath(); c.arc(x, y, atomR * 0.75, 0, Math.PI * 2); c.fill();
    }

    // عُقد تشابك ناتجة عن التشكيل على البارد
    c.strokeStyle = withAlpha(kit.pal.bad, 0.6);
    c.lineWidth = 1.3;
    for (let i = 0; i < passes; i++) {
      const sp = tangleSpots[i];
      const x = gL + sp.col * colGap, y = gT + sp.row * rowGap;
      c.beginPath();
      c.moveTo(x - 4, y - 4); c.lineTo(x + 4, y + 4);
      c.moveTo(x + 4, y - 4); c.lineTo(x - 4, y + 4);
      c.stroke();
    }

    // الشبكة الذرية الأساسية
    c.fillStyle = withAlpha(kit.pal.text, 0.55);
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let cIdx = 0; cIdx < GRID_COLS; cIdx++) {
        const x = gL + cIdx * colGap, y = gT + r * rowGap;
        c.beginPath(); c.arc(x, y, atomR, 0, Math.PI * 2); c.fill();
      }
    }

    // نصف المستوى الإضافي (الانخلاع الحرفي) — يتحرك أفقيًا فوق مستوى الانزلاق
    const exX = gL + dislX * (gR - gL);
    c.fillStyle = kit.pal.water;
    for (let r = 0; r < SLIP_ROW; r++) {
      const y = gT + r * rowGap;
      c.beginPath(); c.arc(exX, y, atomR * 1.15, 0, Math.PI * 2); c.fill();
    }
    c.strokeStyle = withAlpha(kit.pal.water, 0.35);
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(gL, slipY); c.lineTo(gR, slipY); c.stroke();
    label(c, '⊥', exX, slipY + rowGap * 0.55, { size: 16, color: kit.pal.bad, align: 'center', weight: 900 });

    // أثر درجة انزلاق مُحدَثة على الحافة اليمنى
    if (slipEvents > 0) {
      const steps = Math.min(slipEvents, 5);
      c.strokeStyle = kit.pal.ok; c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(gR, slipY - steps * 1.8);
      c.lineTo(gR + 9, slipY - steps * 1.8);
      c.stroke();
    }
    c.restore();

    // ===== نصوص ورسائل =====
    label(c, 'نصف مستوى إضافي عالق — ادفعه بالإجهاد حتى يخرج من الحافة', W / 2, 18, { size: 12.5, color: kit.pal.text2, align: 'center', weight: 700 });

    if (pulse > 0) {
      label(c, '✓ درجة انزلاق!', W / 2, gT - 20, { size: 14, color: kit.pal.ok, align: 'center', weight: 900 });
      pulse = Math.max(0, pulse - dt * 0.9);
    } else if (annealFlash > 0) {
      label(c, '🔥 نمت الحبيبة وعادت اللدونة', W / 2, gT - 20, { size: 13, color: kit.pal.amber, align: 'center', weight: 800 });
      annealFlash = Math.max(0, annealFlash - dt * 0.6);
    }

    // مؤشر المقاومة النسبية — شريط بلا وحدة مطلقة (سقف الظهور: اتجاهي فقط)
    const barX = gL, barY = gB + 20, barW = gR - gL, barH = 9;
    const pct = Math.min(1, thr / THRESH_WORST);
    c.fillStyle = withAlpha(kit.pal.text, 0.12);
    c.fillRect(barX, barY, barW, barH);
    c.fillStyle = stress >= thr ? kit.pal.ok : kit.pal.bad;
    c.fillRect(barX, barY, barW * pct, barH);
    label(c, 'المقاومة النسبية لحركة الانخلاع', barX, barY - 8, { size: 11.5, color: kit.pal.text2, align: 'right' });

    // ===== القراءات الحية — تُكتب فقط عند تغيّر القيم =====
    const key = `${thr.toFixed(0)}|${pureThr.toFixed(0)}|${slipEvents}|${passes}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'الإجهاد اللازم للتحريك', value: thr.toFixed(0), color: kit.pal.water },
        { label: 'إجهاد الحالة النقية', value: pureThr.toFixed(0), color: kit.pal.text2 },
        { label: 'درجات الانزلاق', value: slipEvents, color: kit.pal.ok },
        { label: 'تمريرات التشكيل', value: `${passes}/5`, color: kit.pal.bad },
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

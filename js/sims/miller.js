// عنوان الاتجاه وعنوان المستوى: خلية مكعبية بإسقاط أيزومتري — قراءة وتمييز فقط.
// سقف صارم (SPEC §7): ممنوع أي حساب أو عرض لكثافة ذرية لمتجه أو مستوى — المتدرب يقرأ
// الرمز ويحدد التقاطعات/المركّبات، لا يحسب عددها على وحدة طول أو مساحة.
// الألوان من kit.pal حصرًا؛ iso() من drawkit.js (رياضيات إسقاط بحتة، بلا لون).
import { SimKit, label, arrow, withAlpha } from './simkit.js';
import { iso } from './drawkit.js';
import { el } from '../ui.js';

const NEG = '̄'; // شرطة فوق الرقم السالب: 1̄
const ISO_L = '⁦', ISO_R = '⁩'; // عزل ثنائي الاتجاه لرموز لاتينية داخل سياق RTL

// حزمة الحالات السبع — مطابقة حرفيًا لعقد registry.js
const CASES = [
  { kind: 'v', sym: '[100]', from: [0, 0, 0], to: [1, 0, 0], comp: [1, 0, 0] },
  { kind: 'v', sym: '[010]', from: [0, 0, 0], to: [0, 1, 0], comp: [0, 1, 0] },
  { kind: 'v', sym: `[1${NEG}1${NEG}0]`, from: [1, 1, 0], to: [0, 0, 0], comp: [-1, -1, 0] },
  { kind: 'p', sym: '(100)', poly: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], inter: ['a', '∥', '∥'] },
  { kind: 'p', sym: '(010)', poly: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], inter: ['∥', 'a', '∥'] },
  { kind: 'p', sym: '(110)', poly: [[1, 0, 0], [1, 0, 1], [0, 1, 1], [0, 1, 0]], inter: ['a', 'a', '∥'] },
  { kind: 'p', sym: '(111)', poly: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], inter: ['a', 'a', 'a'] },
];

// حواف المكعب الاثنتا عشرة (كإحداثيات مباشرة — لا فهرسة عرضة للخطأ)
const EDGES = [
  [[0, 0, 0], [1, 0, 0]], [[1, 0, 0], [1, 1, 0]], [[1, 1, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 0]],
  [[0, 0, 1], [1, 0, 1]], [[1, 0, 1], [1, 1, 1]], [[1, 1, 1], [0, 1, 1]], [[0, 1, 1], [0, 0, 1]],
  [[0, 0, 0], [0, 0, 1]], [[1, 0, 0], [1, 0, 1]], [[1, 1, 0], [1, 1, 1]], [[0, 1, 0], [0, 1, 1]],
];

// حزمة تصنيف: متجه أم مستوى؟ — رموز إضافية غير مرتبطة بحالات الاستكشاف
const POOL = [
  { sym: '[100]', kind: 'v' }, { sym: '[010]', kind: 'v' }, { sym: '[001]', kind: 'v' },
  { sym: '[110]', kind: 'v' }, { sym: '[111]', kind: 'v' }, { sym: `[1${NEG}10]`, kind: 'v' },
  { sym: '(100)', kind: 'p' }, { sym: '(010)', kind: 'p' }, { sym: '(001)', kind: 'p' },
  { sym: '(110)', kind: 'p' }, { sym: '(111)', kind: 'p' }, { sym: `(1${NEG}10)`, kind: 'p' },
];

// نص رمز لاتيني على canvas في سياق RTL: عزل + اتجاه صريح كي لا تُقلَب القطع
function symText(c, s, x, y, color) {
  c.save();
  c.direction = 'ltr';
  c.font = '800 16px Cairo, sans-serif';
  c.fillStyle = color;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(ISO_L + s + ISO_R, x, y);
  c.restore();
}

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.66 });

  // مؤقتات وميض الخطأ — تُجمع لتُلغى في destroy، وإلا بقيت تعمل بعد إزالة الأزرار
  // (رصدته المراجعة العدائية: تسريب مؤقّت لا يظهر في أي فحص نصي).
  const timers = [];

  let caseIdx = 0;               // الحالة المعروضة — الافتراضي [100]
  let identified = { x: false, y: false, z: false }; // تقاطعات (111) المؤكَّدة
  let pulse = 0;
  let streak = 0, curIdx = -1, lastIdx = -1;

  const done = new Set();
  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    pulse = 1;
    ctx.completeMission(id);
  };

  // ===== لوحتا القراءة الحيّة (تظهران أعلى اللوحة) =====
  const streakOut = kit.readout();
  streakOut.set([{ label: 'سلسلة التصنيف', value: '0/5', color: kit.pal.text2 }]);
  const read = kit.readout();

  function updateReadout() {
    const cs = CASES[caseIdx];
    if (cs.kind === 'v') {
      const [X, Y, Z] = cs.comp;
      read.set([
        { label: 'النوع', value: 'متجه اتجاه', color: kit.pal.badge },
        { label: 'الرمز', value: cs.sym, color: kit.pal.amber },
        { label: 'المركّبات', value: `X=${X}، Y=${Y}، Z=${Z}`, color: kit.pal.water },
        { label: 'سالبة', value: String(cs.comp.filter(n => n < 0).length), color: kit.pal.text2 },
      ]);
    } else {
      const [ix, iy, iz] = cs.inter;
      read.set([
        { label: 'النوع', value: 'مستوى بلوري', color: kit.pal.badge },
        { label: 'الرمز', value: cs.sym, color: kit.pal.amber },
        { label: 'تقاطع X', value: ix, color: kit.pal.water },
        { label: 'تقاطع Y', value: iy, color: kit.pal.water },
        { label: 'تقاطع Z', value: iz, color: kit.pal.water },
      ]);
    }
  }

  // ===== أزرار اختيار الحالة =====
  const caseBtns = kit.buttons(CASES.map((cs, i) => ({
    label: el('span', { class: 'ltr' }, cs.sym),
    onclick: () => selectCase(i),
  })));
  const paintCases = () => caseBtns.forEach((b, i) => { b.className = `btn sm ${i === caseIdx ? '' : 'secondary'}`; });

  // ===== لوحة الإجراء الخاصة بالحالة (تُبنى من جديد عند كل تبديل) =====
  const actionsBox = el('div', { class: 'sim-row', style: 'flex-direction:column; align-items:flex-start; gap:8px' });
  kit.controls.append(actionsBox);

  function renderActions() {
    actionsBox.innerHTML = '';
    if (caseIdx === 6) {
      actionsBox.append(el('div', {}, 'حدّد تقاطعات المستوى مع المحاور الثلاثة:'));
      const row = el('div', { class: 'sim-btns' });
      ['x', 'y', 'z'].forEach(ax => {
        const b = el('button', { class: 'btn sm secondary' }, el('span', { class: 'ltr' }, ax.toUpperCase() + ' = a'));
        b.addEventListener('click', () => {
          identified[ax] = true;
          b.className = 'btn sm';
          if (identified.x && identified.y && identified.z) complete('plane-111');
        });
        row.append(b);
      });
      actionsBox.append(row);
    } else if (caseIdx === 2) {
      actionsBox.append(el('div', {}, 'كم عدد المركّبات السالبة في هذا المتجه؟'));
      const row = el('div', { class: 'sim-btns' });
      [0, 1, 2, 3].forEach(n => {
        const b = el('button', { class: 'btn sm secondary' }, el('span', { class: 'ltr' }, String(n)));
        b.addEventListener('click', () => {
          if (n === 2) { b.className = 'btn sm'; complete('vector-neg-110'); }
          else { b.style.outline = `2px solid ${kit.pal.bad}`; timers.push(setTimeout(() => { b.style.outline = ''; }, 600)); }
        });
        row.append(b);
      });
      actionsBox.append(row);
    } else if (caseIdx === 4) {
      const b = el('button', { class: 'btn sm secondary' }, 'اقرأ دليل ميلر على المستوى');
      b.addEventListener('click', () => { b.className = 'btn sm'; complete('plane-010'); });
      actionsBox.append(b);
    }
  }

  function selectCase(i) {
    caseIdx = i;
    identified = { x: false, y: false, z: false };
    paintCases();
    renderActions();
    updateReadout();
  }

  // ===== تصنيف سريع: متجه أم مستوى؟ =====
  const symEl = el('span', { class: 'ltr', style: 'font-size:22px; font-weight:800; display:inline-block; margin:4px 0' });
  const classifyBox = el('div', { class: 'sim-row', style: 'flex-direction:column; align-items:flex-start; gap:8px; margin-top:6px' },
    el('div', {}, 'تصنيف سريع: هل هذا الرمز متجه اتجاه أم مستوى بلوري؟'),
    symEl,
  );
  const gRow = el('div', { class: 'sim-btns' });
  const vBtn = el('button', { class: 'btn sm secondary' }, 'متجه ', el('span', { class: 'ltr' }, '[ ]'));
  const pBtn = el('button', { class: 'btn sm secondary' }, 'مستوى ', el('span', { class: 'ltr' }, '( )'));
  vBtn.addEventListener('click', () => guess('v'));
  pBtn.addEventListener('click', () => guess('p'));
  gRow.append(vBtn, pBtn);
  classifyBox.append(gRow);
  kit.controls.append(classifyBox);

  function nextRound() {
    let i;
    do { i = Math.floor(Math.random() * POOL.length); } while (i === lastIdx);
    lastIdx = i; curIdx = i;
    symEl.textContent = POOL[i].sym;
  }

  function guess(kind) {
    if (POOL[curIdx].kind === kind) {
      streak++;
      streakOut.set([{ label: 'سلسلة التصنيف', value: `${Math.min(streak, 5)}/5`, color: kit.pal.ok }]);
      if (streak >= 5) complete('classify-streak5');
    } else {
      streak = 0;
      streakOut.set([{ label: 'سلسلة التصنيف', value: '0/5 — أعد المحاولة', color: kit.pal.bad }]);
    }
    nextRound();
  }

  paintCases();
  renderActions();
  updateReadout();
  nextRound();

  // ===== حلقة الرسم: خلية أيزومترية + المتجه/المستوى المميَّز =====
  kit.loop((c, dt) => {
    const W = kit.W, H = kit.H;
    const s = Math.min(W / 2.6, (H - 36) / 2.6);
    const ox = W / 2, oy = H * 0.56;
    const P = (x, y, z) => iso(x, y, z, { ox, oy, s });

    // إطار المكعب
    c.strokeStyle = withAlpha(kit.pal.text, pulse > 0 ? 0.35 + 0.5 * pulse : 0.45);
    c.lineWidth = pulse > 0 ? 2 : 1.3;
    c.setLineDash([]);
    EDGES.forEach(([p1, p2]) => {
      const [x1, y1] = P(...p1), [x2, y2] = P(...p2);
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    });
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.4);

    // نقطة الأصل ومحاور مُسمّاة
    const o = P(0, 0, 0);
    label(c, 'O', o[0] - 10, o[1] + 10, { size: 12, color: kit.pal.text2, align: 'right' });
    [['X', [1.18, 0, 0]], ['Y', [0, 1.18, 0]], ['Z', [0, 0, 1.2]]].forEach(([t, p]) => {
      const [px, py] = P(...p);
      label(c, t, px, py, { size: 12, color: kit.pal.text2, align: 'center' });
    });

    // الحالة المعروضة
    const cs = CASES[caseIdx];
    if (cs.kind === 'v') {
      const [x1, y1] = P(...cs.from), [x2, y2] = P(...cs.to);
      arrow(c, x1, y1, x2, y2, { color: kit.pal.amber, width: 3.2, head: 10 });
      symText(c, cs.sym, (x1 + x2) / 2 + 16, (y1 + y2) / 2 - 14, kit.pal.amber);
    } else {
      const pts = cs.poly.map(p => P(...p));
      c.save();
      c.fillStyle = withAlpha(kit.pal.badge, 0.28);
      c.strokeStyle = kit.pal.badge;
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
      c.closePath(); c.fill(); c.stroke();
      c.restore();
      const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
      const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
      symText(c, cs.sym, cx, cy, kit.pal.badge);

      if (caseIdx === 6) {
        [['x', [1, 0, 0]], ['y', [0, 1, 0]], ['z', [0, 0, 1]]].forEach(([ax, p]) => {
          const [px, py] = P(...p);
          c.beginPath();
          c.fillStyle = identified[ax] ? kit.pal.ok : kit.pal.text2;
          c.arc(px, py, identified[ax] ? 5 : 3.2, 0, Math.PI * 2);
          c.fill();
        });
      }
    }
  });

  return { destroy() { timers.forEach(clearTimeout); timers.length = 0; kit.destroy(); } };
}

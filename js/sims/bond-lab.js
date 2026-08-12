// مختبر الروابط: اختر عنصرًا فترى إلكترونات تكافؤه، ثم اختر مادة الرابطة فترى
// خواصها الناتجة (صلادة · توصيل · انصهار · طرق) — كلها من جدول بيانات واحد.
// الرسالة: الرابطة تشرح الخاصية، لا العكس.
import { SimKit, label, withAlpha } from './simkit.js';

// عقد registry.js: elIdx — 0=Cu(1) ·1=Al(3) ·2=Mg(2) ·3=Na(1) ·4=C(4) ·5=Cl(7)
const ELEMENTS = [
  { sym: 'Cu', name: 'نحاس', valence: 1 },
  { sym: 'Al', name: 'ألومنيوم', valence: 3 },
  { sym: 'Mg', name: 'مغنيسيوم', valence: 2 },
  { sym: 'Na', name: 'صوديوم', valence: 1 },
  { sym: 'C', name: 'كربون', valence: 4 },
  { sym: 'Cl', name: 'كلور', valence: 7 },
];

// عقد registry.js: bondIdx — 0=فلزية ·1=أيونية ·2=تساهمية ·3=ثانوية
// كل خاصية معروضة تُشتق من هنا حصرًا — لا نص ثابت متناثر في كود الرسم.
// meltEng: عتبة انصهار داخلية للمحرّك (تحريك بصري فقط) — meltLabel وحده هو ما يُعرض.
const BONDS = [
  { key: 'metallic', name: 'الرابطة الفلزية', material: 'نحاس', hardness: 'متوسطة',
    conduct: 'عالٍ', meltLabel: '1085°C (نحاس)', meltEng: 1085,
    malleable: 'قابلة للطرق والسحب 🔨' },
  { key: 'ionic', name: 'الرابطة الأيونية', material: 'كلوريد الصوديوم', hardness: 'عالية وقصفة',
    conduct: 'شبه معدوم (صلبة)', meltLabel: 'متوسطة إلى مرتفعة', meltEng: 900,
    malleable: 'تتكسر عند الطرق ❌' },
  { key: 'covalent', name: 'الرابطة التساهمية', material: 'ماس (كربون)', hardness: 'الأعلى بين المواد',
    conduct: 'ضعيف جدًا', meltLabel: 'فوق 3000°C (لا تنصهر ضمن مدى الفرن)', meltEng: Infinity,
    malleable: 'صلبة قصفة ❌' },
  { key: 'secondary', name: 'روابط ثانوية', material: 'بولي إيثيلين', hardness: 'منخفضة',
    conduct: 'عازل تمامًا', meltLabel: 'منخفضة', meltEng: 150,
    malleable: 'مرنة لا تُطرق ➰' },
];

// نوع الأيون الذي يكوّنه العنصر من تكافؤه: تحت 4 يفقد (كاتيون)، فوق 4 يكتسب (أنيون)، 4 يشارك
function ionInfo(e, pal) {
  if (e.valence === 4) return { text: 'تشارك إلكتروناتها: أساس الرابطة التساهمية', color: pal.text2 };
  if (e.valence < 4) return { text: `يفقد ${e.valence} إلكترون(ات) ⇐ كاتيون موجب`, color: pal.amber };
  return { text: `يكتسب ${8 - e.valence} إلكترون ⇐ أنيون سالب`, color: pal.water };
}

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.85 });
  const read = kit.readout();

  let elIdx = 0;      // العنصر المختار في لوحة التكافؤ
  let bondIdx = 0;     // مادة الرابطة المعروضة
  let temp = 25;       // حرارة الفرن °C
  let water = false;   // هل العيّنة مغمورة؟
  let waterOnAt = -99;  // زمن التفعيل (لأنيميشن الذوبان فقط، لا لبوابة مهمة)
  const seen = new Set([0]); // مواد الرابطة التي زارها المتدرب
  let pulse = 0;
  let lastKey = '';

  const done = new Set();
  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    pulse = 1;
    ctx.completeMission(id);
  };

  const checkMissions = () => {
    if (ELEMENTS[elIdx].valence === 7) complete('valence-7');
    if (bondIdx === 2 && temp > 3000) complete('covalent-3000');
    if (bondIdx === 1 && water) complete('ionic-in-water');
    if (seen.has(0) && seen.has(3)) complete('conduct-compare');
  };

  // ===== لوحة العناصر: إلكترونات التكافؤ =====
  const elBtns = ELEMENTS.map((e, i) => ({
    label: `${e.sym} · تكافؤ ${e.valence}`,
    onclick: () => { elIdx = i; paintEl(); checkMissions(); },
  }));
  const elButtons = kit.buttons(elBtns);
  const paintEl = () => elButtons.forEach((b, i) => { b.className = `btn sm ${i === elIdx ? '' : 'secondary'}`; });
  paintEl();

  // ===== لوحة مواد الرابطة =====
  const bondBtns = BONDS.map((b, i) => ({
    label: `${b.name}: ${b.material}`,
    onclick: () => { bondIdx = i; seen.add(i); paintBond(); checkMissions(); },
  }));
  const bondButtons = kit.buttons(bondBtns);
  const paintBond = () => bondButtons.forEach((b, i) => { b.className = `btn sm ${i === bondIdx ? '' : 'secondary'}`; });
  paintBond();

  // ===== الفرن =====
  const tempSl = kit.slider({
    label: 'حرارة الفرن', min: 25, max: 3200, step: 25, value: 25, unit: '°C',
    oninput: v => { temp = v; checkMissions(); },
  });

  // ===== زر الغمر في الماء =====
  const [waterBtn] = kit.buttons([{
    label: '🌊 اغمر العيّنة في الماء',
    cls: 'secondary',
    onclick: () => {
      water = !water;
      if (water) waterOnAt = kit._t || 0;
      waterBtn.textContent = water ? '💧 أخرج العيّنة من الماء' : '🌊 اغمر العيّنة في الماء';
      waterBtn.className = `btn sm ${water ? '' : 'secondary'}`;
      checkMissions();
    },
  }]);

  kit.loop((c, dt, t) => {
    checkMissions();
    const W = kit.W, H = kit.H, pal = kit.pal;
    const elem = ELEMENTS[elIdx], bond = BONDS[bondIdx];
    const info = ionInfo(elem, pal);

    // انصهار: 0 صلب تمامًا … 1 منصهر تمامًا (0 دائمًا للتساهمية لأن meltEng = Infinity)
    const meltProgress = Math.min(1, Math.max(0, (temp - (bond.meltEng - 150)) / 300));
    const heat = Math.min(1, Math.max(0, (temp - 25) / 3175)); // شدة توهّج الفرن

    // ===== توهّج الفرن في الخلفية =====
    c.fillStyle = withAlpha(pal.bad, 0.05 + heat * 0.16);
    c.fillRect(0, 0, W, H);

    // ===== لوحة إلكترونات التكافؤ (أعلى) =====
    const ax = W / 2, ay = H * 0.15, R = Math.min(W, H) * 0.11;
    label(c, 'إلكترونات التكافؤ', ax, ay - R - 16, { size: 12, color: pal.text2, align: 'center' });
    c.strokeStyle = withAlpha(pal.text2, 0.5); c.lineWidth = 1;
    c.beginPath(); c.arc(ax, ay, R, 0, Math.PI * 2); c.stroke();
    c.fillStyle = pal.amber;
    c.beginPath(); c.arc(ax, ay, R * 0.26, 0, Math.PI * 2); c.fill();
    label(c, elem.sym, ax, ay, { size: 12, color: pal.bg, align: 'center', weight: 800 });
    for (let i = 0; i < elem.valence; i++) {
      const a = (i / elem.valence) * Math.PI * 2 + t * 0.6;
      c.fillStyle = pal.water;
      c.beginPath(); c.arc(ax + Math.cos(a) * R, ay + Math.sin(a) * R, 3.4, 0, Math.PI * 2); c.fill();
    }
    label(c, `${elem.name} — تكافؤ ${elem.valence}`, ax, ay + R + 16, { size: 12, color: pal.text, align: 'center', weight: 700 });
    label(c, info.text, ax, ay + R + 33, { size: 11.5, color: info.color, align: 'center' });

    // ===== شبكة الرابطة (أسفل) — 48 موضعًا (8×6) =====
    const gTop = H * 0.4, gBot = H - 14, gLeft = W * 0.09, gRight = W * 0.91;
    const cols = 8, rows = 6;
    label(c, `${bond.name} — ${bond.material}`, W / 2, gTop - 14, { size: 12.5, color: pal.text, align: 'center', weight: 700 });

    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const nx = gLeft + (i / (cols - 1)) * (gRight - gLeft);
        let ny = gTop + (j / (rows - 1)) * (gBot - gTop);
        // اهتزاز/ترهّل عند الانصهار — إزاحة ثابتة لكل موضع (لا عشوائية متذبذبة كل إطار)
        const seed = Math.sin(i * 12.9 + j * 78.2) * 43758.5453 % 1;
        const jitter = meltProgress * 10;
        const dx = seed * jitter * Math.sin(t * 2 + i);
        ny += meltProgress * (gBot - ny) * 0.35 + seed * jitter;

        if (bond.key === 'covalent') {
          c.strokeStyle = withAlpha(pal.ok, 0.55 * (1 - meltProgress * 0.6));
          c.lineWidth = 1.6;
          if (i < cols - 1) { c.beginPath(); c.moveTo(nx + dx, ny); c.lineTo(nx + dx + (gRight - gLeft) / (cols - 1), ny); c.stroke(); }
          if (j < rows - 1) { c.beginPath(); c.moveTo(nx + dx, ny); c.lineTo(nx + dx, ny + (gBot - gTop) / (rows - 1)); c.stroke(); }
          c.fillStyle = pal.ok;
        } else if (bond.key === 'ionic') {
          const cation = (i + j) % 2 === 0;
          c.fillStyle = cation ? pal.amber : pal.water;
        } else if (bond.key === 'secondary') {
          c.strokeStyle = withAlpha(pal.text2, i < cols - 1 ? 0.6 : 0);
          c.lineWidth = 1.4;
          if (i < cols - 1) { c.beginPath(); c.moveTo(nx + dx, ny); c.lineTo(nx + dx + (gRight - gLeft) / (cols - 1), ny); c.stroke(); }
          if (j % 2 === 0 && j < rows - 1) {
            c.save(); c.setLineDash([3, 4]); c.strokeStyle = withAlpha(pal.text2, 0.25);
            c.beginPath(); c.moveTo(nx + dx, ny); c.lineTo(nx + dx, ny + (gBot - gTop) / (rows - 1)); c.stroke();
            c.restore();
          }
          c.fillStyle = pal.text2;
        } else { // metallic
          c.fillStyle = pal.amber;
        }
        c.beginPath(); c.arc(nx + dx, ny, bond.key === 'ionic' ? 5 : 4, 0, Math.PI * 2); c.fill();
      }
    }

    // بحر الإلكترونات الحرة — للرابطة الفلزية فقط
    if (bond.key === 'metallic') {
      for (let i = 0; i < 18; i++) {
        const a = t * 1.3 + i * 1.9, r1 = (gRight - gLeft) * 0.42, r2 = (gBot - gTop) * 0.42;
        const ex = W / 2 + Math.cos(a + i) * r1 * (0.4 + 0.5 * Math.sin(a * 0.5 + i));
        const ey = (gTop + gBot) / 2 + Math.sin(a * 1.3 + i) * r2 * (0.4 + 0.4 * Math.cos(a * 0.4 + i));
        c.fillStyle = withAlpha(pal.water, 0.8);
        c.beginPath(); c.arc(ex, ey, 2.2, 0, Math.PI * 2); c.fill();
      }
    }

    // غمر بالماء
    if (water) {
      c.fillStyle = withAlpha(pal.water, 0.16);
      c.fillRect(gLeft - 10, gTop - 4, (gRight - gLeft) + 20, (gBot - gTop) + 18);
      const dissolveT = Math.min(1, Math.max(0, (t - waterOnAt) / 3));
      if (bond.key === 'ionic')
        label(c, dissolveT > 0.6 ? 'ذابت الأيونات: المحلول موصل الآن ⚡' : 'بدأت الأيونات تنفصل في الماء…',
          W / 2, gBot - 6, { size: 11.5, color: pal.water2, align: 'center', weight: 700 });
    }

    // وهج الإنجاز
    if (pulse > 0) {
      c.strokeStyle = withAlpha(pal.ok, pulse);
      c.lineWidth = 3;
      c.strokeRect(3, 3, W - 6, H - 6);
      pulse = Math.max(0, pulse - dt * 1.4);
    }

    // ===== القراءات الحية =====
    const key = `${elIdx}|${bondIdx}|${temp}|${water}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'الصلادة', value: bond.hardness, color: pal.amber },
        { label: 'التوصيل', value: bondIdx === 1 && water ? 'موصل بعد الذوبان' : bond.conduct, color: pal.water },
        { label: 'نقطة الانصهار', value: bond.meltLabel, color: pal.bad },
        { label: 'الطرق والسحب', value: bond.malleable, color: pal.badge },
      ]);
    }
  });

  return { destroy() { kit.destroy(); } };
}

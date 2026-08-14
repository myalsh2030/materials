// ═══════════════════════════════════════════════════════════════════════════
// بوابة الادّعاءات: كل رقم مكتوب باليد يدّعي مخرَج المحرك يُعاد حسابه
//
//   node tools/verify-claims.mjs [مسار جذر المقرر]     # الافتراضي: مجلد الأداة الأب
//   node tools/verify-claims.mjs --list                # يعرض الدوال المكتشفة ثم يخرج
//   node tools/verify-claims.mjs --verbose             # يعرض الادّعاءات الناجحة أيضًا
//
// ── لماذا وُجدت ─────────────────────────────────────────────────────────────
// بوابة `verify-physics` تحرس **ما يراه المتدرب**؛ ولا ترى رقمًا مكتوبًا في تعليق
// أو في ملاحظة مدرب. وقد ثبت في مقرر «علم المواد» أن هذا المسكوت عنه يكذب فعلًا:
//   · تعليق `registry.js` خلط ارتفاعَي قالب فأعطى 35.19 غ بدل 26.39
//   · دليل الجلسة 13 أدرج معدل تآكل وعاء مفرد (مساحة 7.3042) في قائمة اتجاه
//     أقراص نحاس (مساحة 5.5371) فبدا الاتجاه متسقًا وهو ليس كذلك
// والمدرب يقرأ هذه الأرقام ويصدّقها ويكتبها على السبورة.
//
// ── ما تفعله ───────────────────────────────────────────────────────────────
// تكتشف محركات المقرر آليًا (`*/js/sims/*kit.js`)، وتستوردها استيرادًا فعليًا،
// ثم تمسح نصوص المقرر بحثًا عن ادّعاءات بالصيغة `دالة(وسائط) = قيمة` حيث اسم
// الدالة **مصدَّر فعلًا من محرك**، فتعيد الحساب وتقارن.
//
// ⛔ قاعدة ملزمة: **لا يُعدَّل ادّعاء ليطابق**. الاختلاف يعني أحد ثلاثة:
//    الرقم المكتوب خطأ (يُصحَّح)، أو الوسائط في النص ناقصة (يُكمَّل الادّعاء)،
//    أو المحرك تغيّر (فالنص يتبعه). والقرار بشري في الحالات الثلاث.
// ═══════════════════════════════════════════════════════════════════════════

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const argv = process.argv.slice(2);
const LIST = argv.includes('--list');
const VERBOSE = argv.includes('--verbose');
const ROOT = argv.find(a => !a.startsWith('--')) ?? join(import.meta.dirname, '..');

// المجلدات التي لا تُمسح ولا يُبحث فيها عن محركات
const SKIP_DIRS = new Set(['node_modules', '.git', 'ingest-pages', 'dist', '.agent']);
// الامتدادات التي قد تحمل ادّعاءً مكتوبًا
const SCAN_EXT = /\.(js|mjs|md|json|html)$/;

// ── جمع الملفات ────────────────────────────────────────────────────────────
function walk(dir, out = []) {
  let entries;
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.name.startsWith('.') && e.name !== '.agent') continue;
    if (SKIP_DIRS.has(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const allFiles = walk(ROOT);
const engineFiles = allFiles.filter(f => /js[\\/]sims[\\/][a-z]*kit\.js$/i.test(f));

if (!engineFiles.length) {
  console.log('\n⚠️  لم يُعثر على محرك (js/sims/*kit.js) تحت: ' + ROOT);
  console.log('   الأداة تحرس الأرقام المدَّعاة، ولا شيء تحرسه بلا محرك.\n');
  process.exit(0);
}

// ── استيراد المحركات: آخر تعريف يفوز، مع تسجيل التعارض ────────────────────
const API = new Map();          // اسم → { value, from }
const collisions = [];
for (const f of engineFiles) {
  let mod;
  try { mod = await import(pathToFileURL(f).href); }
  catch (err) { console.log(`⚠️  تعذّر استيراد ${relative(ROOT, f)}: ${err.message}`); continue; }
  for (const [k, v] of Object.entries(mod)) {
    const prev = API.get(k);
    // تعارض حقيقي فقط: الاسم نفسه بقيمتين مختلفتين في محركين (النسخ المتطابقة لا تُحسب)
    if (prev && prev.value !== v && String(prev.value) !== String(v)) {
      collisions.push({ name: k, a: prev.from, b: relative(ROOT, f) });
    }
    API.set(k, { value: v, from: relative(ROOT, f) });
  }
}

const FNS = [...API.entries()].filter(([, e]) => typeof e.value === 'function').map(([k]) => k);

if (LIST) {
  console.log(`\nالمحركات (${engineFiles.length}):`);
  for (const f of engineFiles) console.log('  · ' + relative(ROOT, f));
  console.log(`\nالدوال المصدَّرة (${FNS.length}):\n  ${FNS.sort().join(' · ')}`);
  const consts = [...API.entries()].filter(([, e]) => typeof e.value !== 'function').map(([k]) => k);
  console.log(`\nالثوابت المصدَّرة (${consts.length}):\n  ${consts.sort().join(' · ')}\n`);
  process.exit(0);
}

// ── مسح الادّعاءات ─────────────────────────────────────────────────────────
// الصيغة: اسم(وسائط) [=|≈|⇒] قيمة    — واسم الدالة يجب أن يكون مصدَّرًا فعلًا،
// وهذا وحده يُسقط ضجيج الرياضيات المكتوبة نصًّا مثل ln(70 ÷ 40).
const NAME_ALT = FNS.map(n => n.replace(/[$]/g, '\\$')).join('|');
if (!NAME_ALT) { console.log('\n⚠️  لا دوال مصدَّرة — لا شيء يُفحص.\n'); process.exit(0); }
const CLAIM = new RegExp(
  `\\b(${NAME_ALT})\\s*\\(([^()]*(?:\\([^()]*\\)[^()]*)*)\\)\\s*(?:=|≈|⇒|→)\\s*(-?\\d+(?:[.,]\\d+)?)\\s*([A-Za-zµ°%]+(?:[·/][A-Za-zµ°]+)*)?`,
  'g',
);

// ── مواءمة الوحدة ──────────────────────────────────────────────────────────
// النصّ يكتب بوحدة المهندس (kN · t) والمحرك يُخرج بوحدة الأساس (N · kg). فإذا
// حمل الادّعاء **وحدة صريحة** وكانت سابقتها سابقة SI قياسية جُرّب معاملها.
// وبلا وحدة مكتوبة لا مواءمة — كي لا يمرّ خطأ بمقدار ألف بحجّة السابقة.
const SI_PREFIX = { k: 1e3, M: 1e6, G: 1e9, m: 1e-3, µ: 1e-6, c: 1e-2 };
function unitScales(unit) {
  if (!unit) return [];
  const out = [];
  if (unit === 't') out.push({ f: 1e3, why: 'طن ← كجم' });            // الطن المتري
  const p = SI_PREFIX[unit[0]];
  // سابقة تسبق حرفًا كبيرًا أو وحدة معروفة، لا كلمة عربية أو اسم وحدة يبدأ بالحرف نفسه
  if (p && unit.length > 1 && unit[1] === unit[1].toUpperCase()) {
    out.push({ f: p, why: `سابقة ${unit[0]} (×${p})` });
  }
  return out;
}

// وسيط واحد → قيمة جافاسكربت. يُعيد {ok:false} لما لا يُفهم بلا تخمين.
function parseArg(raw) {
  const s = raw.trim();
  if (!s) return { ok: false, why: 'وسيط فارغ' };
  if (/^-?\d+(\.\d+)?([eE]-?\d+)?$/.test(s)) return { ok: true, v: Number(s) };
  if (/^'[^']*'$/.test(s) || /^"[^"]*"$/.test(s)) return { ok: true, v: s.slice(1, -1) };
  if (s === 'true' || s === 'false') return { ok: true, v: s === 'true' };
  if (s === 'null') return { ok: true, v: null };
  // ثابت مصدَّر، ومساره بالنقاط: FOULING.water · ROUGHNESS.castIron
  const m = s.match(/^([A-Za-z_$][\w$]*)((?:\.[A-Za-z_$][\w$]*)*)$/);
  if (m && API.has(m[1])) {
    let v = API.get(m[1]).value;
    for (const k of m[2].split('.').filter(Boolean)) {
      if (v == null || !(k in v)) return { ok: false, why: `المفتاح ${k} غير موجود في ${m[1]}` };
      v = v[k];
    }
    return { ok: true, v };
  }
  return { ok: false, why: `وسيط غير مفهوم: ${s}` };
}

// تقسيم الوسائط على الفواصل العليا فقط (لا داخل أقواس أو نصوص)
function splitArgs(s) {
  const out = []; let depth = 0, quote = null, cur = '';
  for (const ch of s) {
    if (quote) { cur += ch; if (ch === quote) quote = null; continue; }
    if (ch === "'" || ch === '"') { quote = ch; cur += ch; continue; }
    if (ch === '(' || ch === '{' || ch === '[') depth++;
    if (ch === ')' || ch === '}' || ch === ']') depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim() !== '' || out.length) out.push(cur);
  return out;
}

const decimalsOf = s => (s.includes('.') ? s.split('.')[1].length : 0);

const failures = [], skipped = [], passes = [], truncated = [], rescaled = [];

// سجلّات تاريخية تقتبس الأرقام **الخاطئة** عمدًا لتوثيقها — فحصها يقلب المعنى
const HISTORICAL = /(review-findings\.json|book-errors\.json|lessons-learned\.md|DELIVERY\.md)$/;

for (const file of allFiles) {
  if (!SCAN_EXT.test(file)) continue;
  // الأداة لا تفحص نفسها ولا بوابات التحقق (ادّعاءاتها مفحوصة أصلًا بتشغيلها)
  if (/verify-claims\.mjs$/.test(file)) continue;
  if (HISTORICAL.test(file)) continue;
  let text;
  try { text = readFileSync(file, 'utf8'); } catch { continue; }
  const rel = relative(ROOT, file).split(sep).join('/');
  const lines = text.split('\n');

  for (let i = 0; i < lines.length; i++) {
    CLAIM.lastIndex = 0;
    let m;
    while ((m = CLAIM.exec(lines[i])) !== null) {
      const [, name, argsRaw] = m;
      const where = `${rel}:${i + 1}`;

      // ── نهاية السلسلة الحسابية هي الادّعاء ────────────────────────────
      // `carbonFromDark(0.7059) = 0.022 + 0.748 × 0.7059 = 0.550 %C` اشتقاقٌ
      // مكتوب خطوةً خطوة، والمدَّعى آخره لا أوّله. فإن تلا الرقمَ **مؤثر حسابي**
      // تُتابَع السلسلة إلى `=` التالية. وما تلاه سهمٌ أو فاصل (`←` `·`) فليس
      // سلسلة بل ادّعاء جديد — فيُوقَف عنده كي لا يُخلط ادّعاءان في سطر واحد.
      let expectedRaw = m[3], unitRaw = m[4];
      let tail = lines[i].slice(m.index + m[0].length);
      const NEXT = /^\s*[+\-−×*÷/]\s*[^=·،;|]*?=\s*(-?\d+(?:[.,]\d+)?)\s*([A-Za-zµ°%]+(?:[·/][A-Za-zµ°]+)*)?/;
      for (let hop = 0; hop < 6; hop++) {
        const n = tail.match(NEXT);
        if (!n) break;
        expectedRaw = n[1]; unitRaw = n[2];
        tail = tail.slice(n[0].length);
      }

      const claim = `${name}(${argsRaw.trim()}) = ${expectedRaw}${unitRaw ? ' ' + unitRaw : ''}`;

      const parts = argsRaw.trim() === '' ? [] : splitArgs(argsRaw);
      const parsed = parts.map(parseArg);
      const bad = parsed.find(p => !p.ok);
      if (bad) { skipped.push({ where, claim, why: bad.why }); continue; }

      let actual;
      try { actual = API.get(name).value(...parsed.map(p => p.v)); }
      catch (err) { failures.push({ where, claim, why: `رمت الدالة: ${err.message}` }); continue; }

      if (actual && typeof actual === 'object') {
        skipped.push({ where, claim, why: 'الدالة تُرجع كائنًا والادّعاء رقم مفرد — يحتاج مفتاحًا صريحًا' });
        continue;
      }
      if (typeof actual !== 'number' || !Number.isFinite(actual)) {
        failures.push({ where, claim, why: `المخرَج ليس عددًا منتهيًا: ${actual}` });
        continue;
      }

      const expStr = expectedRaw.replace(',', '.');
      const expected = Number(expStr);
      const d = decimalsOf(expStr);
      const ulp = Math.pow(10, -d);                  // وحدة آخر منزلة مكتوبة
      const EPS = 1e-9;                              // وقاية من تمثيل الفاصلة العائمة

      // المحاولات بالترتيب: بلا مواءمة، ثم بمعاملات الوحدة المكتوبة إن وُجدت
      const attempts = [{ f: 1, why: null }, ...unitScales(unitRaw)];
      let done = false;
      for (const at of attempts) {
        const target = expected * at.f;
        const tol = 0.5 * ulp * at.f + EPS * Math.max(1, Math.abs(target));
        if (Math.abs(actual - target) <= tol) {
          (at.why ? rescaled : passes).push({ where, claim, why: at.why });
          done = true; break;
        }
        // مكتوب مقتطعًا لا مقرَّبًا — شائع ومقصود في حدود الأمان (لا تُرفع سعة بالتقريب)
        if (actual > target && actual - target < ulp * at.f) {
          truncated.push({ where, claim, why: `المحرك ${Number(actual.toFixed(Math.max(d, 4)))} — مكتوب مقتطعًا${at.why ? ' بعد ' + at.why : ''}` });
          done = true; break;
        }
      }
      if (done) continue;

      failures.push({
        where, claim,
        why: `المحرك يعطي ${Number(actual.toFixed(Math.max(d, 4)))} لا ${expected}` +
          (unitRaw ? ` (وحدة الادّعاء «${unitRaw}» جُرّبت ولم توائم)` : ''),
      });
    }
  }
}

// ── التقرير ────────────────────────────────────────────────────────────────
const line = '─'.repeat(74);
console.log('\n' + line);
console.log(`بوابة الادّعاءات — ${relative(process.cwd(), ROOT) || '.'}`);
console.log(line);
console.log(`المحركات: ${engineFiles.length} · الدوال المصدَّرة: ${FNS.length}`);
console.log(`الادّعاءات المفحوصة: ${passes.length + rescaled.length + truncated.length + failures.length}` +
  (skipped.length ? ` · المتخطّاة: ${skipped.length}` : ''));
if (rescaled.length) console.log(`   منها ${rescaled.length} طابقت بعد مواءمة الوحدة المكتوبة`);
if (truncated.length) console.log(`   ومنها ${truncated.length} مكتوبة مقتطعة لا مقرَّبة`);

if (collisions.length) {
  console.log(`\n⚠️  أسماء مصدَّرة من محركين بقيمتين مختلفتين (${collisions.length}):`);
  for (const c of collisions.slice(0, 8)) console.log(`   · ${c.name}: ${c.a} ↔ ${c.b}`);
  console.log('   الفحص استعمل الأخيرة — وحّد الاسم أو افصله.');
}

if (VERBOSE && passes.length) {
  console.log('\nالناجحة:');
  for (const p of passes) console.log(`  ✅ ${p.claim}   (${p.where})`);
}

if (rescaled.length && VERBOSE) {
  console.log(`\nطابقت بعد مواءمة الوحدة (${rescaled.length}):`);
  for (const r of rescaled) console.log(`  ⇄ ${r.claim}   ${r.why}   (${r.where})`);
}

if (truncated.length) {
  console.log(`\nمقتطعة لا مقرَّبة (${truncated.length}) — مقبولة، وتُعرض كي تراها العين:`);
  for (const t of truncated) console.log(`  ✂ ${t.claim}\n     ${t.where} — ${t.why}`);
}

if (skipped.length && VERBOSE) {
  console.log(`\nمتخطّاة (${skipped.length}) — لم تُفحص، وليست ناجحة:`);
  for (const s of skipped) console.log(`  ○ ${s.claim}\n     ${s.where} — ${s.why}`);
}

if (failures.length) {
  console.log(`\n❌ ادّعاءات لا تطابق المحرك (${failures.length}):\n`);
  for (const f of failures) {
    console.log(`  ✗ ${f.claim}`);
    console.log(`     ${f.where}`);
    console.log(`     ${f.why}\n`);
  }
  console.log(line);
  console.log('⛔ البوابة مغلقة. لا تُعدَّل الأرقام لتطابق — راجع أيّها الصواب أولًا.');
  console.log(line + '\n');
  process.exit(1);
}

console.log(line);
console.log(`✅ البوابة مفتوحة — ${passes.length + rescaled.length + truncated.length} ادّعاءً كلها تطابق مخرَج المحرك.`);
if (skipped.length) console.log(`   (${skipped.length} متخطّاة — شغّل --verbose لمعرفة سببها.)`);
console.log(line + '\n');

// عقد المفاهيم — مصدر الحقيقة الوحيد لمفردات المقرر ومخرجاته
// يستهلكه: المنصة (الدروس والأسئلة والمحاكيات والمسرد ومحرك الاستحضار المتباعد)
//           وحقيبة القاعة إن وُجدت (الحصص والجلسات العملية)
// ويفحصه: node tools/validate-course.mjs
// ملف بيانات خالص — لا منطق.
//
// ═══════════════════════════════════════════════════════════════════
// لماذا يوجد هذا الملف أصلًا؟
// ═══════════════════════════════════════════════════════════════════
// بلا عقد مفاهيم يصير كل منتج من منتجات المقرر جزيرة: الدرس يشرح شيئًا، والسؤال
// يقيس شيئًا آخر، والمحاكاة تمرّن ثالثًا، ولا أحد يكتشف الفجوة. العقد يجمعها
// بمعرّف واحد لكل مفهوم، فيصير بالإمكان أن يسأل المحقق سؤالًا واحدًا حاسمًا:
// هل كل مفهوم جوهري يُدرَّس **و**يُقاس **و**يُتمرَّن **و**يُعرَّف؟
//
// ═══════════════════════════════════════════════════════════════════
// البنية: تصديران اثنان لا ثالث لهما
// ═══════════════════════════════════════════════════════════════════
// OUTCOMES — مخرجات التعلّم. كل مخرَج جملة واحدة تبدأ بفعل قابل للملاحظة
//            (يصنّف، يحسب، يشخّص، يختار…) لا بـ«يفهم» و«يدرك» فتلك لا تُقاس.
//            { id: 'O1', text: '…' }
//
// CONCEPTS — مفردات المقرر. حقول المفهوم:
//   id      — المعرّف. منقول **حرفيًا** من وسوم concepts في ملفات الوحدات
//             (data/unitN.js) ومن وسوم concept في بنوك الأسئلة. لا يُخترع هنا
//             ولا يُغيَّر بعد كتابته — لأنه المفتاح الذي يربط المنتجات كلها.
//   label   — التسمية العربية القصيرة (تظهر للمتدرب في «مراجعة اليوم»).
//   term    — المصطلح الإنجليزي المقابل.
//   outcome — معرّف المخرَج الذي يخدمه. **واحد فقط**: لو خدم مفهوم مخرَجين
//             فغالبًا هو مفهومان اثنان مدموجان، فافصلهما.
//   depth   — عمق المعالجة، ويحدّد ما يطالب به المحقق (انظر الجدول أدناه).
//   needs   — مفاهيم سابقة لازمة معرفيًا لفهمه. يفحص المحقق أن كل مفهوم فيها
//             يُدرَّس في درس أسبق أو في الدرس نفسه، ويرفض الدورات.
//
// ═══════════════════════════════════════════════════════════════════
// قيم depth الثلاث — وما يفرضه كلٌّ منها
// ═══════════════════════════════════════════════════════════════════
//   core     — المفهوم الذي لو خرج المتدرب بلا إتقانه لضاع المقرر.
//              يُلزِم المحقق بسلسلة كاملة (وأي نقص فيها **خطأ** يوقف البوابة):
//              يُدرَّس في درس + يُقاس بسؤال + يُتمرَّن (محاكاة أو جلسة عملية)
//              + له مدخل في المسرد + يُعرَض في حصة قاعة (إن وُجدت حقيبة قاعة).
//   support  — مفهوم مساند يحمل الجوهري ولا يقوم مقامه.
//              يُلزِم: يُدرَّس + يُقاس. وما نقص فوق ذلك **تحذير** لا خطأ.
//   aware    — مفهوم للتعرّف فقط (سياق، تسمية، ثقافة مهنية).
//              يُلزِم: يُدرَّس فقط.
//
// القاعدة العملية: اجعل core أقلية معدودة. مقرر كل مفاهيمه core مقرر بلا أولويات،
// وسلسلة المواءمة فيه تنكسر عند أول مفهوم لم تُبنَ له محاكاة.
//
// ═══════════════════════════════════════════════════════════════════
// ما تراه أدناه عيّنة، لا محتوى مقرر
// ═══════════════════════════════════════════════════════════════════
// أربعة مفاهيم ومخرَجان اثنان يطابقون وحدة العيّنة في data/unit1.js.
// احذفهما كليهما واكتب مقررك مكانهما — وأبقِ على الترتيب نفسه: مخرجات أولًا،
// ثم المفاهيم مجمَّعة بالوحدة والدرس مع تعليق يفصل بينها.
//
// تشغيل `node tools/validate-course.mjs` على العيّنة يعطي **صفر أخطاء**
// وثلاثة تحذيرات مقصودة تُريك شكل الفجوة قبل أن تقع فيها:
//   · مدخلان في المسرد بلا id (حقل id في المسرد اختياري — من لم يُربط لا يُحسب تعريفًا)
//   · المخرَج O1 لا يخدمه مفهوم core (مخرَج كل مفاهيمه مساندة مخرَج سطحي — راجعه)

export const OUTCOMES = [
  { id: 'O1', text: 'يفسّر العلاقة بين التركيب الذري ونوع الرابطة وخواص المادة الهندسية.' },
  { id: 'O2', text: 'يصف البنية البلورية للفلزات ويحسب متغيّرات الخلية الوحيدة.' },
  { id: 'O3', text: 'يحلّل أثر عيوب البنية على تشكيل المعادن وخواصها الميكانيكية.' },
  { id: 'O4', text: 'يقرأ منحنيات التبريد ومخططات الأطوار ويستنتج البنية والنِّسَب.' },
  { id: 'O5', text: 'يختار المعالجة الحرارية المناسبة ويتنبّأ بأثرها على البنية والصلادة.' },
  { id: 'O6', text: 'يشخّص نوع التآكل ويحسب معدّله ويختار طريقة الوقاية المناسبة.' },
  { id: 'O7', text: 'يجهّز عيّنة ويفحصها مجهريًا ويدوّن تقريرًا فنيًا.' },
  { id: 'O8', text: 'يطبّق اشتراطات السلامة وعزل الطاقة في معمل المواد.' },
  { id: 'O9', text: 'يميّز اللدائن اللدنة حراريًا من المتصلّدة حراريًا ويحدّد ملاءمتها لتطبيقات الصيانة.' },
];

// ═══════════════════════════════════════════════════════════════════
// مفردات المقرر — 89 مفهومًا نظريًا (50 منها core) + مفاهيم المعمل
// ═══════════════════════════════════════════════════════════════════
// المصدر الحاكم: ingest/course-map-theory.md §د و ingest/course-map-lab.md.
// **المعرّفات لا تُغيَّر بعد اعتمادها** — هي المفتاح الذي يربط الدروس والأسئلة
// والمحاكيات والمحطات والمسرد والحصص.
//
// تسميات موحَّدة بقرار صريح (سجل الأخطاء T-24 وT-25): «الأوستنيت» و«البيرلايت»
// و«الفرايت»، و«لدن حراريًا / متصلّد حراريًا» بدل النقحرة غير المعيارية في الحقيبة،
// و«الإيلاستومير» بدل «الأستوميير».

export const CONCEPTS = [
  // ═════ u1 — من الذرة إلى المادة ═════
  { id: 'atomic-structure', label: 'التركيب الذري', term: 'Atomic structure', outcome: 'O1', depth: 'support', needs: [] },
  { id: 'atomic-number', label: 'العدد الذري', term: 'Atomic number', outcome: 'O1', depth: 'support', needs: ['atomic-structure'] },
  { id: 'atomic-weight', label: 'الوزن الذري', term: 'Atomic weight', outcome: 'O1', depth: 'support', needs: ['atomic-structure'] },
  { id: 'mole', label: 'المول', term: 'Mole', outcome: 'O1', depth: 'aware', needs: ['atomic-weight'] },
  { id: 'electron-shell', label: 'المدار الإلكتروني', term: 'Electron shell', outcome: 'O1', depth: 'support', needs: ['atomic-structure'] },
  { id: 'valence-electrons', label: 'إلكترونات التكافؤ', term: 'Valence electrons', outcome: 'O1', depth: 'core', needs: ['electron-shell'] },
  { id: 'ion', label: 'الأيون', term: 'Ion', outcome: 'O1', depth: 'support', needs: ['valence-electrons'] },
  { id: 'ionic-bond', label: 'الرابطة الأيونية', term: 'Ionic bond', outcome: 'O1', depth: 'core', needs: ['ion', 'valence-electrons'] },
  { id: 'covalent-bond', label: 'الرابطة التساهمية', term: 'Covalent bond', outcome: 'O1', depth: 'core', needs: ['valence-electrons'] },
  { id: 'metallic-bond', label: 'الرابطة الفلزية', term: 'Metallic bond', outcome: 'O1', depth: 'core', needs: ['valence-electrons'] },
  { id: 'secondary-bond', label: 'الروابط الثانوية', term: 'Secondary bonds', outcome: 'O1', depth: 'support', needs: [] },

  // ═════ u2 — البنية البلورية للفلزات ═════
  { id: 'space-lattice', label: 'الشبكة الفراغية', term: 'Space lattice', outcome: 'O2', depth: 'support', needs: [] },
  { id: 'unit-cell', label: 'الخلية الوحيدة', term: 'Unit cell', outcome: 'O2', depth: 'core', needs: ['space-lattice'] },
  { id: 'crystal-system', label: 'النظام البلوري', term: 'Crystal system', outcome: 'O2', depth: 'aware', needs: ['space-lattice'] },
  { id: 'bcc', label: 'المكعب مركزي الجسم', term: 'Body-centered cubic', outcome: 'O2', depth: 'core', needs: ['unit-cell'] },
  { id: 'fcc', label: 'المكعب مركزي الوجه', term: 'Face-centered cubic', outcome: 'O2', depth: 'core', needs: ['unit-cell'] },
  { id: 'hcp', label: 'السداسي محكم التعبئة', term: 'Hexagonal close-packed', outcome: 'O2', depth: 'support', needs: ['unit-cell'] },
  { id: 'apf', label: 'معامل الازدحام الذري', term: 'Atomic packing factor', outcome: 'O2', depth: 'core', needs: ['unit-cell', 'bcc', 'fcc'] },
  { id: 'crystal-direction', label: 'المتجه البلوري', term: 'Crystallographic direction', outcome: 'O2', depth: 'support', needs: ['unit-cell'] },
  { id: 'miller-plane', label: 'المستوى البلوري', term: 'Miller plane', outcome: 'O2', depth: 'core', needs: ['unit-cell'] },

  // ═════ u3 — العيوب في المواد الصلبة ═════
  { id: 'vacancy', label: 'الفراغ', term: 'Vacancy', outcome: 'O3', depth: 'core', needs: ['unit-cell'] },
  { id: 'self-interstitial', label: 'الإقحام المتجانس', term: 'Self-interstitial', outcome: 'O3', depth: 'support', needs: ['unit-cell'] },
  { id: 'substitutional-atom', label: 'الذرة الإبدالية', term: 'Substitutional atom', outcome: 'O3', depth: 'core', needs: ['unit-cell'] },
  { id: 'interstitial-atom', label: 'الذرة المقحمة الغريبة', term: 'Interstitial atom', outcome: 'O3', depth: 'core', needs: ['unit-cell'] },
  { id: 'dislocation', label: 'الانخلاع', term: 'Dislocation', outcome: 'O3', depth: 'core', needs: ['unit-cell'] },
  { id: 'slip', label: 'الانزلاق', term: 'Slip', outcome: 'O3', depth: 'core', needs: ['dislocation'] },
  { id: 'ductility', label: 'اللدونة', term: 'Ductility', outcome: 'O3', depth: 'support', needs: ['slip'] },
  { id: 'edge-dislocation', label: 'الانخلاع الحرفي', term: 'Edge dislocation', outcome: 'O3', depth: 'core', needs: ['dislocation'] },
  { id: 'screw-dislocation', label: 'الانخلاع اللولبي', term: 'Screw dislocation', outcome: 'O3', depth: 'support', needs: ['dislocation'] },
  { id: 'grain-boundary', label: 'حدّ الحبيبة', term: 'Grain boundary', outcome: 'O3', depth: 'core', needs: ['unit-cell'] },
  { id: 'grain-size', label: 'حجم الحبيبة', term: 'Grain size', outcome: 'O3', depth: 'core', needs: ['grain-boundary', 'dislocation'] },
  { id: 'cold-work', label: 'التشكيل على البارد', term: 'Cold working', outcome: 'O3', depth: 'support', needs: ['dislocation', 'slip'] },
  { id: 'solute-pinning', label: 'إعاقة الذرات الغريبة', term: 'Solute pinning', outcome: 'O3', depth: 'support', needs: ['dislocation', 'substitutional-atom'] },

  // ═════ u4 — التحولات الطورية والسبائك ═════
  { id: 'alloy', label: 'السبيكة', term: 'Alloy', outcome: 'O4', depth: 'support', needs: [] },
  { id: 'phase', label: 'الطور', term: 'Phase', outcome: 'O4', depth: 'support', needs: [] },
  { id: 'solid-solution', label: 'المحلول الجامد', term: 'Solid solution', outcome: 'O4', depth: 'support', needs: ['alloy', 'phase'] },
  { id: 'cooling-curve', label: 'منحنى التبريد', term: 'Cooling curve', outcome: 'O4', depth: 'core', needs: ['phase'] },
  { id: 'liquidus', label: 'خط الانصهار', term: 'Liquidus', outcome: 'O4', depth: 'core', needs: ['cooling-curve'] },
  { id: 'solidus', label: 'خط التجمّد', term: 'Solidus', outcome: 'O4', depth: 'support', needs: ['cooling-curve'] },
  { id: 'phase-diagram', label: 'مخطط الأطوار المتزنة', term: 'Phase diagram', outcome: 'O4', depth: 'core', needs: ['cooling-curve', 'phase'] },
  { id: 'lever-rule', label: 'قاعدة الرافعة', term: 'Lever rule', outcome: 'O4', depth: 'core', needs: ['phase-diagram'] },
  { id: 'eutectic', label: 'اليوتكتيك', term: 'Eutectic', outcome: 'O4', depth: 'core', needs: ['phase-diagram'] },
  { id: 'solubility-limit', label: 'حدّ الذوبان', term: 'Solubility limit', outcome: 'O4', depth: 'support', needs: ['phase-diagram', 'solid-solution'] },
  { id: 'ferrite', label: 'الفرايت', term: 'Ferrite', outcome: 'O4', depth: 'core', needs: ['phase-diagram', 'bcc'] },
  { id: 'austenite', label: 'الأوستنيت', term: 'Austenite', outcome: 'O4', depth: 'core', needs: ['phase-diagram', 'fcc'] },
  { id: 'cementite', label: 'السمنتيت', term: 'Cementite', outcome: 'O4', depth: 'core', needs: ['phase-diagram'] },
  { id: 'pearlite', label: 'البيرلايت', term: 'Pearlite', outcome: 'O4', depth: 'core', needs: ['ferrite', 'cementite'] },
  { id: 'eutectoid', label: 'اليوتكتويد', term: 'Eutectoid', outcome: 'O4', depth: 'core', needs: ['pearlite', 'austenite'] },
  { id: 'carbon-steel', label: 'الصلب الكربوني', term: 'Carbon steel', outcome: 'O4', depth: 'core', needs: ['eutectoid'] },
  { id: 'cast-iron', label: 'حديد الزهر', term: 'Cast iron', outcome: 'O4', depth: 'support', needs: ['eutectoid', 'cementite'] },
  { id: 'nonferrous-alloy', label: 'السبائك غير الحديدية', term: 'Non-ferrous alloys', outcome: 'O4', depth: 'aware', needs: ['alloy'] },

  // ═════ u5 — المعالجات الحرارية للصلب الكربوني ═════
  { id: 'heat-treatment', label: 'المعالجة الحرارية', term: 'Heat treatment', outcome: 'O5', depth: 'support', needs: ['phase-diagram'] },
  { id: 'critical-temperature', label: 'درجات الحرارة الحرجة', term: 'Critical temperatures', outcome: 'O5', depth: 'core', needs: ['eutectoid', 'heat-treatment'] },
  { id: 'cooling-rate', label: 'معدل التبريد', term: 'Cooling rate', outcome: 'O5', depth: 'core', needs: ['heat-treatment'] },
  { id: 'annealing', label: 'التخمير', term: 'Annealing', outcome: 'O5', depth: 'core', needs: ['heat-treatment', 'critical-temperature'] },
  { id: 'recrystallization', label: 'إعادة البلورة', term: 'Recrystallization', outcome: 'O5', depth: 'support', needs: ['annealing', 'cold-work'] },
  { id: 'spheroidizing', label: 'تخمير التكوير', term: 'Spheroidizing', outcome: 'O5', depth: 'support', needs: ['annealing', 'cementite'] },
  { id: 'stress-relief', label: 'التخمير تحت الحرج', term: 'Stress-relief annealing', outcome: 'O5', depth: 'support', needs: ['annealing', 'cold-work'] },
  { id: 'normalizing', label: 'المعادلة', term: 'Normalizing', outcome: 'O5', depth: 'core', needs: ['heat-treatment', 'critical-temperature'] },
  { id: 'grain-refinement', label: 'تنعيم الحبيبات', term: 'Grain refinement', outcome: 'O5', depth: 'support', needs: ['normalizing', 'grain-size'] },
  { id: 'hardening', label: 'التصليد', term: 'Hardening', outcome: 'O5', depth: 'core', needs: ['heat-treatment', 'austenite', 'cooling-rate'] },
  { id: 'martensite', label: 'المارتنسايت', term: 'Martensite', outcome: 'O5', depth: 'core', needs: ['hardening'] },
  { id: 'quench-medium', label: 'وسط الإخماد', term: 'Quench medium', outcome: 'O5', depth: 'core', needs: ['hardening', 'cooling-rate'] },
  { id: 'hardness', label: 'الصلادة', term: 'Hardness', outcome: 'O5', depth: 'core', needs: [] },
  { id: 'tempering', label: 'المراجعة', term: 'Tempering', outcome: 'O5', depth: 'core', needs: ['hardening', 'martensite'] },
  { id: 'toughness', label: 'المتانة', term: 'Toughness', outcome: 'O5', depth: 'support', needs: ['hardness'] },
  { id: 'brittleness', label: 'القصافة', term: 'Brittleness', outcome: 'O5', depth: 'support', needs: ['hardness'] },
  { id: 'microstructure', label: 'البنية المجهرية', term: 'Microstructure', outcome: 'O5', depth: 'core', needs: ['pearlite', 'martensite'] },

  // ═════ u6 — تآكل المعادن ═════
  { id: 'corrosion', label: 'التآكل', term: 'Corrosion', outcome: 'O6', depth: 'core', needs: [] },
  { id: 'anode', label: 'الآنود', term: 'Anode', outcome: 'O6', depth: 'core', needs: ['corrosion'] },
  { id: 'cathode', label: 'الكاثود', term: 'Cathode', outcome: 'O6', depth: 'core', needs: ['corrosion'] },
  { id: 'electrolyte', label: 'الإلكتروليت', term: 'Electrolyte', outcome: 'O6', depth: 'support', needs: ['corrosion'] },
  { id: 'galvanic-series', label: 'السلسلة الكهروكيميائية', term: 'Galvanic series', outcome: 'O6', depth: 'support', needs: ['anode', 'cathode'] },
  { id: 'galvanic-cell', label: 'الخلية الجلفانية', term: 'Galvanic cell', outcome: 'O6', depth: 'core', needs: ['anode', 'cathode', 'electrolyte'] },
  { id: 'cell-emf', label: 'القوة الكهربية الدافعة', term: 'Cell EMF', outcome: 'O6', depth: 'core', needs: ['galvanic-cell', 'galvanic-series'] },
  { id: 'pitting', label: 'التآكل بالنقر', term: 'Pitting corrosion', outcome: 'O6', depth: 'support', needs: ['corrosion'] },
  { id: 'crevice-corrosion', label: 'التآكل بين الفجوات', term: 'Crevice corrosion', outcome: 'O6', depth: 'support', needs: ['corrosion'] },
  { id: 'erosion-corrosion', label: 'التآكل بعامل ميكانيكي', term: 'Erosion-corrosion', outcome: 'O6', depth: 'support', needs: ['corrosion'] },
  { id: 'intergranular-corrosion', label: 'التآكل بين حدود الحبيبات', term: 'Intergranular corrosion', outcome: 'O6', depth: 'support', needs: ['corrosion', 'grain-boundary'] },
  { id: 'corrosion-rate', label: 'معدل التآكل', term: 'Corrosion rate', outcome: 'O6', depth: 'core', needs: ['corrosion'] },
  { id: 'coating', label: 'التغطية', term: 'Coating', outcome: 'O6', depth: 'core', needs: ['corrosion'] },
  { id: 'galvanizing', label: 'الجلفنة', term: 'Galvanizing', outcome: 'O6', depth: 'core', needs: ['galvanic-series', 'coating'] },
  { id: 'cathodic-protection', label: 'الحماية الكاثودية', term: 'Cathodic protection', outcome: 'O6', depth: 'core', needs: ['galvanic-cell', 'anode'] },

  // ═════ u7 — اللدائن ═════
  { id: 'monomer', label: 'المونومر', term: 'Monomer', outcome: 'O9', depth: 'support', needs: ['covalent-bond'] },
  { id: 'polymerization', label: 'البلمرة', term: 'Polymerization', outcome: 'O9', depth: 'support', needs: ['monomer', 'covalent-bond'] },
  { id: 'polymer', label: 'البوليمر', term: 'Polymer', outcome: 'O9', depth: 'support', needs: ['monomer', 'polymerization'] },
  { id: 'thermoplastic', label: 'اللدن حراريًا', term: 'Thermoplastic', outcome: 'O9', depth: 'core', needs: ['polymer', 'secondary-bond'] },
  { id: 'thermoset', label: 'المتصلّد حراريًا', term: 'Thermoset', outcome: 'O9', depth: 'core', needs: ['polymer'] },
  { id: 'elastomer', label: 'الإيلاستومير', term: 'Elastomer', outcome: 'O9', depth: 'core', needs: ['polymer'] },

  // ═════ المعمل — مفاهيم O8 (السلامة) ═════
  // تُدرَّس وتُقاس وتُتمرَّن في منصة المعمل (المحطات s1..s13)، لا في منصة النظري.
  { id: 'lab-safety', label: 'سلامة المعمل', term: 'Laboratory safety', outcome: 'O8', depth: 'core', needs: [] },
  { id: 'loto', label: 'عزل الطاقة', term: 'Lockout–Tagout', outcome: 'O8', depth: 'core', needs: ['lab-safety'] },
  { id: 'ppe', label: 'معدات الوقاية الشخصية', term: 'Personal protective equipment', outcome: 'O8', depth: 'core', needs: ['lab-safety'] },

  // ═════ المعمل — مفاهيم O7 (تجهيز العيّنة وفحصها وتقريرها) ═════
  { id: 'specimen-selection', label: 'اختيار العيّنة', term: 'Specimen selection', outcome: 'O7', depth: 'core', needs: [] },
  { id: 'sectioning', label: 'قطع العيّنة', term: 'Sectioning', outcome: 'O7', depth: 'core', needs: ['specimen-selection'] },
  { id: 'mounting', label: 'الإسناد (التحضين)', term: 'Mounting', outcome: 'O7', depth: 'core', needs: ['sectioning'] },
  { id: 'grinding', label: 'الصنفرة', term: 'Grinding', outcome: 'O7', depth: 'core', needs: ['mounting'] },
  { id: 'polishing', label: 'التلميع', term: 'Polishing', outcome: 'O7', depth: 'core', needs: ['grinding'] },
  { id: 'etching', label: 'التنميش (الإظهار)', term: 'Etching', outcome: 'O7', depth: 'core', needs: ['polishing'] },
  { id: 'optical-microscope', label: 'المجهر الضوئي', term: 'Optical microscope', outcome: 'O7', depth: 'core', needs: [] },
  { id: 'magnification', label: 'قوة التكبير', term: 'Magnification', outcome: 'O7', depth: 'core', needs: ['optical-microscope'] },
  { id: 'microstructure-reading', label: 'قراءة البنية المجهرية', term: 'Microstructure reading', outcome: 'O7', depth: 'core', needs: ['optical-microscope', 'microstructure'] },
  { id: 'phase-fraction', label: 'نسبة الطور', term: 'Phase fraction', outcome: 'O7', depth: 'core', needs: ['microstructure-reading'] },
  { id: 'inclusions', label: 'الشوائب والدخائل', term: 'Inclusions', outcome: 'O7', depth: 'support', needs: ['polishing'] },
  { id: 'technical-report', label: 'التقرير الفني', term: 'Technical report', outcome: 'O7', depth: 'core', needs: [] },

  // ═════ مفاهيم أضافها الشقّ العملي إلى مخرَجات نظرية قائمة ═════
  { id: 'dendrite', label: 'التبلور الشجيري', term: 'Dendrite', outcome: 'O4', depth: 'support', needs: ['cooling-curve'] },
  { id: 'soak-time', label: 'زمن الإبقاء', term: 'Soak time', outcome: 'O5', depth: 'core', needs: ['heat-treatment'] },
  { id: 'area-ratio', label: 'نسبة مساحة الآنود إلى الكاثود', term: 'Anode-to-cathode area ratio', outcome: 'O6', depth: 'core', needs: ['galvanic-cell'] },
];

// الوحدة الرابعة: التحولات الطورية والسبائك — 6 دروس × 25 دقيقة (150 دقيقة)
// ملف بيانات خالص (ES Module) بلا أي منطق.
//
// ═══════════════════════════════════════════════════════════════════
// جدول الأرقام القانوني المستعمل هنا (SPEC §7 — لا يُستعمل غيره):
//   0.022 %C أقصى ذوبان في الفرايت · 0.77 %C @ 727°C اليوتكتويد
//   2.11 %C @ 1147°C أقصى ذوبان في الأوستنيت · 4.30 %C @ 1147°C اليوتكتيك
//   6.67 %C السمنتيت Fe₃C · يوتكتيك Pb-Sn = 61.9 %Sn @ 183°C
//   انصهار: الرصاص 327°C · القصدير 232°C · النحاس 1085°C · النيكل 1453°C · الألومنيوم 660°C
//   حدود الذوبان في Pb-Sn: 19.2 %Sn في الرصاص · 2.5 %Pb في القصدير
//
// تصحيحات صامتة مطبَّقة في هذه الوحدة (book-errors.json):
//   T-09  توحيد التسمية «اليوتكتيك» في كل مواضعها.
//   T-10  أقصى ذوبان للكربون في الأوستنيت 2.11 %C عند 1147°C (لا 2% عند 727°C).
//   T-11  دلتا-فرايت δ بناؤه BCC كالفرايت α (لا FCC).
//   T-12  نتائج المثال المحلول لقاعدة الرافعة مضروبة في 100: 93.6 / 6.4 / 42.8 / 57.2
//         (الأصل طبع 0.94 / 0.06 / 0.43 / 0.57).
//   T-13  لا إحالة إلى أرقام أشكال الحقيبة إطلاقًا (ترقيمها مكسور) — الأشكال مبنية هنا.
//   T-14  محور الكربون ينتهي عند 6.67 %C ولا وجود لأي قيمة بعدها.
//   D-01  تُعتمد أرقام الحقيبة (2.11 / 1147) لا أرقام المراجع الأخرى.
// ═══════════════════════════════════════════════════════════════════

export const UNIT4 = {
  id: 'u4',
  title: 'التحولات الطورية والسبائك',
  icon: 'trending-down',
  color: '#f97316',
  tagline: 'مخطط واحد يقرأ لك ما بداخل القطعة قبل أن تكسرها',
  lessons: [
    // ============================================================
    // u4l1 — لماذا لا نستعمل الفلز النقي؟
    // ============================================================
    {
      id: 'u4l1',
      title: 'لماذا لا نستعمل الفلز النقي؟',
      minutes: 25,
      concepts: ['alloy', 'phase', 'solid-solution'],
      blocks: [
        {
          t: 'concept',
          title: 'عمود إدارة من حديد نقي؟',
          icon: '🛠',
          html: 'أنقى حديد وأغلاه… ولا يصلح عمودًا. الفلز النقي <b>لين وضعيف</b> ولا يحتمل حمل التشغيل. الحلّ ليس نقاءً أكثر بل <b>شوائب مقصودة</b>: أذِب <span class="ltr">1% C</span> في الحديد الصرف فتخرج لك <span class="term">سبيكة<i>Alloy</i></span> عالية المقاومة اسمها الصلب الكربوني. كل قطعة تفكّها اليوم في الورشة سبيكة، لا فلز نقي.',
        },
        {
          t: 'concept',
          title: 'الطور: الكلمة التي يتكلم بها المخطط',
          icon: '🔍',
          html: '<span class="term">الطور<i>Phase</i></span> جزء متجانس من المادة له خواصه الفيزيائية والكيميائية والميكانيكية المميزة. كوب شاي ذاب سكره كله = <b>طور واحد</b>. كوب ماء فيه قطع ثلج = <b>طوران</b>، لأن خواص الثلج غير خواص الماء. وفي القطعة الصلبة الأمر نفسه تمامًا: قد تحمل طورًا واحدًا، وقد تحمل طورين مختلفَي الصلادة تراهما تحت المجهر.',
        },
        {
          t: 'figure',
          caption: '<span class="term">المحلول الجامد<i>Solid solution</i></span> نوعان: <b>إحلالي</b> تحلّ فيه الذرة الغريبة محلّ ذرة أصلية، و<b>بيني</b> تسكن فيه الفراغ بين الذرات — وهذا ما تفعله ذرة الكربون داخل الحديد.',
          svg: '<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg"><text x="325" y="22" text-anchor="middle" fill="var(--c-text)" font-size="15" font-weight="bold">إحلالي</text><text x="105" y="22" text-anchor="middle" fill="var(--c-text)" font-size="15" font-weight="bold">بيني (فرجات)</text><g fill="var(--c-text2)" fill-opacity="0.35" stroke="var(--c-text2)" stroke-width="1.5"><circle cx="270" cy="60" r="13"/><circle cx="302" cy="60" r="13"/><circle cx="334" cy="60" r="13"/><circle cx="366" cy="60" r="13"/><circle cx="270" cy="92" r="13"/><circle cx="302" cy="92" r="13"/><circle cx="366" cy="92" r="13"/><circle cx="270" cy="124" r="13"/><circle cx="302" cy="124" r="13"/><circle cx="334" cy="124" r="13"/><circle cx="366" cy="124" r="13"/><circle cx="270" cy="156" r="13"/><circle cx="302" cy="156" r="13"/><circle cx="334" cy="156" r="13"/><circle cx="366" cy="156" r="13"/></g><circle cx="334" cy="92" r="13" fill="var(--c-water)" stroke="var(--c-water)" stroke-width="1.5"/><g fill="var(--c-text2)" fill-opacity="0.35" stroke="var(--c-text2)" stroke-width="1.5"><circle cx="45" cy="60" r="13"/><circle cx="77" cy="60" r="13"/><circle cx="109" cy="60" r="13"/><circle cx="141" cy="60" r="13"/><circle cx="45" cy="92" r="13"/><circle cx="77" cy="92" r="13"/><circle cx="109" cy="92" r="13"/><circle cx="141" cy="92" r="13"/><circle cx="45" cy="124" r="13"/><circle cx="77" cy="124" r="13"/><circle cx="109" cy="124" r="13"/><circle cx="141" cy="124" r="13"/><circle cx="45" cy="156" r="13"/><circle cx="77" cy="156" r="13"/><circle cx="109" cy="156" r="13"/><circle cx="141" cy="156" r="13"/></g><g fill="var(--c-amber)"><circle cx="61" cy="76" r="6"/><circle cx="125" cy="108" r="6"/><circle cx="93" cy="140" r="6"/></g><text x="325" y="196" text-anchor="middle" fill="var(--c-text2)" font-size="12">ذرة غريبة بحجم قريب تأخذ مكان ذرة أصلية</text><text x="325" y="216" text-anchor="middle" fill="var(--c-water)" font-size="12">مثاله: النحاس والنيكل</text><text x="105" y="196" text-anchor="middle" fill="var(--c-text2)" font-size="12">ذرة صغيرة تتسلّل إلى الفراغ بين الذرات</text><text x="105" y="216" text-anchor="middle" fill="var(--c-amber)" font-size="12">مثاله: الكربون في الحديد</text></svg>',
        },
        {
          t: 'flip',
          title: 'اقلب البطاقة: كم طورًا هنا؟',
          cards: [
            { front: 'كوب شاي ذاب سكره كله', back: 'طور واحد — الخواص متجانسة عند كل نقطة، فلا حدّ ولا تمييز بين مكوّن وآخر.' },
            { front: 'كوب ماء فيه قطع ثلج', back: 'طوران — للثلج خواصه وللماء خواصه، والحدّ بينهما مرئي بالعين.' },
            { front: 'ذوبان تام بين معدنين', back: 'تجمّد متجانس ⇒ طور واحد يسمّى المحلول الجامد، لا يمكن التفريق فيه بين المعدنين.' },
            { front: 'ذوبان غير تام بين معدنين', back: 'تجمّد غير متجانس ⇒ أكثر من طور، وخواص القطعة تختلف من موضع إلى آخر.' },
          ],
        },
        {
          t: 'match',
          title: 'وصّل السبيكة بنوع تجمّدها',
          pairs: [
            { a: 'نحاس + نيكل <span class="ltr">Cu-Ni</span>', b: 'ذوبان تام: عدسة بلا نقطة يوتكتيك' },
            { a: 'فضة + ذهب <span class="ltr">Ag-Au</span>', b: 'ذوبان تام كذلك: تقارب القطر والتكافؤ يتيح الإحلال' },
            { a: 'رصاص + قصدير <span class="ltr">Pb-Sn</span>', b: 'يوتكتيك عند <span class="ltr">61.9% Sn</span> و<span class="ltr">183°C</span>' },
            { a: 'نحاس + فضة <span class="ltr">Cu-Ag</span>', b: 'يوتكتيك أيضًا: طوران يظهران تحت المجهر' },
          ],
        },
        {
          t: 'example',
          title: 'محمل انزلاقي: نحاس نقي أم برونز؟',
          given: ['محمل من نحاس نقي يبرى بعد أسابيع تشغيل', 'البديل في الكتالوج: برونز قصديري بنسبة <span class="ltr">10–18% Sn</span>'],
          steps: [
            'النحاس النقي لين: بنيته طور واحد بلا معيق، فيبرى تحت العمود سريعًا.',
            'إضافة القصدير تصنع سبيكة ببنية مختلفة تقاوم البري وتحمل الحمل.',
            'إذن النقاء ليس جودة — الجودة أن تختار السبيكة الملائمة للوظيفة.',
          ],
          answer: 'البرونز القصديري هو الخيار الصحيح، ولهذا يكتب الكتالوج «برونز» لا «نحاس».',
        },
        {
          t: 'tip',
          html: 'حين يطلب الكتالوج <b>برونز ألوميني</b> لترس دودي فالسبب أن نسبة الألومنيوم (نحو <span class="ltr">12%</span>) تعطي صلادة عالية ومقاومة احتكاك. تبديله ببرونز قصديري ليس تكافؤًا — إنه سبيكة أخرى ببنية أخرى، وسيفشل الترس مبكرًا وأنت تظن أنك ركّبت «برونزًا».',
        },
        { t: 'quiz', ref: 'u4l1check' },
      ],
    },

    // ============================================================
    // u4l2 — منحنى التبريد يفضح السبيكة
    // ============================================================
    {
      id: 'u4l2',
      title: 'منحنى التبريد يفضح السبيكة',
      minutes: 25,
      concepts: ['cooling-curve', 'liquidus', 'solidus'],
      blocks: [
        {
          t: 'concept',
          title: 'مزدوجة حرارية تكشف التركيبة',
          icon: '🔥',
          html: 'فنّي المسبك يغرس مزدوجة حرارية في الحوض المنصهر ويرسم الحرارة مع الزمن. النتيجة <span class="term">منحنى تبريد<i>Cooling curve</i></span> يفضح ما في الحوض: إن ظهرت <b>هضبة أفقية</b> فالمعدن نقي يتجمّد عند درجة واحدة، وإن ظهر <b>جزء مائل</b> فهي سبيكة تتجمّد في مدى حرارة. لا تحليل كيميائي ولا مجهر — منحنى واحد فقط.',
        },
        {
          t: 'figure',
          caption: 'يمينًا معدن نقي: بداية التجمّد ونهايته عند الدرجة نفسها فتظهر <b>هضبة أفقية</b>. ويسارًا سبيكة ثنائية: التجمّد يبدأ عند <span class="ltr">T₁</span> وينتهي عند <span class="ltr">T₂</span> فيكون الجزء الأوسط <b>مائلًا لا أفقيًا</b>.',
          svg: '<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg"><text x="297" y="20" text-anchor="middle" fill="var(--c-text)" font-size="14" font-weight="bold">معدن نقي</text><text x="110" y="20" text-anchor="middle" fill="var(--c-text)" font-size="14" font-weight="bold">سبيكة ثنائية</text><g stroke="var(--c-text2)" stroke-width="1.5" fill="none"><path d="M212 34 L212 205 L388 205"/><path d="M28 34 L28 205 L196 205"/></g><path d="M222 50 L255 100 L315 100 L360 178" fill="none" stroke="var(--c-water)" stroke-width="2.5" stroke-linejoin="round"/><path d="M212 100 L255 100" stroke="var(--c-text2)" stroke-width="1" stroke-dasharray="4 3"/><g fill="var(--c-ok)"><circle cx="255" cy="100" r="4"/><circle cx="315" cy="100" r="4"/></g><text x="285" y="122" text-anchor="middle" fill="var(--c-ok)" font-size="11">هضبة: درجة تجمّد واحدة</text><text x="207" y="104" text-anchor="end" fill="var(--c-text)" font-size="11">T</text><path d="M38 50 L70 96 L132 146 L176 190" fill="none" stroke="var(--c-water)" stroke-width="2.5" stroke-linejoin="round"/><path d="M28 96 L70 96" stroke="var(--c-text2)" stroke-width="1" stroke-dasharray="4 3"/><path d="M28 146 L132 146" stroke="var(--c-text2)" stroke-width="1" stroke-dasharray="4 3"/><g fill="var(--c-amber)"><circle cx="70" cy="96" r="4"/><circle cx="132" cy="146" r="4"/></g><text x="23" y="100" text-anchor="end" fill="var(--c-text)" font-size="11">T₁</text><text x="23" y="150" text-anchor="end" fill="var(--c-text)" font-size="11">T₂</text><text x="118" y="172" text-anchor="middle" fill="var(--c-amber)" font-size="11">جزء مائل: مدى تجمّد</text><text x="300" y="226" text-anchor="middle" fill="var(--c-text2)" font-size="11">الزمن ←</text><text x="112" y="226" text-anchor="middle" fill="var(--c-text2)" font-size="11">الزمن ←</text><text x="16" y="120" text-anchor="middle" fill="var(--c-text2)" font-size="11" transform="rotate(-90 16 120)">الحرارة</text></svg>',
        },
        {
          t: 'concept',
          title: 'من عدة منحنيات يولد المخطط',
          icon: '📐',
          html: 'ارسم منحنى تبريد لكل تركيبة، وعلّم عليه نقطتي بداية التجمّد ونهايته، ثم انقل النقطتين إلى محور التركيبة. وصلُ نقاط البداية يعطي <span class="term">خط الانصهار<i>Liquidus</i></span>، ووصلُ نقاط النهاية يعطي <span class="term">خط التجمّد<i>Solidus</i></span>. فوق الأول سائل كله، وتحت الثاني جامد كله، وبينهما سائل وجامد معًا.',
        },
        {
          t: 'example',
          title: 'معدن مجهول على منضدة المسبك',
          given: ['سُخّن حتى انصهر ثم تُرك يبرد', 'ظهرت هضبة أفقية عند <span class="ltr">327°C</span> ثم استأنف الهبوط'],
          steps: [
            'الهضبة الأفقية تعني بداية تجمّد = نهاية تجمّد ⇒ معدن نقي لا سبيكة.',
            'موضع الهضبة يسمّي المعدن: <span class="ltr">327°C</span> هي درجة انصهار الرصاص.',
          ],
          answer: 'رصاص نقي. ولو كانت سبيكة لرأيت جزءًا مائلًا بين بداية التجمّد ونهايته بدل الهضبة.',
        },
        {
          t: 'match',
          title: 'وصّل موضعك على المخطط بالطور الموجود',
          pairs: [
            { a: 'فوق خط الانصهار', b: 'سائل كله' },
            { a: 'بين الخطين', b: 'سائل + جامد معًا' },
            { a: 'تحت خط التجمّد', b: 'جامد كله' },
          ],
        },
        {
          t: 'order',
          title: 'رتّب خطوات بناء مخطط الأطوار',
          items: [
            'ارسم منحنى تبريد لكل تركيبة من تركيبات السبيكة',
            'علّم على كل منحنى نقطة بداية التجمّد ونقطة نهايته',
            'انقل النقطتين إلى محور التركيبة عند نسبتها',
            'صِل نقاط البداية فيظهر خط الانصهار ونقاط النهاية فيظهر خط التجمّد',
          ],
        },
        {
          t: 'sim',
          sim: 'cooling-curve',
          title: 'مولّد منحنيات التبريد',
          desc: 'مزدوجة حرارية في حوض منصهر: هضبة أفقية تعني معدنًا نقيًا وميل هابط يفضح السبيكة',
          missions: [
            { id: 'pure-lead-327', text: 'اضبط العيّنة على رصاص نقي وسجّل منحنى تبريدها، ثم أبلغ موضع الهضبة الأفقية عند <span class="ltr">327°C</span>' },
            { id: 'pure-tin-232', text: 'اضبط العيّنة على قصدير نقي وسجّل منحناها، ثم أبلغ هضبته عند <span class="ltr">232°C</span>' },
            { id: 'alloy-40-marks', text: 'اضبط التركيبة على <span class="ltr">40% Sn</span> وسجّل المنحنى، ثم علّم على الجزء المائل بداية التجمّد ونهايته' },
            { id: 'eutectic-183', text: 'اضبط التركيبة على <span class="ltr">61.9% Sn</span> وسجّل المنحنى، وأبلغ أنه يتجمّد عند درجة واحدة <span class="ltr">183°C</span> كالمعدن النقي' },
          ],
        },
        {
          t: 'tip',
          html: 'سبيكة لحام السمكرة <span class="ltr">60/40</span> تُختار لأن مدى تجمّدها ضيّق فتتماسك الوصلة بسرعة. سبيكة ذات مدى تجمّد واسع تبقى <b>عجينية</b> فترة أطول، فإن تحرّكت الماسورة أثناء التبريد تشقّقت الوصلة وأنت تظنّها سليمة.',
        },
        { t: 'quiz', ref: 'u4l2check' },
      ],
    },

    // ============================================================
    // u4l3 — قاعدة الرافعة: كم سائل وكم جامد؟
    // ============================================================
    {
      id: 'u4l3',
      title: 'قاعدة الرافعة: كم سائل وكم جامد؟',
      minutes: 25,
      concepts: ['phase-diagram', 'lever-rule'],
      blocks: [
        {
          t: 'concept',
          title: 'تقرير سبك يقول: نصف متجمّدة',
          icon: '🎯',
          html: 'وصلك تقرير سبك يقول إن السبيكة <b>نصف متجمّدة</b> عند حرارة معيّنة. نصف؟ الرقم ليس تخمينًا: يُقرأ من <span class="term">مخطط الأطوار<i>Phase diagram</i></span> بخطٍّ أفقي واحد وقسمة واحدة اسمها <span class="term">قاعدة الرافعة<i>Lever rule</i></span>. الأداة نفسها ستشخّص لك لاحقًا نسبة البيرلايت في مقطع عمود مكسور.',
        },
        {
          t: 'figure',
          caption: 'مخطط النحاس-النيكل عدسيّ الشكل بين انصهار النحاس <span class="ltr">1085°C</span> وانصهار النيكل <span class="ltr">1453°C</span>. الخط الأفقي عند <span class="ltr">1300°C</span> يقطع خط الانصهار عند <span class="ltr">45% Ni</span> وخط التجمّد عند <span class="ltr">58% Ni</span>، وتركيبتك <span class="ltr">53% Ni</span> بينهما.',
          svg: '<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg"><g stroke="var(--c-text2)" stroke-width="1.5" fill="none"><path d="M50 30 L50 215 L370 215"/></g><path d="M50 184 Q174 96 360 52" fill="none" stroke="var(--c-water)" stroke-width="2.5"/><path d="M50 184 Q255 96 360 52" fill="none" stroke="var(--c-amber)" stroke-width="2.5"/><path d="M189 107 L230 107" stroke="var(--c-text)" stroke-width="2"/><g stroke="var(--c-text2)" stroke-width="1" stroke-dasharray="4 3"><path d="M189 107 L189 215"/><path d="M214 107 L214 215"/><path d="M230 107 L230 215"/><path d="M50 107 L189 107"/></g><g fill="var(--c-text)"><circle cx="189" cy="107" r="4"/><circle cx="230" cy="107" r="4"/></g><circle cx="214" cy="107" r="5" fill="var(--c-ok)"/><text x="140" y="58" text-anchor="middle" fill="var(--c-text)" font-size="13">سائل (L)</text><text x="252" y="86" text-anchor="middle" fill="var(--c-text)" font-size="12">α + L</text><text x="130" y="192" text-anchor="middle" fill="var(--c-text)" font-size="13">جامد (α)</text><text x="46" y="111" text-anchor="end" fill="var(--c-text2)" font-size="10">1300</text><text x="46" y="188" text-anchor="end" fill="var(--c-text2)" font-size="10">1085</text><text x="46" y="56" text-anchor="end" fill="var(--c-text2)" font-size="10">1453</text><text x="189" y="231" text-anchor="middle" fill="var(--c-water)" font-size="10">45</text><text x="214" y="247" text-anchor="middle" fill="var(--c-ok)" font-size="10">53</text><text x="230" y="231" text-anchor="middle" fill="var(--c-amber)" font-size="10">58</text><text x="330" y="238" text-anchor="middle" fill="var(--c-text2)" font-size="11">%Ni ←</text><text x="300" y="176" text-anchor="middle" fill="var(--c-water)" font-size="11">خط الانصهار</text><text x="318" y="205" text-anchor="middle" fill="var(--c-amber)" font-size="11">خط التجمّد</text></svg>',
        },
        {
          t: 'formula',
          name: 'قاعدة الرافعة (قاعدة الخط الأفقي)',
          expr: '%(L) = (W<sub>S</sub> − W<sub>0</sub>) ÷ (W<sub>S</sub> − W<sub>L</sub>) × 100<br>%(α) = (W<sub>0</sub> − W<sub>L</sub>) ÷ (W<sub>S</sub> − W<sub>L</sub>) × 100',
          terms: [
            { sym: '%(L)', ar: 'نسبة الطور السائل', unit: '%' },
            { sym: '%(α)', ar: 'نسبة الطور الجامد', unit: '%' },
            { sym: 'W<sub>0</sub>', ar: 'تركيبة السبيكة التي بين يديك', unit: '%' },
            { sym: 'W<sub>L</sub>', ar: 'التركيبة عند تقاطع الخط الأفقي مع خط الانصهار', unit: '%' },
            { sym: 'W<sub>S</sub>', ar: 'التركيبة عند تقاطع الخط الأفقي مع خط التجمّد', unit: '%' },
          ],
          note: 'المجموع دائمًا <span class="ltr">100%</span>. إن لم يبلغ مجموعك مئة فقد قلبت بسطًا: بسط السائل يبدأ من <span class="ltr">W<sub>S</sub></span> وبسط الجامد يبدأ من <span class="ltr">W<sub>0</sub></span>.',
        },
        {
          t: 'example',
          title: 'سبيكة نحاس-نيكل عند حرارة السبك',
          given: ['<span class="ltr">W<sub>0</sub> = 53% Ni</span>', '<span class="ltr">W<sub>L</sub> = 45% Ni</span>', '<span class="ltr">W<sub>S</sub> = 58% Ni</span>', 'الحرارة <span class="ltr">1300°C</span>'],
          steps: [
            'نسبة السائل = <span class="ltr">(58 − 53) ÷ (58 − 45) × 100</span>',
            'نسبة الجامد = <span class="ltr">(53 − 45) ÷ (58 − 45) × 100</span>',
            'تحقّق من المجموع: <span class="ltr">38.5 + 61.5 = 100</span>',
          ],
          answer: 'سائل <span class="ltr">38.5%</span> وجامد <span class="ltr">61.5%</span> — فأكثر من نصف الشحنة تجمّد فعلًا عند هذه الدرجة.',
        },
        {
          t: 'order',
          title: 'رتّب خطوات تطبيق قاعدة الرافعة',
          items: [
            'مدّ خطًّا أفقيًّا عند درجة الحرارة المعطاة',
            'اقرأ <span class="ltr">W<sub>L</sub></span> عند تقاطعه مع خط الانصهار',
            'اقرأ <span class="ltr">W<sub>S</sub></span> عند تقاطعه مع خط التجمّد',
            'عوّض <span class="ltr">W<sub>0</sub></span> في المعادلتين',
            'تحقّق أن مجموع النسبتين <span class="ltr">100%</span>',
          ],
        },
        {
          t: 'match',
          title: 'وصّل موضع النقطة بما تقرأه عندها',
          pairs: [
            { a: 'نقطة فوق خط الانصهار', b: 'سائل <span class="ltr">100%</span> بلا حساب' },
            { a: 'نقطة تحت خط التجمّد', b: 'جامد <span class="ltr">100%</span> بلا حساب' },
            { a: 'نقطة بين الخطين', b: 'قاعدة الرافعة تعطي نسبتي الطورين' },
          ],
        },
        {
          t: 'sim',
          sim: 'phase-binary',
          title: 'مخطط النحاس-النيكل وقاعدة الرافعة',
          desc: 'خط أفقي وقسمة واحدة: كم سائلًا وكم جامدًا في اللحظة التي يسألك عنها تقرير السبك',
          missions: [
            { id: 'lever-53-1300', text: 'اضبط التركيبة على <span class="ltr">53% Ni</span> والحرارة على <span class="ltr">1300°C</span> حتى تقرأ <span class="ltr">38.5%</span> سائلًا و<span class="ltr">61.5%</span> جامدًا' },
            { id: 'two-phase-in', text: 'حرّك المؤشّر حتى يقع داخل منطقة الطورين <span class="ltr">α + L</span> وأبلغ أن مجموع النسبتين <span class="ltr">100%</span>' },
            { id: 'all-solid', text: 'اهبط بالحرارة تحت خط التجمّد عند التركيبة نفسها حتى تصير القراءة <span class="ltr">100%</span> جامدًا بطور <span class="ltr">α</span> وحده' },
            { id: 'fifty-fifty', text: 'اضبط الحرارة داخل منطقة الطورين حتى تتقارب النسبتان: <span class="ltr">50%</span> سائلًا و<span class="ltr">50%</span> جامدًا في حدود <span class="ltr">±5</span> نقاط' },
          ],
        },
        {
          t: 'tip',
          html: 'النسبة التي حسبتها هنا ليست تمرينًا ورقيًّا: القاعدة نفسها ستحسب لك في الدرس السادس نسبة البيرلايت في مقطع عمود مكسور، وفي محطة التشخيص الأعمى نسبةَ الكربون في عيّنة مجهولة. <b>القاعدة واحدة والمحور يتغيّر</b>: مرة نيكل ومرة كربون.',
        },
        { t: 'quiz', ref: 'u4l3check' },
      ],
    },

    // ============================================================
    // u4l4 — نقطة اليوتكتيك: أدنى درجة انصهار
    // ============================================================
    {
      id: 'u4l4',
      title: 'نقطة اليوتكتيك: أدنى درجة انصهار',
      minutes: 25,
      concepts: ['eutectic', 'solubility-limit'],
      blocks: [
        {
          t: 'concept',
          title: 'لماذا ينصهر اللحام قبل معدنيه؟',
          icon: '🔥',
          html: 'تلحم وصلة أنبوب نحاسي بسبيكة قصدير-رصاص. الرصاص ينصهر عند <span class="ltr">327°C</span> والقصدير عند <span class="ltr">232°C</span>، لكن السبيكة تنصهر عند <span class="ltr">183°C</span> — أقلّ من كليهما! المفارقة يشرحها مخطط واحد ونقطة واحدة عليه اسمها <span class="term">اليوتكتيك<i>Eutectic</i></span>: أدنى درجة انصهار على المخطط كله.',
        },
        {
          t: 'figure',
          caption: 'مخطط الرصاص-القصدير. النقطة <span class="ltr">E</span> عند <span class="ltr">61.9% Sn</span> و<span class="ltr">183°C</span> هي أدنى نقطة على المخطط، وعندها يتجمّد السائل دفعةً واحدة إلى طورين صلبين: <span class="ltr">α</span> غنيّ بالرصاص و<span class="ltr">β</span> غنيّ بالقصدير.',
          svg: '<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg"><g stroke="var(--c-text2)" stroke-width="1.5" fill="none"><path d="M50 30 L50 215 L370 215"/></g><path d="M50 56 L242 157" fill="none" stroke="var(--c-water)" stroke-width="2.5"/><path d="M242 157 L360 123" fill="none" stroke="var(--c-water)" stroke-width="2.5"/><path d="M110 157 L352 157" stroke="var(--c-amber)" stroke-width="2.5"/><path d="M110 157 Q92 190 66 215" fill="none" stroke="var(--c-text2)" stroke-width="1.5"/><path d="M352 157 Q356 190 358 215" fill="none" stroke="var(--c-text2)" stroke-width="1.5"/><g stroke="var(--c-text2)" stroke-width="1" stroke-dasharray="4 3"><path d="M242 157 L242 215"/><path d="M50 157 L242 157"/><path d="M110 157 L110 215"/></g><circle cx="242" cy="157" r="6" fill="var(--c-ok)"/><circle cx="110" cy="157" r="4" fill="var(--c-text)"/><text x="248" y="149" fill="var(--c-ok)" font-size="13" font-weight="bold">E</text><text x="160" y="72" text-anchor="middle" fill="var(--c-text)" font-size="13">سائل (L)</text><text x="140" y="128" text-anchor="middle" fill="var(--c-text)" font-size="12">α + L</text><text x="310" y="146" text-anchor="middle" fill="var(--c-text)" font-size="12">β + L</text><text x="72" y="192" text-anchor="middle" fill="var(--c-text)" font-size="12">α</text><text x="240" y="192" text-anchor="middle" fill="var(--c-text)" font-size="12">(α + β) جامد</text><text x="46" y="161" text-anchor="end" fill="var(--c-ok)" font-size="10">183</text><text x="46" y="60" text-anchor="end" fill="var(--c-text2)" font-size="10">327</text><text x="366" y="119" text-anchor="end" fill="var(--c-text2)" font-size="10">232</text><text x="242" y="231" text-anchor="middle" fill="var(--c-ok)" font-size="10">61.9</text><text x="110" y="231" text-anchor="middle" fill="var(--c-text2)" font-size="10">19.2</text><text x="330" y="248" text-anchor="middle" fill="var(--c-text2)" font-size="11">%Sn ←</text></svg>',
        },
        {
          t: 'concept',
          title: 'حدّ الذوبان: إلى أين يقبل المعدن ضيفه؟',
          icon: '⚠',
          html: 'لا يقبل الرصاص قصديرًا بأي نسبة: <span class="term">حدّ الذوبان<i>Solubility limit</i></span> هو أقصى ما يذيبه معدن في الآخر وهو جامد. في هذا المخطط يذيب الرصاص <span class="ltr">19.2% Sn</span> على الأكثر، ويذيب القصدير <span class="ltr">2.5% Pb</span> على الأكثر. وما زاد عن الحدّ يظهر طورًا ثانيًا مستقلًّا في البنية.',
        },
        {
          t: 'match',
          title: 'وصّل الرقم بمعناه على مخطط الرصاص-القصدير',
          pairs: [
            { a: '<span class="ltr">183°C</span>', b: 'درجة حرارة اليوتكتيك: أدنى انصهار على المخطط' },
            { a: '<span class="ltr">61.9% Sn</span>', b: 'تركيبة اليوتكتيك عند النقطة <span class="ltr">E</span>' },
            { a: '<span class="ltr">19.2% Sn</span>', b: 'أقصى قصدير يذوب في الرصاص' },
            { a: '<span class="ltr">2.5% Pb</span>', b: 'أقصى رصاص يذوب في القصدير' },
          ],
        },
        {
          t: 'example',
          title: 'سبيكة لحام على يسار النقطة ⁦E⁩',
          given: ['سبيكة لحام بها <span class="ltr">40% Sn</span>', 'الحرارة <span class="ltr">183°C</span>'],
          steps: [
            'التركيبة <span class="ltr">40%</span> على يسار اليوتكتيك <span class="ltr">61.9%</span>، فليست عنده.',
            'عند <span class="ltr">183°C</span> ينصهر جزء اليوتكتيك فقط ويبقى طور <span class="ltr">α</span> الغنيّ بالرصاص صلبًا.',
            'تمام الانصهار يحتاج حرارة أعلى، لذلك تمرّ الوصلة بمرحلة عجينية.',
          ],
          answer: 'لا تنصهر كليًّا عند <span class="ltr">183°C</span> — ولهذا تبقى وصلة <span class="ltr">40/60</span> عجينية فترة أطول من وصلة اليوتكتيك.',
        },
        {
          t: 'flip',
          title: 'اقلب البطاقة: أسئلة اليوتكتيك',
          cards: [
            { front: 'لماذا تنصهر سبيكة اليوتكتيك قبل كلا معدنيها؟', back: 'لأن النقطة <span class="ltr">E</span> هي أدنى درجة انصهار على المخطط كله، فالخليط عندها ينصهر قبل أي مكوّن منفرد.' },
            { front: 'ماذا يميّز تجمّد التركيبة اليوتكتيكية؟', back: 'يحدث عند <b>درجة واحدة</b> لا في مدى، فمنحنى تبريدها يشبه منحنى المعدن النقي تمامًا.' },
            { front: 'كم طورًا يلتقي عند النقطة <span class="ltr">E</span>؟', back: 'ثلاثة: السائل <span class="ltr">L</span> والطور <span class="ltr">α</span> الغنيّ بالرصاص والطور <span class="ltr">β</span> الغنيّ بالقصدير.' },
            { front: 'ما شكل بنية اليوتكتيك تحت المجهر؟', back: 'شرائح دقيقة متبادلة من الطورين — بصمة تعرفها من الصورة قبل أن تقرأ التقرير.' },
          ],
        },
        {
          t: 'sim',
          sim: 'eutectic',
          title: 'نقطة اليوتكتيك في الرصاص-القصدير',
          desc: 'كيف تنصهر السبيكة عند حرارة أقل من انصهار معدنيها معًا؟ نقطة واحدة على المخطط تشرح المفارقة',
          missions: [
            { id: 'eutectic-E', text: 'اضبط التركيبة على <span class="ltr">61.9% Sn</span> والحرارة على <span class="ltr">183°C</span> حتى تقف النقطة على اليوتكتيك <span class="ltr">E</span>' },
            { id: 'lowest-melt', text: 'انتقل بين طرفي المحور واليوتكتيك، وأبلغ أن <span class="ltr">183°C</span> أدنى من انصهار الرصاص <span class="ltr">327°C</span> ومن انصهار القصدير <span class="ltr">232°C</span>' },
            { id: 'solubility-19', text: 'اضبط التركيبة على <span class="ltr">19.2% Sn</span> عند <span class="ltr">183°C</span> وأبلغ أنها أقصى نسبة قصدير تذوب في الرصاص' },
            { id: 'pasty-40', text: 'اضبط سبيكة لحام <span class="ltr">40% Sn</span> عند <span class="ltr">183°C</span> وأبلغ أن جزءًا صلبًا غنيًّا بالرصاص يبقى فلا تنصهر كليًّا' },
          ],
        },
        {
          t: 'tip',
          html: 'قبل لحام أي وصلة اسأل: ما أقصى حرارة تشغيل ستراها؟ سبيكة يوتكتيك <span class="ltr">Pb-Sn</span> تنهار عند <span class="ltr">183°C</span>، وهذا أقلّ من حرارة سطح كثير من خطوط البخار. <b>الوصلة الصحيحة ميكانيكيًّا قد تكون خاطئة حراريًّا</b>، وستفشل بلا سبب ظاهر.',
        },
        { t: 'quiz', ref: 'u4l4check' },
      ],
    },

    // ============================================================
    // u4l5 — أطوار الحديد والكربون الأربعة
    // ============================================================
    {
      id: 'u4l5',
      title: 'أطوار الحديد والكربون الأربعة',
      minutes: 25,
      concepts: ['ferrite', 'austenite', 'cementite', 'pearlite'],
      blocks: [
        {
          t: 'concept',
          title: 'مقطعان لعمودين… وبنيتان مختلفتان',
          icon: '🔍',
          html: 'صورتان مجهريتان لعمودين: الأولى شرائح متبادلة داكنة وفاتحة، والثانية حبيبات فاتحة بحدود متعرّجة بلا شرائح. التركيب الكيميائي متقارب والبنية مختلفة تمامًا — والفرق يقرّر أيّهما يصمد وأيّهما ينكسر. أربعة أسماء على مخطط الحديد-الكربون تشرح كل ما تراه: الفرايت والأوستنيت والسمنتيت والبيرلايت.',
        },
        {
          t: 'concept',
          title: 'الفرايت والأوستنيت: خليتان وسلوكان',
          icon: '⚪',
          html: '<span class="term">الفرايت<i>Ferrite</i></span> <span class="ltr">α</span>: مستقر تحت <span class="ltr">912°C</span>، بناؤه <span class="ltr">BCC</span>، طريّ نسبيًّا، ولا يذيب من الكربون إلا <span class="ltr">0.022% C</span> عند <span class="ltr">727°C</span>. و<span class="term">الأوستنيت<i>Austenite</i></span> <span class="ltr">γ</span>: مستقر بين <span class="ltr">912°C</span> و<span class="ltr">1394°C</span>، بناؤه <span class="ltr">FCC</span> بفراغ بيني أوسع، فيذيب حتى <span class="ltr">2.11% C</span> عند <span class="ltr">1147°C</span>.',
        },
        {
          t: 'concept',
          title: 'السمنتيت والبيرلايت: الصلد والشرائح',
          icon: '⚫',
          html: '<span class="term">السمنتيت<i>Cementite</i></span> <span class="ltr">Fe₃C</span> مركّب كيميائي نسبة كربونه <span class="ltr">6.67%</span> وهو <b>صلد وقصف</b> — عند هذه النسبة ينتهي محور الكربون في المخطط ولا شيء بعده. و<span class="term">البيرلايت<i>Pearlite</i></span> ليس طورًا واحدًا بل <b>بنية من طورين</b>: شرائح فرايت وسمنتيت متبادلة، نسبة كربونها <span class="ltr">0.77%</span> تحت <span class="ltr">727°C</span>.',
        },
        {
          t: 'figure',
          caption: 'خريطة الحديد-الكربون بعلاماتها الخمس: <span class="ltr">0.022</span> حدّ الفرايت · <span class="ltr">0.77 @ 727°C</span> اليوتكتويد · <span class="ltr">2.11 @ 1147°C</span> نهاية الصلب · <span class="ltr">4.30 @ 1147°C</span> اليوتكتيك · <span class="ltr">6.67</span> السمنتيت ونهاية المحور.',
          svg: '<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg"><g stroke="var(--c-text2)" stroke-width="1.5" fill="none"><path d="M40 26 L40 220 L385 220"/></g><path d="M40 40 Q160 70 253 102 L370 58" fill="none" stroke="var(--c-water)" stroke-width="2.5"/><path d="M144 102 L370 102" stroke="var(--c-amber)" stroke-width="2.5"/><path d="M41 168 L370 168" stroke="var(--c-amber)" stroke-width="2.5"/><path d="M40 139 Q62 158 78 168" fill="none" stroke="var(--c-text)" stroke-width="1.8"/><path d="M78 168 Q116 140 144 102" fill="none" stroke="var(--c-text)" stroke-width="1.8"/><path d="M370 102 L370 220" stroke="var(--c-text)" stroke-width="1.8"/><path d="M144 102 L144 220" stroke="var(--c-text2)" stroke-width="1" stroke-dasharray="5 4"/><g fill="var(--c-ok)"><circle cx="78" cy="168" r="5"/><circle cx="253" cy="102" r="5"/></g><circle cx="144" cy="102" r="4" fill="var(--c-text)"/><text x="200" y="60" text-anchor="middle" fill="var(--c-text)" font-size="12">سائل (L)</text><text x="105" y="128" text-anchor="middle" fill="var(--c-text)" font-size="12">أوستنيت γ</text><text x="210" y="134" text-anchor="middle" fill="var(--c-text)" font-size="11">γ + Fe₃C</text><text x="100" y="190" text-anchor="middle" fill="var(--c-text2)" font-size="10">فرايت + بيرلايت</text><text x="240" y="190" text-anchor="middle" fill="var(--c-text2)" font-size="10">بيرلايت + سمنتيت</text><text x="92" y="212" text-anchor="middle" fill="var(--c-water)" font-size="11">صلب</text><text x="265" y="212" text-anchor="middle" fill="var(--c-water)" font-size="11">حديد زهر</text><text x="36" y="172" text-anchor="end" fill="var(--c-ok)" font-size="10">727</text><text x="36" y="106" text-anchor="end" fill="var(--c-ok)" font-size="10">1147</text><text x="41" y="248" text-anchor="middle" fill="var(--c-text2)" font-size="9">0.022</text><text x="78" y="234" text-anchor="middle" fill="var(--c-ok)" font-size="10">0.77</text><text x="144" y="234" text-anchor="middle" fill="var(--c-text)" font-size="10">2.11</text><text x="253" y="234" text-anchor="middle" fill="var(--c-ok)" font-size="10">4.30</text><text x="378" y="234" text-anchor="end" fill="var(--c-text)" font-size="10">6.67</text><text x="340" y="252" text-anchor="middle" fill="var(--c-text2)" font-size="10">%C ←</text></svg>',
        },
        {
          t: 'match',
          title: 'وصّل الطور ببنيته وصفته',
          pairs: [
            { a: 'فرايت <span class="ltr">α</span>', b: 'بناء <span class="ltr">BCC</span> وطريّ ولا يذيب كربونًا يُذكر' },
            { a: 'أوستنيت <span class="ltr">γ</span>', b: 'بناء <span class="ltr">FCC</span> يذيب كربونًا أكثر لاتّساع فراغه' },
            { a: 'سمنتيت <span class="ltr">Fe₃C</span>', b: 'مركّب عند <span class="ltr">6.67% C</span> صلد وقصف' },
            { a: 'بيرلايت', b: 'شرائح فرايت وسمنتيت عند <span class="ltr">0.77% C</span>' },
          ],
        },
        {
          t: 'flip',
          title: 'اقلب البطاقة: ثلاث مزالق مشهورة',
          cards: [
            { front: 'لماذا يذيب الأوستنيت كربونًا أكثر من الفرايت؟', back: 'لأن خلية <span class="ltr">FCC</span> فيها فراغ بيني أوسع يقبل ذرة الكربون، وخلية <span class="ltr">BCC</span> أضيق فراغًا.' },
            { front: 'هل البيرلايت طور مستقل؟', back: 'لا — هو <b>بنية</b> من طورين: فرايت + سمنتيت في شرائح متبادلة. من عدّه طورًا أخطأ في قراءة المخطط.' },
            { front: 'دلتا-فرايت <span class="ltr">δ</span> فوق <span class="ltr">1394°C</span>: ما بناؤه؟', back: 'بناؤه <span class="ltr">BCC</span> كالفرايت <span class="ltr">α</span>. الـ<span class="ltr">FCC</span> بناء الأوستنيت وحده.' },
            { front: 'ما أقصى كربون على هذا المخطط؟', back: '<span class="ltr">6.67% C</span> عند السمنتيت — وهي نهاية المحور، فلا معنى لأي نسبة أعلى.' },
          ],
        },
        {
          t: 'sim',
          sim: 'fe-c',
          title: 'مخطط الحديد-الكربون',
          desc: 'خمس علامات على محور الكربون تفتح ملف أي قطعة صلب قبل أن تلمسها',
          missions: [
            { id: 'eutectoid-077', text: 'اضبط النقطة على اليوتكتويد <span class="ltr">0.77% C</span> عند <span class="ltr">727°C</span> وأبلغ اسم البنية الناتجة تحته' },
            { id: 'austenite-211', text: 'اصعد إلى أقصى ذوبان للكربون في الأوستنيت: <span class="ltr">2.11% C</span> عند <span class="ltr">1147°C</span>، وأبلغ أنه حدّ الصلب' },
            { id: 'ferrite-0022', text: 'اهبط بالكربون إلى <span class="ltr">0.022% C</span> عند <span class="ltr">727°C</span> وأبلغ أنه أقصى ما يذوب في الفرايت' },
            { id: 'cementite-667', text: 'اذهب إلى أقصى يمين محور الكربون <span class="ltr">6.67% C</span> وأبلغ أن المركّب هناك هو السمنتيت <span class="ltr">Fe₃C</span>' },
            { id: 'eutectic-430', text: 'اضبط <span class="ltr">4.30% C</span> عند <span class="ltr">1147°C</span> وميّز اليوتكتيك من اليوتكتويد على اللوحة' },
          ],
        },
        {
          t: 'tip',
          html: 'كل قرار معالجة حرارية ستتخذه في الوحدة القادمة يبدأ بسؤال واحد: <b>هل بلغت القطعة طور الأوستنيت أم لا؟</b> الفرن لا يغيّر الشكل، يغيّر الطور. ومن لا يعرف الأطوار الأربعة يضبط مؤشّر الفرن بالحدس ثم يفسّر الفشل بالحظ.',
        },
        { t: 'quiz', ref: 'u4l5check' },
      ],
    },

    // ============================================================
    // u4l6 — اقرأ نسبة الكربون تعرف المعدن
    // ============================================================
    {
      id: 'u4l6',
      title: 'اقرأ نسبة الكربون تعرف المعدن',
      minutes: 25,
      concepts: ['eutectoid', 'carbon-steel', 'cast-iron', 'nonferrous-alloy'],
      blocks: [
        {
          t: 'concept',
          title: 'رقم واحد يفتح ملف القطعة',
          icon: '🚩',
          html: 'شهادة تحليل عمود مكسور تقول: <span class="ltr">0.45% C</span>. من هذا الرقم وحده تعرف أنه صلب متوسط الكربون، تحت يوتكتويدي، بنيته فرايت وبيرلايت، ونسبة البيرلايت فيه <span class="ltr">57.2%</span>. رقم واحد أعطاك التصنيف والبنية والنِّسَب — قبل أن تضع العيّنة تحت المجهر.',
        },
        {
          t: 'concept',
          title: 'محور الكربون: أربع علامات تحفظها',
          icon: '🔢',
          html: '<span class="term">اليوتكتويد<i>Eutectoid</i></span> عند <span class="ltr">0.77% C</span> و<span class="ltr">727°C</span>: أوستنيت يتحوّل إلى بيرلايت وهو <b>صلب</b> لا سائل. وحدّ الفصل عند <span class="ltr">2.11% C</span>: تحته <span class="term">صلب كربوني<i>Carbon steel</i></span> وفوقه <span class="term">حديد زهر<i>Cast iron</i></span> حتى <span class="ltr">6.67%</span>. أما اليوتكتيك فعند <span class="ltr">4.30% C</span> و<span class="ltr">1147°C</span>، وهناك يتحوّل <b>سائل</b> إلى صلبين.',
        },
        {
          t: 'order',
          title: 'رتّب العلامات على محور الكربون من اليسار',
          items: [
            '<span class="ltr">0.022% C</span> — أقصى ذوبان في الفرايت',
            '<span class="ltr">0.77% C</span> — اليوتكتويد',
            '<span class="ltr">2.11% C</span> — نهاية الصلب وبداية الزهر',
            '<span class="ltr">4.30% C</span> — اليوتكتيك',
            '<span class="ltr">6.67% C</span> — السمنتيت ونهاية المحور',
          ],
        },
        {
          t: 'formula',
          name: 'قاعدة الرافعة على محور الكربون',
          expr: '%(α) = (W<sub>Fe₃C</sub> − W<sub>0</sub>) ÷ (W<sub>Fe₃C</sub> − W<sub>α</sub>) × 100<br>%(Fe₃C) = (W<sub>0</sub> − W<sub>α</sub>) ÷ (W<sub>Fe₃C</sub> − W<sub>α</sub>) × 100',
          terms: [
            { sym: '%(α)', ar: 'نسبة الفرايت في البنية', unit: '%' },
            { sym: '%(Fe₃C)', ar: 'نسبة السمنتيت في البنية', unit: '%' },
            { sym: 'W<sub>0</sub>', ar: 'نسبة الكربون في قطعتك (من شهادة التحليل)', unit: '%C' },
            { sym: 'W<sub>α</sub>', ar: 'تركيبة الفرايت الثابتة', unit: '0.022 %C' },
            { sym: 'W<sub>Fe₃C</sub>', ar: 'تركيبة السمنتيت الثابتة', unit: '6.67 %C' },
          ],
          note: 'هي القاعدة نفسها التي طبّقتها على النيكل، وقد تغيّر المحور فقط. ولحساب البيرلايت بدل السمنتيت الكلي ضع <span class="ltr">0.77</span> مكان <span class="ltr">6.67</span> في المعادلتين — لكن معنى الرمزين يتبدّل معهما: <span class="ltr">%(α)</span> تصير نسبة <b>الفرايت الأوّلي</b> لا الفرايت الكلي، و<span class="ltr">%(Fe₃C)</span> تصير نسبة <b>البيرلايت</b> (بنية من طورين) لا نسبة السمنتيت وحده.',
        },
        {
          t: 'example',
          title: 'العمود المكسور: كم فرايت وكم سمنتيت؟',
          given: ['<span class="ltr">W<sub>0</sub> = 0.45 %C</span>', '<span class="ltr">W<sub>α</sub> = 0.022 %C</span>', '<span class="ltr">W<sub>Fe₃C</sub> = 6.67 %C</span>', 'الحرارة أقلّ بقليل من <span class="ltr">727°C</span>'],
          steps: [
            'البسطان: <span class="ltr">6.67 − 0.45 = 6.22</span> و<span class="ltr">0.45 − 0.022 = 0.428</span>، والمقام <span class="ltr">6.67 − 0.022 = 6.648</span>',
            'نسبة الفرايت = <span class="ltr">6.22 ÷ 6.648 × 100 = 93.6%</span>',
            'نسبة السمنتيت = <span class="ltr">0.428 ÷ 6.648 × 100 = 6.4%</span>، والمجموع <span class="ltr">100%</span>',
          ],
          answer: 'فرايت <span class="ltr">93.6%</span> وسمنتيت <span class="ltr">6.4%</span> — كسر صغير من السمنتيت يكفي ليرفع الصلادة ويخفض المتانة.',
        },
        {
          t: 'example',
          title: 'العمود نفسه: كم فرايت أوّلي وكم بيرلايت؟',
          given: ['<span class="ltr">W<sub>0</sub> = 0.45 %C</span>', '<span class="ltr">W<sub>α</sub> = 0.022 %C</span>', 'تركيبة البيرلايت <span class="ltr">W<sub>P</sub> = 0.77 %C</span>'],
          steps: [
            'البسطان: <span class="ltr">0.77 − 0.45 = 0.32</span> و<span class="ltr">0.45 − 0.022 = 0.428</span>، والمقام <span class="ltr">0.77 − 0.022 = 0.748</span>',
            'نسبة الفرايت الأوّلي = <span class="ltr">0.32 ÷ 0.748 × 100 = 42.8%</span>',
            'نسبة البيرلايت = <span class="ltr">0.428 ÷ 0.748 × 100 = 57.2%</span>، والمجموع <span class="ltr">100%</span>',
          ],
          answer: 'فرايت أوّلي <span class="ltr">42.8%</span> وبيرلايت <span class="ltr">57.2%</span> — وهذه هي النسبة التي ستعدّها بعينك على الصورة المجهرية.',
        },
        {
          t: 'match',
          title: 'وصّل نسبة الكربون بالتصنيف واستعماله',
          pairs: [
            { a: '<span class="ltr">0.2 %C</span>', b: 'منخفض الكربون: مسامير برشام وصفائح' },
            { a: '<span class="ltr">0.45 %C</span>', b: 'متوسط الكربون: محاور وقضبان رابطة' },
            { a: '<span class="ltr">0.7 %C</span>', b: 'عالي الكربون: حبال سلكية وقضبان سكك' },
            { a: '<span class="ltr">1.2 %C</span>', b: 'صلب عدة: مبارد وأقلام خراطة' },
          ],
        },
        {
          t: 'flip',
          title: 'اقلب البطاقة: اقرأ الرقم على لوحة المعدن',
          cards: [
            { front: 'ماذا يعني <span class="ltr">AISI 1020</span>؟', back: 'الرقمان الأولان <span class="ltr">10</span> = صلب كربوني بلا عناصر مضافة، والأخيران = <span class="ltr">0.20% C</span> لا <span class="ltr">20%</span>.' },
            { front: 'فوق <span class="ltr">1.4% C</span>: ماذا يحدث للصلب؟', back: 'يتقصّف وتنهار لدونته فيضعف، ولهذا لا يُصنع منه ما يتعرّض لصدمة.' },
            { front: 'سبائك غير حديدية: ثقيلة أم خفيفة؟', back: 'الثقيلة أساسها رصاص أو نحاس أو قصدير، والخفيفة أساسها ألومنيوم (ينصهر عند <span class="ltr">660°C</span>) أو مغنيسيوم.' },
            { front: 'ما النحاس الأصفر وما البرونز؟', back: 'الأصفر نحاس + زنك (حتى <span class="ltr">50% Zn</span>)، والبرونز نحاس + قصدير أو ألومنيوم أو نيكل.' },
          ],
        },
        {
          t: 'tip',
          html: 'حين تجد بيت محمل من <b>حديد زهر</b> مشروخًا فلا تلحمه بلا تسخين مسبق: نسبة كربونه فوق <span class="ltr">2.11%</span> وبنيته تحوي سمنتيتًا صلدًا قصفًا، فالتبريد السريع بعد اللحام يشقّقه من جديد بجوار خطّ اللحام. <b>الرقم على المحور يحدّد إجراء الورشة.</b>',
        },
        { t: 'quiz', ref: 'u4l6check' },
      ],
    },
  ],
};

// ================================================================
// بنوك أسئلة الوحدة الرابعة
// ================================================================
export const U4_QUIZZES = {
  // ---- الاختبار القبلي: ستة أسئلة تغطي الدروس الستة ----
  u4pre: {
    title: 'قبل الانطلاق: ماذا تعرف عن السبائك ومخططاتها؟',
    questions: [
      {
        t: 'mc',
        q: 'لماذا نادرًا ما تُصنع أجزاء الآلات من فلز نقي؟',
        opts: [
          'لأن الفلز النقي لين وضعيف لا يحتمل حمل التشغيل',
          'لأن الفلز النقي يفقد لونه المعدني مع الزمن',
          'لأن الفلز النقي يستحيل تشغيله على المخرطة',
          'لأن الفلز النقي أثقل وزنًا من أي سبيكة منه',
        ],
        correct: 0,
        why: 'الفلزات النقية عادة لينة جدًّا وضعيفة، ولهذا تُخلط عمدًا بعناصر أخرى لتكوين سبيكة أقوى — إذابة <span class="ltr">1% C</span> في الحديد تعطي الصلب الكربوني.',
        unit: 'u4',
        concept: 'alloy',
      },
      {
        t: 'mc',
        q: 'ظهرت هضبة أفقية في منحنى تبريد عيّنة. ماذا تستنتج؟',
        opts: [
          'العيّنة معدن نقي',
          'العيّنة سبيكة ثنائية غير يوتكتيكية',
          'العيّنة سُخّنت فوق حدّها بكثير',
          'العيّنة بُرّدت ببطء شديد في الفرن',
        ],
        correct: 0,
        why: 'الهضبة تعني أن بداية التجمّد ونهايته عند الدرجة نفسها، وهذا سلوك المعدن النقي. السبيكة غير اليوتكتيكية تتجمّد في مدى فيظهر جزء مائل.',
        unit: 'u4',
        concept: 'cooling-curve',
      },
      {
        t: 'mc',
        q: 'حسبت بقاعدة الرافعة فوجدت <span class="ltr">38.5%</span> سائلًا و<span class="ltr">38.5%</span> جامدًا. ما الخطأ؟',
        opts: [
          'المجموع يجب أن يكون <span class="ltr">100%</span> فأحد الكسرين مقلوب',
          'قاعدة الرافعة لا تصلح لسبائك النحاس والنيكل',
          'كان يجب أخذ الحرارة بالكلفن لا بالدرجة المئوية',
          'خط الانصهار يُقرأ دائمًا قبل خط التجمّد فتبدّلا',
        ],
        correct: 0,
        why: 'شرط القاعدة الثابت أن مجموع نسبتَي الطورين <span class="ltr">100%</span>. تساوي النسبتين مع نقصان المجموع يعني أن أحد البسطين وُضع مقلوبًا.',
        unit: 'u4',
        concept: 'lever-rule',
      },
      {
        t: 'mc',
        q: 'أي عبارة تصف نقطة اليوتكتيك في مخطط الرصاص-القصدير؟',
        opts: [
          'أدنى درجة انصهار على المخطط كله',
          'أعلى درجة انصهار يبلغها الخليط',
          'الدرجة التي يذوب عندها الرصاص كله في القصدير',
          'الدرجة التي يبدأ عندها الطور الجامد بالظهور',
        ],
        correct: 0,
        why: 'اليوتكتيك <span class="ltr">61.9% Sn</span> عند <span class="ltr">183°C</span> هو أدنى نقطة انصهار على المخطط، ولهذا تنصهر سبيكة اللحام قبل الرصاص <span class="ltr">327°C</span> والقصدير <span class="ltr">232°C</span>.',
        unit: 'u4',
        concept: 'eutectic',
      },
      {
        t: 'mc',
        q: 'ما البناء البلوري لطور الأوستنيت؟',
        opts: [
          '<span class="ltr">FCC</span> مكعّب مركزي الوجه',
          '<span class="ltr">BCC</span> مكعّب مركزي الجسم',
          '<span class="ltr">HCP</span> سداسي محكم التعبئة',
          'بناء غير بلوري عشوائي التوزيع',
        ],
        correct: 0,
        why: 'الأوستنيت <span class="ltr">γ</span> بناؤه <span class="ltr">FCC</span>، وفراغه البيني الأوسع هو سبب إذابته كربونًا أكثر (حتى <span class="ltr">2.11% C</span>). الفرايت <span class="ltr">α</span> هو الـ<span class="ltr">BCC</span>.',
        unit: 'u4',
        concept: 'austenite',
      },
      {
        t: 'mc',
        q: 'شهادة تحليل تقول <span class="ltr">0.45% C</span>. كيف تصنّف المعدن؟',
        opts: [
          'صلب متوسط الكربون تحت يوتكتويدي',
          'صلب فوق يوتكتويدي قريب من حدّ الزهر',
          'حديد زهر رمادي شائع في بيوت المحامل',
          'صلب عدة يُستعمل في المبارد وأقلام الخراطة',
        ],
        correct: 0,
        why: 'الرقم أقلّ من <span class="ltr">0.77%</span> فهو تحت يوتكتويدي، وهو داخل نطاق <span class="ltr">0.3–0.6</span> فيكون متوسط الكربون — نطاق المحاور والقضبان الرابطة.',
        unit: 'u4',
        concept: 'carbon-steel',
      },
    ],
  },

  // ---- نقطة تفتيش الدرس الأول ----
  u4l1check: {
    title: 'نقطة تفتيش: السبيكة والطور والمحلول الجامد',
    questions: [
      {
        t: 'mc',
        q: 'ما التعريف الدقيق للطور؟',
        opts: [
          'جزء متجانس من المادة له خواصه المميزة',
          'موضع فارغ يقع بين ذرات الشبكة البلورية',
          'أي عنصر معدني داخل في تركيب السبيكة',
          'الحالة التي يكون عليها المعدن أثناء الصهر',
        ],
        correct: 0,
        why: 'الطور جزء متجانس له خواصه الفيزيائية والكيميائية والميكانيكية المميزة. الموضع بين الذرات هو الموضع البيني، وهو مفهوم آخر تمامًا.',
        unit: 'u4',
        concept: 'phase',
      },
      {
        t: 'mc',
        q: 'التجمّد المتجانس في سبيكة يعني:',
        opts: [
          'طورًا واحدًا هو المحلول الجامد',
          'طورين صلبين متجاورين في البنية',
          'ثلاثة أطوار تلتقي عند درجة واحدة',
          'أن السبيكة لا تتجمّد إلا بتبريد سريع',
        ],
        correct: 0,
        why: 'التجمّد المتجانس = ذوبان تام بين المعدنين = طور واحد يسمّى المحلول الجامد، كما في <span class="ltr">Cu-Ni</span>. أما <span class="ltr">Pb-Sn</span> فتجمّدها غير متجانس بأكثر من طور.',
        unit: 'u4',
        concept: 'phase',
      },
      {
        t: 'mc',
        q: 'ذرة الكربون داخل شبكة الحديد تكوّن محلولًا جامدًا:',
        opts: [
          'بينيًّا لأنها تسكن الفراغ بين الذرات',
          'إحلاليًّا لأنها تحلّ محلّ ذرة حديد',
          'مركّبًا كيميائيًّا لا محلولًا جامدًا',
          'غازيًّا محبوسًا داخل حدود الحبيبات',
        ],
        correct: 0,
        why: 'ذرة الكربون أصغر من أن تحلّ محلّ ذرة الحديد، فتشغل الفراغ البيني ⇒ محلول جامد بيني. الإحلالي يحتاج ذرة قريبة الحجم كالنيكل في النحاس.',
        unit: 'u4',
        concept: 'solid-solution',
      },
      {
        t: 'mc',
        q: 'محمل انزلاقي يبرى بسرعة وهو من نحاس نقي. ما الإجراء الصحيح؟',
        opts: [
          'استبداله ببرونز قصديري لأنه سبيكة أقوى',
          'طلب نحاس أعلى نقاوة من مورّد آخر',
          'زيادة إحكام تركيبه على العمود قليلًا',
          'تسخين المحمل قبل التركيب لرفع صلادته',
        ],
        correct: 0,
        why: 'النقاء الأعلى يزيد اللين لا المقاومة. البرونز القصديري سبيكة ببنية تقاوم البري، ولهذا يطلبه الكتالوج للمحامل.',
        unit: 'u4',
        concept: 'alloy',
      },
    ],
  },

  // ---- نقطة تفتيش الدرس الثاني ----
  u4l2check: {
    title: 'نقطة تفتيش: منحنى التبريد وخطّا الانصهار والتجمّد',
    questions: [
      {
        t: 'mc',
        q: 'منحنى تبريد سبيكة ثنائية غير يوتكتيكية: أين الجزء الأفقي؟',
        opts: [
          'لا جزء أفقي فيه أصلًا بل يتغيّر الميل',
          'في وسط المنحنى تمامًا بين البداية والنهاية',
          'في أعلى المنحنى قبل بداية التجمّد مباشرة',
          'في أسفل المنحنى بعد اكتمال التجمّد كله',
        ],
        correct: 0,
        why: 'السبيكة تتجمّد في <b>مدى</b> حرارة، فالجزء الأوسط مائل لا أفقي. الهضبة الأفقية بصمة المعدن النقي وحده.',
        unit: 'u4',
        concept: 'cooling-curve',
      },
      {
        t: 'mc',
        q: 'ماذا يمثّل خط الانصهار على مخطط الأطوار؟',
        opts: [
          'الحدّ الذي فوقه يكون الخليط سائلًا كله',
          'الحدّ الذي تحته يكون الخليط جامدًا كله',
          'الخطّ الذي يفصل طورين صلبين متجاورين',
          'الخطّ الذي يربط الحرارة بالزمن أثناء التبريد',
        ],
        correct: 0,
        why: 'فوق خط الانصهار سائل كله، وتحت خط التجمّد جامد كله، وبينهما سائل وجامد معًا. أما ربط الحرارة بالزمن فهو منحنى التبريد لا المخطط.',
        unit: 'u4',
        concept: 'liquidus',
      },
      {
        t: 'mc',
        q: 'ماذا يلزمك لرسم مخطط أطوار لسبيكة جديدة؟',
        opts: [
          'منحنيات تبريد عند تركيبات مختلفة منها',
          'قياس صلادتها بعد كل معالجة حرارية',
          'صور مجهرية لعيّنة واحدة بتكبيرات متعددة',
          'تسخينها وتبريدها بمعدلات مختلفة ثم وزنها',
        ],
        correct: 0,
        why: 'المخطط يُبنى من نقاط بداية ونهاية التجمّد المأخوذة من منحنيات تبريد لعدة تركيبات، ثم تُنقل إلى محور التركيبة وتُوصل.',
        unit: 'u4',
        concept: 'solidus',
      },
      {
        t: 'mc',
        q: 'عيّنة أظهرت هضبة عند <span class="ltr">232°C</span>. ما هي؟',
        opts: [
          'قصدير نقي',
          'سبيكة رصاص-قصدير يوتكتيكية',
          'سبيكة رصاص-قصدير بها <span class="ltr">40% Sn</span>',
          'رصاص نقي به أثر بسيط من القصدير',
        ],
        correct: 0,
        why: 'الهضبة تعني معدنًا نقيًّا، وموضعها عند <span class="ltr">232°C</span> يسمّيه: القصدير. ولو كان اليوتكتيك لظهرت الهضبة عند <span class="ltr">183°C</span>.',
        unit: 'u4',
        concept: 'cooling-curve',
      },
    ],
  },

  // ---- نقطة تفتيش الدرس الثالث ----
  u4l3check: {
    title: 'نقطة تفتيش: قاعدة الرافعة',
    questions: [
      {
        t: 'mc',
        q: 'في قاعدة الرافعة، بسط كسر <b>الطور السائل</b> هو:',
        opts: [
          '<span class="ltr">W<sub>S</sub> − W<sub>0</sub></span>',
          '<span class="ltr">W<sub>0</sub> − W<sub>L</sub></span>',
          '<span class="ltr">W<sub>S</sub> − W<sub>L</sub></span>',
          '<span class="ltr">W<sub>0</sub> − W<sub>S</sub></span>',
        ],
        correct: 0,
        why: 'نسبة السائل بسطها <span class="ltr">W<sub>S</sub> − W<sub>0</sub></span> ونسبة الجامد بسطها <span class="ltr">W<sub>0</sub> − W<sub>L</sub></span>، والمقام واحد فيهما هو <span class="ltr">W<sub>S</sub> − W<sub>L</sub></span>.',
        unit: 'u4',
        concept: 'lever-rule',
      },
      {
        t: 'mc',
        q: 'سبيكة نحاس-نيكل عند <span class="ltr">1300°C</span> بها <span class="ltr">W<sub>0</sub>=53</span> و<span class="ltr">W<sub>L</sub>=45</span> و<span class="ltr">W<sub>S</sub>=58</span>. كم نسبة الجامد؟',
        opts: [
          '<span class="ltr">61.5%</span>',
          '<span class="ltr">38.5%</span>',
          '<span class="ltr">53.0%</span>',
          '<span class="ltr">13.0%</span>',
        ],
        correct: 0,
        why: 'نسبة الجامد <span class="ltr">= (53 − 45) ÷ (58 − 45) × 100 = 61.5%</span>، والباقي <span class="ltr">38.5%</span> سائل، والمجموع <span class="ltr">100%</span>.',
        unit: 'u4',
        concept: 'lever-rule',
      },
      {
        t: 'mc',
        q: 'نقطة تقع تحت خط التجمّد على مخطط النحاس-النيكل. ماذا تقرأ؟',
        opts: [
          'جامد <span class="ltr">100%</span> بطور <span class="ltr">α</span>',
          'سائل <span class="ltr">100%</span> بلا أي جامد',
          'نسبتان متساويتان من الطورين',
          'ثلاثة أطوار متزنة عند درجة واحدة',
        ],
        correct: 0,
        why: 'تحت خط التجمّد طور واحد جامد هو المحلول الجامد <span class="ltr">α</span>، فلا حاجة إلى قاعدة الرافعة أصلًا.',
        unit: 'u4',
        concept: 'phase-diagram',
      },
      {
        t: 'mc',
        q: 'على مخطط النحاس-النيكل، أيّ طرف من المحور يقابل <span class="ltr">1085°C</span>؟',
        opts: [
          'طرف النحاس النقي',
          'طرف النيكل النقي',
          'منتصف المحور تمامًا',
          'أي تركيبة داخل منطقة الطورين',
        ],
        correct: 0,
        why: 'النحاس ينصهر عند <span class="ltr">1085°C</span> والنيكل عند <span class="ltr">1453°C</span>، فالعدسة محصورة بين هاتين الدرجتين عند طرفَي المحور.',
        unit: 'u4',
        concept: 'phase-diagram',
      },
    ],
  },

  // ---- نقطة تفتيش الدرس الرابع ----
  u4l4check: {
    title: 'نقطة تفتيش: اليوتكتيك وحدود الذوبان',
    questions: [
      {
        t: 'mc',
        q: 'ما تركيبة اليوتكتيك في مخطط الرصاص-القصدير؟',
        opts: [
          '<span class="ltr">61.9% Sn</span>',
          '<span class="ltr">38.1% Sn</span>',
          '<span class="ltr">19.2% Sn</span>',
          '<span class="ltr">2.5% Sn</span>',
        ],
        correct: 0,
        why: 'النقطة <span class="ltr">E</span> عند <span class="ltr">61.9% Sn</span> و<span class="ltr">38.1% Pb</span>. من يحفظ <span class="ltr">38.1</span> للقصدير فقد قلب النسبتين.',
        unit: 'u4',
        concept: 'eutectic',
      },
      {
        t: 'mc',
        q: 'هل يذوب القصدير في الرصاص الجامد بأي نسبة؟',
        opts: [
          'لا، حتى <span class="ltr">19.2%</span> فقط',
          'نعم، بأي نسبة يشاء الفنّي',
          'لا يذوب فيه إطلاقًا في الحالة الجامدة',
          'يذوب فقط فوق <span class="ltr">327°C</span>',
        ],
        correct: 0,
        why: 'حدّ الذوبان هنا <span class="ltr">19.2% Sn</span> في الرصاص و<span class="ltr">2.5% Pb</span> في القصدير. وما زاد على الحدّ يظهر طورًا ثانيًا مستقلًّا.',
        unit: 'u4',
        concept: 'solubility-limit',
      },
      {
        t: 'mc',
        q: 'لماذا يشبه منحنى تبريد سبيكة اليوتكتيك منحنى معدن نقي؟',
        opts: [
          'لأنها تتجمّد عند درجة واحدة لا في مدى',
          'لأن أحد معدنيها يتبخّر أثناء التبريد',
          'لأن تركيبها الكيميائي عنصر واحد فعليًّا',
          'لأن تبريدها أسرع من تبريد بقية السبائك',
        ],
        correct: 0,
        why: 'عند التركيبة اليوتكتيكية يكون التجمّد عند درجة واحدة <span class="ltr">183°C</span> فتظهر هضبة أفقية، مع أن السبيكة تحوي معدنين ويتكوّن منها طوران صلبان.',
        unit: 'u4',
        concept: 'eutectic',
      },
      {
        t: 'mc',
        q: 'وصلة ملحومة بسبيكة يوتكتيك على خط سطحه <span class="ltr">200°C</span>. الحكم؟',
        opts: [
          'خاطئة: تنهار الوصلة فوق <span class="ltr">183°C</span>',
          'سليمة: اليوتكتيك أقوى أنواع اللحام',
          'سليمة إن كان قطر الماسورة صغيرًا',
          'خاطئة لأن اليوتكتيك يصدأ بسرعة',
        ],
        correct: 0,
        why: 'سبيكة اليوتكتيك تنصهر عند <span class="ltr">183°C</span>، وحرارة السطح أعلى منها، فالوصلة الصحيحة ميكانيكيًّا خاطئة حراريًّا.',
        unit: 'u4',
        concept: 'eutectic',
      },
    ],
  },

  // ---- نقطة تفتيش الدرس الخامس ----
  u4l5check: {
    title: 'نقطة تفتيش: أطوار الحديد والكربون',
    questions: [
      {
        t: 'mc',
        q: 'كم يذيب الفرايت من الكربون على الأكثر؟',
        opts: [
          '<span class="ltr">0.022% C</span> عند <span class="ltr">727°C</span>',
          '<span class="ltr">0.77% C</span> عند <span class="ltr">727°C</span>',
          '<span class="ltr">2.11% C</span> عند <span class="ltr">1147°C</span>',
          '<span class="ltr">6.67% C</span> عند أي درجة',
        ],
        correct: 0,
        why: 'الفرايت <span class="ltr">BCC</span> فراغه البيني ضيّق فلا يذيب إلا <span class="ltr">0.022% C</span>. أما <span class="ltr">0.77%</span> فهي تركيبة البيرلايت و<span class="ltr">2.11%</span> حدّ الأوستنيت.',
        unit: 'u4',
        concept: 'ferrite',
      },
      {
        t: 'mc',
        q: 'أقصى ذوبان للكربون في الأوستنيت يقع عند:',
        opts: [
          '<span class="ltr">2.11% C</span> و<span class="ltr">1147°C</span>',
          '<span class="ltr">2.11% C</span> و<span class="ltr">727°C</span>',
          '<span class="ltr">0.77% C</span> و<span class="ltr">1147°C</span>',
          '<span class="ltr">4.30% C</span> و<span class="ltr">727°C</span>',
        ],
        correct: 0,
        why: 'حدّ الأوستنيت <span class="ltr">2.11% C</span> يقع عند خط اليوتكتيك <span class="ltr">1147°C</span> لا عند <span class="ltr">727°C</span>؛ فعند <span class="ltr">727°C</span> لا يذيب الأوستنيت أكثر من <span class="ltr">0.77%</span>.',
        unit: 'u4',
        concept: 'austenite',
      },
      {
        t: 'mc',
        q: 'أي وصف يطابق طور السمنتيت <span class="ltr">Fe₃C</span>؟',
        opts: [
          'مركّب صلد قصف عند <span class="ltr">6.67% C</span>',
          'محلول جامد طريّ عند <span class="ltr">0.022% C</span>',
          'بنية شرائحية من طورين متبادلين',
          'طور سائل يظهر فوق <span class="ltr">1147°C</span>',
        ],
        correct: 0,
        why: 'السمنتيت مركّب كيميائي نسبة كربونه <span class="ltr">6.67%</span>، يتميّز بصلادة وقصافة عاليتين، وعنده ينتهي محور الكربون في المخطط.',
        unit: 'u4',
        concept: 'cementite',
      },
      {
        t: 'mc',
        q: 'البيرلايت في البنية المجهرية هو:',
        opts: [
          'بنية من طورين: شرائح فرايت وسمنتيت',
          'طور واحد مستقل له خواصه المميزة',
          'طور سائل متبقٍّ بين حدود الحبيبات',
          'الاسم الآخر لطور الأوستنيت فوق <span class="ltr">727°C</span>',
        ],
        correct: 0,
        why: 'البيرلايت ليس طورًا بل بنية شرائحية من طورين هما الفرايت والسمنتيت، تتكوّن من الأوستنيت عند <span class="ltr">0.77% C</span> تحت <span class="ltr">727°C</span>.',
        unit: 'u4',
        concept: 'pearlite',
      },
    ],
  },

  // ---- نقطة تفتيش الدرس السادس ----
  u4l6check: {
    title: 'نقطة تفتيش: قراءة نسبة الكربون',
    questions: [
      {
        t: 'mc',
        q: 'ما الفرق بين اليوتكتويد واليوتكتيك؟',
        opts: [
          'اليوتكتويد تحوّل طور صلب واليوتكتيك تحوّل سائل',
          'اليوتكتويد يخصّ الزهر واليوتكتيك يخصّ الصلب',
          'اليوتكتويد عند حرارة أعلى من اليوتكتيك دائمًا',
          'اليوتكتويد ينتج طورًا واحدًا واليوتكتيك ثلاثة',
        ],
        correct: 0,
        why: 'عند اليوتكتويد <span class="ltr">0.77% C @ 727°C</span> يتحوّل الأوستنيت <b>الصلب</b> إلى فرايت وسمنتيت، وعند اليوتكتيك <span class="ltr">4.30% C @ 1147°C</span> يتحوّل <b>سائل</b> إلى طورين صلبين.',
        unit: 'u4',
        concept: 'eutectoid',
      },
      {
        t: 'mc',
        q: 'صلب كربونه <span class="ltr">0.45%</span> تحت <span class="ltr">727°C</span>: كم نسبة البيرلايت فيه؟',
        opts: [
          '<span class="ltr">57.2%</span>',
          '<span class="ltr">42.8%</span>',
          '<span class="ltr">93.6%</span>',
          '<span class="ltr">6.4%</span>',
        ],
        correct: 0,
        why: 'بقاعدة الرافعة على محور البيرلايت: <span class="ltr">(0.45 − 0.022) ÷ (0.77 − 0.022) × 100 = 57.2%</span> بيرلايت، والباقي <span class="ltr">42.8%</span> فرايت أوّلي.',
        unit: 'u4',
        concept: 'eutectoid',
      },
      {
        t: 'mc',
        q: 'قطعة نسبة كربونها <span class="ltr">3.2%</span>. ما تصنيفها؟',
        opts: [
          'حديد زهر',
          'صلب عدة',
          'صلب عالي الكربون',
          'صلب فوق يوتكتويدي',
        ],
        correct: 0,
        why: 'حدّ الفصل <span class="ltr">2.11% C</span>: ما دونه صلب وما فوقه حديد زهر حتى <span class="ltr">6.67%</span>. و<span class="ltr">3.2%</span> فوق الحدّ فهي زهر لا صلب.',
        unit: 'u4',
        concept: 'cast-iron',
      },
      {
        t: 'mc',
        q: 'أي مجموعة تنتمي كلها إلى السبائك غير الحديدية؟',
        opts: [
          'النحاس الأصفر والبرونز وسبائك الألومنيوم',
          'الصلب الكربوني وحديد الزهر والصلب السبائكي',
          'صلب العدة والبرونز القصديري وحديد الزهر',
          'الصلب المقاوم للصدأ والنحاس الأصفر والزهر',
        ],
        correct: 0,
        why: 'غير الحديدية هي التي لا يكون الحديد أساسها: ثقيلة (رصاص، نحاس، قصدير) وخفيفة (ألومنيوم، مغنيسيوم). وكل ما فيه الحديد أساسًا سبيكة حديدية.',
        unit: 'u4',
        concept: 'nonferrous-alloy',
      },
    ],
  },
};

// ================================================================
// أسئلة الوحدة الرابعة في الاختبار التشخيصي الشامل
// ================================================================
export const U4_DIAG = [
  {
    t: 'mc',
    q: 'مخطط الأطوار المتزنة يعطيك العلاقة بين:',
    opts: [
      'الحرارة وتركيبة السبيكة',
      'الحرارة وزمن التبريد',
      'الصلادة ونسبة الكربون',
      'الحمل والاستطالة',
    ],
    correct: 0,
    why: 'مخطط الأطوار محوره الأفقي التركيبة والرأسي الحرارة. أما ربط الحرارة بالزمن فهو منحنى التبريد، وهو المادة الخام التي يُبنى منها المخطط.',
    unit: 'u4',
    concept: 'phase-diagram',
  },
  {
    t: 'mc',
    q: 'أعلى نسبة كربون يمكن إذابتها في الحديد على المخطط هي:',
    opts: [
      '<span class="ltr">6.67%</span>',
      '<span class="ltr">2.11%</span>',
      '<span class="ltr">0.77%</span>',
      '<span class="ltr">10%</span>',
    ],
    correct: 0,
    why: 'عند <span class="ltr">6.67% C</span> يتكوّن السمنتيت <span class="ltr">Fe₃C</span> وينتهي محور الكربون. و<span class="ltr">2.11%</span> حدّ الصلب و<span class="ltr">0.77%</span> تركيبة البيرلايت.',
    unit: 'u4',
    concept: 'cementite',
  },
  {
    t: 'mc',
    q: 'درجة تجمّد الفلز النقي مقارنة بالسبيكة:',
    opts: [
      'ثابتة عند درجة واحدة',
      'ممتدة على مدى حرارة',
      'تتغيّر بتغيّر كتلة العيّنة',
      'لا تُقاس إلا بالمجهر',
    ],
    correct: 0,
    why: 'الفلز النقي يتجمّد عند درجة واحدة فتظهر هضبة أفقية في منحنى تبريده، بينما السبيكة غير اليوتكتيكية تتجمّد في مدى بين خطّي الانصهار والتجمّد.',
    unit: 'u4',
    concept: 'cooling-curve',
  },
];

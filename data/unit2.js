// الوحدة الثانية — البنية البلورية للفلزات (4 ساعات · 3 دروس · 90 دقيقة)
// المصدر: ingest/theory/T05.md (pdf 45–53) و T06.md (pdf 54–62) عبر ingest/course-map-theory.md
// الأرقام القانونية للوحدة: APF (0.68 / 0.74 / 0.74) · التناسقي (8 / 12 / 12) · الفعلي (2 / 4 / 6)
// سقف الظهور (SPEC §7): لا اشتقاق لـ a بدلالة R، ولا كثافة ذرية للمتجهات أو المستويات.
// ملف بيانات خالص (ES Module) بدون أي منطق.

export const UNIT2 = {
  id: 'u2',
  title: 'البنية البلورية للفلزات',
  icon: 'target',
  color: '#94a3b8',
  tagline: 'كل قطعة معدنية جدار من الطوب — وهنا تتعرّف على الطوبة',
  lessons: [
    // ------------------------------------------------------------
    // u2l1 — الطوبة التي يُبنى منها الفلز · 32 د · بلا محاكاة
    // ------------------------------------------------------------
    {
      id: 'u2l1',
      title: 'الطوبة التي يُبنى منها الفلز',
      minutes: 32,
      concepts: ['space-lattice', 'unit-cell', 'crystal-system'],
      blocks: [
        {
          t: 'concept',
          title: 'اكسر الخابور وانظر بالمجهر',
          icon: '🔍',
          html: 'الخابور والمسمار والمحمل تبدو كتلًا صمّاء. ضع مقطعًا منها تحت المجهر فتظهر الحقيقة: جدار من طوب متكرر لا كتلة واحدة. الطوبة اسمها <span class="term">الخلية الوحيدة <i>Unit cell</i></span>، وتكرارها في ثلاثة اتجاهات يصنع القطعة كلها. وهذه الطوبة هي التي تقرّر لاحقًا: هل يُطرق هذا المعدن؟ هل يُصلَّد؟ هل يتشقّق تحت الحمل؟',
        },
        {
          t: 'figure',
          caption: 'نقاط منتظمة في ثلاثة اتجاهات = الشبكة الفراغية، وأصغر متوازي سطوح يتكرر بذاته = الخلية الوحيدة',
          svg: '<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg"><text x="200" y="28" text-anchor="middle" fill="var(--c-text)" font-size="15" font-weight="bold">من الشبكة الفراغية إلى الخلية الوحيدة</text><g stroke="var(--c-border2)" stroke-width="1.2" fill="none"><path d="M84 80 H294"/><path d="M72 135 H282"/><path d="M60 190 H270"/><path d="M84 80 L60 190"/><path d="M154 80 L130 190"/><path d="M224 80 L200 190"/><path d="M294 80 L270 190"/></g><path d="M154 80 L224 80 L212 135 L142 135 Z" fill="var(--c-water)" fill-opacity="0.28" stroke="var(--c-water)" stroke-width="2.5"/><g fill="var(--c-text2)"><circle cx="84" cy="80" r="4"/><circle cx="154" cy="80" r="4"/><circle cx="224" cy="80" r="4"/><circle cx="294" cy="80" r="4"/><circle cx="72" cy="135" r="4"/><circle cx="142" cy="135" r="4"/><circle cx="212" cy="135" r="4"/><circle cx="282" cy="135" r="4"/><circle cx="60" cy="190" r="4"/><circle cx="130" cy="190" r="4"/><circle cx="200" cy="190" r="4"/><circle cx="270" cy="190" r="4"/></g><rect x="316" y="222" width="16" height="12" fill="var(--c-water)" fill-opacity="0.28" stroke="var(--c-water)" stroke-width="2"/><text x="310" y="232" text-anchor="end" fill="var(--c-text)" font-size="12">الخلية الوحيدة</text><circle cx="160" cy="228" r="4" fill="var(--c-text2)"/><text x="150" y="232" text-anchor="end" fill="var(--c-text)" font-size="12">نقطة شبكة</text></svg>',
        },
        {
          t: 'concept',
          title: 'الشبكة هي الجدار والخلية هي الطوبة',
          icon: '🔷',
          html: 'ذرات الفلز الصلب ليست مكوّمة عشوائيًا: تجلس على نقاط منتظمة في ثلاثة اتجاهات تُسمّى <span class="term">الشبكة الفراغية <i>Space lattice</i></span>. وأصغر متوازي سطوح يتكرر بذاته ليملأ الشبكة كلها هو الخلية الوحيدة. لكل معدن ترتيبه الذي يميّزه عن غيره، ولهذا نصنّف المعادن بترتيب ذرّاتها لا بلونها ولا بوزنها.',
        },
        {
          t: 'match',
          title: 'وصّل الحالة بوصف ترتيب ذرّاتها',
          pairs: [
            { a: 'الحالة الغازية', b: 'غير متراصة وغير مرتبة' },
            { a: 'الحالة السائلة', b: 'متراصة وغير مرتبة' },
            { a: 'الحالة الصلبة', b: 'متراصة ومنتظمة' },
          ],
        },
        {
          t: 'concept',
          title: 'سبعة نظم… وثلاثة تكفيك في الورشة',
          icon: '🎯',
          html: '<span class="term">النظام البلوري <i>Crystal system</i></span> يُعرَّف بأبعاد الخلية وزواياها، والنظم سبعة. لكن معادن الورشة تسكن ثلاثة منها فقط: <span class="ltr">BCC</span> المكعب مركزي الجسم، و<span class="ltr">FCC</span> المكعب مركزي الوجه، و<span class="ltr">HCP</span> السداسي محكم التعبئة. احفظ هذه الثلاثة، ودع بقية النظم لعلماء المعادن.',
        },
        {
          t: 'figure',
          caption: 'متغيّرات الخلية الهندسية: أطوال الأضلاع <span class="ltr">a</span> و <span class="ltr">b</span> و <span class="ltr">c</span>، والزوايا بينها α و β و γ — بها يتحدّد النظام البلوري',
          svg: '<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg"><text x="200" y="28" text-anchor="middle" fill="var(--c-text)" font-size="15" font-weight="bold">متغيّرات الخلية الوحيدة</text><g stroke="var(--c-text2)" stroke-width="1.6" fill="none" stroke-dasharray="4 4"><path d="M170 155 L310 155"/><path d="M170 155 L170 50"/><path d="M170 50 L310 50"/><path d="M310 50 L310 155"/><path d="M110 200 L170 155"/><path d="M250 200 L310 155"/><path d="M250 95 L310 50"/><path d="M110 95 L170 50"/></g><g stroke="var(--c-water)" stroke-width="2.6" fill="none"><path d="M110 200 L250 200"/><path d="M110 200 L110 95"/><path d="M110 95 L250 95"/><path d="M250 95 L250 200"/></g><g fill="none" stroke="var(--c-amber)" stroke-width="1.6"><path d="M136 200 A26 26 0 0 0 127 181"/><path d="M148 200 A38 38 0 0 0 110 162"/><path d="M110 138 A62 62 0 0 0 147 158"/></g><circle cx="110" cy="200" r="4" fill="var(--c-water)"/><text x="180" y="219" text-anchor="middle" fill="var(--c-text)" font-size="14" font-weight="bold">b</text><text x="96" y="152" text-anchor="middle" fill="var(--c-text)" font-size="14" font-weight="bold">c</text><text x="132" y="186" text-anchor="middle" fill="var(--c-text)" font-size="14" font-weight="bold">a</text><text x="158" y="196" text-anchor="middle" fill="var(--c-amber)" font-size="12">α</text><text x="150" y="172" text-anchor="middle" fill="var(--c-amber)" font-size="12">β</text><text x="126" y="150" text-anchor="middle" fill="var(--c-amber)" font-size="12">γ</text></svg>',
        },
        {
          t: 'order',
          title: 'رتّب من الأصغر إلى الأكبر',
          items: ['ذرة', 'خلية وحيدة', 'حبيبة', 'قطعة الشغل'],
        },
        {
          t: 'example',
          title: 'مقطعان يبدوان مصمتين',
          given: ['محمل انزلاقي من البرونز', 'مسمار فولاذي مُدرَّج'],
          steps: [
            'كلاهما تحت المجهر ليس كتلة صمّاء، بل تكرار لخلية وحيدة واحدة في ثلاثة اتجاهات.',
            'الخليّتان مختلفتان: ترتيب الذرات داخل خلية البرونز غير ترتيبها داخل خلية الفولاذ.',
            'اختلاف الطوبة وحده يفسّر لماذا يُطرق أحدهما على البارد ويقاوم الآخر.',
          ],
          answer: 'الشكل الخارجي لا يدلّ على البنية — الخلية الوحيدة هي العنوان الحقيقي للمعدن.',
        },
        {
          t: 'tip',
          html: 'حين يقول تقرير الفحص إن العمود <b>تغيّرت بنيته</b> بعد حريق قريب أو لحام مجاور، فالمقصود أن ترتيب هذه الطوبات تغيّر — لا أن مقاسه تغيّر. القطعة تبدو سليمة وقياساتها داخل التفاوت وقد فقدت خواصها. لا تعِد تركيب قطعة تعرّضت لحرارة عالية بحجّة أن الميكرومتر لم يلحظ فرقًا.',
        },
        { t: 'quiz', ref: 'u2l1check' },
      ],
    },

    // ------------------------------------------------------------
    // u2l2 — كم ذرة وكم فراغ داخل الخلية؟ · 30 د · محاكاة crystal
    // ------------------------------------------------------------
    {
      id: 'u2l2',
      title: 'كم ذرة وكم فراغ داخل الخلية؟',
      minutes: 30,
      concepts: ['bcc', 'fcc', 'hcp', 'apf'],
      blocks: [
        {
          t: 'concept',
          title: 'كم فراغًا تحمل قطعتك؟',
          icon: '⭕',
          html: 'امـلأ صندوقًا بكرات المحمل: مهما رصصتها يبقى بينها فراغ، والفلز كذلك تمامًا. نسبة ما تحتلّه الذرات من حجم الخلية اسمها <span class="term">معامل الازدحام <i>Atomic packing factor</i></span> والباقي مسام. الفرق بين معدن يُطرق بسهولة وآخر يقاومك يبدأ من رقمين: كم ذرة تخصّ الخلية، وكم فراغًا تركت.',
        },
        {
          t: 'concept',
          title: 'مركزي الجسم: ذرة في القلب',
          icon: '⬛',
          html: '<span class="term">المكعب مركزي الجسم <i>Body-centered cubic</i></span> (<span class="ltr">BCC</span>): ذرة في كل ركن وذرة كاملة في المركز. العدد التناسقي <span class="ltr">8</span>، والعدد الفعلي <span class="ltr">2</span>، ومعامل الازدحام <span class="ltr">0.68</span> — أي <span class="ltr">68%</span> ذرات و<span class="ltr">32%</span> فراغ. من معادنه: الحديد والتنجستن والصوديوم والبوتاسيوم، وطول ضلعه يُعطى جاهزًا <span class="ltr">a = 4R/√3</span>.',
        },
        {
          t: 'concept',
          title: 'مركزي الوجه والسداسي: تعبئة أحكم',
          icon: '🔷',
          html: '<span class="term">المكعب مركزي الوجه <i>Face-centered cubic</i></span> (<span class="ltr">FCC</span>): ذرة في كل ركن وذرة في مركز كل وجه — تناسقي <span class="ltr">12</span>، فعلي <span class="ltr">4</span>، ازدحام <span class="ltr">0.74</span> أي <span class="ltr">26%</span> فراغ، وضلعه <span class="ltr">a = 4R/√2</span>؛ معادنه الألومنيوم والنحاس والفضة والذهب والرصاص. و<span class="term">السداسي محكم التعبئة <i>Hexagonal close-packed</i></span> (<span class="ltr">HCP</span>): تناسقي <span class="ltr">12</span>، فعلي <span class="ltr">6</span>، ازدحام <span class="ltr">0.74</span>؛ معادنه الخارصين والتيتانيوم والمغنيسيوم والكوبالت.',
        },
        {
          t: 'figure',
          caption: 'الذرة على الركن تُقسَم بين ثماني خلايا فتُحسب بثمن، والذرة على الوجه بين خليتين فتُحسب بنصف — والذرة الداخلية كاملة',
          svg: '<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg"><text x="114" y="42" text-anchor="middle" fill="var(--c-text)" font-size="15" font-weight="bold">BCC</text><text x="314" y="42" text-anchor="middle" fill="var(--c-text)" font-size="15" font-weight="bold">FCC</text><g stroke="var(--c-border2)" stroke-width="1.5" fill="none"><path d="M50 120 H140 V210 H50 Z"/><path d="M88 82 H178 V172 H88 Z"/><path d="M50 120 L88 82"/><path d="M140 120 L178 82"/><path d="M140 210 L178 172"/><path d="M50 210 L88 172"/></g><g fill="var(--c-text2)"><circle cx="50" cy="120" r="5"/><circle cx="140" cy="120" r="5"/><circle cx="140" cy="210" r="5"/><circle cx="50" cy="210" r="5"/><circle cx="88" cy="82" r="5"/><circle cx="178" cy="82" r="5"/><circle cx="178" cy="172" r="5"/><circle cx="88" cy="172" r="5"/></g><circle cx="114" cy="146" r="9" fill="var(--c-water)"/><g stroke="var(--c-border2)" stroke-width="1.5" fill="none"><path d="M250 120 H340 V210 H250 Z"/><path d="M288 82 H378 V172 H288 Z"/><path d="M250 120 L288 82"/><path d="M340 120 L378 82"/><path d="M340 210 L378 172"/><path d="M250 210 L288 172"/></g><g fill="var(--c-text2)"><circle cx="250" cy="120" r="5"/><circle cx="340" cy="120" r="5"/><circle cx="340" cy="210" r="5"/><circle cx="250" cy="210" r="5"/><circle cx="288" cy="82" r="5"/><circle cx="378" cy="82" r="5"/><circle cx="378" cy="172" r="5"/><circle cx="288" cy="172" r="5"/></g><g fill="var(--c-water)"><circle cx="295" cy="165" r="8"/><circle cx="314" cy="101" r="8"/><circle cx="359" cy="146" r="8"/></g><text x="114" y="240" text-anchor="middle" fill="var(--c-text2)" font-size="12">نصيبها 2 ذرة · فراغ 32%</text><text x="314" y="240" text-anchor="middle" fill="var(--c-text2)" font-size="12">نصيبها 4 ذرات · فراغ 26%</text></svg>',
        },
        {
          t: 'formula',
          name: 'معامل الازدحام الذري ⁦APF⁩',
          expr: 'APF = (n × V<sub>ذرة</sub>) ÷ V<sub>خلية</sub>',
          terms: [
            { sym: 'APF', ar: 'معامل الازدحام (ما تحتله الذرات من حجم الخلية)', unit: 'نسبة بلا وحدة' },
            { sym: 'n', ar: 'العدد الفعلي للذرات التي تخصّ الخلية', unit: 'ذرة' },
            { sym: 'V<sub>ذرة</sub>', ar: 'حجم الذرة الواحدة', unit: 'nm³' },
            { sym: 'V<sub>خلية</sub>', ar: 'حجم الخلية الوحيدة', unit: 'nm³' },
          ],
          note: 'القيم الجاهزة للحفظ: <span class="ltr">BCC = 0.68</span> · <span class="ltr">FCC = 0.74</span> · <span class="ltr">HCP = 0.74</span>. والفراغ = <span class="ltr">1 − APF</span>.',
        },
        {
          t: 'example',
          title: 'عُدّ نصيب الخلية مركزية الوجه',
          given: ['ثماني ذرات على الأركان، كل ركن يخصّ الخلية بـ<span class="ltr">1/8</span>', 'ست ذرات على الأوجه، كل وجه يخصّ الخلية بـ<span class="ltr">1/2</span>'],
          steps: [
            'نصيب الأركان: <span class="ltr">8 × 1/8 = 1</span>',
            'نصيب الأوجه: <span class="ltr">6 × 1/2 = 3</span>',
            'العدد الفعلي: <span class="ltr">1 + 3 = 4</span> ذرات، ومعامل ازدحام هذه الخلية <span class="ltr">0.74</span>',
          ],
          answer: 'خلية <span class="ltr">FCC</span> نصيبها <span class="ltr">4</span> ذرات وفراغها <span class="ltr">26%</span>، مقابل <span class="ltr">2</span> ذرة وفراغ <span class="ltr">32%</span> في <span class="ltr">BCC</span>.',
        },
        {
          t: 'flip',
          title: 'ثلاثة أرقام لا تخلط بينها',
          cards: [
            { front: 'العدد التناسقي', back: 'عدد الذرات الملامسة لذرة واحدة. <span class="ltr">BCC = 8</span> · <span class="ltr">FCC = 12</span> · <span class="ltr">HCP = 12</span>. لا علاقة له بعدد ذرات الخلية.' },
            { front: 'العدد الفعلي', back: 'عدد الذرات التي تخصّ الخلية بعد قسمة المشترك منها. <span class="ltr">BCC = 2</span> · <span class="ltr">FCC = 4</span> · <span class="ltr">HCP = 6</span>.' },
            { front: 'معامل الازدحام', back: 'نسبة حجم الخلية التي تملؤها الذرات. <span class="ltr">BCC = 0.68</span> · <span class="ltr">FCC = 0.74</span> · <span class="ltr">HCP = 0.74</span>.' },
          ],
        },
        {
          t: 'match',
          title: 'وصّل النظام بعدده الفعلي ومعامل ازدحامه',
          pairs: [
            { a: '<span class="ltr">BCC</span>', b: '<span class="ltr">2</span> ذرة · <span class="ltr">0.68</span>' },
            { a: '<span class="ltr">FCC</span>', b: '<span class="ltr">4</span> ذرات · <span class="ltr">0.74</span>' },
            { a: '<span class="ltr">HCP</span>', b: '<span class="ltr">6</span> ذرات · <span class="ltr">0.74</span>' },
          ],
        },
        {
          t: 'order',
          title: 'رتّب خطوات حساب العدد الفعلي في ⁦FCC⁩',
          items: [
            'عُدّ ذرات الأركان الثماني',
            'اضرب كل ركن في ثمن',
            'عُدّ ذرات الأوجه الستة',
            'اضرب كل وجه في نصف',
            'اجمع النصيبين = 4 ذرات',
          ],
        },
        {
          t: 'sim',
          sim: 'crystal',
          title: 'مستكشف الخلية البلورية',
          desc: 'شرّح الخلية بيدك وعُدّ نصيبها من الذرات، واكتشف أين يختبئ الفراغ داخل الفلز',
          missions: [
            { id: 'dissect-bcc', text: 'شغّل زرّ تشريح الخلية على نظام <span class="ltr">BCC</span> واقسم ذرات الأركان الثماني حتى تقرأ العدد الفعلي <span class="ltr">2</span>' },
            { id: 'fcc-apf-074', text: 'انتقل إلى النظام الذي عدده الفعلي <span class="ltr">4</span> وعدده التناسقي <span class="ltr">12</span>، وأبلغ معامل ازدحامه <span class="ltr">0.74</span>' },
            { id: 'hcp-6', text: 'اختر النظام السداسي محكم التعبئة وأبلغ عدده الفعلي <span class="ltr">6</span>' },
            { id: 'void-compare', text: 'تنقّل بين <span class="ltr">BCC</span> و<span class="ltr">FCC</span> ثم اضغط «قارن الفراغ» وسجّل أيّهما فراغه <span class="ltr">32%</span> وأيّهما <span class="ltr">26%</span>' },
          ],
        },
        {
          t: 'tip',
          html: 'الحديد نفسه يبدّل خليته: مركزي الجسم على البارد، ومركزي الوجه بعد التسخين فوق حرارته الحرجة. الخلية مركزية الوجه تتّسع لذرات كربون أكثر، فإذا بُرّدت القطعة فجأة حُبس الكربون داخلها فصارت بنية صلدة قصفة. ما تراه اليوم رقمًا (<span class="ltr">0.74</span> مقابل <span class="ltr">0.68</span>) ستراه في وحدة المعالجات الحرارية صلادةً على العمود.',
        },
        { t: 'quiz', ref: 'u2l2check' },
      ],
    },

    // ------------------------------------------------------------
    // u2l3 — عنوان الاتجاه وعنوان المستوى · 28 د · محاكاة miller
    // (قراءة وتمييز فقط — لا حساب كثافة ذرية: سقف الظهور SPEC §7)
    // ------------------------------------------------------------
    {
      id: 'u2l3',
      title: 'عنوان الاتجاه وعنوان المستوى',
      minutes: 28,
      concepts: ['crystal-direction', 'miller-plane'],
      blocks: [
        {
          t: 'concept',
          title: 'العمود لا ينكسر عشوائيًا',
          icon: '⭕',
          html: 'حين ينكسر عمود لا يتمزّق كيفما اتفق: يتشقّق على <b>مستوى</b> بعينه وفي <b>اتجاه</b> بعينه داخل البلورة. ولكي تقرأ تقرير الكسر عليك أن تقرأ العنوان أولًا: قوس مربع يعني اتجاهًا، وقوس دائري يعني مستوًى. مهمتك هنا القراءة والتمييز فقط، بلا أي حساب.',
        },
        {
          t: 'concept',
          title: 'عنوان الاتجاه: ⁦[UVW]⁩',
          icon: '🎯',
          html: '<span class="term">المتجه البلوري <i>Crystallographic direction</i></span> ثلاثة أعداد صحيحة بين قوسين <b>مربعين</b>: <span class="ltr">[100]</span> و<span class="ltr">[010]</span>. والرقم الذي فوقه خط سالب، فـ<span class="ltr">[1̄1̄0]</span> اتجاه مركّبتاه الأولى والثانية سالبتان. الخطوات: عيّن نقطة الأصل ← خذ الإسقاطات بدلالة ضلع الخلية ← اختزلها لأصغر أعداد صحيحة ← ضعها بين قوسين مربعين.',
        },
        {
          t: 'figure',
          caption: 'القوس المربع عنوان اتجاه على خط، والقوس الدائري عنوان مستوى بمساحة — القوس وحده يفرّق بينهما',
          svg: '<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg"><text x="95" y="42" text-anchor="middle" fill="var(--c-text)" font-size="14" font-weight="bold">اتجاه</text><text x="301" y="42" text-anchor="middle" fill="var(--c-text)" font-size="14" font-weight="bold">مستوى</text><g stroke="var(--c-border2)" stroke-width="1.5" fill="none"><path d="M55 120 H135 V200 H55 Z"/><path d="M87 88 H167 V168 H87 Z"/><path d="M55 120 L87 88"/><path d="M135 120 L167 88"/><path d="M135 200 L167 168"/><path d="M55 200 L87 168"/></g><g stroke="var(--c-water)" stroke-width="3" fill="none"><path d="M55 200 L128 200"/></g><polygon points="137,200 125,194 125,206" fill="var(--c-water)"/><circle cx="55" cy="200" r="4" fill="var(--c-water)"/><text x="95" y="228" text-anchor="middle" fill="var(--c-water)" font-size="15" font-weight="bold">[010]</text><g stroke="var(--c-border2)" stroke-width="1.5" fill="none"><path d="M245 120 H325 V200 H245 Z"/><path d="M277 88 H357 V168 H277 Z"/><path d="M245 120 L277 88"/><path d="M325 120 L357 88"/><path d="M325 200 L357 168"/><path d="M245 200 L277 168"/></g><path d="M325 120 L325 200 L277 168 L277 88 Z" fill="var(--c-amber)" fill-opacity="0.30" stroke="var(--c-amber)" stroke-width="2.5"/><text x="301" y="228" text-anchor="middle" fill="var(--c-amber)" font-size="15" font-weight="bold">(110)</text></svg>',
        },
        {
          t: 'concept',
          title: 'عنوان المستوى: ⁦(hkl)⁩',
          icon: '🔷',
          html: '<span class="term">المستوى البلوري <i>Miller plane</i></span> ثلاثة أعداد بين قوسين <b>دائريين</b> مثل <span class="ltr">(111)</span>. طريقة ميلر: أوجد تقاطعات المستوى مع المحاور — والمحور الذي يوازيه المستوى تقاطعه عند ما لا نهاية ← اختزل ← خذ المقلوب مع <span class="ltr">1/∞ = 0</span> ← ضعها بين قوسين دائريين. والمستوى الأكثف بالذرات هو مستوى الانزلاق الذي يتشكّل عليه المعدن.',
        },
        {
          t: 'example',
          title: 'اقرأ هذا المستوى خطوة بخطوة',
          given: ['مستوٍ يوازي محورَي <span class="ltr">x</span> و<span class="ltr">z</span>', 'ويقطع محور <span class="ltr">y</span> عند <span class="ltr">a/2</span>'],
          steps: [
            'التقاطعات بعد القسمة على <span class="ltr">a/2</span>: <span class="ltr">∞ · 1 · ∞</span>',
            'المقلوب: <span class="ltr">0 · 1 · 0</span> لأن مقلوب ما لا نهاية صفر',
            'نضع الأرقام الثلاثة بين قوسين دائريين',
          ],
          answer: 'المستوى هو <span class="ltr">(010)</span> — ولو كتبته بقوسين مربعين لصار اتجاهًا لا مستوًى.',
        },
        {
          t: 'order',
          title: 'رتّب خطوات طريقة ميلر',
          items: [
            'عيّن نقطة الأصل على أحد أركان الخلية',
            'أوجد تقاطعات المستوى مع المحاور الثلاثة',
            'اختزل الأرقام إلى أصغر أعداد صحيحة',
            'خذ مقلوب كل رقم',
            'ضع الأرقام بين قوسين دائريين',
          ],
        },
        {
          t: 'match',
          title: 'وصّل الصيغة بنوعها',
          pairs: [
            { a: '<span class="ltr">[100]</span>', b: 'اتجاه بلوري' },
            { a: '<span class="ltr">(111)</span>', b: 'مستوى بلوري' },
            { a: '<span class="ltr">[1̄1̄0]</span>', b: 'اتجاه بمركّبتين سالبتين' },
            { a: '<span class="ltr">(110)</span>', b: 'مستوى يوازي محورًا واحدًا' },
          ],
        },
        {
          t: 'sim',
          sim: 'miller',
          title: 'عنوان الاتجاه وعنوان المستوى',
          desc: 'قوسان مربع ودائري يفرّقان بين اتجاه الكسر ومستواه — اقرأ العنوان قبل أن تقرأ التقرير',
          missions: [
            { id: 'plane-111', text: 'اعرض المستوى <span class="ltr">(111)</span> على الخلية وحدّد تقاطعاته الثلاثة مع المحاور' },
            { id: 'vector-neg-110', text: 'اعرض المتجه <span class="ltr">[1̄1̄0]</span> وأبلغ عدد مركّباته السالبة <span class="ltr">2</span>' },
            { id: 'plane-010', text: 'اعرض مستوًى يوازي محورين واقرأ عليه دليل ميلر <span class="ltr">(010)</span>' },
            { id: 'classify-streak5', text: 'صنّف <span class="ltr">5</span> صيغ متتابعة بلا خطأ: القوس المربع متجه والقوس الدائري مستوى' },
          ],
        },
        {
          t: 'tip',
          html: 'تقارير فحص كسر الأعمدة تصف سطح الكسر بأنه <b>بلوري لامع</b> أو <b>ليفي باهت</b>. اللامع يعني كسرًا قصفًا وقع على مستويات محدّدة بلا تشوّه سابق، والليفي يعني أن القطعة تمدّدت لدنًا قبل أن تنفصل. حين تقرأ عبارة «الكسر على مستوى…» في التقرير فأنت تقرأ عنوانًا من هذا الدرس.',
        },
        { t: 'quiz', ref: 'u2l3check' },
      ],
    },
  ],
};

// ================================================================
// بنوك أسئلة الوحدة الثانية
// ================================================================
export const U2_QUIZZES = {
  // الاختبار القبلي — 6 أسئلة تغطي الدروس الثلاثة
  u2pre: {
    title: 'قبل الانطلاق: ماذا تعرف عن بنية الفلز؟',
    questions: [
      {
        t: 'mc',
        q: 'ما الخلية الوحيدة في معدن صلب؟',
        opts: [
          'أصغر جزء يتكرر ليبني البنية كلها',
          'أصغر ذرة داخل البلورة الواحدة',
          'الحبيبة التي تُرى تحت المجهر الضوئي',
          'الطبقة الخارجية المحيطة بسطح القطعة',
        ],
        correct: 0,
        why: 'الخلية الوحيدة أصغر متوازي سطوح يتكرر في ثلاثة اتجاهات ليملأ البلورة — كالطوبة في الجدار. الحبيبة أكبر منها بكثير، والذرة أصغر منها.',
        unit: 'u2',
        concept: 'unit-cell',
      },
      {
        t: 'mc',
        q: 'كم عدد النظم البلورية، وكم منها يهمّ معادن الورشة؟',
        opts: [
          'سبعة نظم، وثلاثة منها فقط',
          'عشرة نظم، وأربعة منها فقط',
          'ثلاثة نظم لا رابع لها',
          'أربعة عشر نظامًا، وسبعة منها',
        ],
        correct: 0,
        why: 'النظم البلورية سبعة، لكن معادن الورشة تسكن ثلاثة منها: <span class="ltr">BCC</span> و<span class="ltr">FCC</span> و<span class="ltr">HCP</span>.',
        unit: 'u2',
        concept: 'crystal-system',
      },
      {
        t: 'mc',
        q: 'خلية <span class="ltr">BCC</span> فيها ذرة على كل ركن وذرة في المركز. كم ذرة تخصّ هذه الخلية فعليًا؟',
        opts: [
          '<span class="ltr">2</span> ذرة',
          '<span class="ltr">9</span> ذرات',
          '<span class="ltr">8</span> ذرات',
          '<span class="ltr">4</span> ذرات',
        ],
        correct: 0,
        why: 'الذرات التسع تلمس الخلية لكن لا تخصّها كلها: كل ركن يُقسم على ثماني خلايا، فيكون النصيب <span class="ltr">(8 × 1/8) + 1 = 2</span>.',
        unit: 'u2',
        concept: 'bcc',
      },
      {
        t: 'mc',
        q: 'معامل الازدحام في <span class="ltr">BCC</span> يساوي <span class="ltr">0.68</span>. ماذا يعني هذا الرقم؟',
        opts: [
          '<span class="ltr">68%</span> من حجم الخلية ذرات والباقي فراغ',
          'داخل الخلية الوحيدة <span class="ltr">68</span> ذرة',
          'العدد التناسقي لهذا النظام <span class="ltr">68</span>',
          '<span class="ltr">68%</span> من معادن الورشة من هذا النظام',
        ],
        correct: 0,
        why: 'معامل الازدحام نسبة حجم الخلية التي تملؤها الذرات، فـ<span class="ltr">0.68</span> تعني <span class="ltr">68%</span> ذرات و<span class="ltr">32%</span> مسام.',
        unit: 'u2',
        concept: 'apf',
      },
      {
        t: 'mc',
        q: 'الصيغة <span class="ltr">[110]</span> في تقرير فحص: ماذا تمثل؟',
        opts: [
          'اتجاهًا بلوريًا لأن قوسها مربع',
          'مستوًى بلوريًا لأن أرقامها ثلاثة',
          'نظامًا بلوريًا من النظم السبعة',
          'معامل ازدحام لخلية مكعبة',
        ],
        correct: 0,
        why: 'القوس المربع علامة الاتجاه، والقوس الدائري علامة المستوى. عدد الأرقام ثلاثة في الحالتين فلا يفرّق بينهما.',
        unit: 'u2',
        concept: 'crystal-direction',
      },
      {
        t: 'tf',
        q: 'المستوى الذي يوازي أحد المحاور يكون تقاطعه مع ذلك المحور عند ما لا نهاية، ومقلوب هذا التقاطع صفر.',
        correct: true,
        why: 'هذه هي الخطوة التي يسقط فيها أكثر المتدربين: يوازيه ← تقاطعه <span class="ltr">∞</span> ← مقلوبه <span class="ltr">0</span>، ولا يوضع الصفر قبل أخذ المقلوب.',
        unit: 'u2',
        concept: 'miller-plane',
      },
    ],
  },

  // نقطة تفتيش الدرس الأول
  u2l1check: {
    title: 'نقطة تفتيش: الطوبة التي يُبنى منها الفلز',
    questions: [
      {
        t: 'tf',
        q: 'ذرات المادة في الحالة الصلبة تكون غير متراصة وغير مرتبة.',
        correct: false,
        why: 'هذا وصف الحالة الغازية. الصلبة متراصة ومنتظمة، والسائلة متراصة لكن غير مرتبة.',
        unit: 'u2',
        concept: 'space-lattice',
      },
      {
        t: 'mc',
        q: 'في تشبيه الجدار والطوب، ما المقابلة الصحيحة؟',
        opts: [
          'الجدار هو البنية البلورية والطوبة هي الخلية الوحيدة',
          'الجدار شبكة فراغية والطوبة نقطة شبكية واحدة',
          'الجدار خلية وحيدة والطوبة ذرة',
          'الجدار حبيبة والطوبة شبكة فراغية',
        ],
        correct: 0,
        why: 'البناء البلوري كله يقابل الجدار، والوحدة المتكررة التي يُبنى منها تقابل الطوبة، وهي الخلية الوحيدة.',
        unit: 'u2',
        concept: 'unit-cell',
      },
      {
        t: 'mc',
        q: 'أي ثلاثية تمثّل النظم البلورية الشائعة في المعادن؟',
        opts: [
          '<span class="ltr">BCC</span> و<span class="ltr">FCC</span> و<span class="ltr">HCP</span>',
          '<span class="ltr">BCC</span> والمعيّن والمثلثي',
          'المكعبي والرباعي والأحادي الميل',
          '<span class="ltr">FCC</span> والمعيّن القائم وثلاثي الميل',
        ],
        correct: 0,
        why: 'من النظم السبعة، تسكن معادن الورشة ثلاثة: مركزي الجسم ومركزي الوجه والسداسي محكم التعبئة.',
        unit: 'u2',
        concept: 'crystal-system',
      },
      {
        t: 'mc',
        q: 'عمود مقاساته داخل التفاوت، وتقرير الفحص يقول إن بنيته تغيّرت بعد تعرّضه لحرارة عالية. ما المقصود؟',
        opts: [
          'تغيّر ترتيب الخلايا الوحيدة داخله',
          'تغيّر قطره الخارجي بمقدار ضئيل جدًا',
          'تغيّر لون طلائه الخارجي دون سواه',
          'تغيّر وزن القطعة بعد التسخين',
        ],
        correct: 0,
        why: 'البنية ترتيب داخلي لا مقاس خارجي. القطعة قد تبقى مضبوطة بالميكرومتر وقد فقدت خواصها لتبدّل ترتيب خلاياها.',
        unit: 'u2',
        concept: 'unit-cell',
      },
    ],
  },

  // نقطة تفتيش الدرس الثاني
  u2l2check: {
    title: 'نقطة تفتيش: كم ذرة وكم فراغ داخل الخلية؟',
    questions: [
      {
        t: 'mc',
        q: 'في خلية <span class="ltr">FCC</span>: نصيب الأركان <span class="ltr">8 × 1/8</span> ونصيب الأوجه <span class="ltr">6 × 1/2</span>. كم العدد الفعلي؟',
        opts: [
          '<span class="ltr">4</span> ذرات',
          '<span class="ltr">14</span> ذرة',
          '<span class="ltr">2</span> ذرة',
          '<span class="ltr">6</span> ذرات',
        ],
        correct: 0,
        why: 'نصيب الأركان <span class="ltr">1</span> ونصيب الأوجه <span class="ltr">3</span>، والمجموع <span class="ltr">4</span>. أما <span class="ltr">14</span> فهي الذرات الملامسة للخلية لا التي تخصّها.',
        unit: 'u2',
        concept: 'fcc',
      },
      {
        t: 'mc',
        q: 'كيف يقارن معامل الازدحام في <span class="ltr">HCP</span> بمثيله في <span class="ltr">BCC</span>؟',
        opts: [
          'أعلى — <span class="ltr">0.74</span> مقابل <span class="ltr">0.68</span>',
          'أقل، لأن الشكل السداسي أقل تكدّسًا',
          'متساويان في النظامين تمامًا',
          'يتغيّر بتغيّر نوع المعدن نفسه',
        ],
        correct: 0,
        why: 'السداسي محكم التعبئة يساوي مركزي الوجه في الازدحام: <span class="ltr">0.74</span> لكليهما، وكلاهما أكثف من <span class="ltr">0.68</span> في مركزي الجسم.',
        unit: 'u2',
        concept: 'hcp',
      },
      {
        t: 'mc',
        q: 'أي نظام بلوري يترك داخل خليته فراغًا مقداره <span class="ltr">32%</span>؟',
        opts: [
          '<span class="ltr">BCC</span> ومعامل ازدحامه <span class="ltr">0.68</span>',
          '<span class="ltr">FCC</span> ومعامل ازدحامه <span class="ltr">0.74</span>',
          '<span class="ltr">HCP</span> ومعامل ازدحامه <span class="ltr">0.74</span>',
          'النظم الثلاثة تترك النسبة نفسها',
        ],
        correct: 0,
        why: 'الفراغ = <span class="ltr">1 − APF</span>. في مركزي الجسم <span class="ltr">1 − 0.68 = 32%</span>، وفي الآخرين <span class="ltr">26%</span>.',
        unit: 'u2',
        concept: 'apf',
      },
      {
        t: 'mc',
        q: 'العدد التناسقي في <span class="ltr">BCC</span> يساوي <span class="ltr">8</span>. ماذا يعني هذا الرقم بالضبط؟',
        opts: [
          'عدد الذرات الملامسة لذرة واحدة',
          'عدد الذرات التي تخصّ الخلية',
          'عدد أوجه الخلية الوحيدة',
          'عدد الفراغات البينية داخل الخلية',
        ],
        correct: 0,
        why: 'التناسقي يعدّ الجيران الملامسين لذرة واحدة، أما نصيب الخلية من الذرات فهو العدد الفعلي وقيمته <span class="ltr">2</span> هنا.',
        unit: 'u2',
        concept: 'bcc',
      },
    ],
  },

  // نقطة تفتيش الدرس الثالث
  u2l3check: {
    title: 'نقطة تفتيش: عنوان الاتجاه وعنوان المستوى',
    questions: [
      {
        t: 'mc',
        q: 'ما الفرق بين <span class="ltr">(111)</span> و<span class="ltr">[111]</span>؟',
        opts: [
          'الأولى مستوى والثانية اتجاه',
          'الأولى اتجاه والثانية مستوى',
          'كلاهما مستوى بصيغتين مختلفتين',
          'كلاهما اتجاه في نظامين مختلفين',
        ],
        correct: 0,
        why: 'القوس هو الفارق: الدائري للمستوى والمربع للاتجاه. الأرقام نفسها لا تحدّد النوع.',
        unit: 'u2',
        concept: 'miller-plane',
      },
      {
        t: 'mc',
        q: 'مستوٍ يوازي أحد المحاور. ما تقاطعه مع ذلك المحور وما مقلوبه؟',
        opts: [
          'التقاطع عند ما لا نهاية والمقلوب صفر',
          'التقاطع صفر والمقلوب ما لا نهاية',
          'التقاطع عند واحد والمقلوب واحد',
          'التقاطع عند نصف الضلع والمقلوب اثنان',
        ],
        correct: 0,
        why: 'الموازاة تعني ألا يلتقيا أبدًا، فالتقاطع <span class="ltr">∞</span> ومقلوبه <span class="ltr">0</span>. وضع الصفر مباشرة قبل المقلوب أشيع خطأ في هذه الطريقة.',
        unit: 'u2',
        concept: 'miller-plane',
      },
      {
        t: 'mc',
        q: 'كم مركّبة سالبة في المتجه <span class="ltr">[1̄1̄0]</span>؟',
        opts: [
          'مركّبتان',
          'مركّبة واحدة',
          'ثلاث مركّبات',
          'بلا مركّبات سالبة',
        ],
        correct: 0,
        why: 'الخط فوق الرقم علامة السالب، وهو موضوع فوق رقمين اثنين في هذه الصيغة.',
        unit: 'u2',
        concept: 'crystal-direction',
      },
      {
        t: 'tf',
        q: 'المستوى الأكثف بالذرات هو المستوى الذي يحدث عليه الانزلاق عند تشكيل المعدن.',
        correct: true,
        why: 'صحيح — الانزلاق يفضّل المستويات الأكثف ذرّيًا، وهذه هي الحلقة التي تربط قراءة المستوى بلدونة المعدن في وحدة العيوب.',
        unit: 'u2',
        concept: 'miller-plane',
      },
    ],
  },
};

// ================================================================
// أسئلة الوحدة الثانية في الاختبار التشخيصي الشامل
// ================================================================
export const U2_DIAG = [
  {
    t: 'mc',
    q: 'مقطع مسمار فولاذي تحت المجهر: ما الذي يتكرر ليبني القطعة كلها؟',
    opts: [
      'خلية وحيدة واحدة تتكرر في ثلاثة اتجاهات',
      'شرائح معدنية رقيقة ملحومة بعضها ببعض',
      'ذرة واحدة كبيرة تملأ الحجم',
      'طبقة طلاء تتكرر على السطح',
    ],
    correct: 0,
    why: 'البناء البلوري تكرار لخلية وحيدة في ثلاثة اتجاهات — وهي الوحدة التي تُبنى منها كل قطعة فلزية صلبة.',
    unit: 'u2',
    concept: 'unit-cell',
  },
  {
    t: 'mc',
    q: 'خليّتان: الأولى معامل ازدحامها <span class="ltr">0.68</span> والثانية <span class="ltr">0.74</span>. أيّهما فراغه أكبر؟',
    opts: [
      'الأولى',
      'الثانية',
      'متساويان',
      'لا يمكن الحكم',
    ],
    correct: 0,
    why: 'الفراغ = <span class="ltr">1 − APF</span>، فالأولى فراغها <span class="ltr">32%</span> والثانية <span class="ltr">26%</span>.',
    unit: 'u2',
    concept: 'apf',
  },
  {
    t: 'mc',
    q: 'أي الصيغتين التاليتين مستوى بلوري؟',
    opts: [
      '<span class="ltr">(110)</span> بقوسين دائريين',
      '<span class="ltr">[110]</span> بقوسين مربعين',
      '<span class="ltr">[1̄1̄0]</span> بخط علوي',
      'الصيغتان الأولى والثانية معًا',
    ],
    correct: 0,
    why: 'القوس الدائري علامة المستوى، والمربع علامة الاتجاه — والخط العلوي يدلّ على السالب لا على النوع.',
    unit: 'u2',
    concept: 'miller-plane',
  },
];

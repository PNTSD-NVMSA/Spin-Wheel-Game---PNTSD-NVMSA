import type {
  ChallengeCategoryId,
  ChallengeItem,
  OfficeId,
  PrizeOutcome,
  SecondChanceOption,
} from '../types/game';

/**
 * ============================================================================
 *  بنك التحديات التجريبي (قابل للتعديل والاستبدال بالمحتوى الرسمي لاحقاً)
 *  SAMPLE CHALLENGE BANK — Separate collections for PSD, TSD, and PNTSD
 * ============================================================================
 *
 *  ملاحظة مهمة للمنظمين:
 *  جميع التحديات التالية هي نماذج تجريبية لتوضيح طريقة عمل اللعبة،
 *  ولا تفترض أو تخترع مهاماً رسمية أو ترجمة لاختصارات المكاتب (PSD, TSD, PNTSD).
 *  يمكنكم استبدال النصوص هنا مباشرة بالمحتوى الرسمي المعتمد لكل مكتب
 *  دون الحاجة لتعديل أي مكون في واجهة اللعبة.
 */

export const SAMPLE_CHALLENGES_BY_OFFICE: Record<OfficeId, ChallengeItem[]> = {
  // --------------------------------------------------------------------------
  // PSD Challenges Collection (Sample Content)
  // --------------------------------------------------------------------------
  PSD: [
    {
      id: 'psd-q-1',
      office: 'PSD',
      category: 'question',
      title: 'تحديد الأولوية عند انطلاق نشاط جديد',
      description:
        'ما أول سؤال عملي يجب على فريق مكتب PSD طرحه قبل بدء التخطيط لأي نشاط أو مبادرة جديدة موجهة لطلاب الطب؟',
      participantPrompt: 'اذكر إجابتك باختصار ووضّح السبب من وجهة نظرك.',
      evaluationCriteria:
        'مراعاة وضوح الهدف الفعلي من النشاط، ومدى ارتباطه باحتياج الطلاب، وإمكانية التنفيذ بالموارد المتاحة.',
      isSample: true,
    },
    {
      id: 'psd-q-2',
      office: 'PSD',
      category: 'question',
      title: 'أهمية التقييم بعد انتهاء النشاط',
      description:
        'لماذا يُعد جمع ملاحظات المشاركين بعد أي نشاط طلابي خطوة لا تقل أهمية عن التنفيذ نفسه؟',
      participantPrompt: 'قدّم سببين عمليين يوضحان قيمة التقييم.',
      evaluationCriteria:
        'الإشارة إلى تحسين النسخ القادمة، ومعرفة نقاط القوة والتحديات، وتوثيق الأثر الحقيقي للعمل.',
      isSample: true,
    },
    {
      id: 'psd-c-1',
      office: 'PSD',
      category: 'challenge',
      title: 'خطة جذب في 30 ثانية',
      description:
        'اذكر ثلاث طرق مبتكرة وبسيطة لجذب طلاب الطب للمشاركة في نشاط جديد ينظمه فريق العمل خلال أسبوع الامتحانات دون التأثير على دراستهم.',
      participantPrompt: 'اعرض الأفكار الثلاث بسرعة وبوضوح.',
      evaluationCriteria:
        'الواقعية، احترام وقت الطلاب، وتنوع أساليب الوصول والتواصل.',
      isSample: true,
    },
    {
      id: 'psd-c-2',
      office: 'PSD',
      category: 'challenge',
      title: 'ترتيب خطوات مهمة سريعة',
      description:
        'لديك فكرة لنشاط مصغّر مدته ساعة واحدة، وتحتاج لتوزيع الأدوار على 3 متطوعين. كيف تقسّم المهام بينهم؟',
      participantPrompt: 'سمِّ الأدوار الثلاثة وحدّد مسؤولية واحدة لكل دور.',
      evaluationCriteria:
        'توازن توزيع الجهد، وعدم تداخل الصلاحيات، ووجود دور واضح للتنسيق والمتابعة.',
      isSample: true,
    },
    {
      id: 'psd-s-1',
      office: 'PSD',
      category: 'sentence',
      title: 'قياس نجاح أي مبادرة',
      description: 'أكمل الجملة التالية:\n«يكون العمل الطلابي مؤثراً بحق عندما...»',
      participantPrompt: 'أكمل الجملة بعبارة تعكس فهمك لروح العمل المنظّم.',
      sampleAnswer:
        '«...يترك أثراً ملموساً ومستداماً لدى الفئة المستهدفة ويتعلم منه الفريق أثناء التنفيذ.»',
      isSample: true,
    },
    {
      id: 'psd-s-2',
      office: 'PSD',
      category: 'sentence',
      title: 'روح التخطيط المسبق',
      description:
        'أكمل الجملة التالية:\n«أفضل طريقة لتجنّب الفوضى قبل يوم الفعالية هي...»',
      participantPrompt: 'أكمل الجملة بنصيحة عملية واحدة.',
      sampleAnswer:
        '«...مراجعة قائمة المهام مبكراً وتحديد بديل جاهز لكل تفصيل أساسي.»',
      isSample: true,
    },
    {
      id: 'psd-i-1',
      office: 'PSD',
      category: 'idea',
      title: 'تصميم مبادرة طلابية جديدة',
      description:
        'تخيّل أنك طُلِبت منك قيادة مشروع جديد بالكامل لطلاب الطب بالتعاون مع مكتب PSD. ما فكرة المشروع التي تقترحها، وما أول 3 خطوات عملية لتحويلها إلى واقع؟',
      participantPrompt: 'قدّم الفكرة وخطوات البداية في دقيقة واحدة.',
      evaluationCriteria:
        'ابتكار الفكرة، وضوح الفئة المستهدفة، ومنطقية الخطوات الأولى للتنفيذ.',
      isSample: true,
    },
  ],

  // --------------------------------------------------------------------------
  // TSD Challenges Collection (Sample Content)
  // --------------------------------------------------------------------------
  TSD: [
    {
      id: 'tsd-q-1',
      office: 'TSD',
      category: 'question',
      title: 'متى يصبح التواصل مع الفريق فعّالاً؟',
      description:
        'عندما يعمل فريق مكتب TSD على مهمة ذات موعد تسليم قريب، ما العنصر الذي يضمن عدم ضياع أي تفصيل بين الأعضاء؟',
      participantPrompt: 'اذكر عنصراً عملياً واحداً واشرح كيف تطبّقه.',
      evaluationCriteria:
        'تحديد قناة تواصل واضحة، توثيق الاتفاقات، أو متابعة المواعيد بشفافية.',
      isSample: true,
    },
    {
      id: 'tsd-q-2',
      office: 'TSD',
      category: 'question',
      title: 'التعامل مع اختلاف الآراء داخل الفريق',
      description:
        'لو اختلف عضوان في الفريق حول طريقة تنفيذ نشاط ما قبل وقت قصير من البدء، ما أفضل أسلوب لحسم القرار دون خسارة حماس الفريق؟',
      participantPrompt: 'اشرح الخطوة الأولى التي ستتخذها.',
      evaluationCriteria:
        'الاستماع للطرفين، العودة لهدف النشاط الأساسي، واتخاذ قرار واضح يحترم الجميع.',
      isSample: true,
    },
    {
      id: 'tsd-c-1',
      office: 'TSD',
      category: 'challenge',
      title: 'تحويل فكرة معقدة لرسالة واحدة',
      description:
        'تحدَّ نفسك: لخّص لزميل لم يسمع عن العمل الطلابي من قبل لماذا تستحق تجربة الانضمام إلى أحد مكاتب الدعم، في جملة واحدة مقنعة!',
      participantPrompt: 'قل الجملة الآن بنبرة حماسية ومباشرة.',
      evaluationCriteria: 'البساطة، الصدق، وقدرة الرسالة على تحفيز المستمع.',
      isSample: true,
    },
    {
      id: 'tsd-c-2',
      office: 'TSD',
      category: 'challenge',
      title: 'تحدي الترحيب بعضو جديد',
      description:
        'انضم طالب مستجد لأول مرة إلى اجتماع مع فريق مكتب TSD وبدا متردداً. اذكر خطوتين سريعتين تقومان بهما لجعله يشعر بالترحيب والانتماء.',
      participantPrompt: 'شارك خطوتيك أمام المنظم.',
      evaluationCriteria:
        'اللطف، التعريف الواضح بدوره الممكن، وإشراكه بمهمة أولية مريحة.',
      isSample: true,
    },
    {
      id: 'tsd-s-1',
      office: 'TSD',
      category: 'sentence',
      title: 'قوة العمل الجماعي',
      description: 'أكمل الجملة التالية:\n«الفريق المتماسك لا ينجح بالصدفة، بل بـ...»',
      participantPrompt: 'أكمل الجملة من تجربتك الشخصية أو الطلابية.',
      sampleAnswer:
        '«...بالتعاون الواضح، وتقدير جهد كل فرد، والدعم المتبادل عند الضغط.»',
      isSample: true,
    },
    {
      id: 'tsd-s-2',
      office: 'TSD',
      category: 'sentence',
      title: 'بناء الثقة داخل الفريق',
      description:
        'أكمل الجملة التالية:\n«عندما يواجه أحد أعضاء الفريق صعوبة في مهمته، فالموقف الصحيح هو...»',
      participantPrompt: 'اختر إكمالاً عملياً وإنسانياً للجملة.',
      sampleAnswer:
        '«...الاستماع له دون لوم، ومساعدته في إيجاد حل مشترك لإنجاز المهمة.»',
      isSample: true,
    },
    {
      id: 'tsd-i-1',
      office: 'TSD',
      category: 'idea',
      title: 'فكرة تحفّز المشاركة المستمرة',
      description:
        'تخيّل أن حماسة المتطوعين داخل فريق مكتب TSD بدأت تقل في منتصف الفصل الدراسي. اقترح فكرة بسيطة وممتعة تعيد الطاقة والتفاعل دون تكاليف كبيرة.',
      participantPrompt: 'اعرض فكرتك وكيف ستُنفَّذ في أسبوع واحد.',
      evaluationCriteria:
        'قابلية التطبيق الفوري، مراعاة الضغط الدراسي، وأثر الفكرة على روح الفريق.',
      isSample: true,
    },
  ],

  // --------------------------------------------------------------------------
  // PNTSD Challenges Collection (Sample Content)
  // --------------------------------------------------------------------------
  PNTSD: [
    {
      id: 'pntsd-q-1',
      office: 'PNTSD',
      category: 'question',
      title: 'قيمة التنسيق بين أكثر من جهة',
      description:
        'عند تنظيم نشاط مشترك يحتاج تعاون أكثر من فريق أو مكتب، ما أكبر تحدٍ قد يظهر إذا غاب التنسيق الواضح من البداية؟',
      participantPrompt: 'اذكر تحدياً واحداً وطريقة بسيطة للوقاية منه.',
      evaluationCriteria:
        'الانتباه لتكرار العمل، تضارب المواعيد، أو اختلاف التوقعات بين الأطراف.',
      isSample: true,
    },
    {
      id: 'pntsd-q-2',
      office: 'PNTSD',
      category: 'question',
      title: 'الاستعداد للظروف غير المتوقعة',
      description:
        'ماذا تفعل لو اكتشف فريق مكتب PNTSD قبل الفعالية بيوم واحد تغيّراً مفاجئاً في جدول إحدى الفقرات؟',
      participantPrompt: 'اشرح خطوتك الأولى للحفاظ على سلاسة اليوم.',
      evaluationCriteria:
        'الهدوء، إبلاغ المعنيين فوراً، وتفعيل خطة بديلة عملية ومرنة.',
      isSample: true,
    },
    {
      id: 'pntsd-c-1',
      office: 'PNTSD',
      category: 'challenge',
      title: 'إدارة الموارد المحدودة',
      description:
        'تخيّل أن لديك ميزانية محدودة جداً وأدوات بسيطة لتجهيز ركن تعريفي جذاب للطلاب. اذكر فكرتين عمليتين لإبراز الركن دون إنفاق زائد.',
      participantPrompt: 'قدّم فكرتيك بسرعة وبشكل واقعي.',
      evaluationCriteria:
        'الابتكار في استغلال المتاح، ووضوح الجاذبية البصرية والتفاعلية للركن.',
      isSample: true,
    },
    {
      id: 'pntsd-c-2',
      office: 'PNTSD',
      category: 'challenge',
      title: 'قائمة فحص قبل الانطلاق',
      description:
        'قبل بدء فعالية طلابية بـ 15 دقيقة، اذكر 3 أشياء سريعة ستتأكد من جاهزيتها أولاً.',
      participantPrompt: 'سمِّ النقاط الثلاث بالترتيب الذي تفضّله.',
      evaluationCriteria:
        'التركيز على العناصر الحرجة المؤثرة في تجربة الحضور وسلامة التنظيم.',
      isSample: true,
    },
    {
      id: 'pntsd-s-1',
      office: 'PNTSD',
      category: 'sentence',
      title: 'سر التجربة التنظيمية الناجحة',
      description:
        'أكمل الجملة التالية:\n«يشعر المشارك بجودة التنظيم في أي فعالية عندما...»',
      participantPrompt: 'صف التفصيلة التي تلفت انتباهك كمشارك.',
      sampleAnswer:
        '«...يجد كل شيء واضحاً وسلساً من لحظة دخوله وحتى نهاية الفعالية.»',
      isSample: true,
    },
    {
      id: 'pntsd-s-2',
      office: 'PNTSD',
      category: 'sentence',
      title: 'التعاون يصنع الفرق',
      description:
        'أكمل الجملة التالية:\n«العمل بين المكاتب المختلفة يكون أسهل عندما يتفق الجميع على...»',
      participantPrompt: 'أكمل الجملة بكلمة أو عبارة دقيقة.',
      sampleAnswer:
        '«...هدف واحد واضح، وجدول زمني متفق عليه، وآلية متابعة مرنة.»',
      isSample: true,
    },
    {
      id: 'pntsd-i-1',
      office: 'PNTSD',
      category: 'idea',
      title: 'تحسين تجربة الزائر في الفعالية',
      description:
        'تخيّل أنك مسؤول عن تطوير تجربة الطلاب الذين يزورون ركن مكتب PNTSD لأول مرة. ما النشاط التفاعلي القصير الذي تقترحه ليخرج كل طالب وهو يتذكر التجربة؟',
      participantPrompt: 'صف النشاط وفكرته في أقل من دقيقة.',
      evaluationCriteria:
        'سرعة التنفيذ للزائر، التفاعل المباشر، ووضوح الرسالة المراد إيصالها.',
      isSample: true,
    },
  ],
};

/**
 * Configurable outcomes for the "فرصة ثانية" (Second Chance) wedge.
 * Easily editable by event organizers.
 */
export const SECOND_CHANCE_OPTIONS: SecondChanceOption[] = [
  {
    id: 'sc-spin-again',
    actionType: 'spin_again',
    title: 'لفّة مجانية إضافية!',
    description:
      'أحسنت الحظ! لديك فرصة ثانية لتدوير العجلة فوراً واكتشاف تحدٍ جديد مع أحد مكاتب الدعم.',
    buttonLabel: 'أدِر العجلة الآن',
  },
  {
    id: 'sc-random-challenge',
    actionType: 'random_challenge',
    title: 'بطاقة تحدٍ مفاجئة!',
    description:
      'بدلاً من انتظار اللفّة القادمة، يمكنك سحب تحدٍ عشوائي فوري من بنك التحديات لتثبت مهارتك!',
    buttonLabel: 'اسحب التحدي المفاجئ',
  },
  {
    id: 'sc-retry-previous',
    actionType: 'retry_previous',
    title: 'فرصة إعادة التحدي!',
    description:
      'هل ترغب في تقديم إجابة أقوى أو فكرة أبدع لتحدّيك السابق؟ هذه فرصتك لإبهار المنظمين!',
    buttonLabel: 'أعد التحدي السابق',
  },
];

/**
 * Configurable outcomes for the "اربح جائزة" (Win a Prize) wedge.
 * Organizers can adjust prize messages or redemption conditions here.
 */
export const PRIZE_OUTCOMES: PrizeOutcome[] = [
  {
    id: 'prize-instant',
    title: 'مبروك! لقد ربحت جائزة',
    subtitle: 'حظ رائع في عجلة التحديات',
    description:
      'تهانينا! توقّفت العجلة عند خانة الجائزة. أظهر هذه الشاشة لمنظم الركن لتستلم جائزتك فوراً.',
    organizerNote: 'ملاحظة للمنظمين: يمكن تسليم الجائزة مباشرة أو بعد سؤال تعريفي سريع حسب إعدادات الفعالية.',
  },
];

/**
 * Utility helpers to read/filter the challenge bank cleanly.
 */
export function getAllChallenges(): ChallengeItem[] {
  return [
    ...SAMPLE_CHALLENGES_BY_OFFICE.PSD,
    ...SAMPLE_CHALLENGES_BY_OFFICE.TSD,
    ...SAMPLE_CHALLENGES_BY_OFFICE.PNTSD,
  ];
}

export function getChallengesForCategory(
  category: ChallengeCategoryId
): ChallengeItem[] {
  return getAllChallenges().filter((item) => item.category === category);
}

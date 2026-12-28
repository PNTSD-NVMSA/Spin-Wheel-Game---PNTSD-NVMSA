import type { OfficeId, WheelCategory } from '../types/game';

/**
 * Participating Support Divisions offices.
 * Note: Abbreviations are kept exactly as provided without assumed expansions.
 */
export const OFFICES: readonly OfficeId[] = ['PSD', 'TSD', 'PNTSD'] as const;

export const OFFICE_META: Record<
  OfficeId,
  {
    code: OfficeId;
    label: string;
    arabicName: string;
    englishName: string;
    color: string;
    softBg: string;
    textColor: string;
  }
> = {
  PSD: {
    code: 'PSD',
    label: 'مكتب PSD',
    arabicName: 'دعم المشاريع',
    englishName: 'Projects Support Division',
    color: '#0369A1',
    softBg: '#E0F2FE',
    textColor: '#0C4A6E',
  },
  TSD: {
    code: 'TSD',
    label: 'مكتب TSD',
    arabicName: 'دعم التدريب',
    englishName: 'Training Support Division',
    color: '#0F766E',
    softBg: '#CCFBF1',
    textColor: '#134E4A',
  },
  PNTSD: {
    code: 'PNTSD',
    label: 'مكتب PNTSD',
    arabicName: 'النشر والتقنيات الحديثة',
    englishName: 'Publication and New Technology Support Division',
    color: '#6D28D9',
    softBg: '#EDE9FE',
    textColor: '#4C1D95',
  },
};

/**
 * Exactly six wheel categories arranged clockwise starting from 12 o'clock.
 * Color choices ensure strong WCAG contrast with readable text on every wedge.
 */
export const WHEEL_CATEGORIES: readonly WheelCategory[] = [
  {
    id: 'question',
    titleAr: 'جاوب سؤال',
    labelLines: ['جاوب', 'سؤال'],
    titleEn: 'Answer a Question',
    color: '#D62828',
    gradientStart: '#E53935',
    gradientEnd: '#B71C1C',
    textColor: '#FFFFFF',
    accentBg: '#FEE2E2',
    accentText: '#991B1B',
    instructionAr: 'أجب شفهياً على السؤال أمام المنظم قبل الكشف عن معيار التقييم.',
    shortDescAr: 'سؤال عملي حول مهام وأنشطة أحد مكاتب الدعم.',
  },
  {
    id: 'challenge',
    titleAr: 'اسحب تحدي',
    labelLines: ['اسحب', 'تحدي'],
    titleEn: 'Pick a Challenge',
    color: '#0D9488',
    gradientStart: '#14B8A6',
    gradientEnd: '#0F766E',
    textColor: '#FFFFFF',
    accentBg: '#CCFBF1',
    accentText: '#115E59',
    instructionAr: 'نفّذ المهمة السريعة أو اشرح طريقتك في تنفيذها بأسلوب عملي.',
    shortDescAr: 'تحدٍ تطبيقي قصير يحاكي العمل داخل المكتب.',
  },
  {
    id: 'sentence',
    titleAr: 'أكمل الجملة',
    labelLines: ['أكمل', 'الجملة'],
    titleEn: 'Complete the Sentence',
    color: '#F4C430',
    gradientStart: '#FCD34D',
    gradientEnd: '#EAB308',
    textColor: '#141923',
    accentBg: '#FEF3C7',
    accentText: '#92400E',
    instructionAr: 'اقرأ الجملة الناقصة وأكملها بإبداع أو وفق فهمك للموقف.',
    shortDescAr: 'جملة غير مكتملة تعبّر عن هدف أو خطوة عمل.',
  },
  {
    id: 'idea',
    titleAr: 'اقترح فكرة',
    labelLines: ['اقترح', 'فكرة'],
    titleEn: 'Pitch an Idea',
    color: '#0284C7',
    gradientStart: '#0EA5E9',
    gradientEnd: '#0369A1',
    textColor: '#FFFFFF',
    accentBg: '#E0F2FE',
    accentText: '#075985',
    instructionAr: 'اعرض فكرتك أو خطة التنفيذ المقترحة خلال دقيقة واحدة.',
    shortDescAr: 'سيناريو مفتوح لاقتراح حل أو مشروع مبتكر.',
  },
  {
    id: 'second_chance',
    titleAr: 'فرصة ثانية',
    labelLines: ['فرصة', 'ثانية'],
    titleEn: 'Second Chance',
    color: '#EA580C',
    gradientStart: '#F97316',
    gradientEnd: '#C2410C',
    textColor: '#FFFFFF',
    accentBg: '#FFEDD5',
    accentText: '#9A3412',
    instructionAr: 'حصلت على فرصة إضافية للاستمرار في اللعب واختيار مسارك.',
    shortDescAr: 'لفّة مجانية أو تحدٍ بديل أو إعادة محاولة.',
  },
  {
    id: 'prize',
    titleAr: 'اربح جائزة',
    labelLines: ['اربح', 'جائزة'],
    titleEn: 'Win a Prize',
    color: '#7C3AED',
    gradientStart: '#8B5CF6',
    gradientEnd: '#6D28D9',
    textColor: '#FFFFFF',
    accentBg: '#EDE9FE',
    accentText: '#5B21B6',
    instructionAr: 'توجّه للمنظم لاستلام جائزتك حسب شروط الفعالية.',
    shortDescAr: 'مفاجأة فوز فورية أو بشرط بسيط من المنظمين.',
  },
] as const;

export const SLICE_COUNT = WHEEL_CATEGORIES.length; // 6
export const SLICE_ANGLE = 360 / SLICE_COUNT; // 60 deg

export function getCategoryById(id: string): WheelCategory {
  return (
    WHEEL_CATEGORIES.find((cat) => cat.id === id) ?? WHEEL_CATEGORIES[0]
  );
}

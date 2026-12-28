import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Gift,
  HelpCircle,
  Lightbulb,
  LogOut,
  PenLine,
  RefreshCw,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { OFFICE_META, OFFICES } from '../data/categories';
import type { CategoryId, OfficeId, SpinResultPayload } from '../types/game';

interface ChallengeModalProps {
  result: SpinResultPayload;
  onSpinAgain: () => void;
  onEndGame: () => void;
  onSecondChanceAction: (
    actionType: 'spin_again' | 'retry_previous' | 'random_challenge' | 'choose_office',
    optionId?: string
  ) => void;
  onChooseOfficeChallenge: (office: OfficeId) => void;
}

function CategoryIcon({
  categoryId,
  className = 'h-6 w-6',
}: {
  categoryId: CategoryId;
  className?: string;
}) {
  switch (categoryId) {
    case 'question':
      return <HelpCircle className={className} />;
    case 'challenge':
      return <Zap className={className} />;
    case 'sentence':
      return <PenLine className={className} />;
    case 'idea':
      return <Lightbulb className={className} />;
    case 'second_chance':
      return <RefreshCw className={className} />;
    case 'prize':
      return <Gift className={className} />;
  }
}

export const ChallengeModal: React.FC<ChallengeModalProps> = ({
  result,
  onSpinAgain,
  onEndGame,
  onSecondChanceAction,
  onChooseOfficeChallenge,
}) => {
  const [showCriteria, setShowCriteria] = useState(false);
  const { category } = result;

  // Accessible dialog container with clean scroll safety for short landscape viewports
  return (
    <div
      className="animate-backdrop-fade fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-3 backdrop-blur-[3px] sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-modal-title"
    >
      <div className="animate-modal-enter relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-[0_24px_60px_rgba(31,30,56,0.34)] ring-1 ring-[#D7D6EB]/60">
        {/* NVMSA purple header band with subtle swatch dot referencing the wheel slice */}
        <div className="flex shrink-0 items-center justify-between gap-3 bg-[#52509C] px-5 py-4 text-white sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/18">
              <CategoryIcon categoryId={category.id} className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full ring-2 ring-white/80"
                  style={{ backgroundColor: category.color }}
                  aria-hidden="true"
                />
                <h2
                  id="result-modal-title"
                  className="font-display truncate text-xl font-extrabold leading-tight sm:text-2xl"
                >
                  {category.titleAr}
                </h2>
              </div>
              <p className="truncate text-xs font-medium text-white/85">
                {category.titleEn}
              </p>
            </div>
          </div>

          {/* Office identity shown plainly on the right when applicable */}
          {result.kind === 'challenge' && (
            <div className="shrink-0 text-left text-white">
              <div className="text-[11px] font-medium text-white/80">المكتب</div>
              <div className="font-display text-base font-extrabold tracking-wide tabular-nums sm:text-lg">
                {result.challenge.office}
              </div>
            </div>
          )}
        </div>

        {/* Modal Body — scrollable if viewport is very compact */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
          {/* 1. Standard Challenge View (Question / Challenge / Sentence / Idea) */}
          {result.kind === 'challenge' && (
            <div className="flex flex-col gap-4">
              {/* Clean unboxed official office metadata */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#65639E]">
                <span className="font-bold text-[#52509C]">
                  {OFFICE_META[result.challenge.office].label}
                </span>
                <span aria-hidden="true">·</span>
                <span>{OFFICE_META[result.challenge.office].arabicName}</span>
                {result.challenge.isSample && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>نموذج تجريبي قابل للتعديل</span>
                  </>
                )}
              </div>

              <div>
                <h3 className="font-display text-lg font-bold leading-snug text-[#1F1E38] sm:text-xl">
                  {result.challenge.title}
                </h3>

                {/* Highlight sentence completion cleanly with subtle NVMSA-tinted surface */}
                {category.id === 'sentence' ? (
                  <div className="mt-3 rounded-2xl bg-[#EFEEF8] px-4 py-4 text-center ring-1 ring-[#52509C]/25">
                    <p className="whitespace-pre-line font-display text-base font-bold leading-relaxed text-[#1F1E38] sm:text-lg">
                      {result.challenge.description}
                    </p>
                  </div>
                ) : (
                  <p className="mt-2.5 whitespace-pre-line text-sm leading-7 text-[#3C3A5C] sm:text-base">
                    {result.challenge.description}
                  </p>
                )}
              </div>

              {/* Participant action prompt */}
              <div className="rounded-2xl bg-[#F4F3FA] px-4 py-3 text-sm text-[#3C3A5C]">
                <span className="font-bold text-[#52509C]">المطلوب منك: </span>
                <span>{result.challenge.participantPrompt}</span>
              </div>

              {/* Optional toggleable answer / evaluation criteria / sample answer for organizers */}
              {(result.challenge.answer ||
                result.challenge.evaluationCriteria ||
                result.challenge.sampleAnswer) && (
                <div className="border-t border-[#D7D6EB] pt-3">
                  <button
                    type="button"
                    onClick={() => setShowCriteria((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#52509C] transition hover:text-[#413F82] sm:text-sm"
                  >
                    <span>
                      {result.challenge.answer
                        ? 'عرض الإجابة للمنظم'
                        : result.challenge.sampleAnswer
                          ? 'عرض مثال مقترح للمنظم'
                          : 'عرض معيار التقييم للمنظم'}
                    </span>
                    {showCriteria ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                  {showCriteria && (
                    <p className="mt-2 rounded-xl bg-[#EFEEF8] px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-[#1F1E38] sm:text-sm">
                      {result.challenge.answer ??
                        result.challenge.sampleAnswer ??
                        result.challenge.evaluationCriteria}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 2. Empty Category Fallback */}
          {result.kind === 'empty_fallback' && (
            <div className="flex flex-col items-center py-4 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFEEF8] text-[#52509C]">
                <CategoryIcon categoryId={category.id} className="h-7 w-7" />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-[#1F1E38]">
                لا توجد تحديات مضافة لهذه الفئة حالياً
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#4B4970]">
                يمكن لمنظمي الفعالية إضافة أسئلة وتحديات مكاتب ({result.officePool.join(' · ')}) في ملف البيانات بسهولة. يمكنك الآن تدوير العجلة مجدداً.
              </p>
            </div>
          )}

          {/* 3. Second Chance Outcome */}
          {result.kind === 'second_chance' && (
            <div className="flex flex-col items-center py-2 text-center">
              <div className="animate-prize-pop flex h-16 w-16 items-center justify-center rounded-3xl bg-[#EFEEF8] text-[#52509C]">
                <RefreshCw className="h-8 w-8" />
              </div>
              <h3 className="mt-4 font-display text-xl font-extrabold text-[#1F1E38] sm:text-2xl">
                {result.option.title}
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#4B4970] sm:text-base">
                {result.option.description}
              </p>
              {result.option.actionType === 'choose_office' ? (
                <div className="mt-5 grid w-full max-w-sm grid-cols-1 gap-2.5">
                  {OFFICES.map((office) => (
                    <button
                      key={office}
                      type="button"
                      onClick={() => onChooseOfficeChallenge(office)}
                      className="flex min-h-[48px] w-full items-center justify-between rounded-2xl bg-[#52509C] px-5 py-3 text-right font-display text-sm font-bold text-white shadow-[0_6px_16px_rgba(82,80,156,0.22)] transition hover:bg-[#413F82] active:scale-[0.98]"
                    >
                      <span>{OFFICE_META[office].arabicName}</span>
                      <span className="tabular-nums text-white/85">{office}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onSecondChanceAction(result.option.actionType, result.option.id)
                  }
                  className="mt-5 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#52509C] px-7 py-3 font-display text-sm font-bold text-white shadow-[0_8px_20px_rgba(82,80,156,0.3)] transition hover:bg-[#413F82] active:scale-[0.98] sm:text-base"
                >
                  {result.option.actionType === 'retry_previous' ? (
                    <RotateCcw className="h-5 w-5" />
                  ) : (
                    <RefreshCw className="h-5 w-5" />
                  )}
                  <span>{result.option.buttonLabel}</span>
                </button>
              )}
            </div>
          )}

          {/* 4. Celebratory Win a Prize Outcome */}
          {result.kind === 'prize' && (
            <div className="flex flex-col items-center py-2 text-center">
              <div className="animate-prize-pop flex h-20 w-20 items-center justify-center rounded-3xl bg-[#EFEEF8] text-[#52509C] shadow-inner">
                <Gift className="h-10 w-10" />
              </div>
              <p className="mt-4 text-xs font-bold text-[#52509C] sm:text-sm">
                {result.prize.subtitle}
              </p>
              <h3 className="mt-1 font-display text-2xl font-extrabold text-[#1F1E38] sm:text-3xl">
                {result.prize.title}
              </h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#3C3A5C] sm:text-base">
                {result.prize.description}
              </p>
              <p className="mt-4 rounded-xl bg-[#F4F3FA] px-3.5 py-2 text-xs leading-relaxed text-[#65639E]">
                {result.prize.organizerNote}
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions — Always reachable without awkward scrolling */}
        <div className="flex shrink-0 flex-wrap items-center gap-3 border-t border-[#E6E5F2] bg-[#F8F7FC] px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onSpinAgain}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#52509C] px-5 py-2.5 font-display text-sm font-bold text-white shadow-[0_8px_18px_rgba(82,80,156,0.25)] transition hover:bg-[#413F82] active:scale-[0.98] whitespace-nowrap sm:text-base"
          >
            <RefreshCw className="h-4 w-4" />
            <span>تحدي جديد</span>
          </button>

          <button
            type="button"
            onClick={onEndGame}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-white px-5 py-2.5 font-display text-sm font-bold text-[#52509C] ring-1 ring-[#D7D6EB] transition hover:bg-[#EFEEF8] hover:text-[#413F82] active:scale-[0.98] whitespace-nowrap sm:text-base"
          >
            <LogOut className="h-4 w-4" />
            <span>إنهاء اللعبة</span>
          </button>
        </div>
      </div>
    </div>
  );
};

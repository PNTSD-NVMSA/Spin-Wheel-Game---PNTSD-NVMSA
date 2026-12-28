import React from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';
import { WheelSVG } from './WheelSVG';
import { NvmsaLogo } from './NvmsaLogo';
import { PWAInstallButton } from './PWAInstallButton';
import { OFFICES } from '../data/categories';

interface WelcomeScreenProps {
  onStart: () => void;
  muted: boolean;
  onToggleMute: () => void;
  isLandscape: boolean;
  isShortViewport: boolean;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onStart,
  muted,
  onToggleMute,
  isLandscape,
  isShortViewport,
}) => {
  return (
    <div className="stage-backdrop relative flex min-h-[100dvh] w-full flex-col overflow-x-hidden">
      {/* Minimal top strip featuring the NVMSA logo */}
      <header className="flex w-full shrink-0 items-center justify-between gap-2 px-4 py-2.5 sm:px-6 sm:py-3">
        <NvmsaLogo heightClass={isShortViewport ? 'h-9' : 'h-11 sm:h-13'} />
        <div className="flex shrink-0 items-center gap-2">
          <PWAInstallButton />
          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#52509C] shadow-sm ring-1 ring-[#D7D6EB] transition hover:bg-[#EFEEF8] hover:text-[#413F82] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52509C]"
            aria-label={muted ? 'تفعيل الصوت' : 'كتم الصوت'}
            title={muted ? 'تفعيل الصوت' : 'كتم الصوت'}
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Main Welcome Content — intelligently adapts between Portrait and Landscape */}
      <main
        className={`mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 pb-6 pt-1 sm:px-8 ${
          isLandscape
            ? 'flex-row gap-6 lg:gap-12'
            : 'flex-col gap-5 sm:gap-7'
        }`}
      >
        {/* Wheel Preview Anchor (keeps original multi-color physical wheel) */}
        <div
          className={`flex shrink-0 items-center justify-center ${
            isLandscape ? 'w-[44%] max-w-[440px]' : 'w-full'
          }`}
        >
          <div
            className="aspect-square"
            style={{
              width: isLandscape
                ? isShortViewport
                  ? 'min(calc(100dvh - 84px), 38vw)'
                  : 'min(calc(100dvh - 130px), 42vw, 420px)'
                : 'min(64vw, calc(100dvh - 390px), 330px)',
              minWidth: isShortViewport ? '190px' : '210px',
            }}
          >
            <div className="h-full w-full">
              <WheelSVG
                rotation={18}
                interactive={false}
                showStand={!isShortViewport}
                className="h-full w-full"
              />
            </div>
          </div>
        </div>

        {/* Title, Explanation & Start Action */}
        <div
          className={`flex flex-col ${
            isLandscape
              ? 'max-w-lg flex-1 items-start text-right'
              : 'max-w-md items-center text-center'
          }`}
        >
          <p className="mb-1.5 text-xs font-semibold text-[#65639E] sm:text-sm">
            فعالية مكاتب الدعم · Support Divisions
          </p>

          <h1
            className={`font-display text-balance font-extrabold leading-[1.15] text-[#1F1E38] ${
              isShortViewport
                ? 'text-2xl sm:text-3xl'
                : 'text-3xl sm:text-4xl lg:text-5xl'
            }`}
          >
            عجلة التحديات
          </h1>

          <p
            className={`mt-2 text-balance font-bold text-[#52509C] ${
              isShortViewport ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
            }`}
          >
            اكتشف مكاتب الدعم بطريقة مختلفة!
          </p>

          <p
            className={`mt-3 leading-relaxed text-[#4B4970] ${
              isShortViewport ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
            }`}
          >
            أدِر العجلة لتقع على واحدة من ست فئات، ثم خُض تحدياً عملياً سريعاً يقرّبك من أسلوب العمل داخل مكاتب الدعم بطريقة تفاعلية وممتعة.
          </p>

          {/* Clean unboxed office names with typographic separators */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold tracking-wide text-[#52509C] sm:text-sm">
            <span className="font-medium text-[#65639E]">المكاتب المشاركة:</span>
            {OFFICES.map((office, index) => (
              <React.Fragment key={office}>
                <span className="tabular-nums text-[#52509C]">{office}</span>
                {index < OFFICES.length - 1 && (
                  <span aria-hidden="true" className="text-[#C8C6E3]">
                    /
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Concise 3-step explanation (hidden on ultra-short landscape phones to preserve button clarity) */}
          {!isShortViewport && (
            <div
              className={`mt-5 grid w-full grid-cols-3 gap-3 border-t border-[#D7D6EB] pt-4 text-xs text-[#4B4970] sm:text-[13px] ${
                isLandscape ? 'text-right' : 'text-center'
              }`}
            >
              <div>
                <div className="font-display font-bold text-[#52509C]">1. أدِر العجلة</div>
                <div className="mt-0.5 leading-snug">اضغط لبدء الدوران العشوائي</div>
              </div>
              <div>
                <div className="font-display font-bold text-[#52509C]">2. اكتشف الفئة</div>
                <div className="mt-0.5 leading-snug">سؤال أو تحدٍ أو فكرة أو جائزة</div>
              </div>
              <div>
                <div className="font-display font-bold text-[#52509C]">3. شارك واختبر</div>
                <div className="mt-0.5 leading-snug">قدّم إجابتك واستمتع بالتجربة</div>
              </div>
            </div>
          )}

          {/* Primary CTA */}
          <button
            type="button"
            onClick={onStart}
            className={`mt-5 inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-2xl bg-[#52509C] px-8 py-3.5 font-display text-base font-bold text-white shadow-[0_10px_24px_rgba(82,80,156,0.3)] transition duration-150 hover:bg-[#413F82] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52509C] sm:px-10 sm:text-lg ${
              isLandscape ? 'w-auto' : 'w-full max-w-xs'
            }`}
          >
            <Play className="h-5 w-5 fill-current" />
            <span>ابدأ اللعب</span>
          </button>
        </div>
      </main>
    </div>
  );
};

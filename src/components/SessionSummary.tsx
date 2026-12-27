import React from 'react';
import { Award, Home, RotateCcw } from 'lucide-react';
import { getCategoryById } from '../data/categories';
import { NvmsaLogo } from './NvmsaLogo';
import type { SpinHistoryEntry } from '../types/game';

interface SessionSummaryProps {
  history: SpinHistoryEntry[];
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export const SessionSummary: React.FC<SessionSummaryProps> = ({
  history,
  onPlayAgain,
  onGoHome,
}) => {
  const totalSpins = history.length;
  const prizesWon = history.filter((item) => item.categoryId === 'prize').length;
  const uniqueOffices = Array.from(
    new Set(history.map((item) => item.office).filter(Boolean))
  );

  return (
    <div className="stage-backdrop flex min-h-[100dvh] w-full flex-col overflow-x-hidden">
      {/* Top strip with NVMSA logo */}
      <header className="flex w-full shrink-0 items-center justify-between px-4 py-2.5 sm:px-6 sm:py-3">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="العودة للشاشة الرئيسية"
          className="rounded-xl transition hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52509C]"
        >
          <NvmsaLogo heightClass="h-10 sm:h-12" />
        </button>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-8 pt-2 sm:px-6">
        <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-[0_20px_50px_rgba(31,30,56,0.12)] ring-1 ring-[#D7D6EB]/70 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[#EFEEF8] text-[#52509C]">
              <Award className="h-8 w-8" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-extrabold text-[#1F1E38] sm:text-3xl">
              شكراً لمشاركتك!
            </h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#4B4970] sm:text-base">
              انتهت هذه الجولة من عجلة التحديات. نأمل أن تكون قد استمتعت وتعرّفت بشكل أقرب على روح العمل في مكاتب الدعم.
            </p>
          </div>

          {/* Clean tabular session stats separated by hairline dividers */}
          <div className="mt-6 grid grid-cols-3 divide-x divide-x-reverse divide-[#E6E5F2] border-y border-[#E6E5F2] py-4 text-center">
            <div>
              <div className="font-display text-2xl font-extrabold text-[#52509C] tabular-nums sm:text-3xl">
                {totalSpins}
              </div>
              <div className="mt-0.5 text-xs font-medium text-[#65639E]">
                عدد اللفّات
              </div>
            </div>
            <div>
              <div className="font-display text-2xl font-extrabold text-[#52509C] tabular-nums sm:text-3xl">
                {uniqueOffices.length}
              </div>
              <div className="mt-0.5 text-xs font-medium text-[#65639E]">
                مكاتب مشاركة
              </div>
            </div>
            <div>
              <div className="font-display text-2xl font-extrabold text-[#52509C] tabular-nums sm:text-3xl">
                {prizesWon}
              </div>
              <div className="mt-0.5 text-xs font-medium text-[#65639E]">
                جوائز
              </div>
            </div>
          </div>

          {/* Compact history list */}
          {history.length > 0 && (
            <div className="mt-5">
              <h2 className="mb-2.5 text-xs font-bold text-[#65639E]">
                سجل هذه الجلسة
              </h2>
              <ul className="max-h-52 divide-y divide-[#ECEBF5] overflow-y-auto rounded-2xl bg-[#F8F7FC] px-4">
                {history.map((entry) => {
                  const cat = getCategoryById(entry.categoryId);
                  return (
                    <li
                      key={`${entry.round}-${entry.timestamp}`}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: cat.color }}
                          aria-hidden="true"
                        />
                        <span className="truncate font-semibold text-[#1F1E38]">
                          {entry.title}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 text-xs text-[#65639E]">
                        <span>{cat.titleAr}</span>
                        {entry.office && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-bold tabular-nums text-[#52509C]">
                              {entry.office}
                            </span>
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Restart & Home Controls */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#52509C] px-6 py-3 font-display text-sm font-bold text-white shadow-[0_10px_22px_rgba(82,80,156,0.28)] transition hover:bg-[#413F82] active:scale-[0.98] sm:text-base"
            >
              <RotateCcw className="h-4 w-4" />
              <span>جولة جديدة</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#EFEEF8] px-6 py-3 font-display text-sm font-bold text-[#52509C] transition hover:bg-[#E2E0F2] hover:text-[#413F82] active:scale-[0.98] sm:text-base"
            >
              <Home className="h-4 w-4" />
              <span>الشاشة الرئيسية</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

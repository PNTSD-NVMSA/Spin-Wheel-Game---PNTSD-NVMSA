import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

/**
 * In-app install button matching NVMSA purple identity.
 * Automatically hides when already running in standalone PWA mode.
 */
export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-white text-xs font-bold text-[#52509C] shadow-sm ring-1 ring-[#D7D6EB] transition hover:bg-[#EFEEF8] hover:text-[#413F82] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52509C] whitespace-nowrap sm:text-sm ${
          compact ? 'px-3' : 'px-3.5 sm:px-4'
        }`}
        aria-label="تثبيت التطبيق"
        title="تثبيت التطبيق للعمل دون اتصال"
      >
        <Download className="h-4 w-4 shrink-0" />
        <span className={compact ? 'hidden sm:inline' : ''}>تثبيت التطبيق</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-white text-xs font-bold text-[#52509C] shadow-sm ring-1 ring-[#D7D6EB] transition hover:bg-[#EFEEF8] hover:text-[#413F82] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52509C] whitespace-nowrap sm:text-sm ${
            compact ? 'px-3' : 'px-3.5 sm:px-4'
          }`}
          aria-label="تثبيت على iPhone أو iPad"
          title="تثبيت التطبيق على الشاشة الرئيسية"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span className={compact ? 'hidden sm:inline' : ''}>تثبيت التطبيق</span>
        </button>

        {showIOSGuide && (
          <div
            className="animate-backdrop-fade fixed inset-0 z-[80] flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="animate-modal-enter w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-[#D7D6EB]">
              <div className="flex items-start justify-between gap-3">
                <h3
                  id="ios-install-title"
                  className="font-display text-lg font-extrabold text-[#1F1E38]"
                >
                  تثبيت اللعبة على iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFEEF8] text-[#52509C] transition hover:bg-[#E2E0F2]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#3C3A5C]">
                <li className="flex items-start gap-2">
                  <span className="font-display font-bold text-[#52509C]">1.</span>
                  <span>
                    اضغط على زر المشاركة{' '}
                    <Share className="inline h-4 w-4 align-text-bottom text-[#52509C]" />{' '}
                    في شريط متصفح Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-display font-bold text-[#52509C]">2.</span>
                  <span>
                    اختر <strong className="text-[#1F1E38]">إضافة إلى الشاشة الرئيسية</strong> (Add to Home Screen).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-display font-bold text-[#52509C]">3.</span>
                  <span>افتح اللعبة لاحقاً مباشرة من الأيقونة حتى دون إنترنت.</span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-2xl bg-[#52509C] py-3 font-display text-sm font-bold text-white transition hover:bg-[#413F82]"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

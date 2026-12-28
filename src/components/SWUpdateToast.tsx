import React from 'react';
import { RefreshCw, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';

interface SWUpdateToastProps {
  /** Prevent showing/interrupting while the wheel is actively spinning. */
  isBusy: boolean;
}

export const SWUpdateToast: React.FC<SWUpdateToastProps> = ({ isBusy }) => {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      // Gently check for updates hourly while connected, without forcing reload
      window.setInterval(() => {
        if (navigator.onLine) {
          void registration.update();
        }
      }, 60 * 60 * 1000);
    },
  });

  if (!needRefresh || isBusy) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-14 left-3 right-3 z-50 mx-auto flex max-w-sm items-center justify-between gap-3 rounded-2xl bg-[#1F1E38] px-4 py-3 text-white shadow-xl sm:bottom-4 sm:left-auto sm:right-4 sm:mx-0"
    >
      <div className="min-w-0 text-xs leading-snug sm:text-sm">
        <div className="font-display font-bold">يتوفر تحديث جديد للتطبيق</div>
        <div className="text-white/75">اضغط للتحديث عند انتهاء الجولة.</div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => void updateServiceWorker(true)}
          className="inline-flex items-center gap-1 rounded-xl bg-[#52509C] px-3 py-1.5 font-display text-xs font-bold text-white transition hover:bg-[#6462B5]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>تحديث</span>
        </button>
        <button
          type="button"
          onClick={() => setNeedRefresh(false)}
          aria-label="تأجيل التحديث"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

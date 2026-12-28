import React from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface NetworkStatusBadgeProps {
  className?: string;
}

/**
 * Subtle live connectivity indicator preserving the existing game design.
 */
export const NetworkStatusBadge: React.FC<NetworkStatusBadgeProps> = ({
  className = '',
}) => {
  const isOnline = useOnlineStatus();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed bottom-3 left-3 z-40 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur-sm transition-colors duration-200 sm:bottom-4 sm:left-4 sm:px-3 sm:py-1.5 sm:text-xs ${
        isOnline
          ? 'bg-white/90 text-[#4B4970] ring-1 ring-[#D7D6EB]'
          : 'bg-[#FFF7ED]/95 text-[#9A3412] ring-1 ring-[#FDBA74]'
      } ${className}`}
    >
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${
          isOnline ? 'bg-emerald-500' : 'bg-amber-500'
        }`}
        aria-hidden="true"
      />
      {isOnline ? (
        <Wifi className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
      ) : (
        <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
      )}
      <span className="whitespace-nowrap">
        {isOnline ? 'متصل بالإنترنت' : 'تعمل دون اتصال'}
      </span>
    </div>
  );
};

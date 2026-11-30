import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-[calc(env(safe-area-inset-top,0px)+4rem)] left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-amber-500/20 border border-amber-400/40 backdrop-blur-xl px-3.5 py-1.5 text-xs font-medium text-amber-200 shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
      <span>Offline Mode · Cached workspace active</span>
    </div>
  );
};

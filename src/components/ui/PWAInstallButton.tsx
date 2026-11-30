import React, { useState } from 'react';
import { Download, Share } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label="Install Kimi AI App"
        className={`inline-flex items-center justify-center gap-2 rounded-full kimi-glass-soft text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-xs font-medium'
        }`}
      >
        <Download className="w-3.5 h-3.5 text-[#268AFF]" aria-hidden="true" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="inline-flex items-center justify-center gap-2 rounded-full kimi-glass-soft px-3 py-1.5 text-xs font-medium text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share className="w-3.5 h-3.5 text-[#268AFF]" aria-hidden="true" />
          <span>Install on iOS</span>
        </button>

        {showGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl kimi-glass-panel p-6 text-left">
              <h3 className="text-base font-semibold text-[var(--kimi-text-primary)]">Install Kimi AI on iPhone / iPad</h3>
              <ol className="mt-3 space-y-2 text-sm text-[var(--kimi-text-secondary)] list-decimal list-inside">
                <li>Tap the Share icon in your Safari toolbar.</li>
                <li>Scroll down and select Add to Home Screen.</li>
                <li>Tap Add to launch Kimi AI as a standalone app.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#268AFF] py-2.5 text-sm font-medium text-white hover:bg-[#3A96FF] transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

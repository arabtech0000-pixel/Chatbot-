import React, { useEffect, useState } from 'react';
import { getThinkingStatusLabel } from '../../utils/thinkingStatus';

interface LoadingIndicatorProps {
  label?: string;
  compact?: boolean;
  cycle?: boolean;
  deep?: boolean;
}

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  label = 'Thinking...',
  compact = false,
  cycle = false,
  deep = false,
}) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!cycle) {
      setStep(0);
      return;
    }
    const timer = window.setInterval(() => {
      setStep((s) => s + 1);
    }, 1250);
    return () => window.clearInterval(timer);
  }, [cycle]);

  const activeLabel = cycle ? getThinkingStatusLabel(step, deep) : label;

  return (
    <div
      className={`inline-flex items-center gap-2.5 text-[var(--kimi-text-secondary)] ${
        compact ? 'text-xs' : 'text-sm'
      }`}
    >
      <span
        aria-hidden="true"
        className="w-4 h-4 rounded-full border-2 border-[#268AFF]/30 border-t-[#268AFF] animate-spin shrink-0"
      />
      <span key={activeLabel} className="animate-pulse">
        {activeLabel}
      </span>
    </div>
  );
};

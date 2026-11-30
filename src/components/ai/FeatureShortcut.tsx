import React from 'react';

interface FeatureShortcutProps {
  icon: React.ReactNode;
  label: string;
  description?: string;
  onClick: () => void;
  variant?: 'pill' | 'card';
}

export const FeatureShortcut: React.FC<FeatureShortcutProps> = ({
  icon,
  label,
  description,
  onClick,
  variant = 'pill',
}) => {
  if (variant === 'card') {
    return (
      <button
        type="button"
        onClick={onClick}
        className="kimi-glass-soft group flex flex-col justify-between rounded-2xl p-4 text-left hover:bg-[var(--kimi-surface-hover)] hover:border-[var(--kimi-border-silver)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#268AFF]/70 cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2 w-full">
          <span className="text-sm font-medium text-[var(--kimi-text-primary)] group-hover:text-[var(--kimi-text-strong)]">
            {label}
          </span>
          <span className="text-[var(--kimi-text-secondary)] group-hover:text-[#268AFF] transition-colors">
            {icon}
          </span>
        </div>
        {description && (
          <p className="mt-2 text-xs text-[var(--kimi-text-secondary)] leading-relaxed">{description}</p>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="kimi-glass inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full px-3 sm:px-4 py-2 sm:py-2.5 text-[12.5px] sm:text-[13px] font-medium text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#268AFF]/70 cursor-pointer"
    >
      <span className="text-[var(--kimi-text-secondary)] flex items-center">{icon}</span>
      <span>{label}</span>
    </button>
  );
};

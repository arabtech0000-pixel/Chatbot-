import React from 'react';

interface GlassPillProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  accent?: 'neutral' | 'blue';
}

export const GlassPill: React.FC<GlassPillProps> = ({
  active = false,
  accent = 'neutral',
  className = '',
  children,
  type = 'button',
  ...props
}) => {
  const accentStyles =
    accent === 'blue'
      ? 'text-[#268AFF] border-[#268AFF]/35 bg-[#268AFF]/10 hover:bg-[#268AFF]/18'
      : active
        ? 'text-[var(--kimi-text-strong)] border-[#268AFF]/60 bg-[#268AFF]/16'
        : 'text-[var(--kimi-text-primary)] kimi-glass-soft hover:bg-[var(--kimi-surface-hover)]';

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#268AFF]/70 cursor-pointer ${accentStyles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

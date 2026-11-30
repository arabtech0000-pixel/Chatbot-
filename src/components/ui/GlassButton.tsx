import React from 'react';

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'glass' | 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'icon';
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  variant = 'glass',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...props
}) => {
  const variantClasses: Record<NonNullable<GlassButtonProps['variant']>, string> = {
    glass:
      'kimi-glass text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] active:scale-[0.98]',
    primary:
      'bg-[#268AFF] text-white border border-[#5AA8FF]/60 shadow-[0_6px_22px_rgba(38,138,255,0.35)] hover:bg-[#3A96FF] active:scale-[0.98]',
    ghost:
      'bg-transparent text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)] hover:bg-[var(--kimi-surface-subtle)] border border-transparent',
    danger:
      'bg-red-500/15 text-red-600 dark:text-red-300 border border-red-500/35 hover:bg-red-500/25',
  };

  const sizeClasses: Record<NonNullable<GlassButtonProps['size']>, string> = {
    sm: 'h-9 px-3.5 text-xs rounded-full',
    md: 'h-11 px-4 text-sm rounded-full',
    icon: 'w-[46px] h-[46px] rounded-full p-0 justify-center',
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center gap-2 font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#268AFF]/70 disabled:opacity-45 disabled:pointer-events-none cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

import React from 'react';

interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const GlassInput: React.FC<GlassInputProps> = ({
  label,
  id,
  className = '',
  ...props
}) => {
  const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium text-[var(--kimi-text-secondary)]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-3.5 py-2.5 text-sm text-[var(--kimi-text-primary)] placeholder:text-[var(--kimi-text-muted)] focus:outline-none focus:border-[#268AFF]/70 focus:ring-1 focus:ring-[#268AFF]/50 transition-colors ${className}`}
        {...props}
      />
    </div>
  );
};

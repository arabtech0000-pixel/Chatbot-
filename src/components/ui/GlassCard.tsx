import React from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  elevated = false,
  className = '',
  children,
  ...props
}) => {
  return (
    <div
      className={`rounded-2xl ${elevated ? 'kimi-glass-panel' : 'kimi-glass-soft'} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const GlassPanel = GlassCard;

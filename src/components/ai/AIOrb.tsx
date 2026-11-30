import React from 'react';

interface AIOrbProps {
  size?: number;
  speaking?: boolean;
  className?: string;
}

export const AIOrb: React.FC<AIOrbProps> = ({
  size = 54,
  speaking = false,
  className = '',
}) => {
  const outerRingSize = Math.round(size * 1.18);
  const eyeWidth = Math.max(4, Math.round(size * 0.13));
  const eyeHeight = Math.max(8, Math.round(size * 0.24));
  const eyeGap = Math.max(5, Math.round(size * 0.14));

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full select-none ${
        speaking ? 'animate-orb-speak' : 'animate-orb-float'
      } ${className}`}
      style={{ width: outerRingSize, height: outerRingSize }}
      aria-hidden="true"
    >
      {/* Subtle Blue Ambient Glow */}
      <div
        className="absolute -inset-6 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(38, 138, 255, 0.36) 0%, rgba(38, 138, 255, 0.12) 45%, transparent 72%)',
        }}
      />

      {/* Dark Outer Ring */}
      <div
        className="relative flex items-center justify-center rounded-full border border-[rgba(220,220,220,0.22)] bg-[#0A111D]/90 shadow-[0_8px_28px_rgba(0,0,0,0.65)]"
        style={{ width: outerRingSize, height: outerRingSize }}
      >
        {/* Main Blue Sphere */}
        <div
          className="relative flex items-center justify-center rounded-full shadow-[inset_0_2px_6px_rgba(255,255,255,0.45),0_0_20px_rgba(38,138,255,0.45)]"
          style={{
            width: size,
            height: size,
            background:
              'radial-gradient(circle at 35% 28%, #7AC4FF 0%, #268AFF 52%, #0D47A1 100%)',
          }}
        >
          {/* Specular Top Reflection */}
          <div
            className="absolute top-[10%] left-[22%] w-[45%] h-[22%] rounded-full bg-white/30 blur-[1.5px] pointer-events-none"
          />

          {/* Two White Oval Eyes */}
          <div className="flex items-center justify-center" style={{ gap: eyeGap }}>
            <span
              className="rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.7)]"
              style={{ width: eyeWidth, height: eyeHeight }}
            />
            <span
              className="rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.7)]"
              style={{ width: eyeWidth, height: eyeHeight }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

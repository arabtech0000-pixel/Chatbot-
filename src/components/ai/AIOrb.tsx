import React, { useId, useState } from 'react';

interface AIOrbProps {
  size?: number;
  speaking?: boolean;
  interactive?: boolean;
  className?: string;
}

export const AIOrb: React.FC<AIOrbProps> = ({
  size = 54,
  speaking = false,
  interactive = true,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const [excited, setExcited] = useState(false);

  const isCompact = size <= 36;
  const triggerPlayfulWave = () => {
    if (!interactive || isCompact) return;
    setExcited(true);
    window.setTimeout(() => setExcited(false), 1600);
  };

  // Scale full-body proportions harmoniously relative to requested size
  const width = isCompact ? size + 6 : Math.round(size * 1.42);
  const height = isCompact ? size + 6 : Math.round(size * 1.48);

  const headGradId = `botHead-${uid}`;
  const bodyGradId = `botBody-${uid}`;
  const armGradId = `botArm-${uid}`;
  const visorGradId = `botVisor-${uid}`;
  const glowId = `botGlow-${uid}`;
  const floorId = `botFloor-${uid}`;

  return (
    <div
      onClick={triggerPlayfulWave}
      onMouseEnter={triggerPlayfulWave}
      className={`relative inline-flex items-center justify-center select-none ${
        interactive && !isCompact ? 'cursor-pointer' : ''
      } ${className}`}
      style={{ width, height }}
      aria-hidden="true"
    >
      {/* Ambient blue aura behind floating Chatbot mascot */}
      {!isCompact && (
        <div
          className={`pointer-events-none absolute inset-1 rounded-full transition-transform duration-300 ${
            excited || speaking ? 'scale-125 opacity-95' : 'scale-100 opacity-75'
          }`}
          style={{
            background:
              'radial-gradient(circle, rgba(38, 138, 255, 0.28) 0%, rgba(38, 138, 255, 0.08) 52%, transparent 74%)',
          }}
        />
      )}

      <svg
        viewBox="0 0 220 230"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <radialGradient id={headGradId} cx="38%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="56%" stopColor="#EDF3FF" />
            <stop offset="85%" stopColor="#C1D4FC" />
            <stop offset="100%" stopColor="#8CA9EE" />
          </radialGradient>

          <radialGradient id={bodyGradId} cx="42%" cy="24%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#E4EEFF" />
            <stop offset="100%" stopColor="#92AFF0" />
          </radialGradient>

          <linearGradient id={armGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#DCE8FF" />
            <stop offset="100%" stopColor="#8FAEEB" />
          </linearGradient>

          <linearGradient id={visorGradId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#070E1D" />
            <stop offset="55%" stopColor="#02050D" />
            <stop offset="100%" stopColor="#0B152B" />
          </linearGradient>

          <radialGradient id={floorId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#268AFF" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#268AFF" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#268AFF" stopOpacity="0" />
          </radialGradient>

          <filter id={glowId} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ground Hover Shadow */}
        <ellipse
          cx="110"
          cy="214"
          rx="42"
          ry="9"
          fill={`url(#${floorId})`}
          className={isCompact ? '' : 'animate-bot-shadow'}
        />

        {/* Entire Floating Robot Character */}
        <g
          className={
            isCompact
              ? ''
              : excited
                ? 'animate-bot-excited'
                : speaking
                  ? 'animate-bot-speak'
                  : 'animate-bot-float'
          }
        >
          {/* Left Resting Arm */}
          <g className={isCompact ? '' : 'animate-bot-left-arm'} style={{ transformOrigin: '80px 136px' }}>
            <path
              d="M82 136 C65 137, 57 150, 56 164"
              stroke="#24385E"
              strokeWidth="8.5"
              strokeLinecap="round"
            />
            <path
              d="M82 136 C65 137, 57 150, 56 164"
              stroke="#0E1729"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <rect x="46" y="159" width="18" height="27" rx="9" fill={`url(#${armGradId})`} />
            <rect x="49" y="182" width="12" height="10" rx="5" fill={`url(#${armGradId})`} />
            <rect x="51" y="191" width="3.5" height="9" rx="1.75" fill="#22365C" />
            <rect x="56.5" y="191" width="3.5" height="9" rx="1.75" fill="#22365C" />
          </g>

          {/* Right Waving Arm ("Bye-Bye" wave!) */}
          <g
            className={
              isCompact
                ? ''
                : excited || speaking
                  ? 'animate-bot-wave-fast'
                  : 'animate-bot-wave'
            }
            style={{ transformOrigin: '138px 136px' }}
          >
            <path
              d="M138 136 C157 136, 168 124, 176 109"
              stroke="#24385E"
              strokeWidth="8.5"
              strokeLinecap="round"
            />
            <path
              d="M138 136 C157 136, 168 124, 176 109"
              stroke="#0E1729"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <g transform="rotate(34 177 104)">
              <rect x="167" y="90" width="19" height="27" rx="9.5" fill={`url(#${armGradId})`} />
              <rect x="170.5" y="80" width="12" height="11" rx="5.5" fill={`url(#${armGradId})`} />
              <rect x="171.5" y="69" width="4.2" height="12" rx="2.1" fill="#22365C" />
              <rect x="177.5" y="70" width="4.2" height="11" rx="2.1" fill="#22365C" />
            </g>
          </g>

          {/* Torso */}
          <path
            d="M78 134 C78 126, 142 126, 142 134 L141 155 C140 176, 126 190, 110 190 C94 190, 80 176, 79 155 Z"
            fill={`url(#${bodyGradId})`}
          />
          {/* Subtle torso seam line */}
          <path
            d="M80 154 Q110 158 140 154"
            stroke="#8BA8EA"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            fill="none"
          />
          {/* Neck shadow under head */}
          <ellipse cx="110" cy="131" rx="24" ry="5" fill="#638BF0" fillOpacity="0.32" />

          {/* Head Assembly (tilts playfully) */}
          <g className={isCompact ? '' : 'animate-bot-head'} style={{ transformOrigin: '110px 92px' }}>
            {/* Top Antenna */}
            <g className={isCompact ? '' : 'animate-bot-antenna'} style={{ transformOrigin: '110px 44px' }}>
              <rect x="107.5" y="27" width="5" height="19" rx="2.5" fill="#1F3359" />
              <circle cx="110" cy="22" r="8.5" fill="#182745" stroke="#36538A" strokeWidth="1.2" />
              <circle cx="107.5" cy="19.5" r="3" fill="#7CA3EB" fillOpacity="0.7" />
            </g>

            {/* Left & Right Ear Pods */}
            <rect x="44" y="74" width="15" height="34" rx="7.5" fill="#15233E" stroke="#2D4675" strokeWidth="1.2" />
            <rect x="161" y="74" width="15" height="34" rx="7.5" fill="#15233E" stroke="#2D4675" strokeWidth="1.2" />

            {/* Head Outer Shell */}
            <rect x="52" y="42" width="116" height="88" rx="44" fill={`url(#${headGradId})`} />

            {/* Glossy Dark Visor */}
            <rect
              x="67"
              y="55"
              width="86"
              height="62"
              rx="24"
              fill={`url(#${visorGradId})`}
              stroke="#BBD2FF"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />

            {/* Visor Top Glass Reflection */}
            <path
              d="M78 63 C95 57, 125 57, 142 63"
              stroke="#FFFFFF"
              strokeOpacity="0.4"
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            {/* Glowing Cyan-Blue Eyes & Smile */}
            <g filter={`url(#${glowId})`}>
              <g className={isCompact ? '' : 'animate-bot-blink'} style={{ transformOrigin: '110px 83px' }}>
                <rect x="88" y="71" width="10" height="22" rx="5" fill="#E8F6FF" stroke="#38A4FF" strokeWidth="1.5" />
                <rect x="122" y="71" width="10" height="22" rx="5" fill="#E8F6FF" stroke="#38A4FF" strokeWidth="1.5" />
              </g>
              <path
                d={excited ? 'M100 97 Q110 107 120 97' : 'M102 97 Q110 105 118 97'}
                stroke="#85D4FF"
                strokeWidth="3.6"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
};

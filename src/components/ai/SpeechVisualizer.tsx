import React from 'react';
import type { VoiceCallPhase } from '../../utils/audioBars';

interface SpeechVisualizerProps {
  bars: number[];
  variant: 'composer' | 'call-dots';
  phase?: VoiceCallPhase;
  transcript?: string;
  lightSurface?: boolean;
}

export const SpeechVisualizer: React.FC<SpeechVisualizerProps> = ({
  bars,
  variant,
  phase = 'listening',
  transcript = '',
  lightSurface = false,
}) => {
  if (variant === 'composer') {
    const trimmed = transcript.trim();
    return (
      <div
        role="img"
        aria-label="Live speech frequency bars"
        data-testid="composer-speech-bars"
        className="flex-1 flex items-center gap-2.5 px-1.5 py-1.5 min-w-0 overflow-hidden"
      >
        <div
          className={`flex items-center gap-[3px] h-7 ${
            trimmed ? 'shrink-0' : 'flex-1 justify-center'
          }`}
        >
          {(trimmed ? bars.slice(0, 14) : bars).map((level, idx) => {
            const heightPx = Math.max(4, Math.round(level * 26));
            return (
              <span
                key={idx}
                className="w-[3px] rounded-full bg-[#268AFF] transition-[height] duration-75"
                style={{ height: `${heightPx}px`, opacity: 0.58 + level * 0.42 }}
              />
            );
          })}
        </div>
        {trimmed ? (
          <span className="text-sm text-[var(--kimi-text-primary)] truncate">
            {trimmed}
          </span>
        ) : (
          <span className="text-xs font-medium text-[var(--kimi-text-secondary)] shrink-0 pr-1">
            Listening
          </span>
        )}
      </div>
    );
  }

  // Call screen horizontal frequency dot/bar strip (matches uploaded screenshots)
  const isSpeakingOrListening = phase === 'speaking' || phase === 'listening';
  const dotColor = lightSurface ? 'bg-[#1D4ED8]' : 'bg-white';

  return (
    <div
      role="img"
      aria-label={`Voice activity indicator: ${phase}`}
      data-testid="call-speech-visualizer"
      className="flex items-center justify-center gap-2.5 h-10"
    >
      {bars.map((level, idx) => {
        const heightPx =
          phase === 'paused'
            ? 6
            : phase === 'connecting'
              ? Math.round(6 + (level - 0.18) * 14)
              : isSpeakingOrListening
                ? Math.max(6, Math.round(level * 34))
                : Math.max(6, Math.round(level * 18));

        return (
          <span
            key={idx}
            className={`w-[5.5px] rounded-full ${dotColor} transition-[height,opacity] duration-75`}
            style={{
              height: `${heightPx}px`,
              opacity: phase === 'paused' ? 0.45 : 0.65 + level * 0.35,
            }}
          />
        );
      })}
    </div>
  );
};

import { useEffect, useState } from 'react';
import {
  computeSyntheticWaveBars,
  normalizeFrequencyBins,
  type VoiceCallPhase,
} from '../utils/audioBars';

interface UseAudioFrequencyOptions {
  active: boolean;
  mode: VoiceCallPhase;
  barCount: number;
  useMicAnalyser?: boolean;
}

export function useAudioFrequency({
  active,
  mode,
  barCount,
  useMicAnalyser = false,
}: UseAudioFrequencyOptions): number[] {
  const [bars, setBars] = useState<number[]>(() =>
    computeSyntheticWaveBars(0, barCount, mode)
  );

  useEffect(() => {
    if (!active) {
      setBars(computeSyntheticWaveBars(0, barCount, 'paused'));
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let audioCtx: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let freqData: Uint8Array<ArrayBuffer> | null = null;
    let mediaStream: MediaStream | null = null;
    let hasLiveMic = false;
    let lastPaint = 0;
    const startTime = performance.now();

    const setupMicAnalyser = async () => {
      if (
        !useMicAnalyser ||
        mode !== 'listening' ||
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const Ctor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!Ctor) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        mediaStream = stream;
        audioCtx = new Ctor();
        const source = audioCtx.createMediaStreamSource(stream);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.72;
        source.connect(analyser);
        freqData = new Uint8Array(analyser.frequencyBinCount) as Uint8Array<ArrayBuffer>;
        hasLiveMic = true;
      } catch {
        // Permission denied or headless environment without mic hardware:
        // gracefully animate synthetic speech-cadence bars instead.
        hasLiveMic = false;
      }
    };

    void setupMicAnalyser();

    const tick = (now: number) => {
      if (cancelled) return;
      if (now - lastPaint >= 38) {
        lastPaint = now;
        const elapsedSec = (now - startTime) / 1000;

        if (hasLiveMic && analyser && freqData && mode === 'listening') {
          analyser.getByteFrequencyData(freqData);
          let peak = 0;
          for (let i = 0; i < freqData.length; i++) {
            if (freqData[i] > peak) peak = freqData[i];
          }
          if (peak > 8) {
            setBars(normalizeFrequencyBins(freqData, barCount));
          } else {
            // Subtle idle-mic baseline wave when silent between words
            const idle = computeSyntheticWaveBars(elapsedSec, barCount, 'connecting');
            setBars(idle);
          }
        } else {
          setBars(computeSyntheticWaveBars(elapsedSec, barCount, mode));
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
      }
      if (audioCtx && audioCtx.state !== 'closed') {
        void audioCtx.close().catch(() => {});
      }
    };
  }, [active, mode, barCount, useMicAnalyser]);

  return bars;
}

import { apiClient } from '../services/apiClient';
import { getVoicePitchForProfile, resolveGeminiVoiceName } from './audioBars';
import { cleanTextForSpeech } from './thinkingStatus';

let currentAudio: HTMLAudioElement | null = null;
let currentObjectUrl: string | null = null;
let activeController: AbortController | null = null;
let currentOnEnd: (() => void) | null = null;

function revokeCurrentUrl() {
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }
}

export function stopAllSpeech(): void {
  if (activeController) {
    activeController.abort();
    activeController = null;
  }
  if (currentAudio) {
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.pause();
    currentAudio.src = '';
    currentAudio = null;
  }
  revokeCurrentUrl();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  currentOnEnd = null;
}

export function isAnySpeechPlaying(): boolean {
  const audioPlaying = Boolean(currentAudio && !currentAudio.paused);
  const synthPlaying =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    window.speechSynthesis.speaking;
  return audioPlaying || synthPlaying;
}

function base64WavToObjectUrl(base64: string, mimeType = 'audio/wav'): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

function speakWithBrowserFallback(
  text: string,
  voiceProfile: string,
  rate: number,
  callbacks: {
    onStart?: () => void;
    onEnd?: () => void;
  }
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    callbacks.onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const englishVoice =
      voices.find((v) => v.lang.startsWith('en') && /natural|google|samantha|daniel|karen/i.test(v.name)) ??
      voices.find((v) => v.lang.startsWith('en'));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.pitch = getVoicePitchForProfile(voiceProfile);
    utterance.onstart = () => callbacks.onStart?.();
    utterance.onend = () => callbacks.onEnd?.();
    utterance.onerror = () => callbacks.onEnd?.();
    window.speechSynthesis.speak(utterance);
  } catch {
    callbacks.onEnd?.();
  }
}

export async function playGeminiSpeech(options: {
  text: string;
  voiceProfile?: string;
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
}): Promise<void> {
  const cleaned = cleanTextForSpeech(options.text);
  if (!cleaned) {
    options.onEnd?.();
    return;
  }

  stopAllSpeech();

  const controller = new AbortController();
  activeController = controller;
  const resolvedVoice = resolveGeminiVoiceName(options.voiceProfile);
  const speechRate = options.rate && Number.isFinite(options.rate) ? options.rate : 1.0;
  currentOnEnd = options.onEnd ?? null;

  try {
    const { audioBase64, mimeType } = await apiClient.generateSpeech({
      text: cleaned,
      voiceName: resolvedVoice,
      rate: speechRate,
      signal: controller.signal,
    });

    if (controller.signal.aborted) return;

    const url = base64WavToObjectUrl(audioBase64, mimeType || 'audio/wav');
    currentObjectUrl = url;
    const audio = new Audio(url);
    audio.playbackRate = Math.min(1.5, Math.max(0.75, speechRate));
    currentAudio = audio;

    const finish = () => {
      if (currentAudio === audio) {
        currentAudio = null;
      }
      revokeCurrentUrl();
      const cb = currentOnEnd;
      currentOnEnd = null;
      cb?.();
    };

    audio.onended = finish;
    audio.onerror = finish;

    options.onStart?.();
    await audio.play();
  } catch (err) {
    if (controller.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) {
      return;
    }
    // Fallback gracefully to browser English speech synthesis if TTS endpoint is unavailable
    speakWithBrowserFallback(cleaned, resolvedVoice, speechRate, {
      onStart: options.onStart,
      onEnd: () => {
        const cb = currentOnEnd;
        currentOnEnd = null;
        cb?.();
      },
    });
  } finally {
    if (activeController === controller) {
      activeController = null;
    }
  }
}

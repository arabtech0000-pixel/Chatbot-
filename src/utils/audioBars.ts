export type VoiceCallPhase = 'connecting' | 'listening' | 'thinking' | 'speaking' | 'paused';

export const GEMINI_VOICE_PROFILES = ['Zephyr', 'Kore', 'Puck', 'Charon', 'Fenrir'] as const;
export type GeminiVoiceName = (typeof GEMINI_VOICE_PROFILES)[number];

export const VOICE_PLAYBACK_PROFILES = GEMINI_VOICE_PROFILES;
export const VOICE_RATE_OPTIONS = [0.85, 1.0, 1.15, 1.3] as const;

export const VOICE_PROFILE_DESCRIPTIONS: Record<GeminiVoiceName, string> = {
  Zephyr: 'Warm & clear English',
  Kore: 'Crisp & articulate English',
  Puck: 'Bright & friendly English',
  Charon: 'Calm & deep English',
  Fenrir: 'Confident & expressive English',
};

const LEGACY_VOICE_MAP: Record<string, GeminiVoiceName> = {
  Tintin: 'Zephyr',
  Nova: 'Kore',
  Aurora: 'Puck',
  Atlas: 'Charon',
  'Default System Voice': 'Zephyr',
};

export function resolveGeminiVoiceName(profile?: string | null): GeminiVoiceName {
  if (!profile) return 'Zephyr';
  if ((GEMINI_VOICE_PROFILES as readonly string[]).includes(profile)) {
    return profile as GeminiVoiceName;
  }
  return LEGACY_VOICE_MAP[profile] ?? 'Zephyr';
}

export function getNextVoiceRate(current: number): number {
  const idx = VOICE_RATE_OPTIONS.findIndex((r) => Math.abs(r - current) < 0.05);
  if (idx === -1) return VOICE_RATE_OPTIONS[1];
  return VOICE_RATE_OPTIONS[(idx + 1) % VOICE_RATE_OPTIONS.length];
}

export function getNextVoiceProfile(current: string): GeminiVoiceName {
  const resolved = resolveGeminiVoiceName(current);
  const idx = VOICE_PLAYBACK_PROFILES.indexOf(resolved);
  if (idx === -1) return VOICE_PLAYBACK_PROFILES[0];
  return VOICE_PLAYBACK_PROFILES[(idx + 1) % VOICE_PLAYBACK_PROFILES.length];
}

export function getVoicePitchForProfile(profile: string): number {
  const resolved = resolveGeminiVoiceName(profile);
  switch (resolved) {
    case 'Zephyr':
      return 1.03;
    case 'Kore':
      return 1.08;
    case 'Puck':
      return 1.12;
    case 'Charon':
      return 0.9;
    case 'Fenrir':
      return 0.96;
    default:
      return 1.0;
  }
}

export function normalizeFrequencyBins(
  bins: ArrayLike<number>,
  barCount: number
): number[] {
  if (barCount <= 0) return [];
  if (!bins || bins.length === 0) {
    return Array.from({ length: barCount }, () => 0.14);
  }

  const out: number[] = [];
  const usableBins = Math.max(1, Math.floor(bins.length * 0.7));

  for (let i = 0; i < barCount; i++) {
    const start = Math.floor((i / barCount) * usableBins);
    const end = Math.max(start + 1, Math.floor(((i + 1) / barCount) * usableBins));
    let sum = 0;
    for (let j = start; j < end && j < bins.length; j++) {
      sum += bins[j];
    }
    const avg = sum / Math.max(1, end - start);
    const normalized = Math.min(1, Math.max(0.14, Math.pow(avg / 210, 0.85)));
    out.push(Number(normalized.toFixed(3)));
  }

  return out;
}

export function computeSyntheticWaveBars(
  phase: number,
  barCount: number,
  mode: VoiceCallPhase
): number[] {
  if (barCount <= 0) return [];
  const center = (barCount - 1) / 2;

  return Array.from({ length: barCount }, (_, i) => {
    const dist = center > 0 ? Math.abs(i - center) / center : 0;
    const envelope = 1 - dist * 0.45;

    if (mode === 'paused') {
      return 0.16;
    }

    if (mode === 'connecting') {
      const ripple = 0.5 + 0.5 * Math.sin(phase * 3.2 - i * 0.65);
      return Number((0.18 + ripple * 0.22).toFixed(3));
    }

    if (mode === 'thinking') {
      const wave = 0.5 + 0.5 * Math.sin(phase * 4.5 - i * 0.75);
      return Number((0.2 + wave * 0.38 * envelope).toFixed(3));
    }

    if (mode === 'speaking') {
      const h1 = Math.sin(phase * 6.2 + i * 0.72);
      const h2 = Math.cos(phase * 3.9 - i * 1.15);
      const h3 = Math.sin(phase * 9.4 + i * 0.38);
      const combined = 0.5 + 0.24 * h1 + 0.16 * h2 + 0.12 * h3;
      const val = Math.min(1, Math.max(0.22, combined * envelope + 0.12));
      return Number(val.toFixed(3));
    }

    const l1 = Math.sin(phase * 4.4 + i * 0.58);
    const l2 = Math.cos(phase * 2.6 - i * 0.9);
    const val = Math.min(0.88, Math.max(0.18, (0.34 + 0.22 * l1 + 0.14 * l2) * envelope));
    return Number(val.toFixed(3));
  });
}

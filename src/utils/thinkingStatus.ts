export const STANDARD_THINKING_STAGES = [
  'Thinking...',
  'Analyzing...',
  'Connecting ideas...',
  'Preparing reply...',
] as const;

export const DEEP_THINKING_STAGES = [
  'Thinking deeply...',
  'Analyzing context...',
  'Cross-checking details...',
  'Synthesizing reply...',
] as const;

export function getThinkingStatusLabel(step: number, deep = false): string {
  const list = deep ? DEEP_THINKING_STAGES : STANDARD_THINKING_STAGES;
  if (!Number.isFinite(step) || step < 0) return list[0];
  const idx = Math.floor(step) % list.length;
  return list[idx];
}

export function cleanTextForSpeech(raw: string, maxChars = 2200): string {
  const cleaned = raw
    .replace(/```[\s\S]*?```/g, ' Code snippet provided. ')
    .replace(/[#*`>_~|[\]]/g, ' ')
    .replace(/https?:\/\/\S+/g, ' link ')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length <= maxChars) return cleaned;
  const sliced = cleaned.slice(0, maxChars);
  const lastSentence = Math.max(
    sliced.lastIndexOf('. '),
    sliced.lastIndexOf('! '),
    sliced.lastIndexOf('? ')
  );
  if (lastSentence > maxChars * 0.55) {
    return sliced.slice(0, lastSentence + 1).trim();
  }
  return sliced.trim();
}

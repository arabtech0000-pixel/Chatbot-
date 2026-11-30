import type { AIStatusResponse, AppBootstrapData } from '../types/app';

export function isJsonContentType(contentType: string | null | undefined): boolean {
  if (!contentType) return false;
  const normalized = contentType.toLowerCase();
  return normalized.includes('application/json') || normalized.includes('+json');
}

export function isEventStreamContentType(contentType: string | null | undefined): boolean {
  if (!contentType) return false;
  return contentType.toLowerCase().includes('text/event-stream');
}

export function isValidBootstrapPayload(payload: unknown): payload is AppBootstrapData {
  if (!payload || typeof payload !== 'object') return false;
  const candidate = payload as Partial<AppBootstrapData>;
  return (
    Array.isArray(candidate.chats) &&
    Array.isArray(candidate.projects) &&
    Array.isArray(candidate.files) &&
    Array.isArray(candidate.creations3D) &&
    Array.isArray(candidate.slideDecks) &&
    Boolean(candidate.user && typeof candidate.user.name === 'string') &&
    Boolean(candidate.preferences && typeof candidate.preferences.themeMode === 'string')
  );
}

export function isValidAIStatusPayload(payload: unknown): payload is AIStatusResponse {
  if (!payload || typeof payload !== 'object') return false;
  const candidate = payload as Partial<AIStatusResponse>;
  return (
    typeof candidate.connected === 'boolean' &&
    Array.isArray(candidate.models) &&
    candidate.models.length > 0
  );
}

export function shouldRegisterServiceWorker(win?: {
  Capacitor?: { isNativePlatform?: () => boolean };
}): boolean {
  if (typeof window === 'undefined' && !win) return false;
  const targetWindow = win ?? (window as { Capacitor?: { isNativePlatform?: () => boolean } });
  const isCapacitorNative = Boolean(targetWindow.Capacitor?.isNativePlatform?.());
  return !isCapacitorNative;
}

import type { AttachmentItem } from '../types/app';

const MAX_RTDB_DATA_URL_LENGTH = 900_000;

/**
 * Recursively strips `undefined` fields so Firebase Realtime Database mutations
 * never fail with "Reference.set failed: First argument contains undefined".
 */
export function sanitizeForRtdb<T>(value: T): T {
  if (value === null || value === undefined) {
    return value;
  }
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => sanitizeForRtdb(item)) as unknown as T;
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        out[key] = sanitizeForRtdb(val);
      }
    }
    return out as T;
  }
  return value;
}

/**
 * Prepares an attachment/file record for Realtime Database storage.
 * Preserves text content and reasonable thumbnails while stripping overly large binary payloads.
 */
export function prepareFileForRtdb(file: AttachmentItem): AttachmentItem {
  const copy = { ...file };
  if (copy.dataUrl && copy.dataUrl.length > MAX_RTDB_DATA_URL_LENGTH) {
    delete copy.dataUrl;
  }
  if (copy.textContent && copy.textContent.length > 200_000) {
    copy.textContent = copy.textContent.slice(0, 200_000);
  }
  return sanitizeForRtdb(copy);
}

/**
 * Converts a Firebase Realtime Database keyed record `{ [id]: T }` into a sorted array.
 */
export function rtdbRecordToArray<T extends { updatedAt?: string; createdAt?: string }>(
  record: Record<string, T> | null | undefined
): T[] {
  if (!record || typeof record !== 'object') return [];
  return Object.values(record)
    .filter((item): item is T => Boolean(item && typeof item === 'object'))
    .sort((a, b) => {
      const timeA = Date.parse(a.updatedAt ?? a.createdAt ?? '') || 0;
      const timeB = Date.parse(b.updatedAt ?? b.createdAt ?? '') || 0;
      return timeB - timeA;
    });
}

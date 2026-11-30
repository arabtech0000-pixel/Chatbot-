import type {
  AIStatusResponse,
  AppBootstrapData,
  AttachmentItem,
  ChatSession,
  ProjectItem,
  ReasoningMode,
  Scene3DBlueprint,
  SlideDeck,
  UserPreferences,
  UserProfile,
  WorkspaceExtras,
} from '../types/app';

import {
  isEventStreamContentType,
  isJsonContentType,
  isValidBootstrapPayload,
} from '../utils/apiValidation';
import { buildApiUrl } from '../utils/uiHelpers';

const CACHE_KEY = 'kimi_ai_offline_cache_v1';

export function saveOfflineCache(data: AppBootstrapData) {
  try {
    if (!isValidBootstrapPayload(data)) return;
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadOfflineCache(): AppBootstrapData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidBootstrapPayload(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function resolveApiUrl(path: string): string {
  return buildApiUrl(import.meta.env.VITE_API_BASE_URL, path);
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(resolveApiUrl(url), {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  const contentType = res.headers.get('content-type');
  if (!isJsonContentType(contentType)) {
    throw new Error(
      res.ok
        ? 'Backend API returned non-JSON response (standalone/offline mode).'
        : `Request failed (${res.status})`
    );
  }

  let data: (T & { error?: string }) | undefined;
  try {
    data = (await res.json()) as T & { error?: string };
  } catch {
    throw new Error(`Invalid JSON response (${res.status})`);
  }

  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export const apiClient = {
  getBootstrap: () => requestJson<AppBootstrapData>('/api/bootstrap'),
  getAIStatus: () => requestJson<AIStatusResponse>('/api/ai/status'),

  saveChat: (chat: ChatSession) =>
    requestJson<{ chat: ChatSession }>(`/api/chats/${encodeURIComponent(chat.id)}`, {
      method: 'PUT',
      body: JSON.stringify(chat),
    }),

  deleteChat: (chatId: string) =>
    requestJson<{ deleted: boolean }>(`/api/chats/${encodeURIComponent(chatId)}`, {
      method: 'DELETE',
    }),

  clearChats: () => requestJson<{ cleared: boolean }>('/api/chats', { method: 'DELETE' }),

  saveProject: (project: ProjectItem) =>
    requestJson<{ project: ProjectItem }>(`/api/projects/${encodeURIComponent(project.id)}`, {
      method: 'PUT',
      body: JSON.stringify(project),
    }),

  deleteProject: (projectId: string) =>
    requestJson<{ deleted: boolean }>(`/api/projects/${encodeURIComponent(projectId)}`, {
      method: 'DELETE',
    }),

  uploadFile: (file: AttachmentItem) =>
    requestJson<{ file: AttachmentItem }>('/api/files', {
      method: 'POST',
      body: JSON.stringify(file),
    }),

  deleteFile: (fileId: string) =>
    requestJson<{ deleted: boolean }>(`/api/files/${encodeURIComponent(fileId)}`, {
      method: 'DELETE',
    }),

  generate3D: (prompt: string, referenceImageDataUrl?: string) =>
    requestJson<{ blueprint: Scene3DBlueprint }>('/api/ai/3d/generate', {
      method: 'POST',
      body: JSON.stringify({ prompt, referenceImageDataUrl }),
    }),

  delete3D: (id: string) =>
    requestJson<{ deleted: boolean }>(`/api/3d/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  generateSlides: (payload: {
    topic: string;
    description: string;
    slideCount: number;
    style: string;
  }) =>
    requestJson<{ deck: SlideDeck }>('/api/ai/slides/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  saveSlideDeck: (deck: SlideDeck) =>
    requestJson<{ deck: SlideDeck }>(`/api/slides/${encodeURIComponent(deck.id)}`, {
      method: 'PUT',
      body: JSON.stringify(deck),
    }),

  deleteSlideDeck: (id: string) =>
    requestJson<{ deleted: boolean }>(`/api/slides/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  updateUser: (patch: Partial<UserProfile>) =>
    requestJson<{ user: UserProfile }>('/api/user', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  updatePreferences: (patch: Partial<UserPreferences>) =>
    requestJson<{ preferences: UserPreferences }>('/api/preferences', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  updateExtras: (patch: Partial<WorkspaceExtras>) =>
    requestJson<{ extras: WorkspaceExtras }>('/api/extras', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  generateSpeech: (payload: {
    text: string;
    voiceName?: string;
    rate?: number;
    signal?: AbortSignal;
  }) =>
    requestJson<{ audioBase64: string; mimeType: string; voiceName: string }>('/api/ai/tts', {
      method: 'POST',
      signal: payload.signal,
      body: JSON.stringify({
        text: payload.text,
        voiceName: payload.voiceName,
        rate: payload.rate,
      }),
    }),

  async streamChat(params: {
    chatId: string;
    modelId: string;
    reasoningMode: ReasoningMode;
    messages: Array<{ role: 'user' | 'assistant'; content: string; attachments?: AttachmentItem[] }>;
    systemInstruction?: string;
    signal: AbortSignal;
    onDelta: (text: string) => void;
  }): Promise<void> {
    const bodyJson = JSON.stringify({
      chatId: params.chatId,
      modelId: params.modelId,
      reasoningMode: params.reasoningMode,
      messages: params.messages,
      systemInstruction: params.systemInstruction,
    });

    const maxAttempts = 2;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      let emittedAny = false;
      try {
        const res = await fetch(resolveApiUrl('/api/ai/chat/stream'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: params.signal,
          body: bodyJson,
        });

        if (!res.ok || !res.body) {
          const errData = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(errData.error || `AI request failed (${res.status})`);
        }

        if (!isEventStreamContentType(res.headers.get('content-type'))) {
          throw new Error(
            'AI backend server is unreachable from this standalone build. Configure VITE_API_BASE_URL or connect to the hosted server.'
          );
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        const processLine = (line: string): 'done' | void => {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) return;
          const payload = trimmed.slice(5).trim();
          if (!payload) return;
          const parsed = JSON.parse(payload) as {
            type: 'delta' | 'done' | 'error';
            text?: string;
            error?: string;
          };
          if (parsed.type === 'delta' && parsed.text) {
            emittedAny = true;
            params.onDelta(parsed.text);
          } else if (parsed.type === 'error') {
            throw new Error(parsed.error || 'AI generation error');
          } else if (parsed.type === 'done') {
            return 'done';
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            if (processLine(line) === 'done') {
              return;
            }
          }
        }

        if (buffer.trim()) {
          if (processLine(buffer) === 'done') {
            return;
          }
        }
        return;
      } catch (err) {
        const isAbort = err instanceof DOMException && err.name === 'AbortError';
        if (isAbort) throw err;

        const message = err instanceof Error ? err.message : String(err ?? '');
        const isNetworkDrop =
          err instanceof TypeError ||
          /failed to fetch|networkerror|network request failed|load failed/i.test(message);

        if (!emittedAny && isNetworkDrop && attempt + 1 < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 400));
          continue;
        }

        if (isNetworkDrop) {
          throw new Error('Connection to AI server dropped. Please check your connection and tap Retry.');
        }
        throw err instanceof Error ? err : new Error(message || 'AI request failed.');
      }
    }
  },
};

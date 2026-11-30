import type { AttachmentItem, ChatSession, ProjectItem, SlideDeck } from '../types/app';

export interface DateGroupedChats {
  label: string;
  chats: ChatSession[];
}

export function groupChatsByDate(
  chats: ChatSession[],
  now: Date = new Date()
): DateGroupedChats[] {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const startOfYesterday = startOfToday - oneDayMs;
  const startOf7Days = startOfToday - 7 * oneDayMs;
  const startOf30Days = startOfToday - 30 * oneDayMs;

  const buckets: Record<string, ChatSession[]> = {
    Today: [],
    Yesterday: [],
    'Previous 7 Days': [],
    'Previous 30 Days': [],
    Older: [],
  };

  const sorted = [...chats].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  for (const chat of sorted) {
    const t = new Date(chat.updatedAt).getTime();
    if (t >= startOfToday) {
      buckets.Today.push(chat);
    } else if (t >= startOfYesterday) {
      buckets.Yesterday.push(chat);
    } else if (t >= startOf7Days) {
      buckets['Previous 7 Days'].push(chat);
    } else if (t >= startOf30Days) {
      buckets['Previous 30 Days'].push(chat);
    } else {
      buckets.Older.push(chat);
    }
  }

  return Object.entries(buckets)
    .filter(([, list]) => list.length > 0)
    .map(([label, list]) => ({ label, chats: list }));
}

export interface GlobalSearchResults {
  chats: ChatSession[];
  projects: ProjectItem[];
  files: AttachmentItem[];
  slides: SlideDeck[];
}

export function searchWorkspace(
  query: string,
  data: {
    chats: ChatSession[];
    projects: ProjectItem[];
    files: AttachmentItem[];
    slides: SlideDeck[];
  }
): GlobalSearchResults {
  const q = query.trim().toLowerCase();
  if (!q) {
    return {
      chats: data.chats.slice(0, 6),
      projects: data.projects.slice(0, 4),
      files: data.files.slice(0, 4),
      slides: data.slides.slice(0, 4),
    };
  }

  return {
    chats: data.chats.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q))
    ),
    projects: data.projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    ),
    files: data.files.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.mimeType.toLowerCase().includes(q) ||
        (f.textContent ?? '').toLowerCase().includes(q)
    ),
    slides: data.slides.filter(
      (d) =>
        d.topic.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.slides.some((s) => s.title.toLowerCase().includes(q))
    ),
  };
}

export function deriveChatTitle(firstMessage: string): string {
  const cleaned = firstMessage.replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'New Conversation';
  if (cleaned.length <= 44) return cleaned;
  return `${cleaned.slice(0, 41).trimEnd()}...`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatChatAsMarkdown(chat: ChatSession): string {
  const header = `# ${chat.title}\n\nModel: ${chat.modelId} · Mode: ${chat.reasoningMode}\nUpdated: ${chat.updatedAt}\n\n---\n\n`;
  const body = chat.messages
    .map((m) => `### ${m.role === 'user' ? 'User' : 'Kimi AI'}\n\n${m.content}`)
    .join('\n\n---\n\n');
  return header + body;
}

export function formatSlideDeckAsMarkdown(deck: SlideDeck): string {
  const header = `# ${deck.topic}\n\n${deck.description}\n\nStyle: ${deck.style}\n\n---\n\n`;
  const slidesMd = deck.slides
    .map((slide, i) => {
      const bullets = slide.bullets.map((b) => `- ${b}`).join('\n');
      const metric = slide.metricValue ? `\n**${slide.metricValue}** — ${slide.metricLabel ?? ''}\n` : '';
      const notes = slide.speakerNotes ? `\n> Speaker notes: ${slide.speakerNotes}\n` : '';
      return `## Slide ${i + 1}: ${slide.title}\n${slide.subtitle ? `*${slide.subtitle}*\n` : ''}${metric}\n${bullets}\n${notes}`;
    })
    .join('\n---\n\n');
  return header + slidesMd;
}

export function sortChatsWithPinned(chats: ChatSession[]): ChatSession[] {
  return [...chats].sort((a, b) => {
    const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
    if (pinDiff !== 0) return pinDiff;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export function prepareMessagesForStreamApi(
  messages: Array<{ role: 'user' | 'assistant'; content: string; attachments?: AttachmentItem[] }>
): Array<{ role: 'user' | 'assistant'; content: string; attachments?: AttachmentItem[] }> {
  const recent = messages.slice(-24);
  let remainingBinaryAttachments = 2;
  const output: Array<{ role: 'user' | 'assistant'; content: string; attachments?: AttachmentItem[] }> =
    new Array(recent.length);

  for (let i = recent.length - 1; i >= 0; i--) {
    const msg = recent[i];
    if (!msg.attachments || msg.attachments.length === 0) {
      output[i] = { role: msg.role, content: msg.content };
      continue;
    }
    if (remainingBinaryAttachments > 0) {
      remainingBinaryAttachments--;
      output[i] = {
        role: msg.role,
        content: msg.content,
        attachments: msg.attachments,
      };
    } else {
      output[i] = {
        role: msg.role,
        content: msg.content,
        attachments: msg.attachments.map(({ dataUrl: _omit, ...rest }) => rest),
      };
    }
  }
  return output;
}


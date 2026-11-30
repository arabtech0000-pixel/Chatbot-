import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deriveChatTitle,
  formatChatAsMarkdown,
  formatFileSize,
  formatSlideDeckAsMarkdown,
  groupChatsByDate,
  prepareMessagesForStreamApi,
  searchWorkspace,
  sortChatsWithPinned,
} from './chatHelpers';
import type { ChatSession, ProjectItem, SlideDeck } from '../types/app';

test('groupChatsByDate buckets conversations into Today, Yesterday, and Older', () => {
  const now = new Date('2026-11-28T15:00:00.000Z');
  const chats: ChatSession[] = [
    {
      id: 'c1',
      title: 'Today chat',
      modelId: 'k2-8-preview-high',
      reasoningMode: 'high',
      messages: [],
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T12:00:00.000Z',
    },
    {
      id: 'c2',
      title: 'Yesterday chat',
      modelId: 'k2-8-preview-high',
      reasoningMode: 'high',
      messages: [],
      createdAt: '2026-11-27T10:00:00.000Z',
      updatedAt: '2026-11-27T11:00:00.000Z',
    },
    {
      id: 'c3',
      title: 'Old chat',
      modelId: 'k2-8-preview-high',
      reasoningMode: 'high',
      messages: [],
      createdAt: '2026-09-01T10:00:00.000Z',
      updatedAt: '2026-09-01T10:00:00.000Z',
    },
  ];

  const grouped = groupChatsByDate(chats, now);
  assert.equal(grouped.length, 3);
  assert.equal(grouped[0].label, 'Today');
  assert.equal(grouped[0].chats[0].id, 'c1');
  assert.equal(grouped[1].label, 'Yesterday');
  assert.equal(grouped[2].label, 'Older');
});

test('searchWorkspace matches across chat messages, projects, files, and slides', () => {
  const chats: ChatSession[] = [
    {
      id: 'c1',
      title: 'Architecture Review',
      modelId: 'k2-8-preview-high',
      reasoningMode: 'high',
      messages: [
        { id: 'm1', role: 'user', content: 'Discuss glassmorphism CSS tokens', createdAt: '2026-11-28T10:00:00.000Z' },
      ],
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    },
  ];
  const projects: ProjectItem[] = [
    {
      id: 'p1',
      name: 'Mobile Design System',
      description: 'Glassmorphic tokens and layout',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    },
  ];
  const slides: SlideDeck[] = [
    {
      id: 's1',
      topic: 'Q4 AI Roadmap',
      description: 'Quarterly milestones',
      style: 'Executive Dark',
      slides: [{ id: 'sl1', title: 'Vision', layout: 'title', bullets: ['Scale workspace'] }],
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    },
  ];

  const res = searchWorkspace('glass', { chats, projects, files: [], slides });
  assert.equal(res.chats.length, 1);
  assert.equal(res.projects.length, 1);
  assert.equal(res.slides.length, 0);
});

test('deriveChatTitle and formatting utilities produce clean output', () => {
  assert.equal(deriveChatTitle('   '), 'New Conversation');
  assert.equal(deriveChatTitle('Build a responsive workspace'), 'Build a responsive workspace');
  assert.equal(formatFileSize(1536), '1.5 KB');

  const md = formatChatAsMarkdown({
    id: 'c1',
    title: 'Sample',
    modelId: 'k2-8-preview-high',
    reasoningMode: 'high',
    messages: [{ id: 'm1', role: 'user', content: 'Hello', createdAt: '2026-11-28T10:00:00.000Z' }],
    createdAt: '2026-11-28T10:00:00.000Z',
    updatedAt: '2026-11-28T10:00:00.000Z',
  });
  assert.match(md, /# Sample/);
  assert.match(md, /### User/);

  const slideMd = formatSlideDeckAsMarkdown({
    id: 'd1',
    topic: 'Deck Title',
    description: 'Summary',
    style: 'Executive Dark',
    slides: [{ id: '1', title: 'Intro', layout: 'title', bullets: ['Point A'] }],
    createdAt: '2026-11-28T10:00:00.000Z',
    updatedAt: '2026-11-28T10:00:00.000Z',
  });
  assert.match(slideMd, /## Slide 1: Intro/);
});

test('sortChatsWithPinned places pinned chats first by updatedAt descending', () => {
  const chats: ChatSession[] = [
    {
      id: 'newest_unpinned',
      title: 'Newest',
      modelId: 'k2-8-preview-high',
      reasoningMode: 'high',
      messages: [],
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T15:00:00.000Z',
    },
    {
      id: 'older_pinned',
      title: 'Pinned',
      pinned: true,
      modelId: 'k2-8-preview-high',
      reasoningMode: 'high',
      messages: [],
      createdAt: '2026-11-27T10:00:00.000Z',
      updatedAt: '2026-11-27T12:00:00.000Z',
    },
  ];
  const sorted = sortChatsWithPinned(chats);
  assert.equal(sorted[0].id, 'older_pinned');
  assert.equal(sorted[1].id, 'newest_unpinned');
});

test('prepareMessagesForStreamApi keeps binary dataUrl only on the 2 latest attachment messages', () => {
  const att = (id: string) => ({
    id,
    name: `${id}.png`,
    mimeType: 'image/png',
    size: 1000,
    dataUrl: 'data:image/png;base64,AAA',
    createdAt: '2026-11-28T10:00:00.000Z',
    source: 'upload' as const,
  });
  const trimmed = prepareMessagesForStreamApi([
    { role: 'user', content: 'first', attachments: [att('1')] },
    { role: 'assistant', content: 'ok' },
    { role: 'user', content: 'second', attachments: [att('2')] },
    { role: 'user', content: 'third', attachments: [att('3')] },
  ]);
  assert.equal(trimmed[0].attachments?.[0].dataUrl, undefined);
  assert.equal(trimmed[2].attachments?.[0].dataUrl, 'data:image/png;base64,AAA');
  assert.equal(trimmed[3].attachments?.[0].dataUrl, 'data:image/png;base64,AAA');
});

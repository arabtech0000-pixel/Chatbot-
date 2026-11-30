import React, { useMemo, useState } from 'react';
import { Check, MessageSquare, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { groupChatsByDate } from '../utils/chatHelpers';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassCard } from '../components/ui/GlassCard';

export const ChatsHistoryPage: React.FC = () => {
  const { chats, openChat, renameChat, deleteChat, startNewChat, clearAllChats } = useApp();
  const [filter, setFilter] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');

  const filteredChats = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return chats;
    return chats.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [chats, filter]);

  const grouped = useMemo(() => groupChatsByDate(filteredChats), [filteredChats]);

  const saveRename = async (chatId: string) => {
    if (draftTitle.trim()) {
      await renameChat(chatId, draftTitle);
    }
    setEditingId(null);
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[var(--kimi-text-primary)]">History</h2>
            <p className="text-xs text-[var(--kimi-text-secondary)] mt-0.5">
              Organized by date · {chats.length} total
            </p>
          </div>

          <div className="flex items-center gap-2">
            {chats.length > 0 && (
              <GlassButton
                variant="ghost"
                size="sm"
                onClick={() => void clearAllChats()}
              >
                Clear All
              </GlassButton>
            )}
            <GlassButton variant="primary" size="sm" onClick={() => startNewChat(null)}>
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>New Chat</span>
            </GlassButton>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search
            className="w-4 h-4 text-[var(--kimi-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter conversations..."
            aria-label="Filter conversations"
            className="w-full rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] pl-10 pr-4 py-2.5 text-sm text-[var(--kimi-text-primary)] placeholder:text-[var(--kimi-text-muted)] focus:outline-none focus:border-[#268AFF]/70"
          />
        </div>

        {grouped.length === 0 ? (
          <GlassCard className="p-10 text-center">
            <MessageSquare className="w-8 h-8 text-[var(--kimi-text-muted)] mx-auto" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-[var(--kimi-text-primary)]">No conversations found</p>
            <p className="mt-1 text-xs text-[var(--kimi-text-secondary)]">
              Start a new conversation to see your history organized here.
            </p>
            <div className="mt-4">
              <GlassButton variant="glass" size="sm" onClick={() => startNewChat(null)}>
                Start Chatting
              </GlassButton>
            </div>
          </GlassCard>
        ) : (
          <div className="space-y-6">
            {grouped.map((group) => (
              <section key={group.label} className="space-y-2">
                <h3 className="text-xs font-medium text-[var(--kimi-text-muted)] px-1">{group.label}</h3>
                <div className="space-y-2">
                  {group.chats.map((chat) => {
                    const isEditing = editingId === chat.id;
                    return (
                      <GlassCard
                        key={chat.id}
                        className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[var(--kimi-surface-hover)] transition-colors"
                      >
                        {isEditing ? (
                          <div className="flex-1 flex items-center gap-2">
                            <input
                              type="text"
                              value={draftTitle}
                              onChange={(e) => setDraftTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') void saveRename(chat.id);
                                if (e.key === 'Escape') setEditingId(null);
                              }}
                              aria-label="Rename conversation"
                              autoFocus
                              className="flex-1 rounded-lg bg-[var(--kimi-surface-subtle)] border border-[#268AFF]/50 px-2.5 py-1 text-sm text-[var(--kimi-text-primary)] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => void saveRename(chat.id)}
                              aria-label="Save title"
                              className="p-1.5 rounded-lg text-emerald-500 dark:text-emerald-400 hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              aria-label="Cancel rename"
                              className="p-1.5 rounded-lg text-[var(--kimi-text-secondary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => openChat(chat.id)}
                              className="flex-1 min-w-0 text-left cursor-pointer"
                            >
                              <p className="text-sm font-medium text-[var(--kimi-text-primary)] truncate">
                                {chat.title}
                              </p>
                              <p className="text-xs text-[var(--kimi-text-secondary)] mt-0.5 truncate">
                                {chat.messages.length} messages · {chat.modelId}
                              </p>
                            </button>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(chat.id);
                                  setDraftTitle(chat.title);
                                }}
                                aria-label={`Rename ${chat.title}`}
                                className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void deleteChat(chat.id)}
                                aria-label={`Delete ${chat.title}`}
                                className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--kimi-text-secondary)] hover:text-red-400 hover:bg-red-500/15 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </>
                        )}
                      </GlassCard>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

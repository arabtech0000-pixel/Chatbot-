import React, { useMemo, useState } from 'react';
import { FolderKanban, MessageSquare, Paperclip, Presentation, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { searchWorkspace } from '../../utils/chatHelpers';

export const SearchModal: React.FC = () => {
  const {
    isSearchOpen,
    setSearchOpen,
    chats,
    projects,
    files,
    slideDecks,
    openChat,
    openProject,
    navigate,
  } = useApp();
  const [query, setQuery] = useState('');

  const results = useMemo(
    () => searchWorkspace(query, { chats, projects, files, slides: slideDecks }),
    [query, chats, projects, files, slideDecks]
  );

  if (!isSearchOpen) return null;

  const total =
    results.chats.length +
    results.projects.length +
    results.files.length +
    results.slides.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search workspace"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm px-4 pt-[calc(env(safe-area-inset-top,0px)+3.5rem)] pb-safe-bar sm:pt-24"
    >
      <div className="w-full max-w-xl rounded-2xl kimi-glass-panel overflow-hidden">
        <div className="flex items-center gap-3 border-b border-[var(--kimi-border-hairline)] px-4 py-3.5">
          <Search className="w-4 h-4 text-[#268AFF] shrink-0" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search conversations, projects, files, and slides..."
            aria-label="Search query"
            autoFocus
            className="flex-1 bg-transparent text-sm text-[var(--kimi-text-primary)] placeholder:text-[var(--kimi-text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {total === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--kimi-text-muted)]">
              No matching conversations, projects, or files found.
            </p>
          ) : (
            <>
              {results.chats.length > 0 && (
                <div>
                  <p className="px-2 pb-1.5 text-[11px] font-medium text-[var(--kimi-text-muted)]">
                    Conversations
                  </p>
                  <div className="space-y-1">
                    {results.chats.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          openChat(c.id);
                        }}
                        className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4 text-[#268AFF] shrink-0" />
                        <span className="truncate flex-1">{c.title}</span>
                        <span className="text-xs text-[var(--kimi-text-muted)] tabular-nums">
                          {c.messages.length} msgs
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.projects.length > 0 && (
                <div>
                  <p className="px-2 pb-1.5 text-[11px] font-medium text-[var(--kimi-text-muted)]">
                    Projects
                  </p>
                  <div className="space-y-1">
                    {results.projects.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          openProject(p.id);
                        }}
                        className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                      >
                        <FolderKanban className="w-4 h-4 text-[var(--kimi-text-secondary)] shrink-0" />
                        <span className="truncate flex-1">{p.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.files.length > 0 && (
                <div>
                  <p className="px-2 pb-1.5 text-[11px] font-medium text-[var(--kimi-text-muted)]">
                    Uploaded Files
                  </p>
                  <div className="space-y-1">
                    {results.files.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate('files');
                        }}
                        className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                      >
                        <Paperclip className="w-4 h-4 text-[var(--kimi-text-secondary)] shrink-0" />
                        <span className="truncate flex-1">{f.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.slides.length > 0 && (
                <div>
                  <p className="px-2 pb-1.5 text-[11px] font-medium text-[var(--kimi-text-muted)]">
                    Presentations
                  </p>
                  <div className="space-y-1">
                    {results.slides.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate('slides');
                        }}
                        className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                      >
                        <Presentation className="w-4 h-4 text-[var(--kimi-text-secondary)] shrink-0" />
                        <span className="truncate flex-1">{s.topic}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

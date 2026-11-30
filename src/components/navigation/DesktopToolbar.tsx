import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpToLine,
  Compass,
  Download,
  MoreHorizontal,
  PanelLeft,
  Pencil,
  Plus,
  Search,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatChatAsMarkdown } from '../../utils/chatHelpers';
import { stopAllSpeech } from '../../utils/speechPlayer';
import { getWorkspaceTitle, shouldShowModelAndVoiceControls } from '../../utils/uiHelpers';
import { ModelSelector } from '../ai/ModelSelector';
import { LibraryHeaderPill } from './LibraryHeaderPill';

export const DesktopToolbar: React.FC = () => {
  const {
    activePage,
    activeChat,
    activeProject,
    preferences,
    goBack,
    toggleSidebar,
    isSidebarCollapsed,
    setSearchOpen,
    setVoiceOpen,
    startNewChat,
    togglePinChat,
    renameChat,
    deleteChat,
    updatePreferences,
    navigate,
    showToast,
  } = useApp();

  const [moreOpen, setMoreOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameDraft, setRenameDraft] = useState('');
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    if (moreOpen) document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [moreOpen]);

  const showModelAndVoice = shouldShowModelAndVoiceControls(activePage);
  const workspaceTitle = getWorkspaceTitle(
    activePage,
    activeChat?.title,
    activeProject ? `Projects / ${activeProject.name}` : undefined
  );
  const readAloudOn = preferences.voice.autoSpeakReplies;

  const handleExportChat = () => {
    if (!activeChat) {
      showToast('Open a conversation to export it.');
      setMoreOpen(false);
      return;
    }
    const md = formatChatAsMarkdown(activeChat);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeChat.title.replace(/[^a-z0-9_-]+/gi, '_').toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    setMoreOpen(false);
    showToast('Conversation exported as Markdown');
  };

  const handleToggleReadAloud = async () => {
    const next = !readAloudOn;
    if (!next) {
      stopAllSpeech();
    }
    await updatePreferences({
      voice: { ...preferences.voice, autoSpeakReplies: next },
    });
    showToast(next ? 'Read aloud turned On' : 'Read aloud turned Off');
    setMoreOpen(false);
  };

  const submitRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat || !renameDraft.trim()) return;
    await renameChat(activeChat.id, renameDraft.trim());
    setRenameOpen(false);
  };

  return (
    <>
      <header className="h-16 px-4 lg:px-6 flex items-center justify-between gap-4 border-b border-[var(--kimi-border-hairline)] shrink-0">
        {/* LEFT: Sidebar collapse/expand + Back button on sub-pages or breadcrumb on Home/Chat */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-10 h-10 rounded-full kimi-glass-soft flex items-center justify-center text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)] hover:bg-[var(--kimi-surface-hover)] transition-colors shrink-0 cursor-pointer"
          >
            <PanelLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          {!showModelAndVoice ? (
            <button
              type="button"
              onClick={goBack}
              aria-label="Go back"
              className="w-10 h-10 rounded-full kimi-glass-soft flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <h1 className="text-sm font-medium text-[var(--kimi-text-primary)] truncate">
              {workspaceTitle}
            </h1>
          )}
        </div>

        {/* CENTRE: Model Selector on Home/Chat, centered workspace title on sub-pages */}
        <div className="shrink-0">
          {showModelAndVoice ? (
            <ModelSelector />
          ) : (
            <h1 className="text-base font-semibold text-[var(--kimi-text-primary)] truncate">
              {workspaceTitle}
            </h1>
          )}
        </div>

        {/* RIGHT: Search, Voice (Home/Chat only), More options */}
        <div className="flex items-center justify-end gap-2 flex-1">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search workspace"
            className="h-10 px-3.5 rounded-full kimi-glass-soft inline-flex items-center gap-2 text-xs text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)] hover:bg-[var(--kimi-surface-hover)] transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span className="hidden xl:inline">Search</span>
            <kbd className="hidden xl:inline text-[10px] text-[var(--kimi-text-muted)] border border-[var(--kimi-border-hairline)] rounded px-1">
              /
            </kbd>
          </button>

          {activePage === 'library' && <LibraryHeaderPill compact />}

          {showModelAndVoice && (
            <button
              type="button"
              onClick={() => setVoiceOpen(true)}
              aria-label="Start voice conversation"
              className="w-10 h-10 rounded-full kimi-glass-soft flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors shrink-0 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            </button>
          )}

          <div ref={moreRef} className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-label="More workspace options"
              aria-expanded={moreOpen}
              className="w-10 h-10 rounded-full kimi-glass-soft flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors shrink-0 cursor-pointer"
            >
              <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
            </button>

            {moreOpen && (
              <div className="absolute right-0 top-[calc(100%+8px)] w-56 rounded-2xl kimi-glass-sheet p-1.5 z-40">
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    startNewChat(null);
                  }}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#268AFF]" />
                  <span>Start New Chat</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleToggleReadAloud()}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                >
                  {readAloudOn ? (
                    <Volume2 className="w-3.5 h-3.5 text-[var(--kimi-text-secondary)]" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-[var(--kimi-text-secondary)]" />
                  )}
                  <span>Read aloud · {readAloudOn ? 'On' : 'Off'}</span>
                </button>
                {activePage === 'chat' && activeChat && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMoreOpen(false);
                        void togglePinChat(activeChat.id);
                      }}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                    >
                      <ArrowUpToLine className="w-3.5 h-3.5 text-[var(--kimi-text-secondary)]" />
                      <span>{activeChat.pinned ? 'Unpin from top' : 'Pin to top'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRenameDraft(activeChat.title);
                        setMoreOpen(false);
                        setRenameOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5 text-[var(--kimi-text-secondary)]" />
                      <span>Rename</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={handleExportChat}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[var(--kimi-text-secondary)]" />
                  <span>Export Active Chat</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    navigate('discover');
                  }}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 text-[var(--kimi-text-secondary)]" />
                  <span>Explorer</span>
                </button>
                {activePage === 'chat' && activeChat && (
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      void deleteChat(activeChat.id);
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-red-500 dark:text-[#EF4444] hover:bg-red-500/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {renameOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Rename conversation"
        >
          <form
            onSubmit={(e) => void submitRename(e)}
            className="w-full max-w-sm rounded-2xl kimi-glass-sheet p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--kimi-text-strong)]">
                Rename conversation
              </h2>
              <button
                type="button"
                onClick={() => setRenameOpen(false)}
                aria-label="Close rename modal"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--kimi-text-secondary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              autoFocus
              value={renameDraft}
              onChange={(e) => setRenameDraft(e.target.value)}
              placeholder="Conversation title"
              aria-label="Conversation title"
              className="w-full h-11 rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-3.5 text-sm text-[var(--kimi-text-primary)] focus:outline-none focus:ring-2 focus:ring-[#268AFF]/60"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameOpen(false)}
                className="rounded-full px-4 py-2 text-xs text-[var(--kimi-text-secondary)] hover:bg-[var(--kimi-surface-subtle)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!renameDraft.trim()}
                className="rounded-full bg-[#268AFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#3A96FF] disabled:opacity-45 cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

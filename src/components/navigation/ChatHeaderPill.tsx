import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpToLine,
  MessageSquarePlus,
  MoreVertical,
  Pencil,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { stopAllSpeech } from '../../utils/speechPlayer';

export const ChatHeaderPill: React.FC = () => {
  const {
    activeChat,
    preferences,
    startNewChat,
    togglePinChat,
    renameChat,
    deleteChat,
    updatePreferences,
    showToast,
  } = useApp();

  const [menuOpen, setMenuOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameDraft, setRenameDraft] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [menuOpen]);

  const readAloudOn = preferences.voice.autoSpeakReplies;

  const handleToggleReadAloud = async () => {
    const next = !readAloudOn;
    if (!next) {
      stopAllSpeech();
    }
    await updatePreferences({
      voice: { ...preferences.voice, autoSpeakReplies: next },
    });
    showToast(next ? 'Read aloud turned On' : 'Read aloud turned Off');
    setMenuOpen(false);
  };

  const handleTogglePin = async () => {
    if (!activeChat) return;
    await togglePinChat(activeChat.id);
    setMenuOpen(false);
  };

  const openRenameModal = () => {
    if (!activeChat) return;
    setRenameDraft(activeChat.title);
    setMenuOpen(false);
    setRenameOpen(true);
  };

  const submitRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat || !renameDraft.trim()) return;
    await renameChat(activeChat.id, renameDraft.trim());
    setRenameOpen(false);
  };

  const handleDelete = async () => {
    if (!activeChat) return;
    setMenuOpen(false);
    await deleteChat(activeChat.id);
  };

  return (
    <>
      <div ref={wrapRef} className="relative inline-flex items-center">
        <div className="h-[46px] rounded-full kimi-glass px-1.5 inline-flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => startNewChat(activeChat?.projectId ?? null)}
            aria-label="Start New Chat"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] active:scale-[0.95] transition-all cursor-pointer"
          >
            <MessageSquarePlus className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Chat options"
            aria-expanded={menuOpen}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] active:scale-[0.95] transition-all cursor-pointer"
          >
            <MoreVertical className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>

        {menuOpen && (
          <div
            role="menu"
            aria-label="Conversation options"
            className="absolute right-0 top-[calc(100%+8px)] w-[212px] rounded-[22px] kimi-glass-sheet p-1.5 z-50"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => void handleToggleReadAloud()}
              className="w-full flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[15px] text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors text-left cursor-pointer"
            >
              {readAloudOn ? (
                <Volume2 className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              ) : (
                <VolumeX className="w-[18px] h-[18px] shrink-0 text-[var(--kimi-text-secondary)]" aria-hidden="true" />
              )}
              <span>Read aloud · {readAloudOn ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={!activeChat}
              onClick={() => void handleTogglePin()}
              className="w-full flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[15px] text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] disabled:opacity-40 transition-colors text-left cursor-pointer"
            >
              <ArrowUpToLine className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span>{activeChat?.pinned ? 'Unpin from top' : 'Pin to top'}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={!activeChat}
              onClick={openRenameModal}
              className="w-full flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[15px] text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] disabled:opacity-40 transition-colors text-left cursor-pointer"
            >
              <Pencil className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span>Rename</span>
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={!activeChat}
              onClick={() => void handleDelete()}
              className="w-full flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[15px] text-red-500 dark:text-[#EF4444] hover:bg-red-500/10 disabled:opacity-40 transition-colors text-left cursor-pointer"
            >
              <Trash2 className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>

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

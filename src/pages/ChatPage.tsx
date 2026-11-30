import React, { useEffect, useRef } from 'react';
import { FolderKanban, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useViewportTier } from '../hooks/useViewportTier';
import { ChatMessage } from '../components/ai/ChatMessage';
import { MessageComposer } from '../components/ai/MessageComposer';

export const ChatPage: React.FC = () => {
  const { activeChat, activeProject, startNewChat, openProject } = useApp();
  const { isDesktop } = useViewportTier();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages.length, activeChat?.messages[activeChat.messages.length - 1]?.content]);

  const lastAssistantId = activeChat
    ? [...activeChat.messages].reverse().find((m) => m.role === 'assistant')?.id
    : undefined;

  const isProjectScoped = Boolean(activeProject && activeChat?.projectId === activeProject.id);

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      {/* Desktop project context strip only when scoped to a project */}
      {activeChat && isDesktop && isProjectScoped && activeProject && (
        <div className="px-6 py-2 flex items-center justify-between gap-3 border-b border-[var(--kimi-border-hairline)] text-xs text-[var(--kimi-text-secondary)] shrink-0">
          <button
            type="button"
            onClick={() => openProject(activeProject.id)}
            className="inline-flex items-center gap-1.5 text-[#268AFF] hover:underline shrink-0 cursor-pointer"
          >
            <FolderKanban className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{activeProject.name}</span>
          </button>
          <button
            type="button"
            onClick={() => startNewChat(activeChat.projectId)}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 hover:bg-[var(--kimi-surface-hover)] text-[var(--kimi-text-primary)] shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#268AFF]" />
            <span>New Chat</span>
          </button>
        </div>
      )}

      {/* Messages Area */}
      <div
        className={`flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 ${
          isDesktop ? 'py-6' : 'pt-[calc(env(safe-area-inset-top,0px)+74px)] pb-4'
        }`}
      >
        <div className="max-w-[780px] mx-auto space-y-6">
          {!isDesktop && isProjectScoped && activeProject && (
            <div className="flex justify-start">
              <button
                type="button"
                onClick={() => openProject(activeProject.id)}
                className="inline-flex items-center gap-1.5 rounded-full kimi-glass-soft px-3 py-1 text-xs text-[#268AFF] cursor-pointer"
              >
                <FolderKanban className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{activeProject.name}</span>
              </button>
            </div>
          )}

          {!activeChat || activeChat.messages.length === 0 ? (
            <div className="py-20 flex flex-col items-center text-center">
              <h2 className="text-lg font-medium text-[var(--kimi-text-primary)]">
                Start a fresh conversation
              </h2>
              <p className="mt-1.5 text-sm text-[var(--kimi-text-secondary)] max-w-md">
                Ask questions, attach images, code, or PDFs, or switch thinking effort from the model selector above.
              </p>
            </div>
          ) : (
            activeChat.messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                chatId={activeChat.id}
                message={msg}
                isLastAssistant={msg.id === lastAssistantId}
              />
            ))
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Bottom Floating Composer */}
      <div className="px-4 sm:px-6 pt-1 pb-safe-bar sm:pb-5 shrink-0 bg-gradient-to-t from-[var(--kimi-bg-main)] via-[var(--kimi-bg-main)]/85 to-transparent">
        <MessageComposer
          chatId={activeChat?.id ?? null}
          projectId={activeChat?.projectId ?? null}
          desktopWide={isDesktop}
          placeholder="Ask anything. Images work too..."
        />
      </div>
    </div>
  );
};

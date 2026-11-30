import React from 'react';
import { ArrowLeft, Menu, Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getWorkspaceTitle, shouldShowModelAndVoiceControls } from '../../utils/uiHelpers';
import { ModelSelector } from '../ai/ModelSelector';
import { ChatHeaderPill } from './ChatHeaderPill';
import { LibraryHeaderPill } from './LibraryHeaderPill';

interface MobileTopBarProps {
  overlay?: boolean;
}

export const MobileTopBar: React.FC<MobileTopBarProps> = ({ overlay = false }) => {
  const { activePage, activeChat, activeProject, goBack, setDrawerOpen, setVoiceOpen } = useApp();

  const isHome = activePage === 'home';
  const isChat = activePage === 'chat';
  const showModelAndVoice = shouldShowModelAndVoiceControls(activePage);
  const pageTitle = getWorkspaceTitle(activePage, activeChat?.title, activeProject?.name);

  if (isChat) {
    return (
      <header
        className={`w-full px-safe pt-safe-bar pb-2 flex items-center justify-between gap-2 shrink-0 z-30 ${
          overlay ? 'absolute top-0 inset-x-0 pointer-events-none' : ''
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 pointer-events-auto">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="w-[46px] h-[46px] rounded-full kimi-glass flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] active:scale-[0.96] transition-all shrink-0 cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <ModelSelector compactMobile />
        </div>

        <div className="shrink-0 pointer-events-auto">
          <ChatHeaderPill />
        </div>
      </header>
    );
  }

  return (
    <header className="w-full px-safe pt-safe-bar pb-2 flex items-center justify-between gap-2 shrink-0 z-30">
      {/* LEFT: Circular menu button on Home, or circular Back button on sub-pages */}
      <div
        className={`flex items-center shrink-0 ${
          activePage === 'library' ? 'min-w-[84px]' : 'min-w-[46px]'
        }`}
      >
        {isHome ? (
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="w-[46px] h-[46px] rounded-full kimi-glass flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] active:scale-[0.96] transition-all cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={goBack}
            aria-label="Go back"
            className="w-[46px] h-[46px] rounded-full kimi-glass flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] active:scale-[0.96] transition-all cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* CENTRE: Model selector on Home, centered workspace title on sub-pages */}
      <div className="flex-1 min-w-0 flex justify-center">
        {showModelAndVoice ? (
          <ModelSelector compactMobile />
        ) : (
          <h1 className="text-[16px] font-semibold text-[var(--kimi-text-primary)] truncate text-center px-2">
            {pageTitle}
          </h1>
        )}
      </div>

      {/* RIGHT: Circular speaker button on Home, Library pill on Library, balanced spacer on other sub-pages */}
      <div className="flex items-center justify-end shrink-0 min-w-[46px]">
        {showModelAndVoice ? (
          <button
            type="button"
            onClick={() => setVoiceOpen(true)}
            aria-label="Start voice conversation"
            className="w-[46px] h-[46px] rounded-full kimi-glass flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] active:scale-[0.96] transition-all shrink-0 cursor-pointer"
          >
            <Volume2 className="w-5 h-5" aria-hidden="true" />
          </button>
        ) : activePage === 'library' ? (
          <LibraryHeaderPill />
        ) : (
          <div className="w-[46px] h-[46px] shrink-0" aria-hidden="true" />
        )}
      </div>
    </header>
  );
};

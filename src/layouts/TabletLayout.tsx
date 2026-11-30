import React, { useState } from 'react';
import { ArrowLeft, Menu, PanelLeft, Search, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getWorkspaceTitle, shouldShowModelAndVoiceControls } from '../utils/uiHelpers';
import { ModelSelector } from '../components/ai/ModelSelector';
import { DesktopSidebar } from '../components/navigation/DesktopSidebar';
import { MobileDrawer } from '../components/navigation/MobileDrawer';

interface TabletLayoutProps {
  children: React.ReactNode;
}

export const TabletLayout: React.FC<TabletLayoutProps> = ({ children }) => {
  const {
    activePage,
    activeChat,
    activeProject,
    goBack,
    setDrawerOpen,
    setSearchOpen,
    setVoiceOpen,
  } = useApp();
  const [showRail, setShowRail] = useState(false);

  const showModelAndVoice = shouldShowModelAndVoiceControls(activePage);
  const pageTitle = getWorkspaceTitle(activePage, activeChat?.title, activeProject?.name);

  return (
    <div className="h-[100dvh] w-full flex kimi-ambient-canvas overflow-hidden">
      {showRail && <DesktopSidebar />}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <header className="min-h-16 px-5 pt-safe-bar pb-2.5 flex items-center justify-between gap-4 border-b border-[var(--kimi-border-hairline)] shrink-0">
          <div className="flex items-center gap-2 min-w-[96px]">
            {activePage !== 'home' ? (
              <button
                type="button"
                onClick={goBack}
                aria-label="Go back"
                className="w-11 h-11 rounded-full kimi-glass flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                className="w-11 h-11 rounded-full kimi-glass flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowRail((v) => !v)}
              aria-label="Toggle tablet side panel"
              className="w-11 h-11 rounded-full kimi-glass-soft flex items-center justify-center text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)] cursor-pointer"
            >
              <PanelLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 min-w-0 flex justify-center">
            {showModelAndVoice ? (
              <ModelSelector />
            ) : (
              <h1 className="text-base font-semibold text-[var(--kimi-text-primary)] truncate">
                {pageTitle}
              </h1>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 min-w-[96px]">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search workspace"
              className="w-11 h-11 rounded-full kimi-glass-soft flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>
            {showModelAndVoice && (
              <button
                type="button"
                onClick={() => setVoiceOpen(true)}
                aria-label="Start voice conversation"
                className="w-11 h-11 rounded-full kimi-glass flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
              >
                <Volume2 className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 min-h-0 flex flex-col overflow-hidden">{children}</main>
      </div>
      <MobileDrawer />
    </div>
  );
};

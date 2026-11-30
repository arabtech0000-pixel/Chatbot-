import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  CalendarClock,
  ChevronDown,
  Compass,
  Crown,
  FolderKanban,
  FolderPlus,
  HelpCircle,
  Home,
  Laptop,
  MessageSquarePlus,
  Pin,
  Puzzle,
  Search,
  Settings,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const MobileDrawer: React.FC = () => {
  const {
    isDrawerOpen,
    setDrawerOpen,
    activePage,
    navigate,
    startNewChat,
    setCreateProjectOpen,
    setSearchOpen,
    chats,
    activeChatId,
    openChat,
    projects,
    openProject,
    user,
  } = useApp();

  const [explorerExpanded, setExplorerExpanded] = useState(
    activePage === 'schedule' || activePage === 'plugins'
  );
  const [projectsExpanded, setProjectsExpanded] = useState(true);

  useEffect(() => {
    if (activePage === 'schedule' || activePage === 'plugins') {
      setExplorerExpanded(true);
    }
  }, [activePage]);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, setDrawerOpen]);

  if (!isDrawerOpen) return null;

  const explorerChildActive = activePage === 'schedule' || activePage === 'plugins';

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Dimmed Backdrop (tapping right side closes drawer) */}
      <button
        type="button"
        aria-label="Close navigation drawer"
        onClick={() => setDrawerOpen(false)}
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px] cursor-pointer"
      />

      {/* Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
        className="relative z-10 w-[83vw] max-w-[330px] h-full bg-[var(--kimi-bg-drawer)] border-r border-[var(--kimi-border-hairline)] flex flex-col justify-between pr-4 pl-[max(1rem,env(safe-area-inset-left,0px))] pt-safe-bar pb-safe-bar"
      >
        {/* Top User Row + Quick New Chat Circle */}
        <div className="flex items-center justify-between gap-3 pt-2 pb-4 shrink-0">
          <button
            type="button"
            onClick={() => navigate('profile')}
            className="flex items-center gap-3 min-w-0 text-left cursor-pointer group"
          >
            <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#2B6CB0] to-[#1A365D] border border-[#268AFF]/45 flex items-center justify-center text-xs font-semibold text-white shrink-0">
              {user.avatarInitials}
            </span>
            <span className="text-[16px] font-medium text-[var(--kimi-text-primary)] truncate group-hover:text-[var(--kimi-text-strong)]">
              {user.name}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              startNewChat(null);
            }}
            aria-label="New Chat"
            className="w-10 h-10 rounded-full kimi-glass-soft flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors shrink-0 cursor-pointer"
          >
            <MessageSquarePlus className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Middle Navigation, Projects & Chat History */}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-5 pr-1">
          {/* Primary Features List */}
          <nav className="space-y-0.5" aria-label="Primary drawer navigation">
            {/* Home */}
            <button
              type="button"
              onClick={() => navigate('home')}
              className={`w-full flex items-center gap-3.5 rounded-xl px-2.5 py-2.5 text-[15px] font-medium transition-colors cursor-pointer ${
                activePage === 'home'
                  ? 'text-[var(--kimi-text-strong)] bg-[var(--kimi-surface-hover)]'
                  : 'text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)]'
              }`}
            >
              <span
                className={
                  activePage === 'home' ? 'text-[#268AFF]' : 'text-[var(--kimi-text-secondary)]'
                }
              >
                <Home className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span>Home</span>
            </button>

            {/* Explorer (inline dropdown inside drawer: Schedule & Plugins) */}
            <div>
              <button
                type="button"
                aria-expanded={explorerExpanded}
                onClick={() => setExplorerExpanded((v) => !v)}
                className={`w-full flex items-center justify-between gap-3 rounded-xl px-2.5 py-2.5 text-[15px] font-medium transition-colors cursor-pointer ${
                  explorerChildActive
                    ? 'text-[var(--kimi-text-strong)] bg-[var(--kimi-surface-hover)]'
                    : 'text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)]'
                }`}
              >
                <span className="flex items-center gap-3.5">
                  <span
                    className={
                      explorerChildActive
                        ? 'text-[#268AFF]'
                        : 'text-[var(--kimi-text-secondary)]'
                    }
                  >
                    <Compass className="w-[18px] h-[18px]" aria-hidden="true" />
                  </span>
                  <span>Explorer</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[var(--kimi-text-muted)] transition-transform duration-150 ${
                    explorerExpanded ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {explorerExpanded && (
                <div className="mt-0.5 ml-6 pl-3 border-l border-[var(--kimi-border-hairline)] space-y-0.5">
                  <button
                    type="button"
                    onClick={() => navigate('schedule')}
                    className={`w-full flex items-center gap-3 rounded-xl px-2.5 py-2 text-[14.5px] font-medium transition-colors cursor-pointer ${
                      activePage === 'schedule'
                        ? 'text-[var(--kimi-text-strong)] bg-[var(--kimi-surface-hover)]'
                        : 'text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)]'
                    }`}
                  >
                    <CalendarClock
                      className={`w-[17px] h-[17px] ${
                        activePage === 'schedule' ? 'text-[#268AFF]' : 'text-[var(--kimi-text-muted)]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>Schedule</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('plugins')}
                    className={`w-full flex items-center gap-3 rounded-xl px-2.5 py-2 text-[14.5px] font-medium transition-colors cursor-pointer ${
                      activePage === 'plugins'
                        ? 'text-[var(--kimi-text-strong)] bg-[var(--kimi-surface-hover)]'
                        : 'text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)]'
                    }`}
                  >
                    <Puzzle
                      className={`w-[17px] h-[17px] ${
                        activePage === 'plugins' ? 'text-[#268AFF]' : 'text-[var(--kimi-text-muted)]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>Plugins</span>
                  </button>
                </div>
              )}
            </div>

            {/* Library (replaces History) */}
            <button
              type="button"
              onClick={() => navigate('library')}
              className={`w-full flex items-center gap-3.5 rounded-xl px-2.5 py-2.5 text-[15px] font-medium transition-colors cursor-pointer ${
                activePage === 'library'
                  ? 'text-[var(--kimi-text-strong)] bg-[var(--kimi-surface-hover)]'
                  : 'text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)]'
              }`}
            >
              <span
                className={
                  activePage === 'library' ? 'text-[#268AFF]' : 'text-[var(--kimi-text-secondary)]'
                }
              >
                <Bookmark className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span>Library</span>
            </button>

            {/* Remote (replaces Integrations) */}
            <button
              type="button"
              onClick={() => navigate('remote')}
              className={`w-full flex items-center gap-3.5 rounded-xl px-2.5 py-2.5 text-[15px] font-medium transition-colors cursor-pointer ${
                activePage === 'remote'
                  ? 'text-[var(--kimi-text-strong)] bg-[var(--kimi-surface-hover)]'
                  : 'text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)]'
              }`}
            >
              <span
                className={
                  activePage === 'remote' ? 'text-[#268AFF]' : 'text-[var(--kimi-text-secondary)]'
                }
              >
                <Laptop className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span>Remote</span>
            </button>

            {/* Upgrade to Premium */}
            <button
              type="button"
              onClick={() => navigate('upgrade')}
              className={`w-full flex items-center gap-3.5 rounded-xl px-2.5 py-2.5 text-[15px] font-medium transition-colors cursor-pointer ${
                activePage === 'upgrade'
                  ? 'text-[var(--kimi-text-strong)] bg-[var(--kimi-surface-hover)]'
                  : 'text-[#268AFF] hover:bg-[#268AFF]/10'
              }`}
            >
              <span className="text-[#268AFF]">
                <Crown className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span>Upgrade to Premium</span>
            </button>
          </nav>

          {/* Collapsible Project Section */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-2">
              <button
                type="button"
                onClick={() => setProjectsExpanded((v) => !v)}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--kimi-text-muted)] hover:text-[var(--kimi-text-primary)] cursor-pointer"
              >
                <span>Project</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    projectsExpanded ? '' : '-rotate-90'
                  }`}
                  aria-hidden="true"
                />
              </button>
              {projects.length > 0 && (
                <button
                  type="button"
                  onClick={() => navigate('projects')}
                  className="text-[11px] text-[var(--kimi-text-muted)] hover:text-[var(--kimi-text-primary)] cursor-pointer"
                >
                  All ({projects.length})
                </button>
              )}
            </div>

            {projectsExpanded && (
              <div className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    setCreateProjectOpen(true);
                  }}
                  className="w-full flex items-center gap-3.5 rounded-xl px-2.5 py-2.5 text-[15px] font-medium text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)] cursor-pointer"
                >
                  <FolderPlus
                    className="w-[18px] h-[18px] text-[var(--kimi-text-secondary)]"
                    aria-hidden="true"
                  />
                  <span>New project</span>
                </button>

                {projects.slice(0, 4).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openProject(p.id)}
                    className="w-full flex items-center gap-3.5 rounded-xl px-2.5 py-2 text-[14.5px] text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)] hover:bg-[var(--kimi-surface-subtle)] cursor-pointer"
                  >
                    <FolderKanban
                      className="w-[17px] h-[17px] text-[var(--kimi-text-muted)] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{p.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Chat History Section */}
          <div className="space-y-1.5 pb-4">
            <div className="flex items-center justify-between px-2">
              <span className="text-[13px] font-medium text-[var(--kimi-text-muted)]">
                Chat history
              </span>
              <button
                type="button"
                onClick={() => navigate('chats')}
                className="text-[11px] text-[var(--kimi-text-muted)] hover:text-[var(--kimi-text-primary)] cursor-pointer"
              >
                All
              </button>
            </div>

            {chats.length === 0 ? (
              <p className="px-2 py-2 text-xs text-[var(--kimi-text-muted)]">
                No conversations yet.
              </p>
            ) : (
              <div className="space-y-0.5">
                {chats.slice(0, 12).map((c) => {
                  const isActive = activePage === 'chat' && activeChatId === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => openChat(c.id)}
                      className={`w-full flex items-center justify-between gap-2 text-left rounded-xl px-2.5 py-2.5 text-[15px] transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[var(--kimi-surface-hover)] text-[var(--kimi-text-strong)] font-medium'
                          : 'text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)]'
                      }`}
                    >
                      <span className="truncate">{c.title}</span>
                      {c.pinned && <Pin className="w-3.5 h-3.5 text-[#268AFF] shrink-0" aria-label="Pinned" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Floating Search & Utility Bar */}
        <div className="pt-3 flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              setSearchOpen(true);
            }}
            aria-label="Search workspace"
            className="flex-1 h-11 rounded-full kimi-glass px-4 flex items-center gap-2.5 text-sm text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-primary)] transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Search</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('settings')}
            aria-label="Settings"
            className={`w-11 h-11 rounded-full kimi-glass flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
              activePage === 'settings'
                ? 'text-[#268AFF]'
                : 'text-[var(--kimi-text-primary)] hover:text-[var(--kimi-text-strong)]'
            }`}
          >
            <Settings className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => navigate('help')}
            aria-label="Help and Support"
            className={`w-11 h-11 rounded-full kimi-glass flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
              activePage === 'help'
                ? 'text-[#268AFF]'
                : 'text-[var(--kimi-text-primary)] hover:text-[var(--kimi-text-strong)]'
            }`}
          >
            <HelpCircle className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>
      </aside>
    </div>
  );
};

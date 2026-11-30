import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Box,
  CalendarClock,
  ChevronDown,
  Compass,
  Crown,
  FolderKanban,
  FolderPlus,
  HelpCircle,
  Home,
  Laptop,
  Paperclip,
  Pin,
  Plus,
  Presentation,
  Puzzle,
  Settings,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { WorkspacePage } from '../../types/app';
import { AIOrb } from '../ai/AIOrb';
import { PWAInstallButton } from '../ui/PWAInstallButton';

interface NavEntry {
  id: WorkspacePage;
  label: string;
  icon: React.ReactNode;
}

const STUDIO_NAV: NavEntry[] = [
  { id: 'projects', label: 'Projects', icon: <FolderKanban className="w-4 h-4" /> },
  { id: '3d-make', label: '3D Make', icon: <Box className="w-4 h-4" /> },
  { id: 'slides', label: 'Slides', icon: <Presentation className="w-4 h-4" /> },
  { id: 'files', label: 'Files', icon: <Paperclip className="w-4 h-4" /> },
];

export const DesktopSidebar: React.FC = () => {
  const {
    activePage,
    navigate,
    isSidebarCollapsed,
    toggleSidebar,
    startNewChat,
    setCreateProjectOpen,
    chats,
    activeChatId,
    openChat,
    user,
  } = useApp();

  const collapsed = isSidebarCollapsed;
  const [explorerExpanded, setExplorerExpanded] = useState(
    activePage === 'schedule' || activePage === 'plugins'
  );

  useEffect(() => {
    if (activePage === 'schedule' || activePage === 'plugins') {
      setExplorerExpanded(true);
    }
  }, [activePage]);

  const explorerChildActive = activePage === 'schedule' || activePage === 'plugins';

  const renderLinkButton = (item: NavEntry, isActive: boolean) => (
    <button
      key={item.id}
      type="button"
      onClick={() => navigate(item.id)}
      title={collapsed ? item.label : undefined}
      aria-label={item.label}
      aria-current={isActive ? 'page' : undefined}
      className={`w-full flex items-center gap-3 rounded-xl text-[13.5px] font-medium transition-colors cursor-pointer ${
        collapsed ? 'justify-center h-10 px-0' : 'px-3 py-2'
      } ${
        isActive
          ? 'bg-[#268AFF]/15 text-[var(--kimi-text-strong)] border border-[#268AFF]/35'
          : 'text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)] border border-transparent'
      }`}
    >
      <span className={isActive ? 'text-[#268AFF]' : 'text-current'}>{item.icon}</span>
      {!collapsed && <span className="truncate">{item.label}</span>}
    </button>
  );

  return (
    <aside
      aria-label="Desktop workspace navigation"
      className={`kimi-sidebar-surface flex flex-col justify-between h-full shrink-0 transition-all duration-200 select-none ${
        collapsed ? 'w-[72px]' : 'w-[250px]'
      }`}
    >
      {/* Top Section */}
      <div className="flex flex-col min-h-0 flex-1">
        {/* Brand Header */}
        <div
          className={`flex items-center gap-3 px-4 pt-4 pb-3 ${
            collapsed ? 'justify-center px-2' : ''
          }`}
        >
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none cursor-pointer"
            aria-label="Kimi AI Home"
          >
            <AIOrb size={24} />
            {!collapsed && (
              <span className="text-[15px] font-semibold tracking-tight text-[var(--kimi-text-primary)] whitespace-nowrap">
                Kimi AI
              </span>
            )}
          </button>
        </div>

        {/* Primary Action Buttons: New Chat & New Project */}
        <div className={`px-3 space-y-2 pb-3 ${collapsed ? 'px-2' : ''}`}>
          <button
            type="button"
            onClick={() => startNewChat(null)}
            aria-label="New Chat"
            className={`w-full flex items-center gap-2.5 rounded-xl kimi-glass-soft text-sm font-medium text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors cursor-pointer ${
              collapsed ? 'justify-center h-10 px-0' : 'px-3 py-2.5'
            }`}
          >
            <Plus className="w-4 h-4 text-[#268AFF] shrink-0" aria-hidden="true" />
            {!collapsed && <span className="truncate">New Chat</span>}
          </button>

          <button
            type="button"
            onClick={() => setCreateProjectOpen(true)}
            aria-label="New Project"
            className={`w-full flex items-center gap-2.5 rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-hairline)] text-sm font-medium text-[var(--kimi-text-secondary)] hover:bg-[var(--kimi-surface-hover)] hover:text-[var(--kimi-text-strong)] transition-colors cursor-pointer ${
              collapsed ? 'justify-center h-10 px-0' : 'px-3 py-2'
            }`}
          >
            <FolderPlus className="w-4 h-4 text-[var(--kimi-text-secondary)] shrink-0" aria-hidden="true" />
            {!collapsed && <span className="truncate">New Project</span>}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="px-2.5 space-y-0.5" aria-label="Main sections">
          {renderLinkButton(
            { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
            activePage === 'home'
          )}

          {/* Explorer expandable dropdown (Schedule & Plugins) */}
          <div>
            <button
              type="button"
              onClick={() => {
                if (collapsed) {
                  toggleSidebar();
                  setExplorerExpanded(true);
                } else {
                  setExplorerExpanded((v) => !v);
                }
              }}
              title={collapsed ? 'Explorer' : undefined}
              aria-label="Explorer"
              aria-expanded={collapsed ? undefined : explorerExpanded}
              className={`w-full flex items-center justify-between gap-3 rounded-xl text-[13.5px] font-medium transition-colors cursor-pointer ${
                collapsed ? 'justify-center h-10 px-0' : 'px-3 py-2'
              } ${
                explorerChildActive
                  ? 'bg-[#268AFF]/15 text-[var(--kimi-text-strong)] border border-[#268AFF]/35'
                  : 'text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)] border border-transparent'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className={explorerChildActive ? 'text-[#268AFF]' : 'text-current'}>
                  <Compass className="w-4 h-4" aria-hidden="true" />
                </span>
                {!collapsed && <span className="truncate">Explorer</span>}
              </span>
              {!collapsed && (
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[var(--kimi-text-muted)] transition-transform duration-150 ${
                    explorerExpanded ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              )}
            </button>

            {!collapsed && explorerExpanded && (
              <div className="mt-0.5 ml-5 pl-2.5 border-l border-[var(--kimi-border-hairline)] space-y-0.5">
                <button
                  type="button"
                  onClick={() => navigate('schedule')}
                  aria-current={activePage === 'schedule' ? 'page' : undefined}
                  className={`w-full flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                    activePage === 'schedule'
                      ? 'bg-[var(--kimi-surface-hover)] text-[var(--kimi-text-strong)]'
                      : 'text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)]'
                  }`}
                >
                  <CalendarClock
                    className={`w-3.5 h-3.5 ${
                      activePage === 'schedule' ? 'text-[#268AFF]' : 'text-current'
                    }`}
                    aria-hidden="true"
                  />
                  <span>Schedule</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('plugins')}
                  aria-current={activePage === 'plugins' ? 'page' : undefined}
                  className={`w-full flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                    activePage === 'plugins'
                      ? 'bg-[var(--kimi-surface-hover)] text-[var(--kimi-text-strong)]'
                      : 'text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)]'
                  }`}
                >
                  <Puzzle
                    className={`w-3.5 h-3.5 ${
                      activePage === 'plugins' ? 'text-[#268AFF]' : 'text-current'
                    }`}
                    aria-hidden="true"
                  />
                  <span>Plugins</span>
                </button>
              </div>
            )}
          </div>

          {renderLinkButton(
            { id: 'library', label: 'Library', icon: <Bookmark className="w-4 h-4" /> },
            activePage === 'library'
          )}
          {renderLinkButton(
            { id: 'remote', label: 'Remote', icon: <Laptop className="w-4 h-4" /> },
            activePage === 'remote'
          )}

          {STUDIO_NAV.map((item) => {
            const isActive =
              activePage === item.id ||
              (item.id === 'projects' && activePage === 'project-detail');
            return renderLinkButton(item, isActive);
          })}
        </nav>

        {/* Recent Chats Quick List */}
        {!collapsed && chats.length > 0 && (
          <div className="mt-4 px-3 flex-1 min-h-0 flex flex-col">
            <div className="px-1 pb-1.5 text-[11px] font-medium text-[var(--kimi-text-muted)]">
              Recent Conversations
            </div>
            <div className="flex-1 overflow-y-auto space-y-0.5 pr-1">
              {chats.slice(0, 8).map((c) => {
                const isSelected = activePage === 'chat' && activeChatId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => openChat(c.id)}
                    className={`w-full flex items-center justify-between gap-2 text-left rounded-lg px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--kimi-surface-hover)] text-[var(--kimi-text-strong)] font-medium'
                        : 'text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)]'
                    }`}
                  >
                    <span className="truncate">{c.title}</span>
                    {c.pinned && <Pin className="w-3 h-3 text-[#268AFF] shrink-0" aria-label="Pinned" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Section */}
      <div className={`border-t border-[var(--kimi-border-hairline)] p-2.5 space-y-1 ${collapsed ? 'px-2' : ''}`}>
        {!collapsed && (
          <div className="pb-1 flex justify-center">
            <PWAInstallButton compact />
          </div>
        )}

        <button
          type="button"
          onClick={() => navigate('upgrade')}
          title={collapsed ? 'Upgrade to Premium' : undefined}
          aria-label="Upgrade to Premium"
          className={`w-full flex items-center gap-2.5 rounded-xl border border-[#268AFF]/30 bg-[#268AFF]/10 text-xs font-medium text-[#268AFF] hover:bg-[#268AFF]/18 transition-colors cursor-pointer ${
            collapsed ? 'justify-center h-9 px-0' : 'px-3 py-2'
          }`}
        >
          <Crown className="w-4 h-4 shrink-0" aria-hidden="true" />
          {!collapsed && <span className="truncate">Upgrade to Premium</span>}
        </button>

        <button
          type="button"
          onClick={() => navigate('settings')}
          title={collapsed ? 'Settings' : undefined}
          aria-label="Settings"
          className={`w-full flex items-center gap-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
            collapsed ? 'justify-center h-9 px-0' : 'px-3 py-2'
          } ${
            activePage === 'settings'
              ? 'bg-[var(--kimi-surface-hover)] text-[var(--kimi-text-strong)]'
              : 'text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)]'
          }`}
        >
          <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
          {!collapsed && <span className="truncate">Settings</span>}
        </button>

        <button
          type="button"
          onClick={() => navigate('help')}
          title={collapsed ? 'Help and Support' : undefined}
          aria-label="Help and Support"
          className={`w-full flex items-center gap-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
            collapsed ? 'justify-center h-9 px-0' : 'px-3 py-2'
          } ${
            activePage === 'help'
              ? 'bg-[var(--kimi-surface-hover)] text-[var(--kimi-text-strong)]'
              : 'text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)]'
          }`}
        >
          <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          {!collapsed && <span className="truncate">Help & Support</span>}
        </button>

        <button
          type="button"
          onClick={() => navigate('profile')}
          title={collapsed ? user.name : undefined}
          aria-label="User Profile"
          className={`w-full flex items-center gap-2.5 rounded-xl transition-colors cursor-pointer ${
            collapsed ? 'justify-center h-10 px-0' : 'px-2.5 py-2'
          } ${
            activePage === 'profile'
              ? 'bg-[var(--kimi-surface-hover)]'
              : 'hover:bg-[var(--kimi-surface-subtle)]'
          }`}
        >
          <span className="w-7 h-7 rounded-full bg-[#268AFF]/25 border border-[#268AFF]/40 flex items-center justify-center text-[11px] font-semibold text-[#268AFF] dark:text-[#7CC0FF] shrink-0">
            {user.avatarInitials}
          </span>
          {!collapsed && (
            <div className="min-w-0 text-left">
              <p className="text-xs font-medium text-[var(--kimi-text-primary)] truncate">{user.name}</p>
              <p className="text-[11px] text-[var(--kimi-text-muted)] truncate">{user.subscriptionPlan} Plan</p>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};

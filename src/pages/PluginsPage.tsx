import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Heart,
  Lock,
  Plus,
  Search,
  Share2,
  Terminal,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface PluginCatalogItem {
  id: string;
  name: string;
  description: string;
  section: 'installed' | 'popular' | 'noteworthy';
  requiresExternalAuth?: boolean;
  locked?: boolean;
  routeTarget?: 'remote' | '3d-make' | 'slides' | 'schedule';
  iconBg: string;
}

const PLUGIN_CATALOG: PluginCatalogItem[] = [
  {
    id: 'kimi-workspace-core',
    name: 'Chatbot Workspace Core',
    description: 'Persistent threads, files, 3D Make & Slides tools',
    section: 'installed',
    iconBg: 'bg-[#0F766E]',
  },
  {
    id: 'gmail',
    name: 'Gmail',
    description: 'Read and manage Gmail',
    section: 'popular',
    requiresExternalAuth: true,
    iconBg: 'bg-[#18181B]',
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Drive, Docs, Sheets or Slides',
    section: 'popular',
    requiresExternalAuth: true,
    locked: true,
    iconBg: 'bg-[#18181B]',
  },
  {
    id: 'remote-desktop-command',
    name: 'Remote Desktop Command',
    description: 'Use your computer from chat',
    section: 'popular',
    routeTarget: 'remote',
    iconBg: 'bg-[#18181B]',
  },
  {
    id: 'health',
    name: 'Health',
    description: 'Explore your health data',
    section: 'popular',
    requiresExternalAuth: true,
    iconBg: 'bg-[#EF4444]',
  },
  {
    id: 'scheduled-automations',
    name: 'Scheduled Automations',
    description: 'Run recurring briefings and routines',
    section: 'noteworthy',
    routeTarget: 'schedule',
    iconBg: 'bg-[#268AFF]',
  },
  {
    id: '3d-studio-bridge',
    name: '3D Geometry Studio',
    description: 'Procedural Three.js blueprints & OBJ export',
    section: 'noteworthy',
    routeTarget: '3d-make',
    iconBg: 'bg-[#4F46E5]',
  },
];

export const PluginsPage: React.FC = () => {
  const { extras, togglePlugin, navigate, showToast } = useApp();
  const [query, setQuery] = useState('');
  const [installedOpen, setInstalledOpen] = useState(true);
  const [popularOpen, setPopularOpen] = useState(true);
  const [noteworthyOpen, setNoteworthyOpen] = useState(true);
  const [activePlugin, setActivePlugin] = useState<PluginCatalogItem | null>(null);

  const installedSet = useMemo(
    () => new Set(extras.installedPluginIds),
    [extras.installedPluginIds]
  );

  const q = query.trim().toLowerCase();

  const installedPlugins = useMemo(
    () =>
      PLUGIN_CATALOG.filter(
        (p) =>
          installedSet.has(p.id) &&
          (!q ||
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q))
      ),
    [installedSet, q]
  );

  const popularPlugins = useMemo(
    () =>
      PLUGIN_CATALOG.filter(
        (p) =>
          p.section === 'popular' &&
          (!q ||
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q))
      ),
    [q]
  );

  const noteworthyPlugins = useMemo(
    () =>
      PLUGIN_CATALOG.filter(
        (p) =>
          p.section === 'noteworthy' &&
          (!q ||
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q))
      ),
    [q]
  );

  const handlePluginAction = async (plugin: PluginCatalogItem) => {
    if (plugin.routeTarget === 'remote') {
      navigate('remote');
      return;
    }
    if (plugin.requiresExternalAuth) {
      setActivePlugin(plugin);
      return;
    }
    const added = await togglePlugin(plugin.id);
    showToast(added ? `${plugin.name} installed` : `${plugin.name} removed`);
  };

  const renderBadge = (plugin: PluginCatalogItem) => {
    if (plugin.id === 'gmail') {
      return (
        <span className="w-11 h-11 rounded-2xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] flex items-center justify-center shrink-0">
          <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
            <path fill="#EA4335" d="M3 6.5V18a1.5 1.5 0 0 0 1.5 1.5H7V11l5 3.7L17 11v8.5h2.5A1.5 1.5 0 0 0 21 18V6.5a1.5 1.5 0 0 0-2.4-1.2L12 10.3 5.4 5.3A1.5 1.5 0 0 0 3 6.5Z" />
            <path fill="#4285F4" d="M3 6.5V18a1.5 1.5 0 0 0 1.5 1.5H7V11L3 7.9Z" />
            <path fill="#34A853" d="M17 11v8.5h2.5A1.5 1.5 0 0 0 21 18V7.9Z" />
            <path fill="#FBBC05" d="M12 10.3 17 11l4-3.1V6.5a1.5 1.5 0 0 0-2.4-1.2Z" />
          </svg>
        </span>
      );
    }
    if (plugin.id === 'google-drive') {
      return (
        <span className="w-11 h-11 rounded-2xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] flex items-center justify-center shrink-0">
          <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
            <path fill="#0066DA" d="M8.5 4.5 3 14l3.2 5.5L11.7 10z" />
            <path fill="#00AC47" d="M15.5 4.5h-7L14 14h7z" />
            <path fill="#EA4335" d="M6.2 19.5h11.6L21 14H9.4z" />
          </svg>
        </span>
      );
    }
    if (plugin.id === 'remote-desktop-command') {
      return (
        <span className="w-11 h-11 rounded-2xl bg-[#111216] border border-white/25 flex items-center justify-center text-white font-bold text-sm tracking-tight shrink-0">
          DC
        </span>
      );
    }
    if (plugin.id === 'health') {
      return (
        <span className="w-11 h-11 rounded-2xl bg-[#E11D48] flex items-center justify-center text-white shrink-0">
          <Heart className="w-5 h-5 fill-current" aria-hidden="true" />
        </span>
      );
    }
    if (plugin.id === 'kimi-workspace-core') {
      return (
        <span className="w-12 h-12 rounded-2xl bg-[#0F766E] flex items-center justify-center text-white shrink-0">
          <Share2 className="w-6 h-6" aria-hidden="true" />
        </span>
      );
    }
    return (
      <span
        className={`w-11 h-11 rounded-2xl ${plugin.iconBg} flex items-center justify-center text-white shrink-0`}
      >
        <Terminal className="w-5 h-5" aria-hidden="true" />
      </span>
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0 px-4 sm:px-6 lg:px-8 pt-2 pb-safe">
      <div className="flex-1 min-h-0 overflow-y-auto w-full max-w-3xl mx-auto space-y-6 pb-4">
        {/* Installed Section */}
        <section aria-label="Installed plugins" className="space-y-3">
          <button
            type="button"
            onClick={() => setInstalledOpen((v) => !v)}
            className="inline-flex items-center gap-1 text-[15px] font-semibold text-[var(--kimi-text-strong)] cursor-pointer"
          >
            <span>Installed</span>
            <ChevronRight
              className={`w-4 h-4 text-[var(--kimi-text-secondary)] transition-transform ${
                installedOpen ? 'rotate-90' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {installedOpen && (
            <div className="flex flex-wrap items-center gap-3">
              {installedPlugins.length === 0 ? (
                <p className="text-xs text-[var(--kimi-text-muted)]">
                  No installed plugins match your filter.
                </p>
              ) : (
                installedPlugins.map((plugin) => (
                  <button
                    key={plugin.id}
                    type="button"
                    onClick={() => setActivePlugin(plugin)}
                    title={plugin.name}
                    aria-label={plugin.name}
                    className="group flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    {renderBadge(plugin)}
                  </button>
                ))
              )}
            </div>
          )}
        </section>

        {/* Popular Section (exact match to Screenshot 2) */}
        <section aria-label="Popular plugins" className="space-y-2.5">
          <button
            type="button"
            onClick={() => setPopularOpen((v) => !v)}
            className="inline-flex items-center gap-1 text-[15px] font-semibold text-[var(--kimi-text-strong)] cursor-pointer"
          >
            <span>Popular</span>
            <ChevronRight
              className={`w-4 h-4 text-[var(--kimi-text-secondary)] transition-transform ${
                popularOpen ? 'rotate-90' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {popularOpen && (
            <div className="space-y-1">
              {popularPlugins.map((plugin) => {
                const isInstalled = installedSet.has(plugin.id);
                return (
                  <div
                    key={plugin.id}
                    className="flex items-center justify-between gap-3 rounded-2xl px-2 py-2.5 hover:bg-[var(--kimi-surface-subtle)] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setActivePlugin(plugin)}
                      className="flex items-center gap-3.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      {renderBadge(plugin)}
                      <div className="min-w-0">
                        <p className="text-[15px] font-medium text-[var(--kimi-text-strong)] truncate">
                          {plugin.name}
                        </p>
                        <p className="text-xs sm:text-[13px] text-[var(--kimi-text-secondary)] truncate mt-0.5">
                          {plugin.description}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handlePluginAction(plugin)}
                      aria-label={
                        plugin.locked
                          ? `${plugin.name} requires authentication`
                          : isInstalled
                            ? `${plugin.name} connected`
                            : `Add ${plugin.name}`
                      }
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] shrink-0 cursor-pointer"
                    >
                      {plugin.locked ? (
                        <Lock className="w-4 h-4 text-[var(--kimi-text-secondary)]" aria-hidden="true" />
                      ) : isInstalled ? (
                        <Check className="w-4 h-4 text-[#268AFF]" aria-hidden="true" />
                      ) : (
                        <Plus className="w-5 h-5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* New & Noteworthy Section */}
        <section aria-label="New and noteworthy plugins" className="space-y-2.5">
          <button
            type="button"
            onClick={() => setNoteworthyOpen((v) => !v)}
            className="inline-flex items-center gap-1 text-[15px] font-semibold text-[var(--kimi-text-strong)] cursor-pointer"
          >
            <span>New &amp; Noteworthy</span>
            <ChevronRight
              className={`w-4 h-4 text-[var(--kimi-text-secondary)] transition-transform ${
                noteworthyOpen ? 'rotate-90' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {noteworthyOpen && (
            <div className="space-y-1">
              {noteworthyPlugins.map((plugin) => {
                const isInstalled = installedSet.has(plugin.id);
                return (
                  <div
                    key={plugin.id}
                    className="flex items-center justify-between gap-3 rounded-2xl px-2 py-2.5 hover:bg-[var(--kimi-surface-subtle)] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        plugin.routeTarget ? navigate(plugin.routeTarget) : setActivePlugin(plugin)
                      }
                      className="flex items-center gap-3.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      {renderBadge(plugin)}
                      <div className="min-w-0">
                        <p className="text-[15px] font-medium text-[var(--kimi-text-strong)] truncate">
                          {plugin.name}
                        </p>
                        <p className="text-xs sm:text-[13px] text-[var(--kimi-text-secondary)] truncate mt-0.5">
                          {plugin.description}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handlePluginAction(plugin)}
                      aria-label={isInstalled ? `Uninstall ${plugin.name}` : `Install ${plugin.name}`}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] shrink-0 cursor-pointer"
                    >
                      {isInstalled ? (
                        <Check className="w-4 h-4 text-[#268AFF]" aria-hidden="true" />
                      ) : (
                        <Plus className="w-5 h-5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Bottom Floating Search Plugins Bar (matches Screenshot 2) */}
      <div className="w-full max-w-3xl mx-auto pt-3 pb-2 shrink-0">
        <div className="kimi-glass rounded-full px-4 py-3 flex items-center gap-3">
          <Search className="w-5 h-5 text-[var(--kimi-text-secondary)] shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search plugins"
            aria-label="Search plugins"
            className="flex-1 bg-transparent text-sm text-[var(--kimi-text-primary)] placeholder:text-[var(--kimi-text-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear plugin search"
              className="text-[var(--kimi-text-muted)] hover:text-[var(--kimi-text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Honest Plugin Connection / Details Sheet */}
      {activePlugin && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePlugin.name}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl kimi-glass-panel p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {renderBadge(activePlugin)}
                <div>
                  <h3 className="text-base font-semibold text-[var(--kimi-text-strong)]">
                    {activePlugin.name}
                  </h3>
                  <p className="text-xs text-[var(--kimi-text-secondary)]">
                    {activePlugin.description}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePlugin(null)}
                aria-label="Close plugin dialog"
                className="w-8 h-8 rounded-full kimi-glass-soft flex items-center justify-center text-[var(--kimi-text-secondary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activePlugin.requiresExternalAuth ? (
              <div className="rounded-2xl kimi-glass-subcard p-4 space-y-1.5">
                <p className="text-xs font-semibold text-amber-500">
                  External authorization not configured
                </p>
                <p className="text-xs text-[var(--kimi-text-secondary)] leading-relaxed">
                  {activePlugin.name} requires an authorized OAuth / external connector token
                  before Chatbot can read or sync external data.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl kimi-glass-subcard p-4 space-y-1.5">
                <p className="text-xs font-semibold text-emerald-500">
                  {installedSet.has(activePlugin.id) ? 'Installed & active' : 'Ready to install'}
                </p>
                <p className="text-xs text-[var(--kimi-text-secondary)] leading-relaxed">
                  Runs directly inside your Chatbot workspace without third-party keys.
                </p>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActivePlugin(null)}
                className="rounded-full kimi-glass-soft px-4 py-2 text-xs font-medium text-[var(--kimi-text-primary)] cursor-pointer"
              >
                Close
              </button>
              {activePlugin.routeTarget ? (
                <button
                  type="button"
                  onClick={() => {
                    const target = activePlugin.routeTarget!;
                    setActivePlugin(null);
                    navigate(target);
                  }}
                  className="rounded-full bg-[#268AFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#3A96FF] cursor-pointer"
                >
                  Open {activePlugin.name}
                </button>
              ) : (
                !activePlugin.requiresExternalAuth && (
                  <button
                    type="button"
                    onClick={async () => {
                      const added = await togglePlugin(activePlugin.id);
                      showToast(
                        added ? `${activePlugin.name} installed` : `${activePlugin.name} removed`
                      );
                      setActivePlugin(null);
                    }}
                    className="rounded-full bg-[#268AFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#3A96FF] cursor-pointer"
                  >
                    {installedSet.has(activePlugin.id) ? 'Uninstall' : 'Install'}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

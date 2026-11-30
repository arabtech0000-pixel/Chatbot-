import React from 'react';
import { HelpCircle, Keyboard, Mail, Smartphone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GlassCard } from '../components/ui/GlassCard';
import { PWAInstallButton } from '../components/ui/PWAInstallButton';

export const HelpPage: React.FC = () => {
  const { user, aiStatus } = useApp();

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-5 h-5 text-[#268AFF]" />
          <div>
            <h2 className="text-xl font-semibold text-[var(--kimi-text-primary)]">Help & Support</h2>
            <p className="text-xs text-[var(--kimi-text-secondary)]">
              Workspace shortcuts, installation guide, and service status
            </p>
          </div>
        </div>

        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--kimi-text-primary)]">
            <Keyboard className="w-4 h-4 text-[#268AFF]" />
            <span>Keyboard Shortcuts</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[var(--kimi-text-primary)]">
            <div className="flex items-center justify-between rounded-xl bg-[var(--kimi-surface-subtle)] px-3 py-2">
              <span>Global Search</span>
              <kbd className="rounded bg-[var(--kimi-surface-hover)] px-2 py-0.5 font-mono text-[var(--kimi-text-primary)]">
                Ctrl / Cmd + K
              </kbd>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[var(--kimi-surface-subtle)] px-3 py-2">
              <span>Send Message</span>
              <kbd className="rounded bg-[var(--kimi-surface-hover)] px-2 py-0.5 font-mono text-[var(--kimi-text-primary)]">
                Enter
              </kbd>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[var(--kimi-surface-subtle)] px-3 py-2">
              <span>New Line in Composer</span>
              <kbd className="rounded bg-[var(--kimi-surface-hover)] px-2 py-0.5 font-mono text-[var(--kimi-text-primary)]">
                Shift + Enter
              </kbd>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[var(--kimi-surface-subtle)] px-3 py-2">
              <span>Close Modal / Menu</span>
              <kbd className="rounded bg-[var(--kimi-surface-hover)] px-2 py-0.5 font-mono text-[var(--kimi-text-primary)]">
                Esc
              </kbd>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--kimi-text-primary)]">
              <Smartphone className="w-4 h-4 text-[#268AFF]" />
              <span>Install as Mobile or Desktop App</span>
            </div>
            <PWAInstallButton compact />
          </div>
          <p className="text-xs text-[var(--kimi-text-secondary)] leading-relaxed">
            Chatbot runs as a Progressive Web App with offline shell caching. On Chrome or Edge,
            click Install App or use your browser address bar install icon. On iOS Safari, tap
            Share and choose Add to Home Screen.
          </p>
        </GlassCard>

        <GlassCard className="p-5 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--kimi-text-primary)]">
            <Mail className="w-4 h-4 text-[#268AFF]" />
            <span>Service & Support Contact</span>
          </div>
          <p className="text-xs text-[var(--kimi-text-secondary)] leading-relaxed">
            AI Engine Status:{' '}
            <span className={aiStatus.connected ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-300'}>
              {aiStatus.connected
                ? 'Connected to server-side Gemini API'
                : 'Not configured — add GEMINI_API_KEY in Settings > Secrets'}
            </span>
          </p>
          <p className="text-xs text-[var(--kimi-text-secondary)]">
            Workspace Account: {user.email}
          </p>
        </GlassCard>
      </div>
    </div>
  );
};

import React from 'react';
import {
  Box,
  Cpu,
  FolderOpen,
  Mic,
  Plug,
  Presentation,
  Smartphone,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GlassCard } from '../components/ui/GlassCard';
import { PWAInstallButton } from '../components/ui/PWAInstallButton';

export const IntegrationsPage: React.FC = () => {
  const { aiStatus, navigate, setVoiceOpen, startNewChat } = useApp();

  const speechAvailable =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
    );
  const synthesisAvailable =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const cards = [
    {
      title: 'Gemini AI Server Engine',
      description:
        'Server-proxied streaming chat, reasoning effort modes, and multimodal document analysis.',
      status: aiStatus.connected ? 'Connected' : 'API Key Required',
      ok: aiStatus.connected,
      icon: <Cpu className="w-5 h-5 text-[#268AFF]" />,
      actionLabel: 'Open Chat',
      onAction: () => startNewChat(null),
    },
    {
      title: 'Speech-to-Speech & Learning Mode',
      description:
        'Interactive conversational voice loop with spoken synthesis and guided learning prompts.',
      status:
        speechAvailable && synthesisAvailable
          ? 'Mic & Speech Ready'
          : synthesisAvailable
            ? 'Speech Output Ready (Type Fallback)'
            : 'Browser Text Fallback',
      ok: speechAvailable || synthesisAvailable,
      icon: <Mic className="w-5 h-5 text-[#268AFF]" />,
      actionLabel: 'Launch Voice Mode',
      onAction: () => setVoiceOpen(true),
    },
    {
      title: '3D Make Three.js Studio',
      description:
        'Generate procedural 3D PBR blueprints with interactive orbit inspection and OBJ/PNG export.',
      status: aiStatus.connected ? 'Connected' : 'API Key Required',
      ok: aiStatus.connected,
      icon: <Box className="w-5 h-5 text-[#268AFF]" />,
      actionLabel: 'Open 3D Make',
      onAction: () => navigate('3d-make'),
    },
    {
      title: 'Slides Presentation Studio',
      description:
        'Build structured multi-slide decks with speaker notes, inline editing, and Markdown export.',
      status: aiStatus.connected ? 'Connected' : 'API Key Required',
      ok: aiStatus.connected,
      icon: <Presentation className="w-5 h-5 text-[#268AFF]" />,
      actionLabel: 'Open Slides',
      onAction: () => navigate('slides'),
    },
    {
      title: 'Workspace File Store',
      description:
        'Persistent server and offline cache storage for code files, JSON tokens, images, and PDFs.',
      status: 'Active',
      ok: true,
      icon: <FolderOpen className="w-5 h-5 text-[#268AFF]" />,
      actionLabel: 'Browse Files',
      onAction: () => navigate('files'),
    },
    {
      title: 'Installable PWA & Desktop Shell',
      description:
        'Offline service-worker shell prepared for mobile Capacitor and desktop Tauri packaging.',
      status: 'Configured',
      ok: true,
      icon: <Smartphone className="w-5 h-5 text-[#268AFF]" />,
      actionLabel: 'Setup Guide',
      onAction: () => navigate('help'),
    },
  ];

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Plug className="w-5 h-5 text-[#268AFF]" />
            <div>
              <h2 className="text-xl font-semibold text-[var(--kimi-text-primary)]">
                Integrations
              </h2>
              <p className="text-xs text-[var(--kimi-text-secondary)]">
                Connected AI engines, browser voice APIs, studio modules, and packaging status
              </p>
            </div>
          </div>
          <PWAInstallButton compact />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((item) => (
            <GlassCard key={item.title} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  {item.icon}
                  <span
                    className={`text-[11px] font-medium ${
                      item.ok
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600 dark:text-amber-300'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-[var(--kimi-text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs text-[var(--kimi-text-secondary)] leading-relaxed">
                  {item.description}
                </p>
              </div>

              <button
                type="button"
                onClick={item.onAction}
                className="w-full rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] py-2 text-xs font-medium text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors cursor-pointer"
              >
                {item.actionLabel}
              </button>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
};

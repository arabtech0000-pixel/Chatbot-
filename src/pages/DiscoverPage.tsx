import React from 'react';
import {
  Box,
  Compass,
  Cpu,
  FileSearch,
  FolderKanban,
  Globe,
  Mic,
  Presentation,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GlassCard } from '../components/ui/GlassCard';

export const DiscoverPage: React.FC = () => {
  const { aiStatus, navigate, startNewChat, setVoiceOpen, setCreateProjectOpen } = useApp();

  const capabilities = [
    {
      title: 'K2.8 Preview High Conversations',
      description: 'Multi-turn reasoning, coding, tables, and structured analysis.',
      status: aiStatus.connected ? 'Available' : 'Requires GEMINI_API_KEY',
      available: aiStatus.connected,
      icon: <Cpu className="w-5 h-5 text-[#268AFF]" />,
      action: () => startNewChat(null),
      cta: 'Open Chat',
    },
    {
      title: 'Document, Image & PDF Understanding',
      description: 'Attach images, source code, JSON, Markdown, or PDFs directly in the composer.',
      status: aiStatus.connected ? 'Available' : 'Requires GEMINI_API_KEY',
      available: aiStatus.connected,
      icon: <FileSearch className="w-5 h-5 text-[#268AFF]" />,
      action: () => navigate('files'),
      cta: 'Open Files',
    },
    {
      title: 'Web Research Grounding',
      description: 'Use K2.8 Web Research in the model selector for grounded up-to-date answers.',
      status: aiStatus.connected ? 'Available' : 'Requires GEMINI_API_KEY',
      available: aiStatus.connected,
      icon: <Globe className="w-5 h-5 text-[#268AFF]" />,
      action: () => startNewChat(null),
      cta: 'Try Research',
    },
    {
      title: '3D Make Studio',
      description: 'Generate multi-part procedural 3D scenes with Three.js PBR preview and OBJ export.',
      status: aiStatus.connected ? 'Available' : 'Requires GEMINI_API_KEY',
      available: aiStatus.connected,
      icon: <Box className="w-5 h-5 text-[#268AFF]" />,
      action: () => navigate('3d-make'),
      cta: 'Launch 3D Make',
    },
    {
      title: 'Slides Generator',
      description: 'Create editable presentation decks with speaker notes and Markdown export.',
      status: aiStatus.connected ? 'Available' : 'Requires GEMINI_API_KEY',
      available: aiStatus.connected,
      icon: <Presentation className="w-5 h-5 text-[#268AFF]" />,
      action: () => navigate('slides'),
      cta: 'Create Slides',
    },
    {
      title: 'Project Workspaces',
      description: 'Organize dedicated conversations with persistent project instructions.',
      status: 'Available',
      available: true,
      icon: <FolderKanban className="w-5 h-5 text-[#268AFF]" />,
      action: () => setCreateProjectOpen(true),
      cta: 'New Project',
    },
    {
      title: 'Speech-to-Speech & Learning Mode',
      description: 'Interactive hands-free voice tutoring and natural spoken back-and-forth.',
      status: 'Voice Ready',
      available: true,
      icon: <Mic className="w-5 h-5 text-[#268AFF]" />,
      action: () => setVoiceOpen(true),
      cta: 'Start Voice',
    },
  ];

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Compass className="w-5 h-5 text-[#268AFF]" />
          <div>
            <h2 className="text-xl font-semibold text-[var(--kimi-text-primary)]">Explorer</h2>
            <p className="text-xs text-[var(--kimi-text-secondary)]">
              Connected AI tools and supported workspace capabilities
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {capabilities.map((cap) => (
            <GlassCard key={cap.title} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  {cap.icon}
                  <span
                    className={`text-[11px] font-medium ${
                      cap.available
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600 dark:text-amber-300'
                    }`}
                  >
                    {cap.status}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-[var(--kimi-text-primary)]">
                  {cap.title}
                </h3>
                <p className="mt-1.5 text-xs text-[var(--kimi-text-secondary)] leading-relaxed">
                  {cap.description}
                </p>
              </div>

              <button
                type="button"
                onClick={cap.action}
                className="w-full rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] py-2 text-xs font-medium text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors cursor-pointer"
              >
                {cap.cta}
              </button>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
};

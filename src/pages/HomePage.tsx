import React from 'react';
import { Box, FolderPlus, Presentation } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useViewportTier } from '../hooks/useViewportTier';
import { AIOrb } from '../components/ai/AIOrb';
import { FeatureShortcut } from '../components/ai/FeatureShortcut';
import { MessageComposer } from '../components/ai/MessageComposer';

export const HomePage: React.FC = () => {
  const { user, navigate, setCreateProjectOpen } = useApp();
  const { isMobile, isDesktop } = useViewportTier();

  const greetingText = `Hi, ${user.name}, what would you like to do with Chatbot today?`;

  return (
    <div className="flex-1 min-h-0 flex flex-col justify-between px-4 sm:px-6 lg:px-10 overflow-y-auto">
      {/* Upper-Middle Centered Identity & Greeting */}
      <div className="flex-1 flex flex-col items-center justify-center text-center py-4 sm:py-10 min-h-[132px] sm:min-h-[210px]">
        <AIOrb size={isMobile ? 74 : 88} />

        <h2
          className="mt-3 sm:mt-4 max-w-[330px] sm:max-w-[520px] text-[clamp(1.18rem,4.5vw,1.5rem)] font-normal leading-[1.35] tracking-[-0.01em] text-[var(--kimi-text-primary)]"
          style={{ textWrap: 'balance' }}
        >
          {greetingText}
        </h2>
      </div>

      {/* Lower Section: Feature Shortcuts + Floating Message Composer */}
      <div className="w-full max-w-[820px] mx-auto pb-safe-bar sm:pb-7 space-y-3 sm:space-y-4 shrink-0">
        {isDesktop ? (
          <div className="grid grid-cols-3 gap-3 max-w-[760px] mx-auto">
            <FeatureShortcut
              variant="card"
              icon={<FolderPlus className="w-4 h-4" aria-hidden="true" />}
              label="New Project"
              description="Organize chats, instructions, and files in a dedicated workspace."
              onClick={() => setCreateProjectOpen(true)}
            />
            <FeatureShortcut
              variant="card"
              icon={<Box className="w-4 h-4" aria-hidden="true" />}
              label="3D Make"
              description="Generate interactive procedural 3D scenes and export geometry."
              onClick={() => navigate('3d-make')}
            />
            <FeatureShortcut
              variant="card"
              icon={<Presentation className="w-4 h-4" aria-hidden="true" />}
              label="Slides"
              description="Draft, edit, and export structured presentation decks."
              onClick={() => navigate('slides')}
            />
          </div>
        ) : (
          <div
            className={`flex items-center justify-center gap-2 sm:gap-3 ${
              isMobile ? 'flex-wrap' : ''
            }`}
          >
            <FeatureShortcut
              icon={<FolderPlus className="w-4 h-4" aria-hidden="true" />}
              label="New project"
              onClick={() => setCreateProjectOpen(true)}
            />
            <FeatureShortcut
              icon={<Box className="w-4 h-4" aria-hidden="true" />}
              label="3D Make"
              onClick={() => navigate('3d-make')}
            />
            <FeatureShortcut
              icon={<Presentation className="w-4 h-4" aria-hidden="true" />}
              label="Slides"
              onClick={() => navigate('slides')}
            />
          </div>
        )}

        <MessageComposer desktopWide={isDesktop} />
      </div>
    </div>
  );
};

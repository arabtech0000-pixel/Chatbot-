import React from 'react';
import { useApp } from '../context/AppContext';
import { MobileDrawer } from '../components/navigation/MobileDrawer';
import { MobileTopBar } from '../components/navigation/MobileTopBar';

interface MobileLayoutProps {
  children: React.ReactNode;
}

export const MobileLayout: React.FC<MobileLayoutProps> = ({ children }) => {
  const { activePage } = useApp();
  const isChatOverlay = activePage === 'chat';

  return (
    <div className="relative h-full h-[100dvh] w-full max-w-full flex flex-col kimi-ambient-canvas overflow-hidden pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)]">
      <MobileTopBar overlay={isChatOverlay} />
      <main className="flex-1 min-h-0 flex flex-col overflow-hidden">{children}</main>
      <MobileDrawer />
    </div>
  );
};

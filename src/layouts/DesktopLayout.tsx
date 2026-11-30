import React from 'react';
import { DesktopSidebar } from '../components/navigation/DesktopSidebar';
import { DesktopToolbar } from '../components/navigation/DesktopToolbar';

interface DesktopLayoutProps {
  children: React.ReactNode;
}

export const DesktopLayout: React.FC<DesktopLayoutProps> = ({ children }) => {
  return (
    <div className="h-[100dvh] w-full flex kimi-ambient-canvas overflow-hidden">
      <DesktopSidebar />
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <DesktopToolbar />
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden">{children}</main>
      </div>
    </div>
  );
};

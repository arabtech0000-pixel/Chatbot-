import React from 'react';
import { useViewportTier } from '../hooks/useViewportTier';
import { DesktopLayout } from './DesktopLayout';
import { MobileLayout } from './MobileLayout';
import { TabletLayout } from './TabletLayout';

interface ResponsiveShellProps {
  children: React.ReactNode;
}

export const ResponsiveShell: React.FC<ResponsiveShellProps> = ({ children }) => {
  const { tier } = useViewportTier();

  if (tier === 'mobile') {
    return <MobileLayout>{children}</MobileLayout>;
  }
  if (tier === 'tablet') {
    return <TabletLayout>{children}</TabletLayout>;
  }
  return <DesktopLayout>{children}</DesktopLayout>;
};

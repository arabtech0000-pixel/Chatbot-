import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ResponsiveShell } from './layouts/ResponsiveShell';
import { AIOrb } from './components/ai/AIOrb';
import { VoiceInterface } from './components/ai/VoiceInterface';
import { CreateProjectModal } from './components/modals/CreateProjectModal';
import { SearchModal } from './components/modals/SearchModal';
import { GlassButton } from './components/ui/GlassButton';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { OfflineIndicator } from './components/ui/OfflineIndicator';
import { ChatPage } from './pages/ChatPage';
import { ChatsHistoryPage } from './pages/ChatsHistoryPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { FilesPage } from './pages/FilesPage';
import { HelpPage } from './pages/HelpPage';
import { HomePage } from './pages/HomePage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { LibraryPage } from './pages/LibraryPage';
import { PluginsPage } from './pages/PluginsPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { RemotePage } from './pages/RemotePage';
import { SchedulePage } from './pages/SchedulePage';
import { SettingsPage } from './pages/SettingsPage';
import { SlidesPage } from './pages/SlidesPage';
import { ThreeDMakePage } from './pages/ThreeDMakePage';
import { UpgradePlanPage } from './pages/UpgradePlanPage';

const WorkspaceRouter: React.FC = () => {
  const {
    activePage,
    isSignedOut,
    signInDemoAccount,
    signInWithGoogle,
    firebaseError,
    user,
    toastMessage,
  } = useApp();

  if (isSignedOut) {
    return (
      <div className="min-h-[100dvh] w-full kimi-ambient-canvas flex items-center justify-center px-6 pt-safe-bar pb-safe-bar">
        <div className="w-full max-w-sm rounded-3xl kimi-glass-panel p-8 text-center space-y-5">
          <div className="flex justify-center">
            <AIOrb size={78} />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-[var(--kimi-text-primary)]">
              Sign in to Chatbot
            </h1>
            <p className="mt-1.5 text-xs text-[var(--kimi-text-secondary)]">
              Sync conversations, Library files, and projects via Firebase Realtime Database.
            </p>
          </div>
          {firebaseError && (
            <p className="text-xs text-red-400 rounded-xl bg-red-500/10 border border-red-500/30 p-3">
              {firebaseError}
            </p>
          )}
          <div className="space-y-2.5">
            <GlassButton
              variant="primary"
              size="md"
              onClick={() => void signInWithGoogle().catch(() => {})}
              className="w-full justify-center"
            >
              Continue with Google
            </GlassButton>
            <GlassButton
              variant="glass"
              size="md"
              onClick={signInDemoAccount}
              className="w-full justify-center"
            >
              Continue locally as {user.name}
            </GlassButton>
          </div>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage />;
      case 'chat':
        return <ChatPage />;
      case 'chats':
        return <ChatsHistoryPage />;
      case 'projects':
        return <ProjectsPage />;
      case 'project-detail':
        return <ProjectsPage detailMode />;
      case '3d-make':
        return <ThreeDMakePage />;
      case 'slides':
        return <SlidesPage />;
      case 'files':
        return <FilesPage />;
      case 'discover':
        return <DiscoverPage />;
      case 'library':
        return <LibraryPage />;
      case 'schedule':
        return <SchedulePage />;
      case 'plugins':
        return <PluginsPage />;
      case 'remote':
        return <RemotePage />;
      case 'integrations':
        return <IntegrationsPage />;
      case 'settings':
        return <SettingsPage />;
      case 'help':
        return <HelpPage />;
      case 'profile':
        return <ProfilePage />;
      case 'upgrade':
        return <UpgradePlanPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <>
      <ResponsiveShell>{renderPage()}</ResponsiveShell>
      <CreateProjectModal />
      <SearchModal />
      <VoiceInterface />
      <OfflineIndicator />
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+5.5rem)] sm:bottom-8 right-4 sm:right-6 z-50 rounded-full kimi-glass-panel px-4 py-2 text-xs font-medium text-[var(--kimi-text-primary)]"
        >
          {toastMessage}
        </div>
      )}
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <WorkspaceRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}

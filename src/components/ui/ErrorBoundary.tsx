import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Unexpected rendering error.',
    };
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetCache = () => {
    try {
      localStorage.removeItem('kimi_ai_offline_cache_v1');
    } catch {
      // Ignore storage access errors
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen min-h-[100dvh] w-full kimi-ambient-canvas flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md rounded-3xl kimi-glass-panel p-7 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#268AFF]/15 border border-[#268AFF]/35 flex items-center justify-center text-[#268AFF] text-lg font-semibold">
            !
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-semibold text-[var(--kimi-text-strong)]">
              Chatbot encountered an error
            </h1>
            <p className="text-xs leading-relaxed text-[var(--kimi-text-secondary)]">
              {this.state.message || 'Please reload the workspace to recover.'}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="flex-1 rounded-full bg-[#268AFF] hover:bg-[#1e78e6] text-white text-sm font-medium py-2.5 px-4 transition-colors cursor-pointer"
            >
              Reload App
            </button>
            <button
              type="button"
              onClick={this.handleResetCache}
              className="flex-1 rounded-full kimi-glass text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] text-sm font-medium py-2.5 px-4 transition-colors cursor-pointer"
            >
              Reset Local Cache
            </button>
          </div>
        </div>
      </div>
    );
  }
}

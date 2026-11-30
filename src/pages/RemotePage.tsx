import React, { useState } from 'react';
import { Check, Copy, Laptop, Monitor, Orbit, RefreshCw, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const RemotePage: React.FC = () => {
  const { user, extras, updateRemoteLink, showToast } = useApp();
  const [pairingModalOpen, setPairingModalOpen] = useState(false);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const remote = extras.remote;

  const generateCode = () => {
    const code = `${Math.floor(100 + Math.random() * 900)}-${Math.floor(100 + Math.random() * 900)}`;
    void updateRemoteLink({ pairingCode: code });
    return code;
  };

  const handleOpenPairing = () => {
    if (!remote.pairingCode) {
      generateCode();
    }
    setPairingModalOpen(true);
  };

  const handleCopyCommand = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
      showToast('Copied to clipboard');
    } catch {
      showToast('Copy unavailable in this browser');
    }
  };

  return (
    <div className="flex flex-col justify-between h-full min-h-0 px-5 sm:px-6 pt-4 sm:pt-6 pb-safe-bar max-w-md mx-auto w-full overflow-y-auto">
      {/* Centered Setup Hero matching Screenshot 4 */}
      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 my-auto">
        {/* Laptop + 5 Dots Icon matching Screenshot 4 */}
        <div className="flex flex-col items-center gap-2 text-[var(--kimi-text-strong)]" aria-hidden="true">
          <Laptop className="w-11 h-11 stroke-[2]" />
          <div className="flex items-center gap-2">
            {[0, 1, 2, 3, 4].map((dot) => (
              <span
                key={dot}
                className="w-1.5 h-1.5 rounded-full bg-[var(--kimi-text-strong)]"
              />
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--kimi-text-strong)]">
            Set up Remote
          </h2>
          <p className="text-sm text-[var(--kimi-text-secondary)] max-w-[270px] mx-auto leading-relaxed">
            Use the power of Chatbot desktop while on the go.
          </p>
        </div>

        {/* Two Feature Rows matching Screenshot 4 */}
        <div className="w-full space-y-5 text-left pt-2">
          <div className="flex items-start gap-4">
            <Monitor
              className="w-5 h-5 text-[var(--kimi-text-strong)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-[14.5px] leading-snug text-[var(--kimi-text-primary)]">
              Control Chatbot on your desktop computer to build software and do more ambitious work.
            </p>
          </div>

          <div className="flex items-start gap-4">
            <Orbit
              className="w-5 h-5 text-[var(--kimi-text-strong)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-[14.5px] leading-snug text-[var(--kimi-text-primary)]">
              To get started, sign into the Chatbot desktop app with your account ({user.email}).
            </p>
          </div>
        </div>

        {remote.pairingCode && (
          <div className="w-full rounded-2xl kimi-glass-soft p-3.5 text-left flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[var(--kimi-text-muted)] font-semibold">
                Pending Pairing Code
              </p>
              <p className="text-base font-mono font-semibold text-[#268AFF] mt-0.5">
                {remote.pairingCode}
              </p>
            </div>
            <span className="text-[11px] text-[var(--kimi-text-secondary)]">
              Waiting for desktop host
            </span>
          </div>
        )}
      </div>

      {/* Bottom Dual CTA Pills matching Screenshot 4 */}
      <div className="w-full space-y-3 pt-4 pb-safe-bar shrink-0">
        <button
          type="button"
          onClick={handleOpenPairing}
          className="w-full rounded-full bg-[var(--kimi-text-strong)] text-[var(--kimi-bg-main)] py-3.5 px-6 text-[15px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          I’m signed in on desktop
        </button>

        <button
          type="button"
          onClick={() => setDownloadModalOpen(true)}
          className="w-full rounded-full border border-[var(--kimi-border-silver)] bg-transparent text-[var(--kimi-text-strong)] py-3.5 px-6 text-[15px] font-semibold hover:bg-[var(--kimi-surface-subtle)] transition-colors cursor-pointer"
        >
          Email me a download link
        </button>
      </div>

      {/* Desktop Pairing Status Modal (honest local bridge state) */}
      {pairingModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pair desktop device"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl kimi-glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[var(--kimi-text-strong)]">
                Desktop Companion Pairing
              </h3>
              <button
                type="button"
                onClick={() => setPairingModalOpen(false)}
                aria-label="Close pairing dialog"
                className="w-8 h-8 rounded-full kimi-glass-soft flex items-center justify-center text-[var(--kimi-text-secondary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl kimi-glass-subcard p-4 space-y-2">
              <p className="text-xs font-semibold text-amber-500">
                No active desktop host detected yet
              </p>
              <p className="text-xs text-[var(--kimi-text-secondary)] leading-relaxed">
                Enter this one-time code inside your Tauri Chatbot Desktop app signed in as{' '}
                <span className="text-[var(--kimi-text-primary)] font-medium">{user.email}</span>:
              </p>
              <div className="flex items-center justify-between rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-3.5 py-2.5 mt-2">
                <span className="font-mono text-lg font-bold tracking-widest text-[#268AFF]">
                  {remote.pairingCode ?? '--- ---'}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => generateCode()}
                    aria-label="Refresh pairing code"
                    className="w-8 h-8 rounded-lg kimi-glass-soft flex items-center justify-center text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)] cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyCommand(remote.pairingCode ?? '')}
                    aria-label="Copy pairing code"
                    className="w-8 h-8 rounded-lg kimi-glass-soft flex items-center justify-center text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)] cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPairingModalOpen(false)}
                className="rounded-full bg-[#268AFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#3A96FF] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Honest Desktop Download / Tauri Setup Modal */}
      {downloadModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Desktop app setup"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl kimi-glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[var(--kimi-text-strong)]">
                Chatbot Desktop App
              </h3>
              <button
                type="button"
                onClick={() => setDownloadModalOpen(false)}
                aria-label="Close download dialog"
                className="w-8 h-8 rounded-full kimi-glass-soft flex items-center justify-center text-[var(--kimi-text-secondary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl kimi-glass-subcard p-4 space-y-2">
              <p className="text-xs font-semibold text-[var(--kimi-text-strong)]">
                Email delivery not configured in local environment
              </p>
              <p className="text-xs text-[var(--kimi-text-secondary)] leading-relaxed">
                SMTP mail dispatch is not enabled on this server, so we cannot send an email to{' '}
                <span className="font-medium text-[var(--kimi-text-primary)]">{user.email}</span>.
                Copy your workspace URL to open Chatbot on desktop or build the Tauri desktop bundle:
              </p>
              <button
                type="button"
                onClick={() => void handleCopyCommand(window.location.origin)}
                className="w-full flex items-center justify-between rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-3 py-2 text-xs font-mono text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
              >
                <span className="truncate">{window.location.origin}</span>
                <Copy className="w-3.5 h-3.5 shrink-0 ml-2" />
              </button>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDownloadModalOpen(false)}
                className="rounded-full bg-[#268AFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#3A96FF] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

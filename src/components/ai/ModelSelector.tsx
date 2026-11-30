import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Lock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ReasoningMode } from '../../types/app';

const EFFORT_OPTIONS: Array<{
  mode: ReasoningMode;
  label: string;
  subtitle?: string;
}> = [
  { mode: 'balanced', label: 'Standard' },
  { mode: 'high', label: 'High' },
  { mode: 'deep', label: 'Max', subtitle: 'Consumes more credits' },
];

function getEffortLabel(mode: ReasoningMode): string {
  switch (mode) {
    case 'balanced':
      return 'Standard';
    case 'deep':
      return 'Max';
    case 'instant':
      return 'Instant';
    case 'high':
    default:
      return 'High';
  }
}

interface ModelSelectorProps {
  compactMobile?: boolean;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({ compactMobile = false }) => {
  const { aiStatus, activeModel, activeModelId, reasoningMode, setModelAndMode, showToast, navigate } =
    useApp();
  const [open, setOpen] = useState(false);
  const [expandedSection, setExpandedSection] = useState<
    'none' | 'more' | 'thinking' | 'context'
  >('none');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      setExpandedSection('none');
      return;
    }
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const paidProModel = aiStatus.models.find((m) => m.id === 'k2-8-pro-neon');
  const previewModel = aiStatus.models.find((m) => m.id === 'k2-8-preview-high');
  const instantModel = aiStatus.models.find((m) => m.id === 'k2-8-fast-lite');
  const researchModel = aiStatus.models.find((m) => m.id === 'k2-8-research');

  const effortLabel = getEffortLabel(reasoningMode);
  const showEffortInPill = activeModel.id !== 'k2-8-fast-lite';
  const supportsThinkingEffort = activeModel.id !== 'k2-8-fast-lite';

  const toggleSection = (section: 'more' | 'thinking' | 'context') => {
    setExpandedSection((prev) => (prev === section ? 'none' : section));
  };

  const handleSelectModel = (modelId: string, defaultMode: ReasoningMode) => {
    const target = aiStatus.models.find((m) => m.id === modelId);
    if (!target) return;
    if (target.requiresPaidKey && !target.connected) {
      showToast(`${target.displayName} requires a billing-enabled API key.`);
      return;
    }
    setModelAndMode(modelId, defaultMode);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative inline-flex justify-center">
      {/* Top Pill Trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Select AI model, current ${activeModel.displayName}${
          showEffortInPill ? ` ${effortLabel}` : ''
        }`}
        className={`kimi-glass inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#268AFF]/70 cursor-pointer ${
          compactMobile
            ? 'min-w-[128px] max-w-[196px] h-[46px] text-[13.5px] font-medium'
            : 'h-10 px-4 text-sm font-medium'
        }`}
      >
        <span className="truncate flex items-center gap-1">
          <span>{activeModel.shortLabel}</span>
          {showEffortInPill && (
            <span className="text-[var(--kimi-text-secondary)] font-normal">{effortLabel}</span>
          )}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--kimi-text-secondary)] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Backdrop on mobile for crisp click-away */}
      {open && (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/65 sm:hidden"
        />
      )}

      {/* Version & Effort Selection Sheet — Single Unified Frosted Card */}
      {open && (
        <div
          role="dialog"
          aria-label="Model and reasoning mode selection"
          className="fixed inset-x-3.5 top-[calc(env(safe-area-inset-top,0px)+14px)] sm:inset-x-auto sm:absolute sm:left-1/2 sm:-translate-x-1/2 sm:top-[calc(100%+10px)] sm:w-[376px] max-h-[calc(100dvh-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px)-120px)] sm:max-h-[85vh] overflow-y-auto kimi-no-scrollbar z-50 rounded-[28px] kimi-glass-sheet py-4 text-left overflow-x-hidden"
        >
          {/* Primary Models */}
          <div
            className={`px-4 space-y-1 pb-2.5 transition-opacity duration-200 ${
              expandedSection !== 'none' ? 'opacity-45' : 'opacity-100'
            }`}
          >
            {/* K3.1 Pro */}
            {paidProModel && (
              <button
                type="button"
                onClick={() => handleSelectModel(paidProModel.id, paidProModel.defaultMode)}
                className="w-full rounded-2xl px-2 py-2 text-left transition-colors hover:bg-[var(--kimi-surface-subtle)] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[15px] font-medium ${
                      paidProModel.connected
                        ? 'text-[var(--kimi-text-primary)]'
                        : 'text-[var(--kimi-text-secondary)]'
                    }`}
                  >
                    {paidProModel.displayName}
                  </span>
                  {!paidProModel.connected ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[var(--kimi-text-muted)]">
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      <span>Paid Key</span>
                    </span>
                  ) : (
                    activeModelId === paidProModel.id && (
                      <Check className="w-4 h-4 text-[#268AFF] shrink-0" aria-hidden="true" />
                    )
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--kimi-text-muted)]">
                  {paidProModel.description}
                </p>
              </button>
            )}

            {/* K2.8 Preview (Active Flagship) */}
            {previewModel && (
              <button
                type="button"
                onClick={() => handleSelectModel(previewModel.id, previewModel.defaultMode)}
                className="w-full rounded-2xl px-2 py-2.5 text-left transition-colors hover:bg-[var(--kimi-surface-subtle)] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[15.5px] font-medium ${
                          activeModelId === previewModel.id
                            ? 'text-[var(--kimi-text-strong)]'
                            : 'text-[var(--kimi-text-secondary)]'
                        }`}
                      >
                        {previewModel.displayName}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-snug text-[var(--kimi-text-muted)]">
                      {previewModel.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      aria-hidden="true"
                      className={`w-[22px] h-[22px] rounded-full border border-white/20 shadow-inner transition-opacity ${
                        activeModelId === previewModel.id ? 'opacity-95' : 'opacity-50'
                      }`}
                      style={{
                        background:
                          'radial-gradient(circle at 70% 35%, #d6d8de 0%, #6e727b 45%, #1d1e22 72%)',
                      }}
                    />
                  </div>
                </div>
              </button>
            )}

            {/* Instant (Fast Lite) */}
            {instantModel && (
              <button
                type="button"
                onClick={() => handleSelectModel(instantModel.id, instantModel.defaultMode)}
                className="w-full rounded-2xl px-2 py-2 text-left transition-colors hover:bg-[var(--kimi-surface-subtle)] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span
                      className={`text-[15px] font-medium ${
                        activeModelId === instantModel.id
                          ? 'text-[var(--kimi-text-strong)]'
                          : 'text-[var(--kimi-text-secondary)]'
                      }`}
                    >
                      {instantModel.displayName}
                    </span>
                    <p className="mt-1 text-xs leading-snug text-[var(--kimi-text-muted)]">
                      {instantModel.description}
                    </p>
                  </div>
                  {activeModelId === instantModel.id && (
                    <Check className="w-4 h-4 text-[#268AFF] shrink-0" aria-hidden="true" />
                  )}
                </div>
              </button>
            )}
          </div>

          <div
            className={`border-t border-[var(--kimi-border-hairline)] mx-5 transition-opacity duration-200 ${
              expandedSection === 'more' ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {/* Section 1: More models */}
          <div
            className={`transition-all duration-200 ${
              expandedSection === 'more'
                ? 'bg-[var(--kimi-surface-subtle)] border-y border-[var(--kimi-border-hairline)] px-6 py-3.5 my-1'
                : `px-6 ${expandedSection !== 'none' ? 'opacity-45' : 'opacity-100'}`
            }`}
          >
            <button
              type="button"
              onClick={() => toggleSection('more')}
              aria-expanded={expandedSection === 'more'}
              className={`w-full flex items-center justify-between text-[15px] font-medium transition-colors cursor-pointer ${
                expandedSection === 'more'
                  ? 'text-[var(--kimi-text-strong)] pb-3 border-b border-[var(--kimi-border-hairline)]'
                  : 'py-3 text-[var(--kimi-text-primary)] hover:text-[var(--kimi-text-strong)]'
              }`}
            >
              <span>More models</span>
              {expandedSection === 'more' ? (
                <ChevronDown className="w-4 h-4 text-[var(--kimi-text-secondary)]" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[var(--kimi-text-muted)]" aria-hidden="true" />
              )}
            </button>

            {expandedSection === 'more' && researchModel && (
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => handleSelectModel(researchModel.id, researchModel.defaultMode)}
                  className="w-full flex items-center justify-between gap-2 py-1 text-left cursor-pointer group"
                >
                  <div>
                    <div className="text-[15px] font-medium text-[var(--kimi-text-primary)] group-hover:text-[var(--kimi-text-strong)]">
                      {researchModel.displayName}
                    </div>
                    <div className="text-xs text-[var(--kimi-text-muted)] mt-0.5">
                      {researchModel.description}
                    </div>
                  </div>
                  {activeModelId === researchModel.id && (
                    <Check className="w-4 h-4 text-[#268AFF] shrink-0" aria-hidden="true" />
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Section 2: Thinking effort */}
          {supportsThinkingEffort && (
            <div
              className={`transition-all duration-200 ${
                expandedSection === 'thinking'
                  ? 'bg-[var(--kimi-surface-subtle)] border-y border-[var(--kimi-border-hairline)] px-6 py-3.5 my-1'
                  : `px-6 ${expandedSection !== 'none' ? 'opacity-45' : 'opacity-100'}`
              }`}
            >
              <button
                type="button"
                onClick={() => toggleSection('thinking')}
                aria-expanded={expandedSection === 'thinking'}
                className={`w-full flex items-center justify-between text-[15px] font-medium transition-colors cursor-pointer ${
                  expandedSection === 'thinking'
                    ? 'text-[var(--kimi-text-strong)] pb-3 border-b border-[var(--kimi-border-hairline)]'
                    : 'py-3 text-[var(--kimi-text-primary)] hover:text-[var(--kimi-text-strong)]'
                }`}
              >
                <span>Thinking effort</span>
                <span className="inline-flex items-center gap-2 text-sm font-normal text-[var(--kimi-text-secondary)]">
                  <span>{effortLabel}</span>
                  {expandedSection === 'thinking' ? (
                    <ChevronDown className="w-4 h-4 text-[var(--kimi-text-secondary)]" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-[var(--kimi-text-muted)]" aria-hidden="true" />
                  )}
                </span>
              </button>

              {expandedSection === 'thinking' && (
                <div className="pt-3 space-y-3">
                  {EFFORT_OPTIONS.map((opt) => {
                    const active = reasoningMode === opt.mode;
                    return (
                      <button
                        key={opt.mode}
                        type="button"
                        onClick={() => {
                          setModelAndMode(activeModel.id, opt.mode);
                          setOpen(false);
                        }}
                        className="w-full flex items-center justify-between gap-3 py-0.5 text-left cursor-pointer group"
                      >
                        <div>
                          <div
                            className={`text-[15px] font-medium ${
                              active
                                ? 'text-[var(--kimi-text-strong)]'
                                : 'text-[var(--kimi-text-primary)] group-hover:text-[var(--kimi-text-strong)]'
                            }`}
                          >
                            {opt.label}
                          </div>
                          {opt.subtitle && (
                            <div className="text-xs text-[var(--kimi-text-muted)] mt-0.5">{opt.subtitle}</div>
                          )}
                        </div>
                        {active && (
                          <Check className="w-4 h-4 text-[#268AFF] shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Section 3: Context length */}
          <div
            className={`transition-all duration-200 ${
              expandedSection === 'context'
                ? 'bg-[var(--kimi-surface-subtle)] border-t border-[var(--kimi-border-hairline)] px-6 pt-3.5 pb-1 mt-1'
                : `px-6 ${expandedSection !== 'none' ? 'opacity-45' : 'opacity-100'}`
            }`}
          >
            <button
              type="button"
              onClick={() => toggleSection('context')}
              aria-expanded={expandedSection === 'context'}
              className={`w-full flex items-center justify-between text-[15px] font-medium transition-colors cursor-pointer ${
                expandedSection === 'context'
                  ? 'text-[var(--kimi-text-strong)] pb-3 border-b border-[var(--kimi-border-hairline)]'
                  : 'py-3 text-[var(--kimi-text-primary)] hover:text-[var(--kimi-text-strong)]'
              }`}
            >
              <span>Context length</span>
              <span className="inline-flex items-center gap-2 text-sm font-normal text-[var(--kimi-text-secondary)]">
                <span>Standard</span>
                {expandedSection === 'context' ? (
                  <ChevronDown className="w-4 h-4 text-[var(--kimi-text-secondary)]" aria-hidden="true" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[var(--kimi-text-muted)]" aria-hidden="true" />
                )}
              </span>
            </button>

            {expandedSection === 'context' && (
              <div className="pt-3 pb-1 space-y-3">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-full flex items-center justify-between py-0.5 text-left cursor-pointer"
                >
                  <span className="text-[15px] font-medium text-[var(--kimi-text-strong)]">Standard</span>
                  <Check className="w-4 h-4 text-[#268AFF] shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    showToast('Extra Long 1M context requires an upgraded membership.');
                    navigate('upgrade');
                  }}
                  className="w-full text-left py-0.5 cursor-pointer group"
                >
                  <div className="text-[15px] font-medium text-[var(--kimi-text-primary)] group-hover:text-[var(--kimi-text-strong)]">
                    Extra Long
                  </div>
                  <div className="text-xs text-[#268AFF] mt-0.5">
                    Available for Allegro/Max members and above ·
                  </div>
                  <div className="text-xs text-[var(--kimi-text-muted)] mt-0.5">
                    Up to 1M tokens; consumes more credits
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

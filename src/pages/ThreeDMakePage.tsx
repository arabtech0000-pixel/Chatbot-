import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Box,
  Download,
  Image as ImageIcon,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiClient } from '../services/apiClient';
import { exportBlueprintToOBJ } from '../utils/scene3d';
import type { Scene3DBlueprint } from '../types/app';
import { ThreeDViewport } from '../components/ai/ThreeDViewport';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassCard } from '../components/ui/GlassCard';
import { LoadingIndicator } from '../components/ui/LoadingIndicator';

export const ThreeDMakePage: React.FC = () => {
  const { creations3D, addCreation3D, deleteCreation3D, aiStatus, showToast } = useApp();
  const [prompt, setPrompt] = useState('');
  const [referenceDataUrl, setReferenceDataUrl] = useState<string | undefined>(undefined);
  const [referenceName, setReferenceName] = useState<string>('');
  const [activeBlueprint, setActiveBlueprint] = useState<Scene3DBlueprint | null>(
    creations3D[0] ?? null
  );
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const captureRef = useRef<(() => string | null) | null>(null);

  useEffect(() => {
    if (!activeBlueprint && creations3D.length > 0) {
      setActiveBlueprint(creations3D[0]);
    }
  }, [activeBlueprint, creations3D]);

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.readAsDataURL(file);
    });
    setReferenceDataUrl(dataUrl);
    setReferenceName(file.name);
    e.target.value = '';
  };

  const handleGenerate = async (overridePrompt?: string) => {
    const targetPrompt = (overridePrompt ?? prompt).trim();
    if (!targetPrompt) {
      setErrorMsg('Enter a 3D concept prompt to generate geometry.');
      return;
    }
    setGenerating(true);
    setErrorMsg(null);
    try {
      const { blueprint } = await apiClient.generate3D(targetPrompt, referenceDataUrl);
      addCreation3D(blueprint);
      setActiveBlueprint(blueprint);
      showToast(`Generated 3D assembly: ${blueprint.title}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '3D generation service failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleExportOBJ = () => {
    if (!activeBlueprint) {
      showToast('Generate or select a 3D model first.');
      return;
    }
    const objText = exportBlueprintToOBJ(activeBlueprint);
    const blob = new Blob([objText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeBlueprint.title.replace(/[^a-z0-9_-]+/gi, '_').toLowerCase()}.obj`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported 3D mesh (.obj)');
  };

  const handleExportSnapshot = () => {
    const dataUrl = captureRef.current?.();
    if (!dataUrl) {
      showToast('3D viewport snapshot unavailable.');
      return;
    }
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${(activeBlueprint?.title || 'kimi_3d').replace(/[^a-z0-9_-]+/gi, '_').toLowerCase()}.png`;
    a.click();
    showToast('Saved studio render (.png)');
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[var(--kimi-text-primary)]">3D Make</h2>
            <p className="text-xs text-[var(--kimi-text-secondary)] mt-0.5">
              Procedural 3D assembly generation and interactive Three.js PBR studio
            </p>
          </div>
          {activeBlueprint && (
            <div className="flex items-center gap-2">
              <GlassButton variant="glass" size="sm" onClick={handleExportSnapshot}>
                <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export PNG</span>
              </GlassButton>
              <GlassButton variant="glass" size="sm" onClick={handleExportOBJ}>
                <Download className="w-3.5 h-3.5 text-[#268AFF]" aria-hidden="true" />
                <span>Export OBJ</span>
              </GlassButton>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Controls */}
          <GlassCard className="lg:col-span-4 p-5 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div>
                <label htmlFor="three-prompt" className="text-xs font-medium text-[var(--kimi-text-secondary)]">
                  3D Object or Architecture Prompt
                </label>
                <textarea
                  id="three-prompt"
                  rows={4}
                  value={prompt}
                  onChange={(e) => {
                    setPrompt(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="Describe a 3D object, product, or structure (e.g., Minimalist anodized aluminum desk lamp with curved arm)..."
                  className="mt-1.5 w-full rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-3.5 py-2.5 text-sm text-[var(--kimi-text-primary)] placeholder:text-[var(--kimi-text-muted)] focus:outline-none focus:border-[#268AFF]/70"
                />
              </div>

              <div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleImagePick(e)}
                  className="hidden"
                />
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-hairline)] px-3 py-2 text-xs text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-[#268AFF]" />
                    <span>{referenceName ? referenceName : 'Upload Reference Image'}</span>
                  </button>
                  {referenceDataUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setReferenceDataUrl(undefined);
                        setReferenceName('');
                      }}
                      className="text-xs text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)] cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {!aiStatus.connected && (
                <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-200">
                  3D AI generation requires a configured GEMINI_API_KEY on the server.
                </div>
              )}

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <GlassButton
                  variant="primary"
                  size="md"
                  disabled={generating}
                  onClick={() => void handleGenerate()}
                  className="flex-1 justify-center"
                >
                  <Box className="w-4 h-4" aria-hidden="true" />
                  <span>{generating ? 'Generating 3D...' : 'Generate 3D'}</span>
                </GlassButton>

                {activeBlueprint && (
                  <GlassButton
                    variant="glass"
                    size="md"
                    disabled={generating}
                    onClick={() => void handleGenerate(activeBlueprint.prompt)}
                    aria-label="Regenerate 3D model"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </GlassButton>
                )}
              </div>

              {generating && <LoadingIndicator label="Synthesizing 3D part geometry..." />}
            </div>

            {/* Saved 3D Creations */}
            <div className="pt-4 border-t border-[var(--kimi-border-hairline)]">
              <p className="text-xs font-medium text-[var(--kimi-text-muted)] mb-2">
                Saved Assemblies ({creations3D.length})
              </p>
              {creations3D.length === 0 ? (
                <p className="text-xs text-[var(--kimi-text-muted)]">No generated 3D assemblies yet.</p>
              ) : (
                <div className="max-h-[180px] overflow-y-auto space-y-1.5 pr-1">
                  {creations3D.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs border transition-colors ${
                        activeBlueprint?.id === item.id
                          ? 'bg-[#268AFF]/15 border-[#268AFF]/45 text-[var(--kimi-text-strong)]'
                          : 'bg-[var(--kimi-surface-subtle)] border-transparent text-[var(--kimi-text-secondary)] hover:bg-[var(--kimi-surface-hover)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveBlueprint(item)}
                        className="flex-1 min-w-0 text-left flex items-center gap-2 cursor-pointer"
                      >
                        <Box className="w-3.5 h-3.5 text-[#268AFF] shrink-0" />
                        <span className="truncate">{item.title}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteCreation3D(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="text-[var(--kimi-text-muted)] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </GlassCard>

          {/* Right Interactive 3D Viewport */}
          <div className="lg:col-span-8 min-h-[420px] lg:min-h-[540px] flex flex-col">
            <ThreeDViewport
              blueprint={activeBlueprint}
              onCaptureReady={(fn) => {
                captureRef.current = fn;
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

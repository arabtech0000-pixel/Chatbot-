import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  Layers,
  Pencil,
  Presentation,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiClient } from '../services/apiClient';
import { formatSlideDeckAsMarkdown } from '../utils/chatHelpers';
import type { SlideDeck } from '../types/app';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassCard } from '../components/ui/GlassCard';
import { GlassInput } from '../components/ui/GlassInput';
import { GlassSelect, type GlassSelectOption } from '../components/ui/GlassSelect';
import { LoadingIndicator } from '../components/ui/LoadingIndicator';

const SLIDE_STYLE_OPTIONS: Array<GlassSelectOption<string>> = [
  { value: 'Executive Dark', label: 'Executive Dark' },
  { value: 'Minimalist Editorial', label: 'Minimalist Editorial' },
  { value: 'Technical Blueprint', label: 'Technical Blueprint' },
  { value: 'Product Launch Pitch', label: 'Product Launch Pitch' },
];

const SLIDE_COUNT_OPTIONS: Array<GlassSelectOption<string>> = [
  { value: '3', label: '3 slides' },
  { value: '5', label: '5 slides' },
  { value: '7', label: '7 slides' },
  { value: '10', label: '10 slides' },
];

export const SlidesPage: React.FC = () => {
  const { slideDecks, saveSlideDeck, deleteSlideDeck, aiStatus, showToast } = useApp();
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [slideCount, setSlideCount] = useState(5);
  const [style, setStyle] = useState(SLIDE_STYLE_OPTIONS[0].value);

  const [activeDeck, setActiveDeck] = useState<SlideDeck | null>(slideDecks[0] ?? null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [editingSlide, setEditingSlide] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!activeDeck && slideDecks.length > 0) {
      setActiveDeck(slideDecks[0]);
    }
  }, [activeDeck, slideDecks]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setErrorMsg('Enter a presentation topic to generate slides.');
      return;
    }
    setGenerating(true);
    setErrorMsg(null);
    try {
      const { deck } = await apiClient.generateSlides({
        topic: topic.trim(),
        description: description.trim(),
        slideCount,
        style,
      });
      await saveSlideDeck(deck);
      setActiveDeck(deck);
      setSlideIndex(0);
      showToast(`Generated ${deck.slides.length} slides`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Slide generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const currentSlide = activeDeck?.slides[slideIndex] ?? null;

  const updateCurrentSlide = (patch: { title?: string; subtitle?: string; bulletsText?: string }) => {
    if (!activeDeck || !currentSlide) return;
    const updatedSlides = activeDeck.slides.map((s, idx) => {
      if (idx !== slideIndex) return s;
      return {
        ...s,
        title: patch.title !== undefined ? patch.title : s.title,
        subtitle: patch.subtitle !== undefined ? patch.subtitle : s.subtitle,
        bullets:
          patch.bulletsText !== undefined
            ? patch.bulletsText.split('\n').filter((l) => l.trim().length > 0)
            : s.bullets,
      };
    });
    const nextDeck: SlideDeck = {
      ...activeDeck,
      slides: updatedSlides,
      updatedAt: new Date().toISOString(),
    };
    setActiveDeck(nextDeck);
    void saveSlideDeck(nextDeck);
  };

  const handleExportMarkdown = () => {
    if (!activeDeck) return;
    const md = formatSlideDeckAsMarkdown(activeDeck);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDeck.topic.replace(/[^a-z0-9_-]+/gi, '_').toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported presentation as Markdown');
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[var(--kimi-text-primary)]">Slides</h2>
            <p className="text-xs text-[var(--kimi-text-secondary)] mt-0.5">
              AI presentation generator, live slide editor, and Markdown export
            </p>
          </div>
          {activeDeck && (
            <GlassButton variant="glass" size="sm" onClick={handleExportMarkdown}>
              <Download className="w-3.5 h-3.5 text-[#268AFF]" />
              <span>Export Deck (.md)</span>
            </GlassButton>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Generator Form */}
          <GlassCard className="lg:col-span-4 p-5 space-y-4">
            <form onSubmit={(e) => void handleGenerate(e)} className="space-y-4">
              <GlassInput
                label="Presentation Topic"
                placeholder="e.g., Q4 Cross-Platform AI Strategy"
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
              />

              <div className="flex flex-col gap-1.5">
                <label htmlFor="slides-desc" className="text-xs font-medium text-[var(--kimi-text-secondary)]">
                  Audience & Key Points
                </label>
                <textarea
                  id="slides-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Target audience, core arguments, or data highlights..."
                  className="w-full rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-3.5 py-2.5 text-sm text-[var(--kimi-text-primary)] placeholder:text-[var(--kimi-text-muted)] focus:outline-none focus:border-[#268AFF]/70"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <GlassSelect
                  id="slide-count"
                  label="Number of Slides"
                  value={String(slideCount)}
                  options={SLIDE_COUNT_OPTIONS}
                  onChange={(val) => setSlideCount(Number(val))}
                />

                <GlassSelect
                  id="slide-style"
                  label="Style"
                  value={style}
                  options={SLIDE_STYLE_OPTIONS}
                  onChange={(val) => setStyle(val)}
                />
              </div>

              {!aiStatus.connected && (
                <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-200">
                  Slide generation requires GEMINI_API_KEY configured on the server.
                </div>
              )}

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <GlassButton
                type="submit"
                variant="primary"
                size="md"
                disabled={generating}
                className="w-full justify-center"
              >
                <Layers className="w-4 h-4" />
                <span>{generating ? 'Generating Deck...' : 'Generate Slides'}</span>
              </GlassButton>

              {generating && <LoadingIndicator label="Structuring slides & speaker notes..." />}
            </form>

            {slideDecks.length > 0 && (
              <div className="pt-4 border-t border-[var(--kimi-border-hairline)]">
                <p className="text-xs font-medium text-[var(--kimi-text-muted)] mb-2">
                  Saved Decks ({slideDecks.length})
                </p>
                <div className="max-h-[160px] overflow-y-auto space-y-1.5">
                  {slideDecks.map((d) => (
                    <div
                      key={d.id}
                      className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs border ${
                        activeDeck?.id === d.id
                          ? 'bg-[#268AFF]/15 border-[#268AFF]/45 text-[var(--kimi-text-strong)]'
                          : 'bg-[var(--kimi-surface-subtle)] border-transparent text-[var(--kimi-text-secondary)] hover:bg-[var(--kimi-surface-hover)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveDeck(d);
                          setSlideIndex(0);
                          setEditingSlide(false);
                        }}
                        className="flex-1 min-w-0 text-left flex items-center gap-2 cursor-pointer"
                      >
                        <Presentation className="w-3.5 h-3.5 text-[#268AFF] shrink-0" />
                        <span className="truncate">{d.topic}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void deleteSlideDeck(d.id);
                          if (activeDeck?.id === d.id) setActiveDeck(null);
                        }}
                        aria-label={`Delete ${d.topic}`}
                        className="text-[var(--kimi-text-muted)] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </GlassCard>

          {/* Slide Stage & Editor */}
          <div className="lg:col-span-8 space-y-4">
            {activeDeck && currentSlide ? (
              <>
                <GlassCard elevated className="p-6 sm:p-10 min-h-[380px] flex flex-col justify-between relative overflow-hidden">
                  <div className="flex items-center justify-between gap-3 text-xs text-[var(--kimi-text-secondary)]">
                    <span>
                      {activeDeck.style} · Slide {slideIndex + 1} of {activeDeck.slides.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingSlide((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--kimi-surface-subtle)] px-3 py-1 text-xs text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>{editingSlide ? 'Done Editing' : 'Edit Slide'}</span>
                    </button>
                  </div>

                  {editingSlide ? (
                    <div className="my-6 space-y-3">
                      <GlassInput
                        label="Slide Title"
                        value={currentSlide.title}
                        onChange={(e) => updateCurrentSlide({ title: e.target.value })}
                      />
                      <GlassInput
                        label="Subtitle"
                        value={currentSlide.subtitle ?? ''}
                        onChange={(e) => updateCurrentSlide({ subtitle: e.target.value })}
                      />
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-medium text-[var(--kimi-text-secondary)]">
                          Bullet Points (one per line)
                        </label>
                        <textarea
                          rows={4}
                          value={currentSlide.bullets.join('\n')}
                          onChange={(e) => updateCurrentSlide({ bulletsText: e.target.value })}
                          className="w-full rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-3.5 py-2.5 text-sm text-[var(--kimi-text-primary)] focus:outline-none focus:border-[#268AFF]"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="my-6 space-y-4">
                      <div>
                        <h3 className="text-2xl sm:text-3xl font-semibold text-[var(--kimi-text-strong)] leading-tight">
                          {currentSlide.title}
                        </h3>
                        {currentSlide.subtitle && (
                          <p className="mt-2 text-sm sm:text-base text-[#268AFF]">
                            {currentSlide.subtitle}
                          </p>
                        )}
                      </div>

                      {currentSlide.metricValue && (
                        <div className="inline-block rounded-2xl bg-[#268AFF]/12 border border-[#268AFF]/35 px-4 py-3">
                          <div className="text-2xl font-bold text-[var(--kimi-text-strong)] tabular-nums">
                            {currentSlide.metricValue}
                          </div>
                          {currentSlide.metricLabel && (
                            <div className="text-xs text-[var(--kimi-text-secondary)]">
                              {currentSlide.metricLabel}
                            </div>
                          )}
                        </div>
                      )}

                      <ul className="space-y-2.5 pt-2">
                        {currentSlide.bullets.map((b, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-[var(--kimi-text-primary)]">
                            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#268AFF] shrink-0" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {currentSlide.speakerNotes && !editingSlide && (
                    <div className="pt-4 border-t border-[var(--kimi-border-hairline)] text-xs text-[var(--kimi-text-secondary)]">
                      <span className="font-medium text-[var(--kimi-text-primary)]">Speaker Notes: </span>
                      {currentSlide.speakerNotes}
                    </div>
                  )}
                </GlassCard>

                {/* Navigation Strip */}
                <div className="flex items-center justify-between gap-3">
                  <GlassButton
                    variant="glass"
                    size="sm"
                    disabled={slideIndex === 0}
                    onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </GlassButton>

                  <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                    {activeDeck.slides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSlideIndex(idx)}
                        aria-label={`Go to slide ${idx + 1}`}
                        className={`h-8 min-w-[32px] px-2.5 rounded-full text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                          idx === slideIndex
                            ? 'bg-[#268AFF] text-white'
                            : 'bg-[var(--kimi-surface-subtle)] text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)]'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>

                  <GlassButton
                    variant="glass"
                    size="sm"
                    disabled={slideIndex >= activeDeck.slides.length - 1}
                    onClick={() =>
                      setSlideIndex((i) => Math.min(activeDeck.slides.length - 1, i + 1))
                    }
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </GlassButton>
                </div>
              </>
            ) : (
              <GlassCard className="p-12 text-center min-h-[380px] flex flex-col items-center justify-center">
                <Presentation className="w-10 h-10 text-[var(--kimi-text-muted)]" aria-hidden="true" />
                <h3 className="mt-4 text-base font-medium text-[var(--kimi-text-primary)]">
                  Create a presentation deck
                </h3>
                <p className="mt-1.5 text-xs text-[var(--kimi-text-secondary)] max-w-md">
                  Enter your topic, slide count, and style on the left to generate a structured deck you can edit and export.
                </p>
              </GlassCard>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

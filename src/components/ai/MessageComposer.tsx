import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, AudioLines, Check, Plus, Square, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAudioFrequency } from '../../hooks/useAudioFrequency';
import type { AttachmentItem } from '../../types/app';
import { AttachmentMenu } from './AttachmentMenu';
import { SpeechVisualizer } from './SpeechVisualizer';

interface SpeechRecInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface MessageComposerProps {
  projectId?: string | null;
  chatId?: string | null;
  desktopWide?: boolean;
  placeholder?: string;
}

export const MessageComposer: React.FC<MessageComposerProps> = ({
  projectId,
  chatId,
  desktopWide = false,
  placeholder = 'Ask me. Task me.',
}) => {
  const { isStreaming, sendMessage, stopGeneration, showToast } = useApp();
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recRef = useRef<SpeechRecInstance | null>(null);
  const baseTextRef = useRef('');

  const freqBars = useAudioFrequency({
    active: isDictating,
    mode: 'listening',
    barCount: 24,
    useMicAnalyser: true,
  });

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [text]);

  useEffect(() => {
    return () => {
      recRef.current?.stop();
      recRef.current = null;
    };
  }, []);

  const stopDictation = () => {
    recRef.current?.stop();
    recRef.current = null;
    setIsDictating(false);
  };

  const hasContent = text.trim().length > 0 || attachments.length > 0;

  const handleSubmit = async () => {
    if (isDictating) {
      stopDictation();
    }
    if (isStreaming) {
      stopGeneration();
      return;
    }
    if (!hasContent) return;
    const payloadText = text;
    const payloadFiles = [...attachments];
    setText('');
    setAttachments([]);
    baseTextRef.current = '';
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    await sendMessage(payloadText, payloadFiles, { projectId, chatId });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSubmit();
    }
  };

  // Inline voice-to-text dictation (replaces placeholder with live speech frequency bars)
  const handleMicDictation = () => {
    if (isDictating) {
      stopDictation();
      return;
    }

    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecInstance })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecInstance })
        .webkitSpeechRecognition;

    if (!SpeechRec) {
      showToast('Voice dictation is not supported in this browser. Type your message instead.');
      textareaRef.current?.focus();
      return;
    }

    try {
      baseTextRef.current = text.trim();
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';
      rec.onresult = (event) => {
        let spoken = '';
        for (let i = 0; i < event.results.length; i++) {
          spoken += event.results[i][0].transcript + ' ';
        }
        const prefix = baseTextRef.current ? `${baseTextRef.current} ` : '';
        setText(`${prefix}${spoken.trim()}`);
      };
      rec.onerror = (ev) => {
        if (ev.error === 'no-speech' || ev.error === 'aborted') {
          return;
        }
        setIsDictating(false);
        recRef.current = null;
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          showToast('Microphone permission denied. Allow mic access to dictate.');
        } else {
          showToast(`Voice dictation stopped (${ev.error}).`);
        }
      };
      rec.onend = () => {
        setIsDictating(false);
        recRef.current = null;
      };
      rec.start();
      recRef.current = rec;
      setIsDictating(true);
    } catch {
      setIsDictating(false);
      showToast('Unable to start microphone dictation.');
    }
  };

  const isMultiline = !isDictating && (text.includes('\n') || text.length > 52 || attachments.length > 0);

  return (
    <div className={`relative w-full mx-auto ${desktopWide ? 'max-w-[760px]' : 'max-w-[680px]'}`}>
      <AttachmentMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onAttach={(newFiles) =>
          setAttachments((prev) => {
            const ids = new Set(prev.map((p) => p.id));
            return [...prev, ...newFiles.filter((f) => !ids.has(f.id))];
          })
        }
      />

      <div
        className={`kimi-glass transition-all duration-150 ${
          isMultiline || attachments.length > 0 ? 'rounded-[26px]' : 'rounded-full'
        } px-2.5 sm:px-3 ${
          desktopWide ? 'min-h-[68px]' : 'min-h-[54px]'
        } flex flex-col justify-center`}
      >
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-1.5 px-2 pt-2.5 pb-1">
            {attachments.map((file) => (
              <div
                key={file.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-2.5 py-1 text-xs text-[var(--kimi-text-primary)]"
              >
                <span className="max-w-[140px] truncate">{file.name}</span>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() =>
                    setAttachments((prev) => prev.filter((f) => f.id !== file.id))
                  }
                  className="text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 py-1.5">
          {/* LEFT: Plus attachment button */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Open attachment menu"
            aria-expanded={menuOpen}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-[var(--kimi-text-primary)] bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] hover:bg-[var(--kimi-surface-hover)] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#268AFF]/70 cursor-pointer"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
          </button>

          {/* CENTRE: Live speech frequency bars while dictating, otherwise message input */}
          {isDictating ? (
            <SpeechVisualizer
              bars={freqBars}
              variant="composer"
              transcript={text}
            />
          ) : (
            <textarea
              ref={textareaRef}
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              aria-label="Message prompt"
              className="flex-1 resize-none bg-transparent py-2 px-1.5 text-[15px] text-[var(--kimi-text-primary)] placeholder:text-[var(--kimi-text-muted)] focus:outline-none max-h-[160px] leading-snug"
            />
          )}

          {/* RIGHT: Stop streaming, Dictate mic / Done check, and Send arrow */}
          {isStreaming ? (
            <button
              type="button"
              onClick={stopGeneration}
              aria-label="Stop generation"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center bg-[var(--kimi-text-strong)] text-[var(--kimi-bg-main)] hover:opacity-90 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#268AFF]/70 cursor-pointer"
            >
              <Square className="w-4 h-4 fill-current" aria-hidden="true" />
            </button>
          ) : (
            <div className="flex items-center gap-1.5 shrink-0">
              {(isDictating || !hasContent) && (
                <button
                  type="button"
                  onClick={handleMicDictation}
                  aria-label={isDictating ? 'Stop voice dictation' : 'Start voice dictation'}
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center border transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#268AFF]/70 cursor-pointer ${
                    isDictating
                      ? 'bg-[#268AFF] border-[#268AFF] text-white shadow-[0_4px_16px_rgba(38,138,255,0.45)]'
                      : 'text-[var(--kimi-text-primary)] bg-[var(--kimi-surface-subtle)] border-[var(--kimi-border-silver)] hover:bg-[var(--kimi-surface-hover)]'
                  }`}
                >
                  {isDictating ? (
                    <Check className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <AudioLines className="w-5 h-5" aria-hidden="true" />
                  )}
                </button>
              )}

              {hasContent && (
                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  aria-label="Send message"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center bg-[#268AFF] text-white shadow-[0_4px_16px_rgba(38,138,255,0.45)] hover:bg-[#3A96FF] transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#268AFF]/70 cursor-pointer"
                >
                  <ArrowUp className="w-5 h-5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

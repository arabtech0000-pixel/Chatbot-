import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Forward,
  Paperclip,
  Pencil,
  RotateCw,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ChatMessageItem } from '../../types/app';
import { playGeminiSpeech, stopAllSpeech } from '../../utils/speechPlayer';
import { LoadingIndicator } from '../ui/LoadingIndicator';
import { MarkdownRenderer } from '../ui/MarkdownRenderer';

interface ChatMessageProps {
  chatId: string;
  message: ChatMessageItem;
  isLastAssistant: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  chatId,
  message,
  isLastAssistant,
}) => {
  const {
    isStreaming,
    preferences,
    regenerateAssistantMessage,
    editAndResendMessage,
    setMessageFeedback,
    showToast,
  } = useApp();

  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editDraft, setEditDraft] = useState(message.content);

  useEffect(() => {
    return () => {
      if (speaking) {
        stopAllSpeech();
      }
    };
  }, [speaking]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      showToast('Response copied to clipboard');
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      showToast('Clipboard permission denied');
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Kimi AI Response', text: message.content });
      } else {
        await navigator.clipboard.writeText(message.content);
        showToast('Response copied for sharing');
      }
    } catch {
      // Cancelled share dialog
    }
  };

  const handleSpeak = () => {
    if (speaking) {
      stopAllSpeech();
      setSpeaking(false);
      return;
    }
    if (!message.content.trim()) return;
    setSpeaking(true);
    void playGeminiSpeech({
      text: message.content,
      voiceProfile: preferences.voice.preferredVoice,
      rate: preferences.voice.speechRate || 1,
      onEnd: () => setSpeaking(false),
    });
  };

  const submitEdit = async () => {
    if (!editDraft.trim()) return;
    setIsEditing(false);
    await editAndResendMessage(chatId, message.id, editDraft);
  };

  if (message.role === 'user') {
    return (
      <div className="flex flex-col items-end gap-1.5 group">
        {message.attachments && message.attachments.length > 0 && (
          <div className="flex flex-wrap justify-end gap-1.5 max-w-[85%] sm:max-w-[72%]">
            {message.attachments.map((att) => (
              <div
                key={att.id}
                className="inline-flex items-center gap-1.5 rounded-xl kimi-glass-soft px-3 py-1.5 text-xs text-[var(--kimi-text-primary)]"
              >
                <Paperclip className="w-3.5 h-3.5 text-[#268AFF]" aria-hidden="true" />
                <span className="truncate max-w-[180px]">{att.name}</span>
              </div>
            ))}
          </div>
        )}

        {isEditing ? (
          <div className="w-full max-w-[85%] sm:max-w-[75%] rounded-2xl kimi-glass-panel p-3">
            <textarea
              value={editDraft}
              onChange={(e) => setEditDraft(e.target.value)}
              rows={3}
              aria-label="Edit user message"
              className="w-full resize-none bg-transparent text-sm text-[var(--kimi-text-primary)] focus:outline-none"
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setEditDraft(message.content);
                }}
                className="rounded-full px-3 py-1.5 text-xs text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void submitEdit()}
                className="rounded-full bg-[#268AFF] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#3A96FF] cursor-pointer"
              >
                Save & Resend
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-[88%] sm:max-w-[74%] rounded-[22px] kimi-glass px-4 py-3 text-[15px] leading-relaxed text-[var(--kimi-text-primary)]">
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          </div>
        )}

        {!isEditing && (
          <div className="flex items-center gap-1 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => {
                setEditDraft(message.content);
                setIsEditing(true);
              }}
              aria-label="Edit and resend message"
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)] cursor-pointer"
            >
              <Pencil className="w-3 h-3" aria-hidden="true" />
              <span>Edit</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  const showLoading = isStreaming && isLastAssistant && !message.content && !message.error;

  return (
    <div className="w-full group">
      <div className="min-w-0">
        {showLoading ? (
          <div className="py-1.5">
            <LoadingIndicator cycle deep={message.reasoningMode === 'deep'} />
          </div>
        ) : (
          <>
            {message.content && <MarkdownRenderer content={message.content} />}

            {message.stopped && (
              <p className="mt-2 text-xs text-[var(--kimi-text-secondary)] italic">
                Generation stopped.
              </p>
            )}

            {message.error && (
              <div className="mt-2 flex items-start justify-between gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-700 dark:text-red-200">
                <div className="flex items-start gap-2.5 min-w-0">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500 dark:text-red-300 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-medium">Unable to reach AI model</p>
                    <p className="mt-0.5 opacity-85 break-words">{message.error}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void regenerateAssistantMessage(chatId, message.id)}
                  className="shrink-0 rounded-full bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 px-3 py-1 text-[11px] font-medium text-red-700 dark:text-red-100 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Minimalist Assistant Action Bar matching screenshot */}
            {!isStreaming && message.content && (
              <div className="mt-3.5 flex items-center gap-3.5 text-[var(--kimi-text-secondary)]">
                <button
                  type="button"
                  onClick={handleSpeak}
                  aria-label={speaking ? 'Stop reading aloud' : 'Read aloud'}
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    speaking
                      ? 'text-[#268AFF] bg-[#268AFF]/15'
                      : 'hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)]'
                  }`}
                >
                  {speaking ? (
                    <VolumeX className="w-[18px] h-[18px]" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-[18px] h-[18px]" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  aria-label="Copy response"
                  className="p-1.5 rounded-full hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-[18px] h-[18px] text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Copy className="w-[18px] h-[18px]" aria-hidden="true" />
                  )}
                </button>

                <div className="inline-flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      void setMessageFeedback(
                        chatId,
                        message.id,
                        message.feedback === 'up' ? null : 'up'
                      )
                    }
                    aria-label="Helpful response"
                    className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                      message.feedback === 'up'
                        ? 'text-[#268AFF] bg-[#268AFF]/15'
                        : 'hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)]'
                    }`}
                  >
                    <ThumbsUp className="w-[17px] h-[17px]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void setMessageFeedback(
                        chatId,
                        message.id,
                        message.feedback === 'down' ? null : 'down'
                      )
                    }
                    aria-label="Unhelpful response"
                    className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                      message.feedback === 'down'
                        ? 'text-red-500 dark:text-red-400 bg-red-500/15'
                        : 'hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)]'
                    }`}
                  >
                    <ThumbsDown className="w-[17px] h-[17px]" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => void handleShare()}
                  aria-label="Share response"
                  className="p-1.5 rounded-full hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)] transition-colors cursor-pointer"
                >
                  <Forward className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => void regenerateAssistantMessage(chatId, message.id)}
                  aria-label="Regenerate response"
                  className="p-1.5 rounded-full hover:text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-subtle)] transition-colors cursor-pointer"
                >
                  <RotateCw className="w-[17px] h-[17px]" aria-hidden="true" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

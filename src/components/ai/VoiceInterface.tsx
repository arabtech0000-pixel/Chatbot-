import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  AudioLines,
  Captions,
  CaptionsOff,
  Gauge,
  Keyboard,
  MessageCircle,
  Moon,
  Pause,
  Phone,
  Play,
  SlidersHorizontal,
  UserRound,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAudioFrequency } from '../../hooks/useAudioFrequency';
import { apiClient } from '../../services/apiClient';
import {
  getNextVoiceProfile,
  getNextVoiceRate,
  resolveGeminiVoiceName,
  type VoiceCallPhase,
} from '../../utils/audioBars';
import { isAnySpeechPlaying, playGeminiSpeech, stopAllSpeech } from '../../utils/speechPlayer';
import { getThinkingStatusLabel } from '../../utils/thinkingStatus';
import { getVoiceSystemInstruction } from '../../utils/uiHelpers';
import { SpeechVisualizer } from './SpeechVisualizer';

interface SpeechRecResultItem {
  transcript: string;
}

interface SpeechRecResult {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecResultItem;
}

interface SpeechRecInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { results: ArrayLike<SpeechRecResult> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface VoiceTurn {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export const VoiceInterface: React.FC = () => {
  const {
    isVoiceOpen,
    setVoiceOpen,
    activeModelId,
    reasoningMode,
    preferences,
    updatePreferences,
    sendMessage,
    showToast,
  } = useApp();

  const [isConnecting, setIsConnecting] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCaptions, setShowCaptions] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [draftInput, setDraftInput] = useState('');
  const [turns, setTurns] = useState<VoiceTurn[]>([]);
  const [statusMessage, setStatusMessage] = useState('Connecting...');

  const recRef = useRef<SpeechRecInstance | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const settingsMenuRef = useRef<HTMLDivElement>(null);
  const settingsBtnRef = useRef<HTMLButtonElement>(null);
  const turnsRef = useRef<VoiceTurn[]>([]);
  turnsRef.current = turns;

  const isOpenRef = useRef(isVoiceOpen);
  isOpenRef.current = isVoiceOpen;

  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  const speechRate = preferences.voice.speechRate || 1.0;
  const preferredVoice = resolveGeminiVoiceName(preferences.voice.preferredVoice);
  const openingGreeting = preferences.voice.openingGreeting ?? true;
  const voiceInterrupt = preferences.voice.voiceInterrupt ?? false;
  const isDarkMode = preferences.themeMode !== 'light';
  const keyboardEnabled = preferences.voice.keyboardInput ?? true;

  const voiceInterruptRef = useRef(voiceInterrupt);
  voiceInterruptRef.current = voiceInterrupt;

  const callPhase: VoiceCallPhase = isPaused
    ? 'paused'
    : isConnecting
      ? 'connecting'
      : isSpeaking
        ? 'speaking'
        : isProcessing
          ? 'thinking'
          : 'listening';

  const callBars = useAudioFrequency({
    active: isVoiceOpen && !isPaused,
    mode: callPhase,
    barCount: 7,
    useMicAnalyser: callPhase === 'listening',
  });

  const avgIntensity =
    callBars.reduce((acc, v) => acc + v, 0) / Math.max(1, callBars.length);

  // Close settings popover on outside click / Escape
  useEffect(() => {
    if (!settingsOpen) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        settingsMenuRef.current &&
        !settingsMenuRef.current.contains(target) &&
        settingsBtnRef.current &&
        !settingsBtnRef.current.contains(target)
      ) {
        setSettingsOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [settingsOpen]);

  // Cycle interactive thinking status while processing a voice response
  useEffect(() => {
    if (!isProcessing) return;
    let step = 0;
    setStatusMessage(getThinkingStatusLabel(step));
    const timer = window.setInterval(() => {
      step += 1;
      setStatusMessage(getThinkingStatusLabel(step));
    }, 1250);
    return () => window.clearInterval(timer);
  }, [isProcessing]);

  const stopSpeechOutput = useCallback(() => {
    stopAllSpeech();
    setIsSpeaking(false);
  }, []);

  const stopListening = useCallback(() => {
    recRef.current?.stop();
    recRef.current = null;
    setIsListening(false);
  }, []);

  const startListeningRef = useRef<() => void>(() => {});

  const speakText = useCallback(
    (replyText: string) => {
      if (!replyText.trim()) {
        if (isOpenRef.current && !isPausedRef.current) {
          startListeningRef.current();
        }
        return;
      }

      setStatusMessage('Preparing voice...');
      void playGeminiSpeech({
        text: replyText,
        voiceProfile: preferredVoice,
        rate: speechRate,
        onStart: () => {
          if (!isOpenRef.current || isPausedRef.current) {
            stopAllSpeech();
            return;
          }
          setIsSpeaking(true);
          setStatusMessage('Chatbot is speaking...');
          if (voiceInterruptRef.current) {
            startListeningRef.current();
          }
        },
        onEnd: () => {
          setIsSpeaking(false);
          if (isOpenRef.current && !isPausedRef.current) {
            startListeningRef.current();
          } else {
            setStatusMessage(isPausedRef.current ? 'Paused' : 'Ready');
          }
        },
      });
    },
    [preferredVoice, speechRate]
  );

  const submitVoiceTurn = useCallback(
    async (spokenText: string) => {
      const cleaned = spokenText.trim();
      if (!cleaned || isProcessing) return;

      stopListening();
      stopSpeechOutput();
      setDraftInput('');
      setIsProcessing(true);
      setStatusMessage('Thinking...');

      const userTurn: VoiceTurn = {
        id: `vt_${Date.now()}_u`,
        role: 'user',
        content: cleaned,
      };
      const assistantId = `vt_${Date.now()}_a`;
      const assistantTurn: VoiceTurn = {
        id: assistantId,
        role: 'assistant',
        content: '',
      };

      const historyBefore = [...turnsRef.current, userTurn];
      setTurns([...historyBefore, assistantTurn]);

      const controller = new AbortController();
      abortRef.current = controller;
      let accumulated = '';

      try {
        await apiClient.streamChat({
          chatId: `voice_${Date.now()}`,
          modelId: activeModelId,
          reasoningMode,
          systemInstruction: getVoiceSystemInstruction('conversational', preferences.language),
          signal: controller.signal,
          messages: historyBefore.map((t) => ({ role: t.role, content: t.content })),
          onDelta: (delta) => {
            accumulated += delta;
            setTurns((prev) =>
              prev.map((t) => (t.id === assistantId ? { ...t, content: accumulated } : t))
            );
          },
        });

        setIsProcessing(false);
        if (accumulated.trim()) {
          speakText(accumulated.trim());
        } else {
          setStatusMessage('Listening...');
        }
      } catch (err) {
        setIsProcessing(false);
        const isAbort = err instanceof DOMException && err.name === 'AbortError';
        if (!isAbort) {
          const msg = err instanceof Error ? err.message : 'Unable to reach voice AI engine.';
          setTurns((prev) =>
            prev.map((t) => (t.id === assistantId ? { ...t, content: msg } : t))
          );
          setStatusMessage(msg);
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [activeModelId, isProcessing, preferences.language, reasoningMode, speakText, stopListening, stopSpeechOutput]
  );

  const startListening = useCallback(() => {
    if (!isOpenRef.current || isPausedRef.current) return;

    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecInstance })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecInstance })
        .webkitSpeechRecognition;

    if (!SpeechRec) {
      setStatusMessage('Ready · Use keyboard or speak');
      return;
    }

    try {
      recRef.current?.stop();
      const rec = new SpeechRec();
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = 'en-US';

      let finalTranscript = '';
      rec.onresult = (event) => {
        if (voiceInterruptRef.current && isAnySpeechPlaying()) {
          stopSpeechOutput();
        }
        let interim = '';
        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          if (res.isFinal) {
            finalTranscript += res[0].transcript + ' ';
          } else {
            interim += res[0].transcript + ' ';
          }
        }
        const combined = `${finalTranscript}${interim}`.trim();
        if (combined) setDraftInput(combined);
        if (finalTranscript.trim()) {
          void submitVoiceTurn(finalTranscript.trim());
        }
      };

      rec.onerror = (ev) => {
        setIsListening(false);
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          setStatusMessage('Mic blocked · Tap keyboard to type');
        }
      };

      rec.onend = () => {
        setIsListening(false);
      };

      rec.start();
      recRef.current = rec;
      setIsListening(true);
      setStatusMessage('Listening...');
    } catch {
      setIsListening(false);
      setStatusMessage('Ready');
    }
  }, [stopSpeechOutput, submitVoiceTurn]);

  startListeningRef.current = startListening;

  const speakTextRef = useRef(speakText);
  speakTextRef.current = speakText;

  const openingGreetingRef = useRef(openingGreeting);
  openingGreetingRef.current = openingGreeting;

  useEffect(() => {
    if (!isVoiceOpen) {
      abortRef.current?.abort();
      stopListening();
      stopSpeechOutput();
      setIsProcessing(false);
      setSettingsOpen(false);
      setIsConnecting(true);
      setIsPaused(false);
      return;
    }

    setIsConnecting(true);
    setStatusMessage('Connecting...');

    const connectTimer = window.setTimeout(() => {
      setIsConnecting(false);
      if (isPausedRef.current) {
        setStatusMessage('Paused');
        return;
      }

      if (openingGreetingRef.current && turnsRef.current.length === 0) {
        const welcome = "Hi, I'm Chatbot. Go ahead whenever you're ready.";
        setTurns([{ id: `vt_open_${Date.now()}`, role: 'assistant', content: welcome }]);
        speakTextRef.current(welcome);
      } else {
        startListeningRef.current();
      }
    }, 360);

    return () => {
      window.clearTimeout(connectTimer);
      stopListening();
      stopSpeechOutput();
    };
  }, [isVoiceOpen, stopListening, stopSpeechOutput]);

  useEffect(() => {
    if (!isVoiceOpen || isConnecting) return;
    if (isPaused) {
      stopListening();
      stopSpeechOutput();
      setStatusMessage('Paused');
    } else if (!isSpeaking && !isProcessing && !isListening) {
      startListeningRef.current();
    }
  }, [isPaused, isVoiceOpen, isConnecting, isSpeaking, isProcessing, isListening, stopListening, stopSpeechOutput]);

  if (!isVoiceOpen) return null;

  const handleSaveToChat = async () => {
    const combined = turns
      .map((t) => `${t.role === 'user' ? 'You' : 'Chatbot'}: ${t.content}`)
      .join('\n\n');
    if (!combined.trim()) return;
    setVoiceOpen(false);
    await sendMessage(`Voice call transcript:\n\n${combined}`);
    showToast('Voice conversation saved to chat');
  };

  // Dynamic background gradients inspired directly by the two Kimi call screenshots
  const canvasGradient = isDarkMode
    ? isSpeaking
      ? 'linear-gradient(180deg, #5E23B8 0%, #26136C 48%, #0E1038 100%)'
      : isConnecting || isPaused
        ? 'linear-gradient(180deg, #121624 0%, #0E1337 54%, #090C24 100%)'
        : 'linear-gradient(180deg, #321882 0%, #17124E 50%, #0A0D2C 100%)'
    : isSpeaking
      ? 'linear-gradient(180deg, #E2DAFF 0%, #D9E5FF 50%, #CCD9FF 100%)'
      : 'linear-gradient(180deg, #F4F7FF 0%, #E7EEFF 52%, #DCE6FF 100%)';

  const latestTurns = turns.slice(-2);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Speech-to-speech voice mode"
      style={{ background: canvasGradient, transition: 'background 650ms ease' }}
      className={`fixed inset-0 z-50 flex flex-col justify-between px-safe pt-safe-bar pb-safe-bar overflow-hidden ${
        isDarkMode ? 'text-white' : 'text-[#0F172A]'
      }`}
    >
      {/* Ambient Animated Speech Frequency Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div
          className="w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] rounded-full transition-transform duration-150"
          style={{
            transform: `scale(${
              isSpeaking
                ? 1 + avgIntensity * 0.28
                : isListening && !isPaused
                  ? 0.96 + avgIntensity * 0.12
                  : 0.9
            })`,
            opacity: isSpeaking ? 0.52 : isPaused ? 0.12 : 0.28,
            background: isDarkMode
              ? 'radial-gradient(circle, rgba(114, 72, 255, 0.42) 0%, rgba(38, 138, 255, 0.18) 45%, transparent 72%)'
              : 'radial-gradient(circle, rgba(38, 138, 255, 0.22) 0%, rgba(124, 58, 237, 0.1) 48%, transparent 72%)',
          }}
        />
      </div>

      {/* TOP BAR: Captions Toggle | Centered "Kimi / Generated by Kimi AI" | Settings Popover Trigger */}
      <header className="relative z-20 w-full max-w-2xl mx-auto pt-3 flex items-start justify-between">
        <button
          type="button"
          onClick={() => setShowCaptions((v) => !v)}
          aria-label={showCaptions ? 'Hide captions' : 'Show captions'}
          aria-pressed={showCaptions}
          className={`w-11 h-11 rounded-full flex items-center justify-center border backdrop-blur-md transition-colors cursor-pointer ${
            isDarkMode
              ? 'bg-white/[0.08] border-white/25 text-white hover:bg-white/[0.15]'
              : 'bg-black/[0.05] border-black/15 text-[#0F172A] hover:bg-black/[0.1]'
          }`}
        >
          {showCaptions ? (
            <CaptionsOff className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Captions className="w-5 h-5" aria-hidden="true" />
          )}
        </button>

        <div className="text-center pt-1 select-none">
          <h2 className="text-[18px] font-semibold leading-tight tracking-tight">Chatbot</h2>
          <p
            className={`text-[12.5px] mt-1 ${
              isDarkMode ? 'text-white/40' : 'text-slate-500'
            }`}
          >
            Chatbot Voice
          </p>
        </div>

        <div className="relative">
          <button
            ref={settingsBtnRef}
            type="button"
            onClick={() => setSettingsOpen((v) => !v)}
            aria-label="Voice call settings"
            aria-expanded={settingsOpen}
            className={`w-11 h-11 rounded-full flex items-center justify-center border backdrop-blur-md transition-colors cursor-pointer ${
              isDarkMode
                ? 'bg-white/[0.08] border-white/25 text-white hover:bg-white/[0.15]'
                : 'bg-black/[0.05] border-black/15 text-[#0F172A] hover:bg-black/[0.1]'
            }`}
          >
            <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
          </button>

          {/* Anchored Call Settings Popover (matches Screenshot 2) */}
          {settingsOpen && (
            <div
              ref={settingsMenuRef}
              role="menu"
              aria-label="Voice call settings menu"
              className={`absolute right-0 top-[calc(100%+10px)] z-40 w-[280px] rounded-2xl p-1.5 backdrop-blur-2xl shadow-[0_24px_56px_rgba(0,0,0,0.6)] border ${
                isDarkMode
                  ? 'bg-[#1A1B20]/95 border-white/[0.1] text-white'
                  : 'bg-white/95 border-slate-200 text-slate-900'
              }`}
            >
              {/* 1. Speech rate */}
              <button
                type="button"
                role="menuitem"
                onClick={() =>
                  void updatePreferences({
                    voice: { ...preferences.voice, speechRate: getNextVoiceRate(speechRate) },
                  })
                }
                className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm whitespace-nowrap transition-colors cursor-pointer ${
                  isDarkMode ? 'hover:bg-white/[0.07]' : 'hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-3 font-medium">
                  <Gauge className="w-4 h-4 opacity-80 shrink-0" aria-hidden="true" />
                  <span>Speech rate</span>
                </span>
                <span className="text-xs opacity-60 tabular-nums shrink-0">
                  {Number.isInteger(speechRate * 10) ? speechRate.toFixed(1) : speechRate}x
                </span>
              </button>

              {/* 2. Voice playback */}
              <button
                type="button"
                role="menuitem"
                onClick={() =>
                  void updatePreferences({
                    voice: {
                      ...preferences.voice,
                      preferredVoice: getNextVoiceProfile(preferredVoice),
                    },
                  })
                }
                className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm whitespace-nowrap transition-colors cursor-pointer ${
                  isDarkMode ? 'hover:bg-white/[0.07]' : 'hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-3 font-medium">
                  <AudioLines className="w-4 h-4 opacity-80 shrink-0" aria-hidden="true" />
                  <span>Voice playback</span>
                </span>
                <span className="text-xs opacity-60 shrink-0">{preferredVoice}</span>
              </button>

              {/* 3. Opening */}
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={openingGreeting}
                onClick={() =>
                  void updatePreferences({
                    voice: { ...preferences.voice, openingGreeting: !openingGreeting },
                  })
                }
                className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors cursor-pointer ${
                  isDarkMode ? 'hover:bg-white/[0.07]' : 'hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-3 font-medium">
                  <MessageCircle className="w-4 h-4 opacity-80" aria-hidden="true" />
                  <span>Opening</span>
                </span>
                <CallSwitch active={openingGreeting} isDarkMode={isDarkMode} />
              </button>

              {/* 4. Voice Interrupt */}
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={voiceInterrupt}
                onClick={() =>
                  void updatePreferences({
                    voice: { ...preferences.voice, voiceInterrupt: !voiceInterrupt },
                  })
                }
                className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors cursor-pointer ${
                  isDarkMode ? 'hover:bg-white/[0.07]' : 'hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-3 font-medium">
                  <UserRound className="w-4 h-4 opacity-80" aria-hidden="true" />
                  <span>Voice Interrupt</span>
                </span>
                <CallSwitch active={voiceInterrupt} isDarkMode={isDarkMode} />
              </button>

              {/* 5. Dark mode */}
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={isDarkMode}
                onClick={() =>
                  void updatePreferences({
                    themeMode: isDarkMode ? 'light' : 'dark',
                  })
                }
                className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors cursor-pointer ${
                  isDarkMode ? 'hover:bg-white/[0.07]' : 'hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-3 font-medium">
                  <Moon className="w-4 h-4 opacity-80" aria-hidden="true" />
                  <span>Dark mode</span>
                </span>
                <CallSwitch active={isDarkMode} isDarkMode={isDarkMode} />
              </button>

              {/* 6. Keyboard input */}
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={keyboardEnabled}
                onClick={() => {
                  const next = !keyboardEnabled;
                  if (!next) setKeyboardVisible(false);
                  void updatePreferences({
                    voice: { ...preferences.voice, keyboardInput: next },
                  });
                }}
                className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors cursor-pointer ${
                  isDarkMode ? 'hover:bg-white/[0.07]' : 'hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-3 font-medium">
                  <Keyboard className="w-4 h-4 opacity-80" aria-hidden="true" />
                  <span>Keyboard input</span>
                </span>
                <CallSwitch active={keyboardEnabled} isDarkMode={isDarkMode} />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* CENTER: Optional Live Captions when Captions button is toggled ON */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center w-full max-w-xl mx-auto px-2">
        {showCaptions && latestTurns.length > 0 && (
          <div className="w-full space-y-3 text-center">
            {latestTurns.map((turn) => (
              <p
                key={turn.id}
                className={`text-sm sm:text-base leading-relaxed ${
                  turn.role === 'user'
                    ? isDarkMode
                      ? 'text-white/60'
                      : 'text-slate-500'
                    : isDarkMode
                      ? 'text-white/95 font-medium'
                      : 'text-slate-900 font-medium'
                }`}
              >
                {turn.content || 'Thinking...'}
              </p>
            ))}
            {turns.length > 1 && (
              <button
                type="button"
                onClick={() => void handleSaveToChat()}
                className={`inline-flex items-center rounded-full px-3.5 py-1 text-xs font-medium border cursor-pointer ${
                  isDarkMode
                    ? 'border-white/20 bg-white/[0.08] text-white/85 hover:bg-white/[0.15]'
                    : 'border-slate-300 bg-white/70 text-slate-700 hover:bg-white'
                }`}
              >
                Continue in Chat
              </button>
            )}
          </div>
        )}
      </div>

      {/* BOTTOM: Frequency Dots/Bars + Status + Pause/End Buttons + Keyboard Toggle */}
      <div className="relative z-10 w-full max-w-md mx-auto flex flex-col items-center pb-3 space-y-5">
        {/* Frequency Movement + Status */}
        <div className="flex flex-col items-center gap-1.5 min-h-[60px] justify-end">
          <SpeechVisualizer
            bars={callBars}
            variant="call-dots"
            phase={callPhase}
            lightSurface={!isDarkMode}
          />
          <p
            className={`text-xs font-medium tracking-wide ${
              isDarkMode ? 'text-white/55' : 'text-slate-600'
            }`}
          >
            {statusMessage}
          </p>
        </div>

        {/* Inline Keyboard Input (when expanded) */}
        {keyboardEnabled && keyboardVisible && (
          <div
            className={`w-full flex items-center gap-2 rounded-full border px-3.5 py-1.5 backdrop-blur-xl ${
              isDarkMode
                ? 'bg-white/[0.1] border-white/20 text-white'
                : 'bg-white/85 border-slate-300 text-slate-900'
            }`}
          >
            <input
              type="text"
              value={draftInput}
              onChange={(e) => setDraftInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void submitVoiceTurn(draftInput);
                }
              }}
              placeholder="Ask or reply to Chatbot..."
              aria-label="Type message for voice call"
              className="flex-1 bg-transparent text-sm focus:outline-none placeholder:opacity-50"
            />
            <button
              type="button"
              disabled={!draftInput.trim() || isProcessing}
              onClick={() => void submitVoiceTurn(draftInput)}
              aria-label="Send voice turn"
              className="w-8 h-8 rounded-full bg-[#268AFF] text-white flex items-center justify-center disabled:opacity-40 cursor-pointer shrink-0"
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setKeyboardVisible(false)}
              aria-label="Hide keyboard"
              className="w-8 h-8 rounded-full flex items-center justify-center opacity-70 hover:opacity-100 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Pause & End Circular Call Buttons */}
        <div className="flex items-center justify-center gap-14">
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume voice call' : 'Pause voice call'}
              className={`w-[68px] h-[68px] rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
                isPaused
                  ? 'bg-[#268AFF] text-white'
                  : isDarkMode
                    ? 'bg-white/[0.13] hover:bg-white/[0.2] text-white'
                    : 'bg-slate-900/10 hover:bg-slate-900/15 text-slate-900'
              }`}
            >
              {isPaused ? (
                <Play className="w-7 h-7 fill-current ml-0.5" aria-hidden="true" />
              ) : (
                <Pause className="w-7 h-7 fill-current" aria-hidden="true" />
              )}
            </button>
            <span className={`text-xs ${isDarkMode ? 'text-white/60' : 'text-slate-600'}`}>
              {isPaused ? 'Resume' : 'Pause'}
            </span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => {
                abortRef.current?.abort();
                stopListening();
                stopSpeechOutput();
                setVoiceOpen(false);
              }}
              aria-label="End voice conversation"
              className={`w-[68px] h-[68px] rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
                isDarkMode
                  ? 'bg-white/[0.13] hover:bg-red-500/25 text-[#EF5350]'
                  : 'bg-slate-900/10 hover:bg-red-500/20 text-red-600'
              }`}
            >
              <Phone className="w-6 h-6 rotate-[135deg] fill-current" aria-hidden="true" />
            </button>
            <span className={`text-xs ${isDarkMode ? 'text-white/60' : 'text-slate-600'}`}>
              End
            </span>
          </div>
        </div>

        {/* Bottom "Tap to show keyboard" Trigger */}
        {keyboardEnabled && !keyboardVisible && (
          <button
            type="button"
            onClick={() => setKeyboardVisible(true)}
            className={`inline-flex items-center gap-2 text-xs py-1 transition-colors cursor-pointer ${
              isDarkMode
                ? 'text-white/45 hover:text-white/80'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tap to show keyboard</span>
          </button>
        )}
      </div>
    </div>
  );
};

const CallSwitch: React.FC<{ active: boolean; isDarkMode: boolean }> = ({
  active,
  isDarkMode,
}) => (
  <span
    aria-hidden="true"
    className={`relative inline-flex h-[22px] w-[40px] shrink-0 items-center rounded-full transition-colors ${
      active ? 'bg-[#10B981]' : isDarkMode ? 'bg-white/25' : 'bg-slate-300'
    }`}
  >
    <span
      className={`inline-block h-[16px] w-[16px] rounded-full bg-white shadow transition-transform ${
        active ? 'translate-x-[21px]' : 'translate-x-[3px]'
      }`}
    />
  </span>
);

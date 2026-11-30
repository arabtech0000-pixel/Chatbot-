import React from 'react';
import {
  Bell,
  Crown,
  Download,
  Globe,
  LogOut,
  Moon,
  Shield,
  Sliders,
  Sun,
  Trash2,
  Type,
  User,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type {
  FontFamilyOption,
  FontSizeOption,
  ReasoningMode,
  ThemeMode,
} from '../types/app';
import {
  GEMINI_VOICE_PROFILES,
  resolveGeminiVoiceName,
  VOICE_PROFILE_DESCRIPTIONS,
} from '../utils/audioBars';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassCard } from '../components/ui/GlassCard';
import { GlassSelect, type GlassSelectOption } from '../components/ui/GlassSelect';
import { PWAInstallButton } from '../components/ui/PWAInstallButton';

const THEME_OPTIONS: Array<GlassSelectOption<ThemeMode>> = [
  { value: 'dark', label: 'Dark Mode', description: 'Obsidian glass workspace' },
  { value: 'light', label: 'Light Mode', description: 'Crisp alabaster frosted surfaces' },
];

const FONT_FAMILY_OPTIONS: Array<GlassSelectOption<FontFamilyOption>> = [
  { value: 'DM Sans', label: 'DM Sans', description: 'Clean geometric workspace default' },
  { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', description: 'Modern editorial clarity' },
  { value: 'Manrope', label: 'Manrope', description: 'Balanced technical readability' },
  { value: 'JetBrains Mono', label: 'JetBrains Mono', description: 'Monospace engineering layout' },
];

const FONT_SIZE_OPTIONS: Array<GlassSelectOption<FontSizeOption>> = [
  { value: 'sm', label: 'Small (14px)', description: 'Compact information density' },
  { value: 'md', label: 'Medium (16px)', description: 'Recommended balanced scale' },
  { value: 'lg', label: 'Large (17.5px)', description: 'Comfortable reading size' },
  { value: 'xl', label: 'Extra Large (19px)', description: 'Maximum legibility' },
];

const LANGUAGE_OPTIONS: Array<GlassSelectOption<string>> = [
  { value: 'English (US)', label: 'English (US)' },
  { value: 'English (UK)', label: 'English (UK)' },
  { value: 'Arabic', label: 'Arabic' },
  { value: 'French', label: 'French' },
  { value: 'Spanish', label: 'Spanish' },
];

const REASONING_OPTIONS: Array<GlassSelectOption<ReasoningMode>> = [
  { value: 'instant', label: 'Instant', description: 'Fast replies with low latency' },
  { value: 'balanced', label: 'Balanced', description: 'Everyday reasoning and speed' },
  { value: 'high', label: 'High', description: 'Thorough analysis and multi-step logic' },
  { value: 'deep', label: 'Deep', description: 'Maximum reasoning depth' },
];

const SPEECH_RATE_OPTIONS: Array<GlassSelectOption<string>> = [
  { value: '0.85', label: '0.85x · Calm' },
  { value: '1', label: '1.0x · Natural' },
  { value: '1.15', label: '1.15x · Brisk' },
  { value: '1.3', label: '1.3x · Fast' },
];

const VOICE_PROFILE_OPTIONS: Array<GlassSelectOption<string>> = GEMINI_VOICE_PROFILES.map((name) => ({
  value: name,
  label: name,
  description: VOICE_PROFILE_DESCRIPTIONS[name],
}));

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  icon?: React.ReactNode;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  label,
  description,
  icon,
}) => (
  <div className="flex items-center justify-between gap-4 py-1">
    <div className="min-w-0">
      <div className="flex items-center gap-2 text-sm font-medium text-[var(--kimi-text-primary)]">
        {icon}
        <span>{label}</span>
      </div>
      {description && (
        <p className="text-xs text-[var(--kimi-text-secondary)] mt-0.5">{description}</p>
      )}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#268AFF]/70 ${
        checked
          ? 'bg-[#268AFF] border-[#5AA8FF]/60'
          : 'bg-[var(--kimi-surface-subtle)] border-[var(--kimi-border-silver)]'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-150 ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
);

export const SettingsPage: React.FC = () => {
  const {
    user,
    preferences,
    updatePreferences,
    aiStatus,
    chats,
    projects,
    files,
    clearAllChats,
    signOut,
    navigate,
    showToast,
  } = useApp();

  const modelOptions: Array<GlassSelectOption<string>> = aiStatus.models
    .filter((m) => !m.requiresPaidKey)
    .map((m) => ({
      value: m.id,
      label: m.displayName,
      description: m.description,
    }));

  const handleExportWorkspace = () => {
    const payload = JSON.stringify({ user, preferences, chats, projects, files }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kimi-workspace-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Workspace data exported');
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-10 pt-4 sm:pt-6 pb-safe-bar sm:pb-8">
      <div className="max-w-3xl mx-auto space-y-5 pb-6">
        {/* Account & Plan Card */}
        <GlassCard className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#2B6CB0] to-[#1A365D] border border-[#268AFF]/45 flex items-center justify-center text-sm font-semibold text-white shrink-0">
                {user.avatarInitials}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-[var(--kimi-text-primary)] truncate">
                    {user.name}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#268AFF]/15 border border-[#268AFF]/30 px-2.5 py-0.5 text-[11px] font-medium text-[#268AFF]">
                    {user.subscriptionPlan}
                  </span>
                </div>
                <p className="text-xs text-[var(--kimi-text-secondary)] truncate mt-0.5">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <GlassButton variant="glass" size="sm" onClick={() => navigate('profile')}>
                <User className="w-3.5 h-3.5" />
                <span>Profile</span>
              </GlassButton>
              <GlassButton variant="glass" size="sm" onClick={() => navigate('upgrade')}>
                <Crown className="w-3.5 h-3.5 text-[#268AFF]" />
                <span>Plans</span>
              </GlassButton>
              <GlassButton variant="danger" size="sm" onClick={signOut}>
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </GlassButton>
            </div>
          </div>
        </GlassCard>

        {/* Display, Font & Theme */}
        <GlassCard className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            {preferences.themeMode === 'light' ? (
              <Sun className="w-4 h-4 text-[#268AFF]" />
            ) : (
              <Moon className="w-4 h-4 text-[#268AFF]" />
            )}
            <div>
              <h3 className="text-sm font-semibold text-[var(--kimi-text-primary)]">
                Display, Font & Language
              </h3>
              <p className="text-xs text-[var(--kimi-text-secondary)]">
                Choose Dark or Light mode, workspace typeface, and comfortable reading size
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <GlassSelect
              id="pref-theme-mode"
              label="Theme Mode"
              labelIcon={
                preferences.themeMode === 'light' ? (
                  <Sun className="w-3.5 h-3.5" />
                ) : (
                  <Moon className="w-3.5 h-3.5" />
                )
              }
              value={preferences.themeMode ?? 'dark'}
              options={THEME_OPTIONS}
              onChange={(themeMode) => {
                void updatePreferences({ themeMode });
                showToast(`Switched to ${themeMode === 'light' ? 'Light' : 'Dark'} mode`);
              }}
            />

            <GlassSelect
              id="pref-language"
              label="Language"
              labelIcon={<Globe className="w-3.5 h-3.5" />}
              value={preferences.language}
              options={LANGUAGE_OPTIONS}
              onChange={(language) => {
                void updatePreferences({ language });
                showToast('Language preference saved');
              }}
            />

            <GlassSelect
              id="pref-font-family"
              label="Choose Font"
              labelIcon={<Type className="w-3.5 h-3.5" />}
              value={preferences.fontFamily ?? 'DM Sans'}
              options={FONT_FAMILY_OPTIONS}
              onChange={(fontFamily) => {
                void updatePreferences({ fontFamily });
                showToast(`Font changed to ${fontFamily}`);
              }}
            />

            <GlassSelect
              id="pref-font-size"
              label="Font Size"
              value={preferences.fontSize ?? 'md'}
              options={FONT_SIZE_OPTIONS}
              onChange={(fontSize) => {
                void updatePreferences({ fontSize });
                showToast('Font size updated');
              }}
            />
          </div>
        </GlassCard>

        {/* Upgraded Model Preferences */}
        <GlassCard className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-4 h-4 text-[#268AFF]" />
            <div>
              <h3 className="text-sm font-semibold text-[var(--kimi-text-primary)]">
                Model Preferences
              </h3>
              <p className="text-xs text-[var(--kimi-text-secondary)]">
                Set the default model and reasoning depth for new conversations
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <GlassSelect
              id="pref-model"
              label="Default Model"
              value={preferences.defaultModelId}
              options={modelOptions}
              onChange={(defaultModelId) => {
                void updatePreferences({ defaultModelId });
                showToast('Default model updated');
              }}
            />

            <GlassSelect
              id="pref-mode"
              label="Default Reasoning Mode"
              value={preferences.defaultReasoningMode}
              options={REASONING_OPTIONS}
              onChange={(defaultReasoningMode) => {
                void updatePreferences({ defaultReasoningMode });
                showToast('Default reasoning mode updated');
              }}
            />
          </div>
        </GlassCard>

        {/* Notifications & Voice */}
        <GlassCard className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Bell className="w-4 h-4 text-[#268AFF]" />
            <h3 className="text-sm font-semibold text-[var(--kimi-text-primary)]">
              Notifications & Voice
            </h3>
          </div>

          <div className="space-y-3.5">
            <ToggleSwitch
              label="Desktop response notifications"
              description="Alert when long research or multi-step generations finish"
              checked={preferences.notifications.desktopAlerts}
              onChange={(desktopAlerts) =>
                void updatePreferences({
                  notifications: { ...preferences.notifications, desktopAlerts },
                })
              }
            />

            <ToggleSwitch
              label="Auto-speak voice replies"
              description="Speak responses automatically during Voice & Learning conversations"
              icon={<Volume2 className="w-3.5 h-3.5 text-[#268AFF]" />}
              checked={preferences.voice.autoSpeakReplies}
              onChange={(autoSpeakReplies) =>
                void updatePreferences({
                  voice: { ...preferences.voice, autoSpeakReplies },
                })
              }
            />

            <div className="pt-2 border-t border-[var(--kimi-border-hairline)] grid grid-cols-1 sm:grid-cols-2 gap-4">
              <GlassSelect
                id="pref-voice-profile"
                label="AI English Voice"
                value={resolveGeminiVoiceName(preferences.voice.preferredVoice)}
                options={VOICE_PROFILE_OPTIONS}
                onChange={(preferredVoice) => {
                  void updatePreferences({
                    voice: { ...preferences.voice, preferredVoice },
                  });
                  showToast(`AI voice set to ${preferredVoice}`);
                }}
              />

              <GlassSelect
                id="pref-speech-rate"
                label="Voice Playback Speed"
                value={String(preferences.voice.speechRate ?? 1)}
                options={SPEECH_RATE_OPTIONS}
                onChange={(val) =>
                  void updatePreferences({
                    voice: { ...preferences.voice, speechRate: Number(val) },
                  })
                }
              />
            </div>
          </div>
        </GlassCard>

        {/* Privacy & Data Management */}
        <GlassCard className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Shield className="w-4 h-4 text-[#268AFF]" />
            <h3 className="text-sm font-semibold text-[var(--kimi-text-primary)]">
              Privacy & Data
            </h3>
          </div>

          <ToggleSwitch
            label="Save conversation history to workspace storage"
            description="Keep threads, project context, and studio artifacts synced across sessions"
            checked={preferences.privacy.saveHistory}
            onChange={(saveHistory) =>
              void updatePreferences({
                privacy: { ...preferences.privacy, saveHistory },
              })
            }
          />

          <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[var(--kimi-border-hairline)]">
            <GlassButton variant="glass" size="sm" onClick={handleExportWorkspace}>
              <Download className="w-3.5 h-3.5 text-[#268AFF]" />
              <span>Export Workspace Data</span>
            </GlassButton>
            <GlassButton variant="danger" size="sm" onClick={() => void clearAllChats()}>
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Chat History</span>
            </GlassButton>
            <PWAInstallButton compact />
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

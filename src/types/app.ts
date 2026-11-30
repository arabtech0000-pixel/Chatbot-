export type ViewportTier = 'mobile' | 'tablet' | 'desktop' | 'large-desktop';

export type WorkspacePage =
  | 'home'
  | 'chat'
  | 'chats'
  | 'projects'
  | 'project-detail'
  | '3d-make'
  | 'slides'
  | 'files'
  | 'discover'
  | 'library'
  | 'schedule'
  | 'plugins'
  | 'remote'
  | 'integrations'
  | 'settings'
  | 'help'
  | 'profile'
  | 'upgrade';

export type ReasoningMode = 'instant' | 'balanced' | 'high' | 'deep';

export interface AIModelOption {
  id: string;
  displayName: string;
  shortLabel: string;
  description: string;
  capabilities: string[];
  modes: ReasoningMode[];
  defaultMode: ReasoningMode;
  requiresPaidKey: boolean;
  connected: boolean;
  providerModel: string;
}

export interface AttachmentItem {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  dataUrl?: string;
  textContent?: string;
  createdAt: string;
  source: 'upload' | 'generated';
}

export interface ChatMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  modelId?: string;
  reasoningMode?: ReasoningMode;
  attachments?: AttachmentItem[];
  feedback?: 'up' | 'down' | null;
  stopped?: boolean;
  error?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  modelId: string;
  reasoningMode: ReasoningMode;
  projectId?: string | null;
  pinned?: boolean;
  messages: ChatMessageItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  instructions?: string;
  createdAt: string;
  updatedAt: string;
}

export type ScenePartShape = 'box' | 'cylinder' | 'sphere' | 'cone' | 'torus' | 'capsule';

export interface Scene3DPart {
  name: string;
  shape: ScenePartShape;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
  metalness: number;
  roughness: number;
  emissive?: string;
  emissiveIntensity?: number;
}

export interface Scene3DBlueprint {
  id: string;
  title: string;
  prompt: string;
  summary: string;
  styleTag: string;
  parts: Scene3DPart[];
  createdAt: string;
}

export interface SlideItem {
  id: string;
  title: string;
  subtitle?: string;
  layout: 'title' | 'bullets' | 'split' | 'metrics';
  bullets: string[];
  metricValue?: string;
  metricLabel?: string;
  speakerNotes?: string;
}

export interface SlideDeck {
  id: string;
  topic: string;
  description: string;
  style: string;
  slides: SlideItem[];
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  avatarInitials: string;
  subscriptionPlan: 'Free' | 'Chatbot Plus' | 'Chatbot Pro';
  subscriptionStatus: string;
}

export type ThemeMode = 'dark' | 'light';
export type FontFamilyOption = 'DM Sans' | 'Plus Jakarta Sans' | 'Manrope' | 'JetBrains Mono';
export type FontSizeOption = 'sm' | 'md' | 'lg' | 'xl';

export interface UserPreferences {
  language: string;
  themeMode: ThemeMode;
  fontFamily: FontFamilyOption;
  fontSize: FontSizeOption;
  appearance?: 'Obsidian Glass' | 'Midnight Slate';
  notifications: {
    desktopAlerts: boolean;
    soundEffects: boolean;
    productUpdates: boolean;
  };
  voice: {
    autoSpeakReplies: boolean;
    speechRate: number;
    preferredVoice: string;
    openingGreeting?: boolean;
    voiceInterrupt?: boolean;
    keyboardInput?: boolean;
  };
  privacy: {
    saveHistory: boolean;
    improveModel: boolean;
  };
  defaultModelId: string;
  defaultReasoningMode: ReasoningMode;
}

export interface AIStatusResponse {
  connected: boolean;
  reason?: string;
  models: AIModelOption[];
}

export interface ScheduledTaskItem {
  id: string;
  title: string;
  prompt: string;
  cadence: 'Daily' | 'Weekdays' | 'Weekly' | 'Monthly';
  time: string;
  enabled: boolean;
  lastRunAt?: string;
  createdAt: string;
}

export interface LibraryFavoriteItem {
  id: string;
  kind: 'chat' | 'file' | 'project' | 'slide' | '3d' | 'note';
  title: string;
  subtitle: string;
  refId?: string;
  createdAt: string;
}

export interface RemoteDeviceLink {
  paired: boolean;
  deviceName: string;
  pairingCode?: string;
  pairedAt?: string;
}

export interface LibraryFolderItem {
  id: string;
  name: string;
  createdAt: string;
}

export interface WorkspaceExtras {
  favorites: LibraryFavoriteItem[];
  scheduledTasks: ScheduledTaskItem[];
  installedPluginIds: string[];
  remote: RemoteDeviceLink;
  libraryFolders?: LibraryFolderItem[];
  trashedFileIds?: string[];
}

export interface AppBootstrapData {
  chats: ChatSession[];
  projects: ProjectItem[];
  files: AttachmentItem[];
  creations3D: Scene3DBlueprint[];
  slideDecks: SlideDeck[];
  user: UserProfile;
  preferences: UserPreferences;
  extras?: WorkspaceExtras;
}

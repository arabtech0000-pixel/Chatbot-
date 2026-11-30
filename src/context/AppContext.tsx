import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { apiClient, loadOfflineCache, saveOfflineCache } from '../services/apiClient';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  firebaseAuth,
  formatFirebaseErrorMessage,
  googleProvider,
} from '../services/firebaseClient';
import {
  ensureUserWorkspaceSeeded,
  realtimeDbService,
  subscribeToUserWorkspace,
} from '../services/realtimeDbService';
import {
  deriveChatTitle,
  prepareMessagesForStreamApi,
  sortChatsWithPinned,
} from '../utils/chatHelpers';
import { playGeminiSpeech } from '../utils/speechPlayer';
import { isValidAIStatusPayload, isValidBootstrapPayload } from '../utils/apiValidation';
import { getFontFamilyCss, getRootFontSizePx } from '../utils/uiHelpers';
import type {
  AIModelOption,
  AIStatusResponse,
  AppBootstrapData,
  AttachmentItem,
  ChatMessageItem,
  ChatSession,
  LibraryFavoriteItem,
  LibraryFolderItem,
  ProjectItem,
  ReasoningMode,
  RemoteDeviceLink,
  Scene3DBlueprint,
  ScheduledTaskItem,
  SlideDeck,
  UserPreferences,
  UserProfile,
  WorkspaceExtras,
  WorkspacePage,
} from '../types/app';

const DEFAULT_MODELS: AIModelOption[] = [
  {
    id: 'k2-8-preview-high',
    displayName: 'K2.8 Preview',
    shortLabel: 'K2.8 Preview',
    description: 'Well-rounded and efficient for everyday tasks',
    capabilities: ['Text & Code', 'Vision & PDF', 'Adaptive Reasoning'],
    modes: ['balanced', 'high', 'deep'],
    defaultMode: 'high',
    requiresPaidKey: false,
    connected: false,
    providerModel: 'gemini-4-hydrogen',
  },
  {
    id: 'k2-8-fast-lite',
    displayName: 'Instant',
    shortLabel: 'Instant',
    description: 'Fast chat, quick replies',
    capabilities: ['Low Latency', 'Summarization', 'Quick Q&A'],
    modes: ['instant'],
    defaultMode: 'instant',
    requiresPaidKey: false,
    connected: false,
    providerModel: 'gemini-3.1-flash-lite',
  },
  {
    id: 'k2-8-research',
    displayName: 'K3',
    shortLabel: 'K3 Research',
    description: 'Extended reasoning paired with live web search grounding',
    capabilities: ['Live Search', 'Deep Synthesis', 'Citations'],
    modes: ['balanced', 'high', 'deep'],
    defaultMode: 'high',
    requiresPaidKey: false,
    connected: false,
    providerModel: 'gemini-4-hydrogen',
  },
  {
    id: 'k2-8-pro-neon',
    displayName: 'K3.1 Pro',
    shortLabel: 'K3.1 Pro',
    description: 'Complex tasks and professional work, all-around flagship',
    capabilities: ['Paid Tier Only', 'Complex STEM', 'Architecture'],
    modes: ['balanced', 'high', 'deep'],
    defaultMode: 'high',
    requiresPaidKey: true,
    connected: false,
    providerModel: 'gemini-4-neon',
  },
];

const DEFAULT_USER: UserProfile = {
  name: 'Ashiraf Ashes',
  email: 'arabtech0000@gmail.com',
  avatarInitials: 'AA',
  subscriptionPlan: 'Free',
  subscriptionStatus: 'Active Free Tier · Upgrade not configured',
};

const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'English (US)',
  themeMode: 'dark',
  fontFamily: 'DM Sans',
  fontSize: 'md',
  appearance: 'Obsidian Glass',
  notifications: {
    desktopAlerts: true,
    soundEffects: false,
    productUpdates: true,
  },
  voice: {
    autoSpeakReplies: false,
    speechRate: 1.0,
    preferredVoice: 'Zephyr',
    openingGreeting: true,
    voiceInterrupt: false,
    keyboardInput: true,
  },
  privacy: {
    saveHistory: true,
    improveModel: false,
  },
  defaultModelId: 'k2-8-fast-lite',
  defaultReasoningMode: 'instant',
};

const DEFAULT_EXTRAS: WorkspaceExtras = {
  favorites: [],
  scheduledTasks: [],
  installedPluginIds: ['kimi-workspace-core'],
  remote: {
    paired: false,
    deviceName: 'Chatbot Desktop Companion',
  },
  libraryFolders: [],
  trashedFileIds: [],
};

interface AppContextValue {
  isBootstrapping: boolean;
  activePage: WorkspacePage;
  navigate: (page: WorkspacePage) => void;
  goBack: () => void;

  isSidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;

  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;

  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  isCreateProjectOpen: boolean;
  setCreateProjectOpen: (open: boolean) => void;

  isVoiceOpen: boolean;
  setVoiceOpen: (open: boolean) => void;

  aiStatus: AIStatusResponse;
  activeModel: AIModelOption;
  activeModelId: string;
  reasoningMode: ReasoningMode;
  setModelAndMode: (modelId: string, mode?: ReasoningMode) => void;

  chats: ChatSession[];
  activeChat: ChatSession | null;
  activeChatId: string | null;
  startNewChat: (projectId?: string | null) => void;
  openChat: (chatId: string) => void;
  renameChat: (chatId: string, title: string) => Promise<void>;
  togglePinChat: (chatId: string) => Promise<void>;
  deleteChat: (chatId: string) => Promise<void>;
  clearAllChats: () => Promise<void>;

  isStreaming: boolean;
  sendMessage: (
    text: string,
    attachments?: AttachmentItem[],
    options?: { projectId?: string | null; chatId?: string | null }
  ) => Promise<void>;
  stopGeneration: () => void;
  regenerateAssistantMessage: (chatId: string, assistantMessageId: string) => Promise<void>;
  continueAssistantMessage: (chatId: string, assistantMessageId: string) => Promise<void>;
  editAndResendMessage: (chatId: string, userMessageId: string, newContent: string) => Promise<void>;
  setMessageFeedback: (chatId: string, messageId: string, feedback: 'up' | 'down' | null) => Promise<void>;

  projects: ProjectItem[];
  activeProject: ProjectItem | null;
  activeProjectId: string | null;
  openProject: (projectId: string) => void;
  createProject: (name: string, description: string, instructions?: string) => Promise<ProjectItem>;
  renameProject: (projectId: string, name: string, description?: string) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;

  files: AttachmentItem[];
  uploadFile: (file: AttachmentItem) => Promise<AttachmentItem>;
  deleteFile: (fileId: string) => Promise<void>;

  creations3D: Scene3DBlueprint[];
  addCreation3D: (blueprint: Scene3DBlueprint) => void;
  deleteCreation3D: (id: string) => Promise<void>;

  slideDecks: SlideDeck[];
  saveSlideDeck: (deck: SlideDeck) => Promise<void>;
  deleteSlideDeck: (id: string) => Promise<void>;

  user: UserProfile;
  preferences: UserPreferences;
  isSignedOut: boolean;
  firebaseUser: FirebaseUser | null;
  isAuthReady: boolean;
  rtdbConnected: boolean;
  firebaseError: string | null;
  clearFirebaseError: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => void;
  signInDemoAccount: () => void;
  updateUser: (patch: Partial<UserProfile>) => Promise<void>;
  updatePreferences: (patch: Partial<UserPreferences>) => Promise<void>;

  extras: WorkspaceExtras;
  toggleFavorite: (item: Omit<LibraryFavoriteItem, 'createdAt'>) => Promise<boolean>;
  upsertScheduledTask: (task: ScheduledTaskItem) => Promise<void>;
  deleteScheduledTask: (taskId: string) => Promise<void>;
  togglePlugin: (pluginId: string) => Promise<boolean>;
  updateRemoteLink: (patch: Partial<RemoteDeviceLink>) => Promise<void>;
  createLibraryFolder: (name: string) => Promise<void>;
  deleteLibraryFolder: (folderId: string) => Promise<void>;
  toggleFileTrash: (fileId: string, trashed?: boolean) => Promise<void>;

  libraryViewMode: 'grid' | 'list';
  setLibraryViewMode: (mode: 'grid' | 'list') => void;
  libraryFilter: 'all' | 'images' | 'documents';
  setLibraryFilter: (filter: 'all' | 'images' | 'documents') => void;
  librarySelectMode: boolean;
  setLibrarySelectMode: (select: boolean) => void;
  libraryShowTrash: boolean;
  setLibraryShowTrash: (show: boolean) => void;
  isLibraryFolderModalOpen: boolean;
  setLibraryFolderModalOpen: (open: boolean) => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [pageHistory, setPageHistory] = useState<WorkspacePage[]>(['home']);
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isCreateProjectOpen, setCreateProjectOpen] = useState(false);
  const [isVoiceOpen, setVoiceOpen] = useState(false);

  const [aiStatus, setAiStatus] = useState<AIStatusResponse>({
    connected: false,
    models: DEFAULT_MODELS,
  });
  const [activeModelId, setActiveModelId] = useState('k2-8-fast-lite');
  const [reasoningMode, setReasoningMode] = useState<ReasoningMode>('instant');

  const [chats, setChats] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [files, setFiles] = useState<AttachmentItem[]>([]);
  const [creations3D, setCreations3D] = useState<Scene3DBlueprint[]>([]);
  const [slideDecks, setSlideDecks] = useState<SlideDeck[]>([]);
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [extras, setExtras] = useState<WorkspaceExtras>(DEFAULT_EXTRAS);
  const [isSignedOut, setIsSignedOut] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [rtdbConnected, setRtdbConnected] = useState(false);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);

  const [isStreaming, setIsStreaming] = useState(false);
  const [libraryViewMode, setLibraryViewMode] = useState<'grid' | 'list'>('grid');
  const [libraryFilter, setLibraryFilter] = useState<'all' | 'images' | 'documents'>('all');
  const [librarySelectMode, setLibrarySelectMode] = useState(false);
  const [libraryShowTrash, setLibraryShowTrash] = useState(false);
  const [isLibraryFolderModalOpen, setLibraryFolderModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const firebaseUidRef = useRef<string | null>(null);
  const latestDataRef = useRef<AppBootstrapData>({
    chats: [],
    projects: [],
    files: [],
    creations3D: [],
    slideDecks: [],
    user: DEFAULT_USER,
    preferences: DEFAULT_PREFERENCES,
    extras: DEFAULT_EXTRAS,
  });

  latestDataRef.current = {
    chats,
    projects,
    files,
    creations3D,
    slideDecks,
    user,
    preferences,
    extras,
  };

  const activePage = pageHistory[pageHistory.length - 1] ?? 'home';

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3200);
  }, []);

  const navigate = useCallback((page: WorkspacePage) => {
    setDrawerOpen(false);
    setPageHistory((prev) => {
      if (prev[prev.length - 1] === page) return prev;
      return [...prev.slice(-15), page];
    });
  }, []);

  const goBack = useCallback(() => {
    setPageHistory((prev) => {
      if (prev.length <= 1) return ['home'];
      return prev.slice(0, -1);
    });
  }, []);

  // Load initial persistent state from server or offline cache
  useEffect(() => {
    let active = true;
    (async () => {
      const cached = loadOfflineCache();
      if (cached && active) {
        setChats(cached.chats);
        setProjects(cached.projects);
        setFiles(cached.files);
        setCreations3D(cached.creations3D);
        setSlideDecks(cached.slideDecks);
        setUser(cached.user);
        setPreferences({
          ...DEFAULT_PREFERENCES,
          ...cached.preferences,
          voice: {
            ...DEFAULT_PREFERENCES.voice,
            ...cached.preferences?.voice,
          },
        });
        if (cached.extras) {
          setExtras({
            favorites: cached.extras.favorites ?? DEFAULT_EXTRAS.favorites,
            scheduledTasks: cached.extras.scheduledTasks ?? DEFAULT_EXTRAS.scheduledTasks,
            installedPluginIds: cached.extras.installedPluginIds ?? DEFAULT_EXTRAS.installedPluginIds,
            remote: { ...DEFAULT_EXTRAS.remote, ...(cached.extras.remote ?? {}) },
            libraryFolders: cached.extras.libraryFolders ?? [],
            trashedFileIds: cached.extras.trashedFileIds ?? [],
          });
        }
      }

      try {
        const [bootstrapRes, statusRes] = await Promise.allSettled([
          apiClient.getBootstrap(),
          apiClient.getAIStatus(),
        ]);
        if (!active) return;

        if (bootstrapRes.status === 'fulfilled' && isValidBootstrapPayload(bootstrapRes.value)) {
          const bootstrap = bootstrapRes.value;
          setChats(bootstrap.chats);
          setProjects(bootstrap.projects);
          setFiles(bootstrap.files);
          setCreations3D(bootstrap.creations3D);
          setSlideDecks(bootstrap.slideDecks);
          setUser(bootstrap.user);
          setPreferences({
            ...DEFAULT_PREFERENCES,
            ...bootstrap.preferences,
            voice: {
              ...DEFAULT_PREFERENCES.voice,
              ...bootstrap.preferences?.voice,
            },
          });
          if (bootstrap.extras) {
            setExtras({
              favorites: bootstrap.extras.favorites ?? DEFAULT_EXTRAS.favorites,
              scheduledTasks: bootstrap.extras.scheduledTasks ?? DEFAULT_EXTRAS.scheduledTasks,
              installedPluginIds: bootstrap.extras.installedPluginIds ?? DEFAULT_EXTRAS.installedPluginIds,
              remote: { ...DEFAULT_EXTRAS.remote, ...(bootstrap.extras.remote ?? {}) },
              libraryFolders: bootstrap.extras.libraryFolders ?? [],
              trashedFileIds: bootstrap.extras.trashedFileIds ?? [],
            });
          }
          setActiveModelId(bootstrap.preferences.defaultModelId || 'k2-8-fast-lite');
          setReasoningMode(bootstrap.preferences.defaultReasoningMode || 'instant');
          saveOfflineCache(bootstrap);
        }

        if (statusRes.status === 'fulfilled' && isValidAIStatusPayload(statusRes.value)) {
          setAiStatus(statusRes.value);
        }
      } catch {
        // Offline or server unavailable; cached/default data remains active
      } finally {
        if (active) setIsBootstrapping(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Sync offline cache whenever store slices change
  useEffect(() => {
    if (isBootstrapping) return;
    saveOfflineCache({
      chats,
      projects,
      files,
      creations3D,
      slideDecks,
      user,
      preferences,
      extras,
    });
  }, [isBootstrapping, chats, projects, files, creations3D, slideDecks, user, preferences, extras]);

  // Firebase Authentication & Realtime Database Live Workspace Sync
  useEffect(() => {
    let rtdbUnsub: (() => void) | null = null;
    const authUnsub = onAuthStateChanged(firebaseAuth, (fbUser) => {
      if (rtdbUnsub) {
        rtdbUnsub();
        rtdbUnsub = null;
      }

      setFirebaseUser(fbUser);
      firebaseUidRef.current = fbUser?.uid ?? null;
      setIsAuthReady(true);

      if (!fbUser) {
        setRtdbConnected(false);
        return;
      }

      setIsSignedOut(false);
      setFirebaseError(null);

      const displayName =
        fbUser.displayName?.trim() || fbUser.email?.split('@')[0] || latestDataRef.current.user.name;
      const email = fbUser.email?.trim() || latestDataRef.current.user.email;
      const avatarInitials =
        displayName
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase() ?? '')
          .join('') || 'U';

      const syncedProfile: UserProfile = {
        ...latestDataRef.current.user,
        name: displayName,
        email,
        avatarInitials,
      };
      setUser(syncedProfile);

      void ensureUserWorkspaceSeeded(fbUser.uid, {
        ...latestDataRef.current,
        user: syncedProfile,
      }).catch((err) => {
        setFirebaseError(formatFirebaseErrorMessage(err));
      });

      rtdbUnsub = subscribeToUserWorkspace(
        fbUser.uid,
        (remoteData) => {
          setRtdbConnected(true);
          setFirebaseError(null);
          if (remoteData.user) setUser(remoteData.user);
          if (remoteData.preferences) {
            setPreferences((prev) => ({
              ...prev,
              ...remoteData.preferences,
              notifications: {
                ...prev.notifications,
                ...(remoteData.preferences?.notifications ?? {}),
              },
              voice: {
                ...prev.voice,
                ...(remoteData.preferences?.voice ?? {}),
              },
              privacy: {
                ...prev.privacy,
                ...(remoteData.preferences?.privacy ?? {}),
              },
            }));
          }
          if (Array.isArray(remoteData.chats)) setChats(remoteData.chats);
          if (Array.isArray(remoteData.projects)) setProjects(remoteData.projects);
          if (Array.isArray(remoteData.files)) setFiles(remoteData.files);
          if (Array.isArray(remoteData.creations3D)) setCreations3D(remoteData.creations3D);
          if (Array.isArray(remoteData.slideDecks)) setSlideDecks(remoteData.slideDecks);
          if (remoteData.extras) {
            setExtras((prev) => ({
              favorites: remoteData.extras?.favorites ?? prev.favorites,
              scheduledTasks: remoteData.extras?.scheduledTasks ?? prev.scheduledTasks,
              installedPluginIds: remoteData.extras?.installedPluginIds ?? prev.installedPluginIds,
              remote: { ...prev.remote, ...(remoteData.extras?.remote ?? {}) },
              libraryFolders: remoteData.extras?.libraryFolders ?? prev.libraryFolders ?? [],
              trashedFileIds: remoteData.extras?.trashedFileIds ?? prev.trashedFileIds ?? [],
            }));
          }
        },
        (msg) => {
          setRtdbConnected(false);
          setFirebaseError(msg);
        }
      );
    });

    return () => {
      if (rtdbUnsub) rtdbUnsub();
      authUnsub();
    };
  }, []);

  // Apply theme mode, font family, and font size globally
  useEffect(() => {
    const root = document.documentElement;
    const isLight = preferences.themeMode === 'light';
    root.classList.remove('dark', 'light');
    root.classList.add(isLight ? 'light' : 'dark');

    const fonts = getFontFamilyCss(preferences.fontFamily ?? 'DM Sans');
    root.style.setProperty('--kimi-font-body', fonts.body);
    root.style.setProperty('--kimi-font-sans', fonts.heading);
    root.style.setProperty('--kimi-root-size', getRootFontSizePx(preferences.fontSize ?? 'md'));

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isLight ? '#f3f5f8' : '#101010');
    }
  }, [preferences.themeMode, preferences.fontFamily, preferences.fontSize]);

  // Global keyboard shortcut: Cmd/Ctrl + K or '/' for Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeModel = useMemo(() => {
    const models = Array.isArray(aiStatus?.models) && aiStatus.models.length > 0
      ? aiStatus.models
      : DEFAULT_MODELS;
    return (
      models.find((m) => m.id === activeModelId) ??
      models[0] ??
      DEFAULT_MODELS[0]
    );
  }, [aiStatus?.models, activeModelId]);

  const setModelAndMode = useCallback(
    (modelId: string, mode?: ReasoningMode) => {
      const models = Array.isArray(aiStatus?.models) ? aiStatus.models : DEFAULT_MODELS;
      const target = models.find((m) => m.id === modelId);
      setActiveModelId(modelId);
      const nextMode = mode ?? target?.defaultMode ?? 'high';
      setReasoningMode(nextMode);
      void apiClient
        .updatePreferences({ defaultModelId: modelId, defaultReasoningMode: nextMode })
        .catch(() => {});
    },
    [aiStatus?.models]
  );

  const activeChat = useMemo(
    () => (Array.isArray(chats) ? chats.find((c) => c.id === activeChatId) ?? null : null),
    [chats, activeChatId]
  );

  const activeProject = useMemo(
    () => (Array.isArray(projects) ? projects.find((p) => p.id === activeProjectId) ?? null : null),
    [projects, activeProjectId]
  );

  const startNewChat = useCallback(
    (projectId: string | null = null) => {
      abortControllerRef.current?.abort();
      setIsStreaming(false);
      setActiveChatId(null);
      if (projectId) {
        setActiveProjectId(projectId);
        navigate('project-detail');
      } else {
        setActiveProjectId(null);
        navigate('home');
      }
    },
    [navigate]
  );

  const openChat = useCallback(
    (chatId: string) => {
      abortControllerRef.current?.abort();
      setIsStreaming(false);
      setActiveChatId(chatId);
      navigate('chat');
    },
    [navigate]
  );

  const persistChatState = useCallback((chat: ChatSession) => {
    setChats((prev) => {
      const idx = prev.findIndex((c) => c.id === chat.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = chat;
        return next;
      }
      return [chat, ...prev];
    });
    void apiClient.saveChat(chat).catch(() => {});
    if (firebaseUidRef.current) {
      void realtimeDbService.saveChat(firebaseUidRef.current, chat).catch(() => {});
    }
  }, []);

  const streamAssistantIntoChat = useCallback(
    async (
      baseChat: ChatSession,
      assistantMsgId: string,
      historyForModel: ChatMessageItem[],
      systemInstruction?: string
    ) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      setIsStreaming(true);

      let accumulated = '';
      try {
        await apiClient.streamChat({
          chatId: baseChat.id,
          modelId: baseChat.modelId,
          reasoningMode: baseChat.reasoningMode,
          systemInstruction,
          signal: controller.signal,
          messages: prepareMessagesForStreamApi(historyForModel),
          onDelta: (delta) => {
            accumulated += delta;
            setChats((prev) =>
              prev.map((c) => {
                if (c.id !== baseChat.id) return c;
                return {
                  ...c,
                  updatedAt: new Date().toISOString(),
                  messages: c.messages.map((m) =>
                    m.id === assistantMsgId ? { ...m, content: accumulated } : m
                  ),
                };
              })
            );
          },
        });

        const finalChat: ChatSession = {
          ...baseChat,
          updatedAt: new Date().toISOString(),
          messages: baseChat.messages.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: accumulated,
                  error: accumulated.trim() ? undefined : 'No response received from AI model.',
                }
              : m
          ),
        };
        persistChatState(finalChat);
        if (
          accumulated.trim() &&
          latestDataRef.current.preferences.voice.autoSpeakReplies
        ) {
          void playGeminiSpeech({
            text: accumulated,
            voiceProfile: latestDataRef.current.preferences.voice.preferredVoice,
            rate: latestDataRef.current.preferences.voice.speechRate || 1,
          });
        }
      } catch (err) {
        const isAbort = err instanceof DOMException && err.name === 'AbortError';
        const errMsg = isAbort
          ? undefined
          : err instanceof Error
            ? err.message
            : 'Unable to reach AI service.';

        setChats((prev) =>
          prev.map((c) => {
            if (c.id !== baseChat.id) return c;
            const updated: ChatSession = {
              ...c,
              updatedAt: new Date().toISOString(),
              messages: c.messages.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      content: accumulated,
                      stopped: isAbort,
                      error: errMsg,
                    }
                  : m
              ),
            };
            void apiClient.saveChat(updated).catch(() => {});
            return updated;
          })
        );
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setIsStreaming(false);
      }
    },
    [persistChatState]
  );

  const sendMessage = useCallback(
    async (
      text: string,
      attachments: AttachmentItem[] = [],
      options?: { projectId?: string | null; chatId?: string | null }
    ) => {
      const trimmed = text.trim();
      if (!trimmed && attachments.length === 0) return;

      const now = new Date().toISOString();
      const targetChatId = options?.chatId !== undefined ? options.chatId : activeChatId;
      const existing = targetChatId ? chats.find((c) => c.id === targetChatId) ?? null : null;
      const projectId = options?.projectId !== undefined ? options.projectId : existing?.projectId ?? null;
      const project = projectId ? projects.find((p) => p.id === projectId) : null;

      const userMsg: ChatMessageItem = {
        id: `msg_${Date.now()}_u`,
        role: 'user',
        content: trimmed || 'Please analyze the attached file(s).',
        createdAt: now,
        attachments: attachments.length > 0 ? attachments : undefined,
      };

      const assistantMsg: ChatMessageItem = {
        id: `msg_${Date.now()}_a`,
        role: 'assistant',
        content: '',
        createdAt: now,
        modelId: activeModelId,
        reasoningMode,
      };

      const chat: ChatSession = existing
        ? {
            ...existing,
            modelId: activeModelId,
            reasoningMode,
            updatedAt: now,
            messages: [...existing.messages, userMsg, assistantMsg],
          }
        : {
            id: `chat_${Date.now()}`,
            title: deriveChatTitle(userMsg.content),
            modelId: activeModelId,
            reasoningMode,
            projectId,
            createdAt: now,
            updatedAt: now,
            messages: [userMsg, assistantMsg],
          };

      setActiveChatId(chat.id);
      if (activePage !== 'chat' && activePage !== 'project-detail') {
        navigate('chat');
      }
      persistChatState(chat);

      const historyForModel = chat.messages.slice(0, -1);
      await streamAssistantIntoChat(chat, assistantMsg.id, historyForModel, project?.instructions);
    },
    [
      activeChatId,
      activeModelId,
      activePage,
      chats,
      navigate,
      persistChatState,
      projects,
      reasoningMode,
      streamAssistantIntoChat,
    ]
  );

  const stopGeneration = useCallback(() => {
    abortControllerRef.current?.abort();
    setIsStreaming(false);
  }, []);

  const regenerateAssistantMessage = useCallback(
    async (chatId: string, assistantMessageId: string) => {
      const chat = chats.find((c) => c.id === chatId);
      if (!chat) return;
      const idx = chat.messages.findIndex((m) => m.id === assistantMessageId);
      if (idx <= 0) return;

      const historyBefore = chat.messages.slice(0, idx);
      const resetAssistant: ChatMessageItem = {
        ...chat.messages[idx],
        content: '',
        error: undefined,
        stopped: false,
        modelId: activeModelId,
        reasoningMode,
        createdAt: new Date().toISOString(),
      };

      const updatedChat: ChatSession = {
        ...chat,
        modelId: activeModelId,
        reasoningMode,
        updatedAt: new Date().toISOString(),
        messages: [...historyBefore, resetAssistant],
      };

      persistChatState(updatedChat);
      const project = chat.projectId ? projects.find((p) => p.id === chat.projectId) : null;
      await streamAssistantIntoChat(updatedChat, resetAssistant.id, historyBefore, project?.instructions);
    },
    [activeModelId, chats, persistChatState, projects, reasoningMode, streamAssistantIntoChat]
  );

  const continueAssistantMessage = useCallback(
    async (chatId: string, assistantMessageId: string) => {
      const chat = chats.find((c) => c.id === chatId);
      if (!chat) return;
      const target = chat.messages.find((m) => m.id === assistantMessageId);
      if (!target) return;

      await sendMessage('Please continue from where you left off.', [], { chatId });
    },
    [chats, sendMessage]
  );

  const editAndResendMessage = useCallback(
    async (chatId: string, userMessageId: string, newContent: string) => {
      const chat = chats.find((c) => c.id === chatId);
      if (!chat || !newContent.trim()) return;
      const idx = chat.messages.findIndex((m) => m.id === userMessageId);
      if (idx < 0) return;

      const now = new Date().toISOString();
      const updatedUser: ChatMessageItem = {
        ...chat.messages[idx],
        content: newContent.trim(),
        createdAt: now,
      };
      const assistantMsg: ChatMessageItem = {
        id: `msg_${Date.now()}_a`,
        role: 'assistant',
        content: '',
        createdAt: now,
        modelId: activeModelId,
        reasoningMode,
      };

      const historyBefore = [...chat.messages.slice(0, idx), updatedUser];
      const updatedChat: ChatSession = {
        ...chat,
        modelId: activeModelId,
        reasoningMode,
        updatedAt: now,
        messages: [...historyBefore, assistantMsg],
      };

      persistChatState(updatedChat);
      const project = chat.projectId ? projects.find((p) => p.id === chat.projectId) : null;
      await streamAssistantIntoChat(updatedChat, assistantMsg.id, historyBefore, project?.instructions);
    },
    [activeModelId, chats, persistChatState, projects, reasoningMode, streamAssistantIntoChat]
  );

  const setMessageFeedback = useCallback(
    async (chatId: string, messageId: string, feedback: 'up' | 'down' | null) => {
      const chat = chats.find((c) => c.id === chatId);
      if (!chat) return;
      const updated: ChatSession = {
        ...chat,
        messages: chat.messages.map((m) => (m.id === messageId ? { ...m, feedback } : m)),
      };
      persistChatState(updated);
    },
    [chats, persistChatState]
  );

  const renameChat = useCallback(
    async (chatId: string, title: string) => {
      const chat = chats.find((c) => c.id === chatId);
      if (!chat || !title.trim()) return;
      const updated = { ...chat, title: title.trim(), updatedAt: new Date().toISOString() };
      persistChatState(updated);
      showToast('Conversation renamed');
    },
    [chats, persistChatState, showToast]
  );

  const togglePinChat = useCallback(
    async (chatId: string) => {
      const chat = chats.find((c) => c.id === chatId);
      if (!chat) return;
      const nextPinned = !chat.pinned;
      const updated = { ...chat, pinned: nextPinned };
      persistChatState(updated);
      showToast(nextPinned ? 'Pinned to top' : 'Unpinned');
    },
    [chats, persistChatState, showToast]
  );

  const deleteChat = useCallback(
    async (chatId: string) => {
      setChats((prev) => prev.filter((c) => c.id !== chatId));
      if (activeChatId === chatId) {
        setActiveChatId(null);
        if (activePage === 'chat') {
          navigate('home');
        }
      }
      await apiClient.deleteChat(chatId).catch(() => {});
      if (firebaseUidRef.current) {
        await realtimeDbService.deleteChat(firebaseUidRef.current, chatId).catch(() => {});
      }
      showToast('Conversation deleted');
    },
    [activeChatId, activePage, navigate, showToast]
  );

  const clearAllChats = useCallback(async () => {
    setChats([]);
    setActiveChatId(null);
    await apiClient.clearChats().catch(() => {});
    if (firebaseUidRef.current) {
      await realtimeDbService.clearChats(firebaseUidRef.current).catch(() => {});
    }
    showToast('Chat history cleared');
  }, [showToast]);

  const openProject = useCallback(
    (projectId: string) => {
      setActiveProjectId(projectId);
      navigate('project-detail');
    },
    [navigate]
  );

  const createProject = useCallback(
    async (name: string, description: string, instructions?: string) => {
      const now = new Date().toISOString();
      const project: ProjectItem = {
        id: `proj_${Date.now()}`,
        name: name.trim(),
        description: description.trim(),
        instructions: instructions?.trim(),
        createdAt: now,
        updatedAt: now,
      };
      setProjects((prev) => [project, ...prev]);
      setActiveProjectId(project.id);
      await apiClient.saveProject(project).catch(() => {});
      if (firebaseUidRef.current) {
        await realtimeDbService.saveProject(firebaseUidRef.current, project).catch(() => {});
      }
      showToast(`Project "${project.name}" created`);
      return project;
    },
    [showToast]
  );

  const renameProject = useCallback(
    async (projectId: string, name: string, description?: string) => {
      const target = projects.find((p) => p.id === projectId);
      if (!target || !name.trim()) return;
      const updated: ProjectItem = {
        ...target,
        name: name.trim(),
        description: description !== undefined ? description.trim() : target.description,
        updatedAt: new Date().toISOString(),
      };
      setProjects((prev) => prev.map((p) => (p.id === projectId ? updated : p)));
      await apiClient.saveProject(updated).catch(() => {});
      if (firebaseUidRef.current) {
        await realtimeDbService.saveProject(firebaseUidRef.current, updated).catch(() => {});
      }
      showToast('Project updated');
    },
    [projects, showToast]
  );

  const deleteProject = useCallback(
    async (projectId: string) => {
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      setChats((prev) =>
        prev.map((c) => (c.projectId === projectId ? { ...c, projectId: null } : c))
      );
      if (activeProjectId === projectId) {
        setActiveProjectId(null);
        navigate('projects');
      }
      await apiClient.deleteProject(projectId).catch(() => {});
      if (firebaseUidRef.current) {
        await realtimeDbService.deleteProject(firebaseUidRef.current, projectId).catch(() => {});
      }
      showToast('Project deleted');
    },
    [activeProjectId, navigate, showToast]
  );

  const uploadFile = useCallback(
    async (file: AttachmentItem) => {
      setFiles((prev) => [file, ...prev]);
      if (firebaseUidRef.current) {
        void realtimeDbService.saveFile(firebaseUidRef.current, file).catch(() => {});
      }
      try {
        const res = await apiClient.uploadFile(file);
        return res.file;
      } catch {
        return file;
      }
    },
    []
  );

  const deleteFile = useCallback(
    async (fileId: string) => {
      setFiles((prev) => prev.filter((f) => f.id !== fileId));
      await apiClient.deleteFile(fileId).catch(() => {});
      if (firebaseUidRef.current) {
        await realtimeDbService.deleteFile(firebaseUidRef.current, fileId).catch(() => {});
      }
      showToast('File removed');
    },
    [showToast]
  );

  const addCreation3D = useCallback((blueprint: Scene3DBlueprint) => {
    setCreations3D((prev) => [blueprint, ...prev]);
    if (firebaseUidRef.current) {
      void realtimeDbService.saveCreation3D(firebaseUidRef.current, blueprint).catch(() => {});
    }
  }, []);

  const deleteCreation3D = useCallback(
    async (id: string) => {
      setCreations3D((prev) => prev.filter((c) => c.id !== id));
      await apiClient.delete3D(id).catch(() => {});
      if (firebaseUidRef.current) {
        await realtimeDbService.deleteCreation3D(firebaseUidRef.current, id).catch(() => {});
      }
      showToast('3D model deleted');
    },
    [showToast]
  );

  const saveSlideDeck = useCallback(async (deck: SlideDeck) => {
    setSlideDecks((prev) => {
      const idx = prev.findIndex((d) => d.id === deck.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = deck;
        return next;
      }
      return [deck, ...prev];
    });
    await apiClient.saveSlideDeck(deck).catch(() => {});
    if (firebaseUidRef.current) {
      await realtimeDbService.saveSlideDeck(firebaseUidRef.current, deck).catch(() => {});
    }
  }, []);

  const deleteSlideDeck = useCallback(
    async (id: string) => {
      setSlideDecks((prev) => prev.filter((d) => d.id !== id));
      await apiClient.deleteSlideDeck(id).catch(() => {});
      if (firebaseUidRef.current) {
        await realtimeDbService.deleteSlideDeck(firebaseUidRef.current, id).catch(() => {});
      }
      showToast('Presentation deleted');
    },
    [showToast]
  );

  const updateUser = useCallback(
    async (patch: Partial<UserProfile>) => {
      let nextUser = { ...latestDataRef.current.user, ...patch };
      setUser(nextUser);
      const res = await apiClient.updateUser(patch).catch(() => null);
      if (res?.user) {
        nextUser = res.user;
        setUser(res.user);
      }
      if (firebaseUidRef.current) {
        await realtimeDbService.saveProfile(firebaseUidRef.current, nextUser).catch(() => {});
      }
      showToast('Profile saved');
    },
    [showToast]
  );

  const updatePreferences = useCallback(async (patch: Partial<UserPreferences>) => {
    let nextPrefs: UserPreferences = latestDataRef.current.preferences;
    setPreferences((prev) => {
      nextPrefs = {
        ...prev,
        ...patch,
        notifications: { ...prev.notifications, ...(patch.notifications ?? {}) },
        voice: { ...prev.voice, ...(patch.voice ?? {}) },
        privacy: { ...prev.privacy, ...(patch.privacy ?? {}) },
      };
      return nextPrefs;
    });
    const res = await apiClient.updatePreferences(patch).catch(() => null);
    if (res?.preferences) {
      nextPrefs = res.preferences;
      setPreferences(res.preferences);
    }
    if (firebaseUidRef.current) {
      await realtimeDbService.savePreferences(firebaseUidRef.current, nextPrefs).catch(() => {});
    }
  }, []);

  const syncExtrasPatch = useCallback(async (patch: Partial<WorkspaceExtras>, nextFull: WorkspaceExtras) => {
    await apiClient.updateExtras(patch).catch(() => {});
    if (firebaseUidRef.current) {
      await realtimeDbService.saveExtras(firebaseUidRef.current, nextFull).catch(() => {});
    }
  }, []);

  const toggleFavorite = useCallback(
    async (item: Omit<LibraryFavoriteItem, 'createdAt'>): Promise<boolean> => {
      let added = false;
      let nextExtras = latestDataRef.current.extras ?? DEFAULT_EXTRAS;
      setExtras((prev) => {
        const exists = prev.favorites.some((f) => f.id === item.id);
        const nextFavorites = exists
          ? ((added = false), prev.favorites.filter((f) => f.id !== item.id))
          : ((added = true), [{ ...item, createdAt: new Date().toISOString() }, ...prev.favorites]);
        nextExtras = { ...prev, favorites: nextFavorites };
        return nextExtras;
      });
      await syncExtrasPatch({ favorites: nextExtras.favorites }, nextExtras);
      return added;
    },
    [syncExtrasPatch]
  );

  const upsertScheduledTask = useCallback(
    async (task: ScheduledTaskItem) => {
      let nextExtras = latestDataRef.current.extras ?? DEFAULT_EXTRAS;
      setExtras((prev) => {
        const idx = prev.scheduledTasks.findIndex((t) => t.id === task.id);
        const nextTasks =
          idx >= 0
            ? prev.scheduledTasks.map((t, i) => (i === idx ? task : t))
            : [task, ...prev.scheduledTasks];
        nextExtras = { ...prev, scheduledTasks: nextTasks };
        return nextExtras;
      });
      await syncExtrasPatch({ scheduledTasks: nextExtras.scheduledTasks }, nextExtras);
    },
    [syncExtrasPatch]
  );

  const deleteScheduledTask = useCallback(
    async (taskId: string) => {
      let nextExtras = latestDataRef.current.extras ?? DEFAULT_EXTRAS;
      setExtras((prev) => {
        nextExtras = {
          ...prev,
          scheduledTasks: prev.scheduledTasks.filter((t) => t.id !== taskId),
        };
        return nextExtras;
      });
      await syncExtrasPatch({ scheduledTasks: nextExtras.scheduledTasks }, nextExtras);
    },
    [syncExtrasPatch]
  );

  const togglePlugin = useCallback(
    async (pluginId: string): Promise<boolean> => {
      let installed = false;
      let nextExtras = latestDataRef.current.extras ?? DEFAULT_EXTRAS;
      setExtras((prev) => {
        const exists = prev.installedPluginIds.includes(pluginId);
        const nextIds = exists
          ? ((installed = false), prev.installedPluginIds.filter((id) => id !== pluginId))
          : ((installed = true), [...prev.installedPluginIds, pluginId]);
        nextExtras = { ...prev, installedPluginIds: nextIds };
        return nextExtras;
      });
      await syncExtrasPatch({ installedPluginIds: nextExtras.installedPluginIds }, nextExtras);
      return installed;
    },
    [syncExtrasPatch]
  );

  const updateRemoteLink = useCallback(
    async (patch: Partial<RemoteDeviceLink>) => {
      let nextExtras = latestDataRef.current.extras ?? DEFAULT_EXTRAS;
      setExtras((prev) => {
        nextExtras = { ...prev, remote: { ...prev.remote, ...patch } };
        return nextExtras;
      });
      await syncExtrasPatch({ remote: nextExtras.remote }, nextExtras);
    },
    [syncExtrasPatch]
  );

  const createLibraryFolder = useCallback(
    async (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const folder: LibraryFolderItem = {
        id: `folder_${Date.now()}`,
        name: trimmed,
        createdAt: new Date().toISOString(),
      };
      let nextExtras = latestDataRef.current.extras ?? DEFAULT_EXTRAS;
      setExtras((prev) => {
        nextExtras = {
          ...prev,
          libraryFolders: [folder, ...(prev.libraryFolders ?? [])],
        };
        return nextExtras;
      });
      await syncExtrasPatch({ libraryFolders: nextExtras.libraryFolders }, nextExtras);
      showToast(`Folder "${trimmed}" created`);
    },
    [showToast, syncExtrasPatch]
  );

  const deleteLibraryFolder = useCallback(
    async (folderId: string) => {
      let nextExtras = latestDataRef.current.extras ?? DEFAULT_EXTRAS;
      setExtras((prev) => {
        nextExtras = {
          ...prev,
          libraryFolders: (prev.libraryFolders ?? []).filter((f) => f.id !== folderId),
        };
        return nextExtras;
      });
      await syncExtrasPatch({ libraryFolders: nextExtras.libraryFolders }, nextExtras);
      showToast('Folder removed');
    },
    [showToast, syncExtrasPatch]
  );

  const toggleFileTrash = useCallback(
    async (fileId: string, trashed?: boolean) => {
      let nextExtras = latestDataRef.current.extras ?? DEFAULT_EXTRAS;
      setExtras((prev) => {
        const current = prev.trashedFileIds ?? [];
        const isTrashed = current.includes(fileId);
        const shouldTrash = trashed ?? !isTrashed;
        const nextTrashed = shouldTrash
          ? isTrashed
            ? current
            : [...current, fileId]
          : current.filter((id) => id !== fileId);
        nextExtras = { ...prev, trashedFileIds: nextTrashed };
        return nextExtras;
      });
      await syncExtrasPatch({ trashedFileIds: nextExtras.trashedFileIds }, nextExtras);
    },
    [syncExtrasPatch]
  );

  const clearFirebaseError = useCallback(() => setFirebaseError(null), []);

  const signInWithGoogle = useCallback(async () => {
    setFirebaseError(null);
    try {
      await signInWithPopup(firebaseAuth, googleProvider);
      showToast('Signed in with Google');
    } catch (err) {
      const msg = formatFirebaseErrorMessage(err);
      setFirebaseError(msg);
      throw new Error(msg);
    }
  }, [showToast]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      setFirebaseError(null);
      try {
        await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
        showToast('Signed in to Firebase');
      } catch (err) {
        const msg = formatFirebaseErrorMessage(err);
        setFirebaseError(msg);
        throw new Error(msg);
      }
    },
    [showToast]
  );

  const registerWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      setFirebaseError(null);
      try {
        const cred = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }
        showToast('Account created & signed in');
      } catch (err) {
        const msg = formatFirebaseErrorMessage(err);
        setFirebaseError(msg);
        throw new Error(msg);
      }
    },
    [showToast]
  );

  const signOut = useCallback(() => {
    void firebaseSignOut(firebaseAuth).catch(() => {});
    setIsSignedOut(true);
    setDrawerOpen(false);
    showToast('Signed out of current session');
  }, [showToast]);

  const signInDemoAccount = useCallback(() => {
    setIsSignedOut(false);
    showToast(`Continuing locally as ${user.name}`);
  }, [showToast, user.name]);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((v) => !v);
  }, []);

  const value: AppContextValue = {
    isBootstrapping,
    activePage,
    navigate,
    goBack,
    isSidebarCollapsed,
    setSidebarCollapsed,
    toggleSidebar,
    isDrawerOpen,
    setDrawerOpen,
    isSearchOpen,
    setSearchOpen,
    isCreateProjectOpen,
    setCreateProjectOpen,
    isVoiceOpen,
    setVoiceOpen,
    aiStatus,
    activeModel,
    activeModelId,
    reasoningMode,
    setModelAndMode,
    chats: sortChatsWithPinned(chats),
    activeChat,
    activeChatId,
    startNewChat,
    openChat,
    renameChat,
    togglePinChat,
    deleteChat,
    clearAllChats,
    isStreaming,
    sendMessage,
    stopGeneration,
    regenerateAssistantMessage,
    continueAssistantMessage,
    editAndResendMessage,
    setMessageFeedback,
    projects,
    activeProject,
    activeProjectId,
    openProject,
    createProject,
    renameProject,
    deleteProject,
    files,
    uploadFile,
    deleteFile,
    creations3D,
    addCreation3D,
    deleteCreation3D,
    slideDecks,
    saveSlideDeck,
    deleteSlideDeck,
    user,
    preferences,
    isSignedOut,
    firebaseUser,
    isAuthReady,
    rtdbConnected,
    firebaseError,
    clearFirebaseError,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    signOut,
    signInDemoAccount,
    updateUser,
    updatePreferences,
    extras,
    toggleFavorite,
    upsertScheduledTask,
    deleteScheduledTask,
    togglePlugin,
    updateRemoteLink,
    createLibraryFolder,
    deleteLibraryFolder,
    toggleFileTrash,
    libraryViewMode,
    setLibraryViewMode,
    libraryFilter,
    setLibraryFilter,
    librarySelectMode,
    setLibrarySelectMode,
    libraryShowTrash,
    setLibraryShowTrash,
    isLibraryFolderModalOpen,
    setLibraryFolderModalOpen,
    toastMessage,
    showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

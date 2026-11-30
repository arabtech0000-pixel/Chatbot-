import fs from 'fs/promises';
import path from 'path';
import { resolveSafeStoragePath } from '../middleware/security';
import type {
  AppBootstrapData,
  AttachmentItem,
  ChatSession,
  ProjectItem,
  Scene3DBlueprint,
  SlideDeck,
  UserPreferences,
  UserProfile,
  WorkspaceExtras,
} from '../types/api';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = 'kimi-store.json';

function createInitialStore(): AppBootstrapData {
  const now = new Date().toISOString();
  return {
    chats: [
      {
        id: 'chat_welcome_guide',
        title: 'Chatbot Workspace Capabilities',
        modelId: 'k2-8-preview-high',
        reasoningMode: 'high',
        projectId: null,
        createdAt: now,
        updatedAt: now,
        messages: [
          {
            id: 'msg_seed_1',
            role: 'user',
            content: 'Summarize what we can build together inside this Chatbot workspace.',
            createdAt: now,
          },
          {
            id: 'msg_seed_2',
            role: 'assistant',
            modelId: 'k2-8-preview-high',
            reasoningMode: 'high',
            content:
              'Here is how your **Chatbot** workspace is structured:\n\n' +
              '| Workspace | Core Capability | Output |\n' +
              '| :--- | :--- | :--- |\n' +
              '| **Chats** | Multi-turn reasoning, code blocks, and file analysis | Markdown & copyable responses |\n' +
              '| **Projects** | Dedicated knowledge spaces with custom instructions | Organized project threads |\n' +
              '| **3D Make** | Procedural 3D architectural & product blueprints | Interactive Three.js studio & `.obj` export |\n' +
              '| **Slides** | Structured presentation decks with speaker notes | Editable deck preview & Markdown/HTML export |\n\n' +
              'Select **New Chat** or type in the composer below to start a live conversation.',
            createdAt: now,
          },
        ],
      },
    ],
    projects: [
      {
        id: 'proj_product_design',
        name: 'Kimi Glass Design System',
        description: 'Cross-platform mobile and desktop glassmorphism architecture notes and component specs.',
        instructions: 'Provide concise, production-oriented UI engineering guidance using React and TypeScript.',
        createdAt: now,
        updatedAt: now,
      },
    ],
    files: [
      {
        id: 'file_design_tokens',
        name: 'kimi-design-tokens.json',
        mimeType: 'application/json',
        size: 412,
        textContent: JSON.stringify(
          {
            background: '#101010',
            secondary: '#141414',
            accentBlue: '#268AFF',
            glassSurface: 'rgba(255,255,255,0.055)',
            borderSilver: 'rgba(220,220,220,0.25)',
          },
          null,
          2
        ),
        createdAt: now,
        source: 'upload',
      },
    ],
    creations3D: [],
    slideDecks: [],
    user: {
      name: 'Ashiraf Ashes',
      email: 'arabtech0000@gmail.com',
      avatarInitials: 'AA',
      subscriptionPlan: 'Free',
      subscriptionStatus: 'Active Free Tier · Upgrade not configured',
    },
    preferences: {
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
    },
    extras: {
      favorites: [],
      scheduledTasks: [],
      installedPluginIds: ['kimi-workspace-core'],
      remote: {
        paired: false,
        deviceName: 'Chatbot Desktop Companion',
      },
      libraryFolders: [],
      trashedFileIds: [],
    },
  };
}

class StorageService {
  private writeQueue: Promise<void> = Promise.resolve();

  private async ensureStore(): Promise<AppBootstrapData> {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const filePath = resolveSafeStoragePath(DATA_DIR, STORE_FILE);
    try {
      const raw = await fs.readFile(filePath, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<AppBootstrapData>;
      const fallback = createInitialStore();
      return {
        chats: Array.isArray(parsed.chats) ? parsed.chats : fallback.chats,
        projects: Array.isArray(parsed.projects) ? parsed.projects : fallback.projects,
        files: Array.isArray(parsed.files) ? parsed.files : fallback.files,
        creations3D: Array.isArray(parsed.creations3D) ? parsed.creations3D : fallback.creations3D,
        slideDecks: Array.isArray(parsed.slideDecks) ? parsed.slideDecks : fallback.slideDecks,
        user: parsed.user ? { ...fallback.user, ...parsed.user } : fallback.user,
        preferences: parsed.preferences
          ? {
              ...fallback.preferences,
              ...parsed.preferences,
              notifications: {
                ...fallback.preferences.notifications,
                ...(parsed.preferences.notifications ?? {}),
              },
              voice: {
                ...fallback.preferences.voice,
                ...(parsed.preferences.voice ?? {}),
              },
              privacy: {
                ...fallback.preferences.privacy,
                ...(parsed.preferences.privacy ?? {}),
              },
            }
          : fallback.preferences,
        extras: {
          favorites: Array.isArray(parsed.extras?.favorites)
            ? parsed.extras.favorites
            : fallback.extras!.favorites,
          scheduledTasks: Array.isArray(parsed.extras?.scheduledTasks)
            ? parsed.extras.scheduledTasks
            : fallback.extras!.scheduledTasks,
          installedPluginIds: Array.isArray(parsed.extras?.installedPluginIds)
            ? parsed.extras.installedPluginIds
            : fallback.extras!.installedPluginIds,
          remote: parsed.extras?.remote
            ? { ...fallback.extras!.remote, ...parsed.extras.remote }
            : fallback.extras!.remote,
          libraryFolders: Array.isArray(parsed.extras?.libraryFolders)
            ? parsed.extras.libraryFolders
            : [],
          trashedFileIds: Array.isArray(parsed.extras?.trashedFileIds)
            ? parsed.extras.trashedFileIds
            : [],
        },
      };
    } catch {
      const initial = createInitialStore();
      await this.persist(initial);
      return initial;
    }
  }

  private async persist(data: AppBootstrapData): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const target = resolveSafeStoragePath(DATA_DIR, STORE_FILE);
      const tmp = resolveSafeStoragePath(DATA_DIR, `${STORE_FILE}.tmp`);
      await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf-8');
      await fs.rename(tmp, target);
    });
    await this.writeQueue;
  }

  async getAll(): Promise<AppBootstrapData> {
    return this.ensureStore();
  }

  async upsertChat(chat: ChatSession): Promise<ChatSession> {
    const store = await this.ensureStore();
    const idx = store.chats.findIndex((c) => c.id === chat.id);
    if (idx >= 0) {
      store.chats[idx] = chat;
    } else {
      store.chats.unshift(chat);
    }
    await this.persist(store);
    return chat;
  }

  async deleteChat(chatId: string): Promise<boolean> {
    const store = await this.ensureStore();
    const before = store.chats.length;
    store.chats = store.chats.filter((c) => c.id !== chatId);
    if (store.chats.length !== before) {
      await this.persist(store);
      return true;
    }
    return false;
  }

  async clearChats(): Promise<void> {
    const store = await this.ensureStore();
    store.chats = [];
    await this.persist(store);
  }

  async upsertProject(project: ProjectItem): Promise<ProjectItem> {
    const store = await this.ensureStore();
    const idx = store.projects.findIndex((p) => p.id === project.id);
    if (idx >= 0) {
      store.projects[idx] = project;
    } else {
      store.projects.unshift(project);
    }
    await this.persist(store);
    return project;
  }

  async deleteProject(projectId: string): Promise<boolean> {
    const store = await this.ensureStore();
    const before = store.projects.length;
    store.projects = store.projects.filter((p) => p.id !== projectId);
    store.chats = store.chats.map((c) =>
      c.projectId === projectId ? { ...c, projectId: null } : c
    );
    if (store.projects.length !== before) {
      await this.persist(store);
      return true;
    }
    return false;
  }

  async addFile(file: AttachmentItem): Promise<AttachmentItem> {
    const store = await this.ensureStore();
    store.files.unshift(file);
    await this.persist(store);
    return file;
  }

  async deleteFile(fileId: string): Promise<boolean> {
    const store = await this.ensureStore();
    const before = store.files.length;
    store.files = store.files.filter((f) => f.id !== fileId);
    if (store.files.length !== before) {
      await this.persist(store);
      return true;
    }
    return false;
  }

  async addCreation3D(creation: Scene3DBlueprint): Promise<Scene3DBlueprint> {
    const store = await this.ensureStore();
    store.creations3D.unshift(creation);
    await this.persist(store);
    return creation;
  }

  async deleteCreation3D(id: string): Promise<boolean> {
    const store = await this.ensureStore();
    const before = store.creations3D.length;
    store.creations3D = store.creations3D.filter((c) => c.id !== id);
    if (store.creations3D.length !== before) {
      await this.persist(store);
      return true;
    }
    return false;
  }

  async upsertSlideDeck(deck: SlideDeck): Promise<SlideDeck> {
    const store = await this.ensureStore();
    const idx = store.slideDecks.findIndex((d) => d.id === deck.id);
    if (idx >= 0) {
      store.slideDecks[idx] = deck;
    } else {
      store.slideDecks.unshift(deck);
    }
    await this.persist(store);
    return deck;
  }

  async deleteSlideDeck(id: string): Promise<boolean> {
    const store = await this.ensureStore();
    const before = store.slideDecks.length;
    store.slideDecks = store.slideDecks.filter((d) => d.id !== id);
    if (store.slideDecks.length !== before) {
      await this.persist(store);
      return true;
    }
    return false;
  }

  async updateUser(userPatch: Partial<UserProfile>): Promise<UserProfile> {
    const store = await this.ensureStore();
    store.user = { ...store.user, ...userPatch };
    await this.persist(store);
    return store.user;
  }

  async updatePreferences(prefPatch: Partial<UserPreferences>): Promise<UserPreferences> {
    const store = await this.ensureStore();
    store.preferences = {
      ...store.preferences,
      ...prefPatch,
      notifications: {
        ...store.preferences.notifications,
        ...(prefPatch.notifications ?? {}),
      },
      voice: {
        ...store.preferences.voice,
        ...(prefPatch.voice ?? {}),
      },
      privacy: {
        ...store.preferences.privacy,
        ...(prefPatch.privacy ?? {}),
      },
    };
    await this.persist(store);
    return store.preferences;
  }

  async updateExtras(extrasPatch: Partial<WorkspaceExtras>): Promise<WorkspaceExtras> {
    const store = await this.ensureStore();
    const current = store.extras ?? createInitialStore().extras!;
    store.extras = {
      favorites: Array.isArray(extrasPatch.favorites)
        ? extrasPatch.favorites
        : current.favorites,
      scheduledTasks: Array.isArray(extrasPatch.scheduledTasks)
        ? extrasPatch.scheduledTasks
        : current.scheduledTasks,
      installedPluginIds: Array.isArray(extrasPatch.installedPluginIds)
        ? extrasPatch.installedPluginIds
        : current.installedPluginIds,
      remote: extrasPatch.remote
        ? { ...current.remote, ...extrasPatch.remote }
        : current.remote,
      libraryFolders: Array.isArray(extrasPatch.libraryFolders)
        ? extrasPatch.libraryFolders
        : current.libraryFolders ?? [],
      trashedFileIds: Array.isArray(extrasPatch.trashedFileIds)
        ? extrasPatch.trashedFileIds
        : current.trashedFileIds ?? [],
    };
    await this.persist(store);
    return store.extras;
  }
}

export const storageService = new StorageService();

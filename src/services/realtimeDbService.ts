import { get, onValue, ref, remove, set, type Unsubscribe } from 'firebase/database';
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
} from '../types/app';
import { prepareFileForRtdb, rtdbRecordToArray, sanitizeForRtdb } from '../utils/rtdbHelpers';
import { formatFirebaseErrorMessage, rtdb } from './firebaseClient';

interface RtdbWorkspaceSnapshot {
  profile?: UserProfile;
  preferences?: UserPreferences;
  chats?: Record<string, ChatSession>;
  projects?: Record<string, ProjectItem>;
  files?: Record<string, AttachmentItem>;
  creations3D?: Record<string, Scene3DBlueprint>;
  slideDecks?: Record<string, SlideDeck>;
  extras?: WorkspaceExtras;
}

function userWorkspacePath(uid: string, subPath = ''): string {
  return subPath ? `users/${uid}/workspace/${subPath}` : `users/${uid}/workspace`;
}

export async function ensureUserWorkspaceSeeded(
  uid: string,
  seedData: AppBootstrapData
): Promise<void> {
  const workspaceRef = ref(rtdb, userWorkspacePath(uid));
  const snap = await get(workspaceRef);
  if (snap.exists()) return;

  const chatsMap: Record<string, ChatSession> = {};
  for (const c of seedData.chats) chatsMap[c.id] = sanitizeForRtdb(c);

  const projectsMap: Record<string, ProjectItem> = {};
  for (const p of seedData.projects) projectsMap[p.id] = sanitizeForRtdb(p);

  const filesMap: Record<string, AttachmentItem> = {};
  for (const f of seedData.files) filesMap[f.id] = prepareFileForRtdb(f);

  const creationsMap: Record<string, Scene3DBlueprint> = {};
  for (const c of seedData.creations3D) creationsMap[c.id] = sanitizeForRtdb(c);

  const decksMap: Record<string, SlideDeck> = {};
  for (const d of seedData.slideDecks) decksMap[d.id] = sanitizeForRtdb(d);

  await set(
    workspaceRef,
    sanitizeForRtdb({
      profile: seedData.user,
      preferences: seedData.preferences,
      chats: chatsMap,
      projects: projectsMap,
      files: filesMap,
      creations3D: creationsMap,
      slideDecks: decksMap,
      extras: seedData.extras ?? {},
    })
  );
}

export function subscribeToUserWorkspace(
  uid: string,
  onData: (data: Partial<AppBootstrapData>) => void,
  onError: (message: string) => void
): Unsubscribe {
  const workspaceRef = ref(rtdb, userWorkspacePath(uid));
  return onValue(
    workspaceRef,
    (snapshot) => {
      if (!snapshot.exists()) return;
      const val = snapshot.val() as RtdbWorkspaceSnapshot;
      onData({
        user: val.profile,
        preferences: val.preferences,
        chats: rtdbRecordToArray<ChatSession>(val.chats).map((c) => ({
          ...c,
          messages: Array.isArray(c.messages) ? c.messages : [],
        })),
        projects: rtdbRecordToArray<ProjectItem>(val.projects),
        files: rtdbRecordToArray<AttachmentItem>(val.files),
        creations3D: rtdbRecordToArray<Scene3DBlueprint>(val.creations3D),
        slideDecks: rtdbRecordToArray<SlideDeck>(val.slideDecks),
        extras: val.extras,
      });
    },
    (err) => {
      onError(formatFirebaseErrorMessage(err));
    }
  );
}

export const realtimeDbService = {
  async saveProfile(uid: string, profile: UserProfile): Promise<void> {
    await set(ref(rtdb, userWorkspacePath(uid, 'profile')), sanitizeForRtdb(profile));
  },

  async savePreferences(uid: string, preferences: UserPreferences): Promise<void> {
    await set(ref(rtdb, userWorkspacePath(uid, 'preferences')), sanitizeForRtdb(preferences));
  },

  async saveChat(uid: string, chat: ChatSession): Promise<void> {
    await set(ref(rtdb, userWorkspacePath(uid, `chats/${chat.id}`)), sanitizeForRtdb(chat));
  },

  async deleteChat(uid: string, chatId: string): Promise<void> {
    await remove(ref(rtdb, userWorkspacePath(uid, `chats/${chatId}`)));
  },

  async clearChats(uid: string): Promise<void> {
    await remove(ref(rtdb, userWorkspacePath(uid, 'chats')));
  },

  async saveProject(uid: string, project: ProjectItem): Promise<void> {
    await set(ref(rtdb, userWorkspacePath(uid, `projects/${project.id}`)), sanitizeForRtdb(project));
  },

  async deleteProject(uid: string, projectId: string): Promise<void> {
    await remove(ref(rtdb, userWorkspacePath(uid, `projects/${projectId}`)));
  },

  async saveFile(uid: string, file: AttachmentItem): Promise<void> {
    await set(ref(rtdb, userWorkspacePath(uid, `files/${file.id}`)), prepareFileForRtdb(file));
  },

  async deleteFile(uid: string, fileId: string): Promise<void> {
    await remove(ref(rtdb, userWorkspacePath(uid, `files/${fileId}`)));
  },

  async saveCreation3D(uid: string, creation: Scene3DBlueprint): Promise<void> {
    await set(
      ref(rtdb, userWorkspacePath(uid, `creations3D/${creation.id}`)),
      sanitizeForRtdb(creation)
    );
  },

  async deleteCreation3D(uid: string, id: string): Promise<void> {
    await remove(ref(rtdb, userWorkspacePath(uid, `creations3D/${id}`)));
  },

  async saveSlideDeck(uid: string, deck: SlideDeck): Promise<void> {
    await set(ref(rtdb, userWorkspacePath(uid, `slideDecks/${deck.id}`)), sanitizeForRtdb(deck));
  },

  async deleteSlideDeck(uid: string, id: string): Promise<void> {
    await remove(ref(rtdb, userWorkspacePath(uid, `slideDecks/${id}`)));
  },

  async saveExtras(uid: string, extras: WorkspaceExtras): Promise<void> {
    await set(ref(rtdb, userWorkspacePath(uid, 'extras')), sanitizeForRtdb(extras));
  },
};

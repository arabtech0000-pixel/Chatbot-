import { Router, type Request, type Response } from 'express';
import { sanitizeId } from '../middleware/security';
import { storageService } from '../services/storageService';
import type {
  AttachmentItem,
  ChatSession,
  ProjectItem,
  SlideDeck,
  UserPreferences,
  UserProfile,
  WorkspaceExtras,
} from '../types/api';

export const dataRouter = Router();

dataRouter.get('/bootstrap', async (_req: Request, res: Response) => {
  const data = await storageService.getAll();
  res.json(data);
});

dataRouter.put('/chats/:id', async (req: Request, res: Response) => {
  const id = sanitizeId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid chat id' });
    return;
  }
  const chat = req.body as ChatSession;
  if (!chat || typeof chat.title !== 'string' || !Array.isArray(chat.messages)) {
    res.status(400).json({ error: 'Invalid chat payload' });
    return;
  }
  const saved = await storageService.upsertChat({ ...chat, id });
  res.json({ chat: saved });
});

dataRouter.delete('/chats/:id', async (req: Request, res: Response) => {
  const id = sanitizeId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid chat id' });
    return;
  }
  const deleted = await storageService.deleteChat(id);
  res.json({ deleted });
});

dataRouter.delete('/chats', async (_req: Request, res: Response) => {
  await storageService.clearChats();
  res.json({ cleared: true });
});

dataRouter.put('/projects/:id', async (req: Request, res: Response) => {
  const id = sanitizeId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid project id' });
    return;
  }
  const project = req.body as ProjectItem;
  if (!project || typeof project.name !== 'string' || !project.name.trim()) {
    res.status(400).json({ error: 'Project name is required' });
    return;
  }
  const saved = await storageService.upsertProject({
    ...project,
    id,
    name: project.name.trim(),
    description: typeof project.description === 'string' ? project.description : '',
  });
  res.json({ project: saved });
});

dataRouter.delete('/projects/:id', async (req: Request, res: Response) => {
  const id = sanitizeId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid project id' });
    return;
  }
  const deleted = await storageService.deleteProject(id);
  res.json({ deleted });
});

dataRouter.post('/files', async (req: Request, res: Response) => {
  const file = req.body as Partial<AttachmentItem>;
  if (!file || typeof file.name !== 'string' || !file.name.trim()) {
    res.status(400).json({ error: 'File name is required' });
    return;
  }
  const item: AttachmentItem = {
    id: sanitizeId(file.id) ?? `file_${Date.now()}`,
    name: file.name.trim().slice(0, 160),
    mimeType: typeof file.mimeType === 'string' ? file.mimeType : 'application/octet-stream',
    size: typeof file.size === 'number' ? file.size : 0,
    dataUrl: typeof file.dataUrl === 'string' ? file.dataUrl : undefined,
    textContent: typeof file.textContent === 'string' ? file.textContent : undefined,
    createdAt: file.createdAt ?? new Date().toISOString(),
    source: file.source === 'generated' ? 'generated' : 'upload',
  };
  const saved = await storageService.addFile(item);
  res.json({ file: saved });
});

dataRouter.delete('/files/:id', async (req: Request, res: Response) => {
  const id = sanitizeId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid file id' });
    return;
  }
  const deleted = await storageService.deleteFile(id);
  res.json({ deleted });
});

dataRouter.delete('/3d/:id', async (req: Request, res: Response) => {
  const id = sanitizeId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid creation id' });
    return;
  }
  const deleted = await storageService.deleteCreation3D(id);
  res.json({ deleted });
});

dataRouter.put('/slides/:id', async (req: Request, res: Response) => {
  const id = sanitizeId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid deck id' });
    return;
  }
  const deck = req.body as SlideDeck;
  if (!deck || typeof deck.topic !== 'string' || !Array.isArray(deck.slides)) {
    res.status(400).json({ error: 'Invalid slide deck payload' });
    return;
  }
  const saved = await storageService.upsertSlideDeck({ ...deck, id });
  res.json({ deck: saved });
});

dataRouter.delete('/slides/:id', async (req: Request, res: Response) => {
  const id = sanitizeId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid deck id' });
    return;
  }
  const deleted = await storageService.deleteSlideDeck(id);
  res.json({ deleted });
});

dataRouter.patch('/user', async (req: Request, res: Response) => {
  const patch = req.body as Partial<UserProfile>;
  const safePatch: Partial<UserProfile> = {};
  if (typeof patch.name === 'string' && patch.name.trim()) {
    safePatch.name = patch.name.trim().slice(0, 80);
    safePatch.avatarInitials = safePatch.name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'U';
  }
  if (typeof patch.email === 'string' && patch.email.trim()) {
    safePatch.email = patch.email.trim().slice(0, 120);
  }
  const user = await storageService.updateUser(safePatch);
  res.json({ user });
});

dataRouter.patch('/preferences', async (req: Request, res: Response) => {
  const patch = req.body as Partial<UserPreferences>;
  const preferences = await storageService.updatePreferences(patch);
  res.json({ preferences });
});

dataRouter.patch('/extras', async (req: Request, res: Response) => {
  const patch = req.body as Partial<WorkspaceExtras>;
  const extras = await storageService.updateExtras(patch);
  res.json({ extras });
});

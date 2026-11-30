import type { NextFunction, Request, Response } from 'express';
import path from 'path';

export function sanitizeId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export function resolveSafeStoragePath(baseDir: string, fileName: string): string {
  const cleanName = path.basename(fileName);
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, cleanName);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error('Invalid storage path boundary');
  }
  return resolvedTarget;
}

export function validateJsonBody(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    if (req.body === undefined || typeof req.body !== 'object' || req.body === null) {
      res.status(400).json({ error: 'Invalid JSON request payload' });
      return;
    }
  }
  next();
}

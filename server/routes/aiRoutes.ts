import { Router, type Request, type Response } from 'express';
import {
  generate3DBlueprint,
  generateSlideDeck,
  generateSpeechAudio,
  getAIStatus,
  streamChatCompletion,
} from '../services/geminiService';
import { storageService } from '../services/storageService';
import type { ReasoningMode, StreamChatRequest } from '../types/api';

export const aiRouter = Router();

aiRouter.get('/status', (_req: Request, res: Response) => {
  res.json(getAIStatus());
});

aiRouter.post('/chat/stream', async (req: Request, res: Response) => {
  const body = req.body as Partial<StreamChatRequest>;
  if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
    res.status(400).json({ error: 'Messages array is required.' });
    return;
  }

  const modelId = typeof body.modelId === 'string' ? body.modelId : 'k2-8-preview-high';
  const reasoningMode: ReasoningMode =
    body.reasoningMode === 'instant' ||
    body.reasoningMode === 'balanced' ||
    body.reasoningMode === 'high' ||
    body.reasoningMode === 'deep'
      ? body.reasoningMode
      : 'high';

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();
  res.write(': connected\n\n');

  let aborted = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      aborted = true;
    }
  });

  const keepalive = setInterval(() => {
    if (!aborted && !res.writableEnded) {
      res.write(': ping\n\n');
    }
  }, 2500);

  try {
    const generator = streamChatCompletion({
      modelId,
      reasoningMode,
      messages: body.messages.slice(-24),
      systemInstruction:
        typeof body.systemInstruction === 'string' ? body.systemInstruction : undefined,
    });

    for await (const chunk of generator) {
      if (aborted) break;
      res.write(`data: ${JSON.stringify({ type: 'delta', text: chunk })}\n\n`);
    }

    if (!aborted && !res.writableEnded) {
      res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
      res.end();
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upstream AI generation failed.';
    if (!aborted && !res.writableEnded) {
      res.write(`data: ${JSON.stringify({ type: 'error', error: message })}\n\n`);
      res.end();
    }
  } finally {
    clearInterval(keepalive);
    if (!res.writableEnded) {
      res.end();
    }
  }
});

aiRouter.post('/3d/generate', async (req: Request, res: Response) => {
  const { prompt, referenceImageDataUrl } = req.body as {
    prompt?: unknown;
    referenceImageDataUrl?: unknown;
  };

  if (typeof prompt !== 'string' || !prompt.trim()) {
    res.status(400).json({ error: 'A 3D prompt description is required.' });
    return;
  }

  try {
    const blueprint = await generate3DBlueprint({
      prompt: prompt.trim().slice(0, 1200),
      referenceImageDataUrl:
        typeof referenceImageDataUrl === 'string' ? referenceImageDataUrl : undefined,
    });
    const saved = await storageService.addCreation3D(blueprint);
    res.json({ blueprint: saved });
  } catch (err) {
    const message = err instanceof Error ? err.message : '3D generation failed.';
    res.status(502).json({ error: message });
  }
});

aiRouter.post('/slides/generate', async (req: Request, res: Response) => {
  const { topic, description, slideCount, style } = req.body as {
    topic?: unknown;
    description?: unknown;
    slideCount?: unknown;
    style?: unknown;
  };

  if (typeof topic !== 'string' || !topic.trim()) {
    res.status(400).json({ error: 'Presentation topic is required.' });
    return;
  }

  try {
    const deck = await generateSlideDeck({
      topic: topic.trim().slice(0, 200),
      description: typeof description === 'string' ? description.trim().slice(0, 1200) : '',
      slideCount: typeof slideCount === 'number' ? slideCount : 5,
      style: typeof style === 'string' && style.trim() ? style.trim() : 'Executive Dark',
    });
    const saved = await storageService.upsertSlideDeck(deck);
    res.json({ deck: saved });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Slide generation failed.';
    res.status(502).json({ error: message });
  }
});

aiRouter.post('/tts', async (req: Request, res: Response) => {
  const { text, voiceName, rate } = req.body as {
    text?: unknown;
    voiceName?: unknown;
    rate?: unknown;
  };

  if (typeof text !== 'string' || !text.trim()) {
    res.status(400).json({ error: 'Text is required for speech generation.' });
    return;
  }

  try {
    const result = await generateSpeechAudio({
      text: text.trim().slice(0, 2500),
      voiceName: typeof voiceName === 'string' ? voiceName : undefined,
      rate: typeof rate === 'number' ? rate : undefined,
    });
    res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Speech synthesis failed.';
    res.status(502).json({ error: message });
  }
});

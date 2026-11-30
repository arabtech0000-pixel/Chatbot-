import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  AIModelOption,
  AttachmentItem,
  ReasoningMode,
  Scene3DBlueprint,
  SlideDeck,
} from '../types/api';
import { sanitizeBlueprintParts } from '../../src/utils/scene3d';

function hasConfiguredKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function getAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable AI responses.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function formatGeminiError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? 'Upstream AI generation failed.');
  const tryParse = (input: string): string | null => {
    try {
      const obj = JSON.parse(input) as { error?: { message?: string; code?: number; status?: string }; message?: string };
      if (obj?.error?.message) {
        return tryParse(obj.error.message) ?? obj.error.message;
      }
      if (obj?.message) {
        return tryParse(obj.message) ?? obj.message;
      }
    } catch {
      return null;
    }
    return null;
  };
  const extracted = tryParse(raw) ?? raw;
  return extracted.replace(/\s+/g, ' ').trim();
}

function isRetryableError(err: unknown): boolean {
  const msg = formatGeminiError(err).toLowerCase();
  const raw = err instanceof Error ? err.message.toLowerCase() : '';
  return (
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    raw.includes('503') ||
    raw.includes('unavailable') ||
    raw.includes('econnreset')
  );
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries && isRetryableError(err)) {
        const delayMs = 700 * Math.pow(2, attempt) + Math.floor(Math.random() * 250);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw new Error(formatGeminiError(err));
    }
  }
  throw new Error(formatGeminiError(lastError));
}

export function getModelCatalog(): AIModelOption[] {
  const keyReady = hasConfiguredKey();
  return [
    {
      id: 'k2-8-preview-high',
      displayName: 'K2.8 Preview',
      shortLabel: 'K2.8 Preview',
      description: 'Well-rounded and efficient for everyday tasks',
      capabilities: ['Text & Code', 'Vision & PDF', 'Adaptive Reasoning'],
      modes: ['balanced', 'high', 'deep'],
      defaultMode: 'high',
      requiresPaidKey: false,
      connected: keyReady,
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
      connected: keyReady,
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
      connected: keyReady,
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
}

function mapThinkingLevel(modelId: string, mode: ReasoningMode): ThinkingLevel {
  if (modelId === 'k2-8-fast-lite') {
    return ThinkingLevel.MINIMAL;
  }
  switch (mode) {
    case 'instant':
    case 'balanced':
      return ThinkingLevel.MINIMAL;
    case 'high':
      return ThinkingLevel.LOW;
    case 'deep':
      return ThinkingLevel.MEDIUM;
    default:
      return ThinkingLevel.MINIMAL;
  }
}

function buildMessageParts(
  text: string,
  attachments?: AttachmentItem[]
): Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> {
  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
  let augmentedText = text;

  if (attachments && attachments.length > 0) {
    for (const file of attachments) {
      if (file.dataUrl && file.dataUrl.includes(';base64,')) {
        const [header, base64Data] = file.dataUrl.split(';base64,');
        const mimeType = header.replace('data:', '') || file.mimeType || 'application/octet-stream';
        if (
          mimeType.startsWith('image/') ||
          mimeType === 'application/pdf' ||
          mimeType.startsWith('audio/')
        ) {
          parts.push({
            inlineData: {
              mimeType,
              data: base64Data,
            },
          });
          continue;
        }
      }
      if (file.textContent) {
        augmentedText += `\n\n[Attached File: ${file.name}]\n\`\`\`\n${file.textContent.slice(0, 18000)}\n\`\`\``;
      } else {
        augmentedText += `\n\n[Attached File: ${file.name} (${file.mimeType})]`;
      }
    }
  }

  parts.push({ text: augmentedText || 'Analyze the attached content.' });
  return parts;
}

export async function* streamChatCompletion(params: {
  modelId: string;
  reasoningMode: ReasoningMode;
  messages: Array<{ role: 'user' | 'assistant'; content: string; attachments?: AttachmentItem[] }>;
  systemInstruction?: string;
}): AsyncGenerator<string, void, unknown> {
  const catalog = getModelCatalog();
  const modelMeta = catalog.find((m) => m.id === params.modelId) ?? catalog[0];

  if (!modelMeta.connected) {
    throw new Error(
      modelMeta.requiresPaidKey
        ? `${modelMeta.displayName} requires a billing-enabled API key and is not active. Switch to K2.8 Preview High.`
        : 'GEMINI_API_KEY is not configured in environment secrets.'
    );
  }

  const ai = getAIClient();
  const thinkingLevel = mapThinkingLevel(modelMeta.id, params.reasoningMode);

  const contents = params.messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: buildMessageParts(m.content, m.attachments),
  }));

  const defaultSystem =
    'You are Chatbot, a precise, thoughtful AI assistant inside a cross-platform dark glassmorphism workspace. Format structured answers clearly with Markdown headings, concise lists, tables, and fenced code blocks where useful.';

  const config: Record<string, unknown> = {
    systemInstruction: params.systemInstruction
      ? `${defaultSystem}\n\nProject context:\n${params.systemInstruction}`
      : defaultSystem,
    thinkingConfig: { thinkingLevel },
  };

  if (modelMeta.id === 'k2-8-research') {
    config.tools = [{ googleSearch: {} }];
  }

  const fallbackModels =
    modelMeta.providerModel === 'gemini-4-hydrogen'
      ? ['gemini-4-hydrogen', 'gemini-3.1-flash-lite']
      : [modelMeta.providerModel];

  let lastError: unknown;
  for (const targetModel of fallbackModels) {
    const isLastModel = targetModel === fallbackModels[fallbackModels.length - 1];
    const targetConfig: Record<string, unknown> = {
      ...config,
      thinkingConfig: {
        thinkingLevel:
          targetModel === 'gemini-3.1-flash-lite' ? ThinkingLevel.MINIMAL : thinkingLevel,
      },
    };
    if (targetModel !== 'gemini-4-hydrogen') {
      delete targetConfig.tools;
    }

    const maxAttempts = isLastModel ? 2 : 1;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      let emittedAny = false;
      const firstTokenAbort = !isLastModel ? new AbortController() : null;
      let timedOutWaitingForFirstToken = false;
      const failoverTimeoutMs = params.reasoningMode === 'deep' ? 4500 : 2200;
      const firstTokenTimer = firstTokenAbort
        ? setTimeout(() => {
            if (!emittedAny) {
              timedOutWaitingForFirstToken = true;
              firstTokenAbort.abort();
            }
          }, failoverTimeoutMs)
        : null;

      try {
        const stream = await ai.models.generateContentStream({
          model: targetModel,
          contents,
          config: firstTokenAbort
            ? { ...targetConfig, abortSignal: firstTokenAbort.signal }
            : targetConfig,
        });

        for await (const chunk of stream) {
          if (chunk.text) {
            if (!emittedAny && firstTokenTimer) {
              clearTimeout(firstTokenTimer);
            }
            emittedAny = true;
            yield chunk.text;
          }
        }
        return;
      } catch (err) {
        lastError = err;
        if (!emittedAny && timedOutWaitingForFirstToken && !isLastModel) {
          break;
        }
        if (!emittedAny && attempt + 1 < maxAttempts && isRetryableError(err)) {
          await new Promise((resolve) => setTimeout(resolve, 350));
          continue;
        }
        if (!emittedAny && isRetryableError(err) && !isLastModel) {
          break;
        }
        throw new Error(formatGeminiError(err));
      } finally {
        if (firstTokenTimer) {
          clearTimeout(firstTokenTimer);
        }
      }
    }
  }
  throw new Error(formatGeminiError(lastError));
}

export async function generate3DBlueprint(params: {
  prompt: string;
  referenceImageDataUrl?: string;
}): Promise<Scene3DBlueprint> {
  const ai = getAIClient();

  const parts = buildMessageParts(
    `Design a composite 3D procedural sculpture/object blueprint with 4 to 10 distinct parts for Three.js rendering based on this request:\n"${params.prompt}"\n\n` +
      'Position parts so the object sits grounded near y >= 0, centered around x=0, z=0, fitting within a 4x4x4 unit studio stage. ' +
      'Use varied realistic PBR metalness (0.05-0.95), roughness (0.1-0.85), and cohesive hex colors.',
    params.referenceImageDataUrl
      ? [
          {
            id: 'ref_img',
            name: 'reference.png',
            mimeType: 'image/png',
            size: 0,
            dataUrl: params.referenceImageDataUrl,
            createdAt: new Date().toISOString(),
            source: 'upload',
          },
        ]
      : undefined
  );

  const run3DModel = (model: string, level: ThinkingLevel) =>
    ai.models.generateContent({
      model,
      contents: { parts },
      config: {
        systemInstruction:
          'You are a 3D industrial & architectural CAD designer outputting strictly valid JSON blueprints for a Three.js PBR studio.',
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingLevel: level },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            styleTag: { type: Type.STRING },
            parts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  shape: {
                    type: Type.STRING,
                    description: 'One of: box, cylinder, sphere, cone, torus, capsule',
                  },
                  position: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                  rotation: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                  scale: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                  color: { type: Type.STRING, description: '6-digit hex color like #268AFF' },
                  metalness: { type: Type.NUMBER },
                  roughness: { type: Type.NUMBER },
                },
                required: ['name', 'shape', 'position', 'rotation', 'scale', 'color', 'metalness', 'roughness'],
              },
            },
          },
          required: ['title', 'summary', 'styleTag', 'parts'],
        },
      },
    });

  let response;
  try {
    response = await withRetry(() => run3DModel('gemini-4-hydrogen', ThinkingLevel.MEDIUM));
  } catch (err) {
    if (isRetryableError(err)) {
      response = await withRetry(() => run3DModel('gemini-3.1-flash-lite', ThinkingLevel.MINIMAL));
    } else {
      throw err;
    }
  }

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    title?: string;
    summary?: string;
    styleTag?: string;
    parts?: unknown;
  };

  const partsSanitized = sanitizeBlueprintParts(parsed.parts);
  if (partsSanitized.length === 0) {
    throw new Error('Model did not return valid 3D geometry parts. Please refine your prompt and try again.');
  }

  return {
    id: `3d_${Date.now()}`,
    title: parsed.title?.trim() || params.prompt.slice(0, 48),
    prompt: params.prompt,
    summary: parsed.summary?.trim() || 'Procedural 3D composite assembly',
    styleTag: parsed.styleTag?.trim() || 'Studio PBR',
    parts: partsSanitized,
    createdAt: new Date().toISOString(),
  };
}

export async function generateSlideDeck(params: {
  topic: string;
  description: string;
  slideCount: number;
  style: string;
}): Promise<SlideDeck> {
  const ai = getAIClient();
  const count = Math.max(3, Math.min(12, Math.round(params.slideCount || 5)));

  const runSlidesModel = (model: string, level: ThinkingLevel) =>
    ai.models.generateContent({
      model,
      contents: `Create a ${count}-slide presentation deck.\nTopic: ${params.topic}\nDescription/Goals: ${params.description || 'Comprehensive executive overview'}\nVisual Style: ${params.style}`,
      config: {
        systemInstruction:
          'You are an executive presentation strategist. Produce crisp, scannable slides with strong titles, 3-4 concise bullet points each, optional metric callouts, and helpful speaker notes.',
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingLevel: level },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            slides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  subtitle: { type: Type.STRING },
                  layout: {
                    type: Type.STRING,
                    description: 'One of: title, bullets, split, metrics',
                  },
                  bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                  metricValue: { type: Type.STRING },
                  metricLabel: { type: Type.STRING },
                  speakerNotes: { type: Type.STRING },
                },
                required: ['title', 'layout', 'bullets'],
              },
            },
          },
          required: ['slides'],
        },
      },
    });

  let response;
  try {
    response = await withRetry(() => runSlidesModel('gemini-4-hydrogen', ThinkingLevel.MEDIUM));
  } catch (err) {
    if (isRetryableError(err)) {
      response = await withRetry(() => runSlidesModel('gemini-3.1-flash-lite', ThinkingLevel.MINIMAL));
    } else {
      throw err;
    }
  }

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    slides?: Array<{
      title?: string;
      subtitle?: string;
      layout?: string;
      bullets?: string[];
      metricValue?: string;
      metricLabel?: string;
      speakerNotes?: string;
    }>;
  };

  const slidesList = Array.isArray(parsed.slides) ? parsed.slides : [];
  if (slidesList.length === 0) {
    throw new Error('Failed to generate slide structure. Please try again.');
  }

  const now = new Date().toISOString();
  return {
    id: `deck_${Date.now()}`,
    topic: params.topic,
    description: params.description,
    style: params.style,
    slides: slidesList.map((s, idx) => ({
      id: `slide_${Date.now()}_${idx}`,
      title: s.title?.trim() || `Slide ${idx + 1}`,
      subtitle: s.subtitle?.trim(),
      layout:
        s.layout === 'title' || s.layout === 'split' || s.layout === 'metrics'
          ? s.layout
          : 'bullets',
      bullets: Array.isArray(s.bullets) ? s.bullets.slice(0, 5) : [],
      metricValue: s.metricValue?.trim(),
      metricLabel: s.metricLabel?.trim(),
      speakerNotes: s.speakerNotes?.trim(),
    })),
    createdAt: now,
    updatedAt: now,
  };
}

const ALLOWED_TTS_VOICES = ['Zephyr', 'Kore', 'Puck', 'Charon', 'Fenrir'] as const;
type GeminiTtsVoice = (typeof ALLOWED_TTS_VOICES)[number];

const LEGACY_TTS_VOICE_MAP: Record<string, GeminiTtsVoice> = {
  Tintin: 'Zephyr',
  Nova: 'Kore',
  Aurora: 'Puck',
  Atlas: 'Charon',
  'Default System Voice': 'Zephyr',
};

function normalizeTtsVoice(voice?: string): GeminiTtsVoice {
  if (!voice) return 'Zephyr';
  if ((ALLOWED_TTS_VOICES as readonly string[]).includes(voice)) {
    return voice as GeminiTtsVoice;
  }
  return LEGACY_TTS_VOICE_MAP[voice] ?? 'Zephyr';
}

export async function generateSpeechAudio(params: {
  text: string;
  voiceName?: string;
  rate?: number;
}): Promise<{ audioBase64: string; mimeType: string; voiceName: GeminiTtsVoice }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable AI responses.');
  }

  const voiceName = normalizeTtsVoice(params.voiceName);
  const cleaned = params.text
    .replace(/```[\s\S]*?```/g, ' Code snippet provided. ')
    .replace(/[#*`>_~|[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 2200);

  if (!cleaned) {
    throw new Error('Speech text cannot be empty.');
  }

  const rate = typeof params.rate === 'number' && Number.isFinite(params.rate) ? params.rate : 1.0;
  const paceStyle =
    rate <= 0.9
      ? 'Calm, unhurried, clear, warm studio English conversational voice'
      : rate >= 1.2
        ? 'Crisp, upbeat, fluent studio English conversational voice'
        : 'Warm, natural, studio-quality English conversational voice';

  const makeClient = (apiVersion: string) =>
    new GoogleGenAI({
      apiKey,
      apiVersion,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

  const attempts: Array<() => Promise<ReturnType<GoogleGenAI['models']['generateContent']> extends Promise<infer R> ? R : never>> = [
    () =>
      makeClient('v1beta').models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [{ text: cleaned, speechMetadata: { style: paceStyle } }],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } },
          },
        },
      }),
    () =>
      makeClient('v1alpha').models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [{ text: cleaned, speechMetadata: { style: paceStyle } }],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } },
          },
        },
      }),
    () =>
      makeClient('v1beta').models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [{ text: `Speak naturally in clear studio English: ${cleaned}` }],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } },
          },
        },
      }),
  ];

  let response;
  let lastErr: unknown;
  for (const run of attempts) {
    try {
      response = await withRetry(run, 1);
      break;
    } catch (err) {
      lastErr = err;
    }
  }

  if (!response) {
    throw new Error(formatGeminiError(lastErr));
  }

  const inline = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!inline?.data) {
    throw new Error('Gemini speech engine did not return audio data.');
  }

  return {
    audioBase64: inline.data,
    mimeType: inline.mimeType || 'audio/wav',
    voiceName,
  };
}

export function getAIStatus() {
  const connected = hasConfiguredKey();
  return {
    connected,
    reason: connected
      ? undefined
      : 'GEMINI_API_KEY is not configured in Settings > Secrets.',
    models: getModelCatalog(),
  };
}

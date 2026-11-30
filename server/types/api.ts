import type {
  AIModelOption,
  AppBootstrapData,
  AttachmentItem,
  ChatMessageItem,
  ChatSession,
  ProjectItem,
  ReasoningMode,
  Scene3DBlueprint,
  SlideDeck,
  UserPreferences,
  UserProfile,
  WorkspaceExtras,
} from '../../src/types/app';

export type {
  AIModelOption,
  AppBootstrapData,
  AttachmentItem,
  ChatMessageItem,
  ChatSession,
  ProjectItem,
  ReasoningMode,
  Scene3DBlueprint,
  SlideDeck,
  UserPreferences,
  UserProfile,
  WorkspaceExtras,
};

export interface StreamChatRequest {
  chatId: string;
  modelId: string;
  reasoningMode: ReasoningMode;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
    attachments?: AttachmentItem[];
  }>;
  systemInstruction?: string;
}

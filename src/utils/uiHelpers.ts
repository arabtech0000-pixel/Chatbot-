import type { FontFamilyOption, FontSizeOption, WorkspacePage } from '../types/app';

export const WORKSPACE_PAGE_TITLES: Record<WorkspacePage, string> = {
  home: 'Home',
  chat: 'Conversation',
  chats: 'History',
  projects: 'Projects',
  'project-detail': 'Project Workspace',
  '3d-make': '3D Make',
  slides: 'Slides',
  files: 'Files',
  discover: 'Explorer',
  library: 'Library',
  schedule: 'Scheduled',
  plugins: 'Plugins',
  remote: 'Remote',
  integrations: 'Integrations',
  settings: 'Settings',
  help: 'Help & Support',
  profile: 'Profile',
  upgrade: 'Upgrade to Premium',
};

export function getWorkspaceTitle(page: WorkspacePage, activeChatTitle?: string, activeProjectName?: string): string {
  if (page === 'chat' && activeChatTitle) return activeChatTitle;
  if (page === 'project-detail' && activeProjectName) return activeProjectName;
  return WORKSPACE_PAGE_TITLES[page] ?? 'Kimi AI';
}

export function shouldShowModelAndVoiceControls(page: WorkspacePage): boolean {
  return page === 'home' || page === 'chat';
}

export function getFontFamilyCss(fontFamily: FontFamilyOption): { body: string; heading: string } {
  switch (fontFamily) {
    case 'Plus Jakarta Sans':
      return {
        body: "'Plus Jakarta Sans', 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        heading: "'Plus Jakarta Sans', 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      };
    case 'Manrope':
      return {
        body: "'Manrope', 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        heading: "'Manrope', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      };
    case 'JetBrains Mono':
      return {
        body: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
        heading: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
      };
    case 'DM Sans':
    default:
      return {
        body: "'DM Sans', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        heading: "'Plus Jakarta Sans', 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      };
  }
}

export function getRootFontSizePx(fontSize: FontSizeOption): string {
  switch (fontSize) {
    case 'sm':
      return '14px';
    case 'lg':
      return '17.5px';
    case 'xl':
      return '19px';
    case 'md':
    default:
      return '16px';
  }
}

export type VoiceSessionMode = 'conversational' | 'learning';

export function getVoiceSystemInstruction(mode: VoiceSessionMode, language: string): string {
  if (mode === 'learning') {
    return (
      `You are in interactive Voice Learning Mode speaking in ${language}. ` +
      'Explain concepts clearly and step-by-step in 2 to 4 concise spoken sentences without heavy markdown, tables, or code syntax. ' +
      'End with one brief check-in or guiding question to help the learner practice.'
    );
  }
  return (
    `You are in natural Speech-to-Speech Conversational Mode speaking in ${language}. ` +
    'Reply naturally, clearly, and concisely in 1 to 3 spoken sentences suitable for text-to-speech playback without markdown formatting.'
  );
}

export function buildApiUrl(baseUrl: string | undefined, path: string): string {
  const normalizedBase = (baseUrl ?? '').trim().replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return normalizedBase ? `${normalizedBase}${normalizedPath}` : normalizedPath;
}


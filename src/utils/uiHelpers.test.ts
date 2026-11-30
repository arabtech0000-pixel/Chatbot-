import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildApiUrl,
  getFontFamilyCss,
  getRootFontSizePx,
  getVoiceSystemInstruction,
  getWorkspaceTitle,
  shouldShowModelAndVoiceControls,
} from './uiHelpers';

describe('uiHelpers', () => {
  it('shows model selector and voice icon only on home and chat screens', () => {
    assert.equal(shouldShowModelAndVoiceControls('home'), true);
    assert.equal(shouldShowModelAndVoiceControls('chat'), true);
    assert.equal(shouldShowModelAndVoiceControls('upgrade'), false);
    assert.equal(shouldShowModelAndVoiceControls('settings'), false);
    assert.equal(shouldShowModelAndVoiceControls('discover'), false);
    assert.equal(shouldShowModelAndVoiceControls('library'), false);
    assert.equal(shouldShowModelAndVoiceControls('schedule'), false);
    assert.equal(shouldShowModelAndVoiceControls('plugins'), false);
    assert.equal(shouldShowModelAndVoiceControls('remote'), false);
    assert.equal(shouldShowModelAndVoiceControls('chats'), false);
  });

  it('resolves clean titles for workspace pages and active items', () => {
    assert.equal(getWorkspaceTitle('settings'), 'Settings');
    assert.equal(getWorkspaceTitle('upgrade'), 'Upgrade to Premium');
    assert.equal(getWorkspaceTitle('discover'), 'Explorer');
    assert.equal(getWorkspaceTitle('chats'), 'History');
    assert.equal(getWorkspaceTitle('library'), 'Library');
    assert.equal(getWorkspaceTitle('schedule'), 'Scheduled');
    assert.equal(getWorkspaceTitle('plugins'), 'Plugins');
    assert.equal(getWorkspaceTitle('remote'), 'Remote');
    assert.equal(getWorkspaceTitle('chat', 'Design Review'), 'Design Review');
    assert.equal(getWorkspaceTitle('project-detail', undefined, 'Kimi Glass Design System'), 'Kimi Glass Design System');
  });

  it('maps font family and font size preferences to CSS values', () => {
    assert.match(getFontFamilyCss('Manrope').body, /Manrope/);
    assert.match(getFontFamilyCss('JetBrains Mono').body, /JetBrains Mono/);
    assert.equal(getRootFontSizePx('sm'), '14px');
    assert.equal(getRootFontSizePx('md'), '16px');
    assert.equal(getRootFontSizePx('lg'), '17.5px');
    assert.equal(getRootFontSizePx('xl'), '19px');
  });

  it('produces distinct instructions for conversational vs learning voice modes', () => {
    const conv = getVoiceSystemInstruction('conversational', 'English (US)');
    const learn = getVoiceSystemInstruction('learning', 'English (US)');
    assert.match(conv, /Speech-to-Speech/i);
    assert.match(learn, /Learning Mode/i);
    assert.notEqual(conv, learn);
  });

  it('builds relative or absolute API URLs cleanly for web and packaged APKs', () => {
    assert.equal(buildApiUrl('', '/api/bootstrap'), '/api/bootstrap');
    assert.equal(buildApiUrl('   ', 'api/ai/status'), '/api/ai/status');
    assert.equal(
      buildApiUrl('https://kimi-api.example.com/', '/api/ai/chat/stream'),
      'https://kimi-api.example.com/api/ai/chat/stream'
    );
  });
});


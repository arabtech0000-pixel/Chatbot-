import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isEventStreamContentType,
  isJsonContentType,
  isValidAIStatusPayload,
  isValidBootstrapPayload,
  shouldRegisterServiceWorker,
} from './apiValidation';

describe('apiValidation', () => {
  it('validates JSON and SSE content types and rejects HTML SPA fallbacks', () => {
    assert.equal(isJsonContentType('application/json; charset=utf-8'), true);
    assert.equal(isJsonContentType('application/problem+json'), true);
    assert.equal(isJsonContentType('text/html; charset=utf-8'), false);
    assert.equal(isJsonContentType(null), false);

    assert.equal(isEventStreamContentType('text/event-stream; charset=utf-8'), true);
    assert.equal(isEventStreamContentType('text/html'), false);
  });

  it('rejects empty or HTML-fallback bootstrap and AI status payloads', () => {
    assert.equal(isValidBootstrapPayload({}), false);
    assert.equal(isValidBootstrapPayload(null), false);
    assert.equal(
      isValidBootstrapPayload({
        chats: [],
        projects: [],
        files: [],
        creations3D: [],
        slideDecks: [],
        user: { name: 'Ashiraf', email: 'a@b.com', avatarInitials: 'A', subscriptionPlan: 'Free', subscriptionStatus: 'Active' },
        preferences: { themeMode: 'dark' },
      }),
      true
    );

    assert.equal(isValidAIStatusPayload({}), false);
    assert.equal(isValidAIStatusPayload({ connected: false, models: [] }), false);
    assert.equal(
      isValidAIStatusPayload({
        connected: false,
        models: [{ id: 'k2-8-fast-lite' }],
      }),
      true
    );
  });

  it('skips browser service worker registration inside native Capacitor shell', () => {
    assert.equal(shouldRegisterServiceWorker({}), true);
    assert.equal(
      shouldRegisterServiceWorker({ Capacitor: { isNativePlatform: () => false } }),
      true
    );
    assert.equal(
      shouldRegisterServiceWorker({ Capacitor: { isNativePlatform: () => true } }),
      false
    );
  });
});

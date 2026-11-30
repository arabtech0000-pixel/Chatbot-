import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanTextForSpeech,
  DEEP_THINKING_STAGES,
  getThinkingStatusLabel,
  STANDARD_THINKING_STAGES,
} from './thinkingStatus';

test('thinkingStatus', async (t) => {
  await t.test('cycles smoothly through standard and deep thinking stages', () => {
    assert.equal(getThinkingStatusLabel(0), STANDARD_THINKING_STAGES[0]);
    assert.equal(getThinkingStatusLabel(1), 'Analyzing...');
    assert.equal(getThinkingStatusLabel(2), 'Connecting ideas...');
    assert.equal(getThinkingStatusLabel(3), 'Preparing reply...');
    assert.equal(getThinkingStatusLabel(4), STANDARD_THINKING_STAGES[0]);
    assert.equal(getThinkingStatusLabel(-2), STANDARD_THINKING_STAGES[0]);

    assert.equal(getThinkingStatusLabel(0, true), DEEP_THINKING_STAGES[0]);
    assert.equal(getThinkingStatusLabel(1, true), 'Analyzing context...');
  });

  await t.test('cleanTextForSpeech strips markdown formatting and caps length cleanly', () => {
    const cleaned = cleanTextForSpeech('## Hello **world**\nCheck `code` and https://example.com!');
    assert.equal(cleaned.includes('#'), false);
    assert.equal(cleaned.includes('*'), false);
    assert.match(cleaned, /Hello world/);
    assert.match(cleaned, /link/);
  });
});

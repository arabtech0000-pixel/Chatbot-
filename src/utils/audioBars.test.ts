import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSyntheticWaveBars,
  getNextVoiceProfile,
  getNextVoiceRate,
  getVoicePitchForProfile,
  normalizeFrequencyBins,
  resolveGeminiVoiceName,
} from './audioBars';

test('audioBars', async (t) => {
  await t.test('normalizeFrequencyBins clamps and distributes bins smoothly', () => {
    const empty = normalizeFrequencyBins([], 8);
    assert.equal(empty.length, 8);
    assert.ok(empty.every((v) => v >= 0.14 && v <= 1));

    const loud = normalizeFrequencyBins([255, 255, 255, 220, 160, 100, 40, 0, 0, 0, 0, 0], 4);
    assert.equal(loud.length, 4);
    assert.equal(loud[0], 1);
    assert.ok(loud[3] < loud[0]);
  });

  await t.test('computeSyntheticWaveBars generates distinct energy across call phases', () => {
    const paused = computeSyntheticWaveBars(1.2, 7, 'paused');
    assert.equal(paused.length, 7);
    assert.ok(paused.every((v) => v === 0.16));

    const speaking = computeSyntheticWaveBars(2.5, 9, 'speaking');
    const connecting = computeSyntheticWaveBars(2.5, 9, 'connecting');
    const speakingPeak = Math.max(...speaking);
    const connectingPeak = Math.max(...connecting);
    assert.ok(speakingPeak > connectingPeak);
  });

  await t.test('cycles voice rates and Gemini voice playback profiles predictably', () => {
    assert.equal(getNextVoiceRate(1.0), 1.15);
    assert.equal(getNextVoiceRate(1.3), 0.85);
    assert.equal(resolveGeminiVoiceName('Tintin'), 'Zephyr');
    assert.equal(resolveGeminiVoiceName('Default System Voice'), 'Zephyr');
    assert.equal(getNextVoiceProfile('Zephyr'), 'Kore');
    assert.equal(getNextVoiceProfile('Fenrir'), 'Zephyr');
    assert.ok(getVoicePitchForProfile('Charon') < getVoicePitchForProfile('Puck'));
  });
});

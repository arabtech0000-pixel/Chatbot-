import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareFileForRtdb, rtdbRecordToArray, sanitizeForRtdb } from './rtdbHelpers';

test('rtdbHelpers', async (t) => {
  await t.test('sanitizeForRtdb strips undefined properties recursively', () => {
    const cleaned = sanitizeForRtdb({
      id: 'chat_1',
      projectId: null,
      error: undefined,
      nested: { a: 1, b: undefined },
      list: [{ ok: true, missing: undefined }, undefined],
    });

    assert.deepEqual(cleaned, {
      id: 'chat_1',
      projectId: null,
      nested: { a: 1 },
      list: [{ ok: true }],
    });
    assert.equal('error' in cleaned, false);
  });

  await t.test('prepareFileForRtdb omits oversized dataUrl payloads cleanly', () => {
    const bigDataUrl = 'data:image/png;base64,' + 'a'.repeat(950_000);
    const prepared = prepareFileForRtdb({
      id: 'file_big',
      name: 'photo.png',
      mimeType: 'image/png',
      size: 950_000,
      dataUrl: bigDataUrl,
      createdAt: '2026-11-30T00:00:00.000Z',
      source: 'upload',
    });

    assert.equal(prepared.dataUrl, undefined);
    assert.equal(prepared.name, 'photo.png');
  });

  await t.test('rtdbRecordToArray sorts newest records first', () => {
    const items = rtdbRecordToArray({
      a: { id: 'a', createdAt: '2026-11-28T00:00:00.000Z' },
      b: { id: 'b', updatedAt: '2026-11-30T00:00:00.000Z', createdAt: '2026-11-28T00:00:00.000Z' },
    });

    assert.deepEqual(
      items.map((i) => i.id),
      ['b', 'a']
    );
  });
});

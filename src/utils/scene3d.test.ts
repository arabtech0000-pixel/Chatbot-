import test from 'node:test';
import assert from 'node:assert/strict';
import { exportBlueprintToOBJ, sanitizeBlueprintParts } from './scene3d';

test('sanitizeBlueprintParts clamps values and normalizes unknown shapes', () => {
  const parts = sanitizeBlueprintParts([
    {
      name: 'Hull',
      shape: 'invalid-shape',
      position: [100, -50, 2],
      rotation: [0, 1, 0],
      scale: [0.001, 20, 1],
      color: '#268AFF',
      metalness: 2.5,
      roughness: 0.01,
    },
  ]);

  assert.equal(parts.length, 1);
  assert.equal(parts[0].shape, 'box');
  assert.deepEqual(parts[0].position, [12, -12, 2]);
  assert.deepEqual(parts[0].scale, [0.08, 8, 1]);
  assert.equal(parts[0].metalness, 1);
  assert.equal(parts[0].roughness, 0.05);
});

test('exportBlueprintToOBJ generates valid Wavefront OBJ vertices and faces', () => {
  const obj = exportBlueprintToOBJ({
    id: 'b1',
    title: 'Pavilion',
    prompt: 'Modern pavilion',
    summary: 'Minimal glass roof',
    styleTag: 'Architectural',
    createdAt: '2026-11-28T10:00:00.000Z',
    parts: [
      {
        name: 'Roof Slab',
        shape: 'box',
        position: [0, 2, 0],
        rotation: [0, 0, 0],
        scale: [4, 0.2, 4],
        color: '#e8e8e8',
        metalness: 0.4,
        roughness: 0.3,
      },
    ],
  });

  assert.match(obj, /^# Kimi AI 3D Make Export/m);
  assert.match(obj, /^o Roof_Slab/m);
  assert.match(obj, /^v -2\.0000 1\.9000 -2\.0000/m);
  assert.match(obj, /^f 1 2 3 4/m);
});

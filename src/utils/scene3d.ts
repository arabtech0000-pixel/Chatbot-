import type { Scene3DBlueprint, Scene3DPart, ScenePartShape } from '../types/app';

const VALID_SHAPES: ReadonlySet<ScenePartShape> = new Set([
  'box',
  'cylinder',
  'sphere',
  'cone',
  'torus',
  'capsule',
]);

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.max(min, Math.min(max, n));
}

function normalizeTuple3(
  val: unknown,
  min: number,
  max: number,
  fallback: [number, number, number]
): [number, number, number] {
  if (!Array.isArray(val) || val.length < 3) return fallback;
  return [
    clampNumber(val[0], min, max, fallback[0]),
    clampNumber(val[1], min, max, fallback[1]),
    clampNumber(val[2], min, max, fallback[2]),
  ];
}

function normalizeHexColor(val: unknown, fallback: string): string {
  if (typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim())) {
    return val.trim();
  }
  return fallback;
}

export function sanitizeBlueprintParts(rawParts: unknown): Scene3DPart[] {
  if (!Array.isArray(rawParts)) return [];
  const sanitized: Scene3DPart[] = [];

  for (let i = 0; i < Math.min(rawParts.length, 16); i++) {
    const p = rawParts[i] as Record<string, unknown>;
    if (!p || typeof p !== 'object') continue;
    const rawShape = String(p.shape ?? 'box').toLowerCase() as ScenePartShape;
    const shape: ScenePartShape = VALID_SHAPES.has(rawShape) ? rawShape : 'box';

    sanitized.push({
      name: typeof p.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 48) : `Part ${i + 1}`,
      shape,
      position: normalizeTuple3(p.position, -12, 12, [0, 0.5, 0]),
      rotation: normalizeTuple3(p.rotation, -Math.PI * 2, Math.PI * 2, [0, 0, 0]),
      scale: normalizeTuple3(p.scale, 0.08, 8, [1, 1, 1]),
      color: normalizeHexColor(p.color, '#7a9cc6'),
      metalness: clampNumber(p.metalness, 0, 1, 0.35),
      roughness: clampNumber(p.roughness, 0.05, 1, 0.45),
      emissive: typeof p.emissive === 'string' ? normalizeHexColor(p.emissive, '#000000') : undefined,
      emissiveIntensity: clampNumber(p.emissiveIntensity, 0, 3, 0),
    });
  }

  return sanitized;
}

/**
 * Generates a valid Wavefront OBJ representation of the 3D blueprint bounding/part geometry
 * so users can export real 3D mesh data for Blender, Maya, or CAD tools.
 */
export function exportBlueprintToOBJ(blueprint: Scene3DBlueprint): string {
  const lines: string[] = [
    `# Chatbot 3D Make Export`,
    `# Title: ${blueprint.title}`,
    `# Parts: ${blueprint.parts.length}`,
    '',
  ];

  let vertexOffset = 1;

  for (const part of blueprint.parts) {
    const safeName = part.name.replace(/[^a-zA-Z0-9_-]/g, '_');
    lines.push(`o ${safeName}`);
    const [px, py, pz] = part.position;
    const [sx, sy, sz] = part.scale;
    const hx = sx * 0.5;
    const hy = sy * 0.5;
    const hz = sz * 0.5;

    // Emit axis-aligned transformed prism vertices representing the part bounds
    const verts: [number, number, number][] = [
      [px - hx, py - hy, pz - hz],
      [px + hx, py - hy, pz - hz],
      [px + hx, py + hy, pz - hz],
      [px - hx, py + hy, pz - hz],
      [px - hx, py - hy, pz + hz],
      [px + hx, py - hy, pz + hz],
      [px + hx, py + hy, pz + hz],
      [px - hx, py + hy, pz + hz],
    ];

    for (const [vx, vy, vz] of verts) {
      lines.push(`v ${vx.toFixed(4)} ${vy.toFixed(4)} ${vz.toFixed(4)}`);
    }

    const faces = [
      [0, 1, 2, 3],
      [4, 5, 6, 7],
      [0, 1, 5, 4],
      [2, 3, 7, 6],
      [0, 3, 7, 4],
      [1, 2, 6, 5],
    ];

    for (const [a, b, c, d] of faces) {
      lines.push(
        `f ${vertexOffset + a} ${vertexOffset + b} ${vertexOffset + c} ${vertexOffset + d}`
      );
    }

    vertexOffset += 8;
    lines.push('');
  }

  return lines.join('\n');
}

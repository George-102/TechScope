import type { Blip, QuadrantId, QuadrantMeta, RingId, RingMeta } from './types';

export const VIEWBOX_SIZE = 800;
export const CENTER = { x: VIEWBOX_SIZE / 2, y: VIEWBOX_SIZE / 2 };

// SVG angle convention: 0° right, 90° down, 180° left, 270° up.
const QUADRANT_START_ANGLE: Record<QuadrantId, number> = {
  techniques: 180,
  tools: 270,
  platforms: 90,
  'languages-and-frameworks': 0,
};

export function quadrantStartAngle(quadrant: QuadrantId): number {
  return QUADRANT_START_ANGLE[quadrant];
}

export function getRingRadius(rings: RingMeta[], ring: RingId): number {
  const found = rings.find((item) => item.id === ring);
  if (!found) throw new Error(`Unknown ring: ${ring}`);
  return found.radius;
}

export function getQuadrantMeta(
  quadrants: QuadrantMeta[],
  quadrant: QuadrantId,
): QuadrantMeta {
  const found = quadrants.find((item) => item.id === quadrant);
  if (!found) throw new Error(`Unknown quadrant: ${quadrant}`);
  return found;
}

export function getRingIndexInQuadrant(
  blips: Blip[],
  blip: Blip,
): number {
  const peers = blips
    .filter(
      (item) => item.quadrant === blip.quadrant && item.ring === blip.ring,
    )
    .sort((a, b) => a.angle - b.angle || a.name.localeCompare(b.name));
  return peers.findIndex((item) => item.id === blip.id);
}

export interface Point {
  x: number;
  y: number;
}

export function blipToPoint(
  blip: Blip,
  blips: Blip[],
  rings: RingMeta[],
): Point {
  const ringIndex = rings.findIndex((item) => item.id === blip.ring);
  const outerRadius = getRingRadius(rings, blip.ring);
  const innerRadius = ringIndex === 0 ? 0 : rings[ringIndex - 1].radius;
  const index = getRingIndexInQuadrant(blips, blip);
  // Keep the whole blip circle (max radius 18) inside its ring band.
  const margin = 24;
  const span = outerRadius - innerRadius - margin * 2;
  const radius = innerRadius + margin + (span / 2) * (index % 3);
  const start = QUADRANT_START_ANGLE[blip.quadrant];
  const clamped = Math.min(0.98, Math.max(0.02, blip.angle));
  const theta = ((start + clamped * 90) * Math.PI) / 180;
  return {
    x: CENTER.x + radius * Math.cos(theta),
    y: CENTER.y + radius * Math.sin(theta),
  };
}

export function ringArcPath(radius: number, startAngle: number): string {
  const start = ((startAngle + 2) * Math.PI) / 180;
  const end = ((startAngle + 88) * Math.PI) / 180;
  const x1 = CENTER.x + radius * Math.cos(start);
  const y1 = CENTER.y + radius * Math.sin(start);
  const x2 = CENTER.x + radius * Math.cos(end);
  const y2 = CENTER.y + radius * Math.sin(end);
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

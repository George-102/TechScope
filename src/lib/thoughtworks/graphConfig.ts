// Ported from thoughtworks/build-your-own-radar (AGPL-3.0)
// Source: src/graphing/config.js + src/models/radar.js
// Preserves original constants and formulas.

const quadrantSize = 512;
const quadrantGap = 32;

export const graphConfig = {
  effectiveQuadrantHeight: quadrantSize + quadrantGap / 2,
  effectiveQuadrantWidth: quadrantSize + quadrantGap / 2,
  quadrantHeight: quadrantSize,
  quadrantWidth: quadrantSize,
  quadrantsGap: quadrantGap,
  minBlipWidth: 12,
  blipWidth: 22,
  groupBlipHeight: 24,
  newGroupBlipWidth: 88,
  existingGroupBlipWidth: 124,
  rings: ['Adopt', 'Trial', 'Assess', 'Caution'],
  quadrants: ['Techniques', 'Platforms', 'Tools', 'Languages & Frameworks'],
  groupBlipAngles: [30, 35, 60, 80],
  maxBlipsInRings: [8, 22, 17, 18],
};

// Official quadrant order → start angle (UIRefresh2022=true, matching Vol.35).
export const QUADRANT_WREAPPERS = [
  { order: 'first', startAngle: 0 },
  { order: 'second', startAngle: -90 },
  { order: 'third', startAngle: 90 },
  { order: 'fourth', startAngle: -180 },
] as const;

export function getGraphSize(): number {
  return graphConfig.effectiveQuadrantHeight + graphConfig.effectiveQuadrantWidth;
}

export function getScaledQuadrantWidth(scale: number): number {
  return graphConfig.quadrantWidth * scale;
}

export function getScaledQuadrantHeightWithGap(scale: number): number {
  return (graphConfig.quadrantHeight + graphConfig.quadrantsGap) * scale;
}

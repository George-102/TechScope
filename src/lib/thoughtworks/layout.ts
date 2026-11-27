// Adapter: maps TechScope blips into the official BYOR coordinate system.
// Uses upstream algorithms verbatim from blips.ts / ringCalculator.ts.

import type { Blip, CategoryData, QuadrantId } from '../types';
import { graphConfig, QUADRANT_WREAPPERS } from './graphConfig';
import RingCalculator from './ringCalculator';
import { findRingBlipCoordinates } from './blips';

export interface OfficialBlipPosition {
  id: string;
  x: number;
  y: number;
  ring: string;
  quadrant: QuadrantId;
  order: string;
  ringIndex: number;
  width: number;
}

const quadrantOrderById: Record<QuadrantId, string> = {
  techniques: 'first',
  platforms: 'second',
  tools: 'third',
  'languages-and-frameworks': 'fourth',
};

export function buildOfficialLayout(
  blips: Blip[],
  categories: CategoryData,
  previousPositions?: ReadonlyMap<string, OfficialBlipPosition>,
): OfficialBlipPosition[] {
  const ringCalculator = RingCalculator(
    categories.rings.length,
    graphConfig.quadrantWidth,
  );
  const result: OfficialBlipPosition[] = [];

  QUADRANT_WREAPPERS.forEach((wrapper) => {
    const quadrantId = (
      Object.keys(quadrantOrderById) as QuadrantId[]
    ).find((id) => quadrantOrderById[id] === wrapper.order)!;

    categories.rings.forEach((ring, ringIndex) => {
      const blipsInRing = blips.filter(
        (blip) =>
          blip.quadrant === quadrantId && blip.ring === ring.id,
      );
      if (!blipsInRing.length) return;

      const pinned = blipsInRing.flatMap((blip) => {
        const previous = previousPositions?.get(blip.id);
        return previous?.quadrant === quadrantId && previous.ring === ring.id
          ? [{ blip, previous }]
          : [];
      });
      const pinnedIds = new Set(pinned.map((item) => item.blip.id));
      const pending = blipsInRing.filter((blip) => !pinnedIds.has(blip.id));
      const pendingCoordinates = findRingBlipCoordinates(
        pending.map(() => ({ width: graphConfig.blipWidth })),
        ringIndex,
        wrapper.startAngle,
        wrapper.order,
        pinned.map(({ previous }) => ({
          coordinates: [previous.x, previous.y],
          width: previous.width,
        })),
      );
      const pendingById = new Map(
        pending.map((blip, index) => [blip.id, pendingCoordinates[index]]),
      );

      blipsInRing.forEach((blip) => {
        const previous = previousPositions?.get(blip.id);
        const coordinates =
          previous?.quadrant === quadrantId && previous.ring === ring.id
            ? [previous.x, previous.y]
            : pendingById.get(blip.id)!;
        result.push({
          id: blip.id,
          x: coordinates[0],
          y: coordinates[1],
          ring: ring.id,
          quadrant: quadrantId,
          order: wrapper.order,
          ringIndex,
          width: graphConfig.blipWidth,
        });
      });
    });
  });

  // Preserve global blip numbering in quadrant order, as upstream does.
  void ringCalculator;
  return result;
}

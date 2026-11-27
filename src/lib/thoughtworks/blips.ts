// Ported from thoughtworks/build-your-own-radar (AGPL-3.0)
// Source: src/graphing/blips.js
// Chance-seeded deterministic placement with collision avoidance.
// Function names and constants preserved from upstream.

import Chance from 'chance';
import { graphConfig } from './graphConfig';
import { toRadian } from './mathUtils';

export function getRingRadius(ringIndex: number): number {
  const ratios = [0, 0.316, 0.652, 0.832, 0.992];
  const radius = ratios[ringIndex] * graphConfig.quadrantWidth;
  return radius || 0;
}

function getBorderWidthOffset(
  quadrantOrder: string,
  adjustY: number,
  adjustX: number,
): { borderWidthYOffset: number; borderWidthXOffset: number } {
  let borderWidthYOffset = 0;
  let borderWidthXOffset = 0;

  if (quadrantOrder !== 'first') {
    borderWidthYOffset = adjustY < 0 ? 0 : graphConfig.quadrantsGap;
    borderWidthXOffset = adjustX > 0 ? graphConfig.quadrantsGap : 0;
  }
  return { borderWidthYOffset, borderWidthXOffset };
}

export function calculateRadarBlipCoordinates(
  minRadius: number,
  maxRadius: number,
  startAngle: number,
  quadrantOrder: string,
  chance: InstanceType<typeof Chance>,
  blip: { width: number },
): [number, number] {
  const adjustX = Math.sin(toRadian(startAngle)) - Math.cos(toRadian(startAngle));
  const adjustY = -Math.cos(toRadian(startAngle)) - Math.sin(toRadian(startAngle));
  const { borderWidthYOffset, borderWidthXOffset } = getBorderWidthOffset(
    quadrantOrder,
    adjustY,
    adjustX,
  );
  const radius = chance.floating({
    min: minRadius + blip.width / 2,
    max: maxRadius - blip.width,
  });

  let angleDelta = (Math.asin(blip.width / 2 / radius) * 180) / (Math.PI - 1.25);
  angleDelta = angleDelta > 45 ? 45 : angleDelta;
  const angle = toRadian(
    chance.integer({ min: angleDelta, max: 90 - angleDelta }),
  );

  let x =
    graphConfig.quadrantWidth +
    radius * Math.cos(angle) * adjustX +
    borderWidthXOffset;
  let y =
    graphConfig.quadrantHeight +
    radius * Math.sin(angle) * adjustY +
    borderWidthYOffset;

  return avoidBoundaryCollision(x, y, adjustX, adjustY);
}

export function thereIsCollision(
  coordinates: [number, number],
  allCoordinates: { coordinates: [number, number]; width: number }[],
  blipWidth: number,
): boolean {
  return allCoordinates.some((currentCoordinates) => {
    return (
      Math.abs(currentCoordinates.coordinates[0] - coordinates[0]) <
        currentCoordinates.width / 2 + blipWidth / 2 + 10 &&
      Math.abs(currentCoordinates.coordinates[1] - coordinates[1]) <
        currentCoordinates.width / 2 + blipWidth / 2 + 10
    );
  });
}

function avoidBoundaryCollision(
  x: number,
  y: number,
  adjustX: number,
  adjustY: number,
): [number, number] {
  const size = graphConfig.quadrantWidth * 2 + graphConfig.quadrantsGap;
  if (
    (adjustY > 0 && y + graphConfig.blipWidth > size) ||
    (adjustY < 0 && y + graphConfig.blipWidth > graphConfig.quadrantHeight)
  ) {
    y = y - graphConfig.blipWidth;
  }
  if (adjustX < 0 && x - graphConfig.blipWidth > graphConfig.quadrantWidth) {
    x += graphConfig.blipWidth;
  }
  if (
    adjustX > 0 &&
    x + graphConfig.blipWidth <
      graphConfig.quadrantWidth + graphConfig.quadrantsGap
  ) {
    x -= graphConfig.blipWidth;
  }
  return [x, y];
}

export function findBlipCoordinates(
  minRadius: number,
  maxRadius: number,
  startAngle: number,
  quadrantOrder: string,
  blip: { width: number },
): [number, number] {
  const maxIterations = 200;
  const chance = new Chance(
    Math.PI *
      graphConfig.quadrantWidth *
      graphConfig.quadrantHeight *
      graphConfig.quadrantsGap *
      graphConfig.blipWidth *
      maxIterations,
  );
  const coordinates = calculateRadarBlipCoordinates(
    minRadius,
    maxRadius,
    startAngle,
    quadrantOrder,
    chance,
    blip,
  );
  return coordinates;
}

// Deterministic placement for a ring: official algorithm per blip with
// collision avoidance across the ring.
export function findRingBlipCoordinates(
  blips: { width: number }[],
  ringIndex: number,
  startAngle: number,
  quadrantOrder: string,
  occupied: { coordinates: [number, number]; width: number }[] = [],
): [number, number][] {
  const offset = 10;
  const minRadius = getRingRadius(ringIndex) + offset;
  const maxRadius = getRingRadius(ringIndex + 1) - offset;
  const maxIterations = 200;
  const chance = new Chance(
    Math.PI *
      graphConfig.quadrantWidth *
      graphConfig.quadrantHeight *
      graphConfig.quadrantsGap *
      graphConfig.blipWidth *
      maxIterations,
  );

  const allCoordinates: { coordinates: [number, number]; width: number }[] =
    occupied.map((item) => ({
      coordinates: [item.coordinates[0], item.coordinates[1]],
      width: item.width,
    }));

  blips.forEach((blip) => {
    let coordinates = calculateRadarBlipCoordinates(
      minRadius,
      maxRadius,
      startAngle,
      quadrantOrder,
      chance,
      blip,
    );
    let iterationCounter = 0;
    while (
      iterationCounter < maxIterations &&
      thereIsCollision(coordinates, allCoordinates, blip.width)
    ) {
      coordinates = calculateRadarBlipCoordinates(
        minRadius,
        maxRadius,
        startAngle,
        quadrantOrder,
        chance,
        blip,
      );
      iterationCounter++;
    }
    allCoordinates.push({ coordinates, width: blip.width });
  });

  return allCoordinates.slice(occupied.length).map((item) => item.coordinates);
}

export function calculateAngleFromAxis(
  position: { coordinates: [number, number] },
  quadrantOrder: string,
): number {
  const [x, y] = position.coordinates;
  const transposedX = x - graphConfig.effectiveQuadrantWidth;
  const transposedY = y - graphConfig.effectiveQuadrantHeight;

  if (quadrantOrder === 'first' || quadrantOrder === 'third') {
    return Math.atan2(transposedY, transposedX);
  }
  return Math.atan2(transposedX, transposedY);
}

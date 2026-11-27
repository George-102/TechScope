// Ported from thoughtworks/build-your-own-radar (AGPL-3.0)
// Source: src/util/ringCalculator.js

const RingCalculator = function (numberOfRings: number, maxRadius: number) {
  const sequence = [0, 6, 5, 3, 2, 1, 1, 1];

  const self: Record<string, unknown> = {};

  self.sum = function (length: number): number {
    return sequence.slice(0, length + 1).reduce((previous, current) => previous + current, 0);
  };

  self.getRadius = function (ring: number): number {
    const total = (self.sum as (n: number) => number)(numberOfRings);
    const sum = (self.sum as (n: number) => number)(ring);
    return (maxRadius * sum) / total;
  };

  self.getRingRadius = function (ringIndex: number): number {
    const ratios = [0, 0.316, 0.652, 0.832, 1];
    const radius = ratios[ringIndex] * maxRadius;
    return radius || 0;
  };

  return self as {
    sum: (length: number) => number;
    getRadius: (ring: number) => number;
    getRingRadius: (ringIndex: number) => number;
  };
};

export default RingCalculator;

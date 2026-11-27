// Ported from thoughtworks/build-your-own-radar (AGPL-3.0)
// Source: src/util/mathUtils.js

export function toRadian(angleInDegrees: number): number {
  return (Math.PI * angleInDegrees) / 180;
}

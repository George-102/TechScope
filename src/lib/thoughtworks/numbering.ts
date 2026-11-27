import type { Blip } from '../types';

export function getGlobalBlipNumbers(blips: Blip[]): Map<string, number> {
  return new Map(blips.map((blip) => [blip.id, blip.number]));
}

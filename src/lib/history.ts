import type { HistoryEntry, ResolvedRadarVersion, RingId } from './types';

const monthOf = (date: string): string => date.slice(0, 7);

/**
 * 从版本链自动派生每项技术的历史：
 * - 首次出现的版本 → 一条「纳入雷达」记录
 * - 后续版本环发生变化 → 一条环迁移记录
 * - 技术被移除后重新加入 → 再次记为新条目
 */
export function deriveHistories(
  versions: readonly ResolvedRadarVersion[],
  ringLabels: Readonly<Record<string, string>>,
): Map<string, HistoryEntry[]> {
  const histories = new Map<string, HistoryEntry[]>();
  const lastRing = new Map<string, RingId>();

  for (const version of versions) {
    const presentIds = new Set<string>();

    for (const blip of version.blips) {
      presentIds.add(blip.id);

      const previous = lastRing.get(blip.id);
      const entries = histories.get(blip.id) ?? [];
      const date = monthOf(version.date);
      const label = ringLabels[blip.ring] ?? blip.ring;

      if (!previous) {
        entries.push({
          date,
          ring: blip.ring,
          note: `${version.version} 纳入雷达（${label}）`,
        });
      } else if (previous !== blip.ring) {
        const previousLabel = ringLabels[previous] ?? previous;
        entries.push({
          date,
          ring: blip.ring,
          note: `${version.version}：${previousLabel} → ${label}`,
        });
      }

      lastRing.set(blip.id, blip.ring);
      histories.set(blip.id, entries);
    }

    for (const id of lastRing.keys()) {
      if (!presentIds.has(id)) lastRing.delete(id);
    }
  }

  return histories;
}

/** 历史版本页只显示到该版本日期为止的变更。 */
export function historiesUntil(
  histories: ReadonlyMap<string, HistoryEntry[]>,
  date: string,
): Map<string, HistoryEntry[]> {
  const month = monthOf(date);
  const result = new Map<string, HistoryEntry[]>();
  for (const [id, entries] of histories) {
    result.set(id, entries.filter((entry) => entry.date <= month));
  }
  return result;
}

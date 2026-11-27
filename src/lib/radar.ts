import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { getCollection } from 'astro:content';
import type {
  Blip,
  CategoryData,
  RadarVersion,
  RingId,
  QuadrantId,
  Proficiency,
  RoadmapData,
  RadarSnapshot,
  VersionOption,
  TimelineEvent,
} from './types';

const QUADRANT_IDS: QuadrantId[] = [
  'techniques',
  'tools',
  'platforms',
  'languages-and-frameworks',
];
const RING_IDS: RingId[] = ['adopt', 'trial', 'assess', 'caution'];
const PROFICIENCY_IDS: Proficiency[] = [
  'beginner',
  'intermediate',
  'advanced',
  'expert',
];

function readJson<T>(...segments: string[]): T {
  const absolute = resolve(process.cwd(), 'src', 'data', ...segments);
  return JSON.parse(readFileSync(absolute, 'utf-8')) as T;
}

export function loadRadarVersion(): RadarVersion {
  return readJson<RadarVersion>('radar.json');
}

export function loadCategories(): CategoryData {
  return readJson<CategoryData>('categories.json');
}

export async function getBlips(): Promise<Blip[]> {
  const version = loadRadarVersion();
  const entries = await getCollection('technologies');
  const byId = new Map(entries.map((entry) => [entry.data.id, entry]));
  const seen = new Set<string>();

  const blips = version.blips.map((layout) => {
    if (seen.has(layout.id)) {
      throw new Error(`Duplicate blip id in radar.json: ${layout.id}`);
    }
    seen.add(layout.id);
    if (layout.angle < 0 || layout.angle > 1) {
      throw new Error(`Blip angle out of range [0, 1]: ${layout.id}`);
    }
    const entry = byId.get(layout.id);
    if (!entry) {
      throw new Error(
        `No technology markdown found for radar blip: ${layout.id}`,
      );
    }
    const data = entry.data;
    if (!QUADRANT_IDS.includes(data.quadrant)) {
      throw new Error(`Invalid quadrant for ${layout.id}: ${data.quadrant}`);
    }
    if (!RING_IDS.includes(data.ring)) {
      throw new Error(`Invalid ring for ${layout.id}: ${data.ring}`);
    }
    if (!PROFICIENCY_IDS.includes(data.proficiency)) {
      throw new Error(
        `Invalid proficiency for ${layout.id}: ${data.proficiency}`,
      );
    }
    return { ...data, ...layout } as Blip;
  });

  return blips;
}

export function getQuadrantCounts(blips: Blip[]): Record<QuadrantId, number> {
  const counts = Object.fromEntries(
    QUADRANT_IDS.map((id) => [id, 0]),
  ) as Record<QuadrantId, number>;
  for (const blip of blips) counts[blip.quadrant] += 1;
  return counts;
}

export function getRingCounts(blips: Blip[]): Record<RingId, number> {
  const counts = Object.fromEntries(
    RING_IDS.map((id) => [id, 0]),
  ) as Record<RingId, number>;
  for (const blip of blips) counts[blip.ring] += 1;
  return counts;
}

export function getRecentUpdates(blips: Blip[], limit = 5): Blip[] {
  return [...blips]
    .sort(
      (a, b) =>
        b.lastUpdated.localeCompare(a.lastUpdated) ||
        a.name.localeCompare(b.name),
    )
    .slice(0, limit);
}

export function getBlipHistoryText(blip: Blip): string {
  if (blip.history.length < 2) return '';
  const previous = blip.history[blip.history.length - 2];
  const current = blip.history[blip.history.length - 1];
  if (previous.ring === current.ring) return '';
  return `${previous.ring} → ${current.ring}`;
}

export function loadRoadmap(): RoadmapData {
  return readJson<RoadmapData>('roadmap.json');
}

export function loadSnapshots(): RadarSnapshot[] {
  const directory = resolve(process.cwd(), 'src', 'data', 'snapshots');
  const files = readdirSync(directory)
    .filter((file) => file.endsWith('.json'))
    .sort();
  return files.map((file) => readJson<RadarSnapshot>('snapshots', file));
}

export function getVersionOptions(
  version: RadarVersion,
  snapshots: RadarSnapshot[],
): VersionOption[] {
  return [
    {
      id: 'current',
      label: version.version,
      date: version.date,
      isCurrent: true,
    },
    ...snapshots.map((snapshot) => ({
      id: snapshot.version,
      label: snapshot.version,
      date: snapshot.date,
      isCurrent: false,
    })),
  ];
}

export function applySnapshot(
  blips: Blip[],
  snapshot?: RadarSnapshot,
): Blip[] {
  if (!snapshot) return blips;
  return blips.map((blip) =>
    snapshot.overrides[blip.id]
      ? { ...blip, ring: snapshot.overrides[blip.id] }
      : blip,
  );
}

export function getEvolutionTimeline(blips: Blip[]): TimelineEvent[] {
  const events: TimelineEvent[] = [];
  for (const blip of blips) {
    for (let index = 1; index < blip.history.length; index += 1) {
      const previous = blip.history[index - 1];
      const current = blip.history[index];
      if (previous.ring === current.ring) continue;
      events.push({
        date: current.date,
        blipId: blip.id,
        name: blip.name,
        from: previous.ring,
        to: current.ring,
        note: current.note,
        quadrant: blip.quadrant,
      });
    }
  }
  return events.sort(
    (a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name),
  );
}

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import type {
  Blip,
  CategoryData,
  RadarVersion,
  RingId,
  QuadrantId,
  RadarSnapshot,
  ResolvedRadarVersion,
  VersionOption,
  VersionChanges,
  HistoryEntry,
} from './types';
import { buildOfficialLayout } from './thoughtworks/layout';
import type { OfficialBlipPosition } from './thoughtworks/layout';
import { compareRadarVersions, resolveRadarVersions } from './versioning';
import { assertValidTechnologyIds } from './technology-schema';
import { deriveHistories, historiesUntil } from './history';
import { renderMarkdown } from './markdown';

const QUADRANT_IDS: QuadrantId[] = [
  'techniques',
  'tools',
  'platforms',
  'languages-and-frameworks',
];
const RING_IDS: RingId[] = ['adopt', 'trial', 'assess', 'caution'];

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

export interface RadarVersionData {
  version: ResolvedRadarVersion;
  blips: Blip[];
  positions: OfficialBlipPosition[];
  changes: VersionChanges;
  removedBlips: Blip[];
}

export async function getTechnologyEntries(): Promise<CollectionEntry<'technologies'>[]> {
  const entries = await getCollection('technologies');
  assertValidTechnologyIds(entries.map((entry) => ({ id: entry.id })));
  return entries;
}

export async function getTechnologyBodyHtml(): Promise<Map<string, string>> {
  const entries = await getTechnologyEntries();
  return new Map(
    entries.map((entry) => [entry.id, renderMarkdown(entry.body ?? '')]),
  );
}

type BlipWithoutHistory = Omit<Blip, 'history'>;

function mergeVersionBlips(
  version: ResolvedRadarVersion,
  entries: CollectionEntry<'technologies'>[],
): BlipWithoutHistory[] {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  return version.blips.map((blip) => {
    const entry = byId.get(blip.id);
    if (!entry) {
      throw new Error(`No technology markdown found for radar blip: ${blip.id}`);
    }
    return { ...blip, ...entry.data };
  });
}

function withHistory(
  blips: BlipWithoutHistory[],
  histories: Map<string, HistoryEntry[]>,
): Blip[] {
  return blips.map((blip) => ({
    ...blip,
    history: histories.get(blip.id) ?? [],
  }));
}

async function resolveVersions() {
  const current = loadRadarVersion();
  const snapshots = loadSnapshots();
  const entries = await getTechnologyEntries();
  const technologyRings = new Map(
    entries.map((entry) => [entry.id, entry.data.ring]),
  );
  const versions = resolveRadarVersions({
    current,
    snapshots,
    technologyRings,
  });
  return { current, entries, versions };
}

export async function getBlips(): Promise<Blip[]> {
  const { current, entries, versions } = await resolveVersions();
  const version = versions.find((item) => item.version === current.version);
  if (!version) throw new Error(`Missing current radar version: ${current.version}`);
  const categories = loadCategories();
  const ringLabels = Object.fromEntries(categories.rings.map((ring) => [ring.id, ring.label]));
  return withHistory(mergeVersionBlips(version, entries), deriveHistories(versions, ringLabels));
}

export async function getRadarVersions(): Promise<RadarVersionData[]> {
  const categories = loadCategories();
  const { entries, versions } = await resolveVersions();
  const ringLabels = Object.fromEntries(categories.rings.map((ring) => [ring.id, ring.label]));
  const histories = deriveHistories(versions, ringLabels);
  let previousVersion: ResolvedRadarVersion | undefined;
  let previousBlips: Blip[] = [];
  let previousPositions: ReadonlyMap<string, OfficialBlipPosition> = new Map();

  return versions.map((version) => {
    const blips = withHistory(
      mergeVersionBlips(version, entries),
      historiesUntil(histories, version.date),
    );
    const positions = buildOfficialLayout(blips, categories, previousPositions);
    const changes = compareRadarVersions(previousVersion, version);
    const removedBlips = changes.removed.flatMap((change) => {
      const blip = previousBlips.find((item) => item.id === change.id);
      return blip ? [blip] : [];
    });
    previousVersion = version;
    previousBlips = blips;
    previousPositions = new Map(
      positions.map((position) => [position.id, position]),
    );
    return { version, blips, positions, changes, removedBlips };
  });
}

export async function getRadarVersionData(
  versionName: string,
): Promise<RadarVersionData> {
  const versions = await getRadarVersions();
  const version = versions.find((item) => item.version.version === versionName);
  if (!version) throw new Error(`Unknown radar version: ${versionName}`);
  return version;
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

export function loadSnapshots(): RadarSnapshot[] {
  const directory = resolve(process.cwd(), 'src', 'data', 'snapshots');
  if (!existsSync(directory)) return [];
  const files = readdirSync(directory)
    .filter((file) => file.endsWith('.json'))
    .sort();
  return files.map((file) => readJson<RadarSnapshot>('snapshots', file));
}

export function getVersionOptions(
  version: RadarVersion,
  snapshots: RadarSnapshot[],
): VersionOption[] {
  const slugify = (value: string) =>
    value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  return [
    {
      id: 'current',
      slug: 'current',
      label: version.version,
      date: version.date,
      isCurrent: true,
    },
    ...[...snapshots]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((snapshot) => ({
        id: snapshot.version,
        slug: slugify(snapshot.version),
        label: snapshot.version,
        date: snapshot.date,
        isCurrent: false,
      })),
  ];
}

export function getVersionBySlug(slug: string) {
  const version = loadRadarVersion();
  const options = getVersionOptions(version, loadSnapshots());
  return options.find((option) => option.slug === slug);
}

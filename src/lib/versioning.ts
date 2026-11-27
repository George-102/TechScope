import type {
  RadarSnapshot,
  RadarVersion,
  ResolvedRadarBlip,
  ResolvedRadarVersion,
  RingId,
  VersionChange,
  VersionChanges,
} from './types';
import { isIsoDate } from './validation';

const RING_IDS: RingId[] = ['adopt', 'trial', 'assess', 'caution'];

type VersionSource = RadarVersion | RadarSnapshot;

interface ResolveRadarVersionsInput {
  current: RadarVersion;
  snapshots: RadarSnapshot[];
  technologyRings: ReadonlyMap<string, RingId>;
}

function validateLayout(layout: ResolvedRadarBlip): void {
  if (!Number.isInteger(layout.number) || layout.number < 1) {
    throw new Error(`Invalid blip number for ${layout.id}: ${layout.number}`);
  }
  if (layout.angle < 0 || layout.angle > 1) {
    throw new Error(`Blip angle out of range [0, 1]: ${layout.id}`);
  }
  if (!RING_IDS.includes(layout.ring)) {
    throw new Error(`Invalid ring for ${layout.id}: ${layout.ring}`);
  }
}

function validateUniqueBlips(blips: ResolvedRadarBlip[]): void {
  const ids = new Set<string>();
  const numbers = new Set<number>();
  for (const blip of blips) {
    if (ids.has(blip.id)) {
      throw new Error(`Duplicate blip id in ${blip.id}`);
    }
    if (numbers.has(blip.number)) {
      throw new Error(`Duplicate blip number ${blip.number}`);
    }
    ids.add(blip.id);
    numbers.add(blip.number);
  }
}

export function resolveRadarVersions({
  current,
  snapshots,
  technologyRings,
}: ResolveRadarVersionsInput): ResolvedRadarVersion[] {
  const sources = new Map<string, VersionSource>();
  for (const source of [...snapshots, current]) {
    if (sources.has(source.version)) {
      throw new Error(`Duplicate radar version: ${source.version}`);
    }
    if (!isIsoDate(source.date)) {
      throw new Error(`Invalid radar date: ${source.date}`);
    }
    sources.set(source.version, source);
  }

  const numberOwners = new Map<number, string>();
  const idNumbers = new Map<string, number>();
  for (const source of sources.values()) {
    const layouts = 'blips' in source ? source.blips : source.added;
    for (const layout of layouts) {
      const owner = numberOwners.get(layout.number);
      if (owner && owner !== layout.id) {
        throw new Error(
          `Blip number ${layout.number} is already assigned to ${owner}`,
        );
      }
      const previousNumber = idNumbers.get(layout.id);
      if (previousNumber !== undefined && previousNumber !== layout.number) {
        throw new Error(
          `Blip number changed for ${layout.id}: ${previousNumber} → ${layout.number}`,
        );
      }
      numberOwners.set(layout.number, layout.id);
      idNumbers.set(layout.id, layout.number);
    }
  }

  const resolved = new Map<string, ResolvedRadarVersion>();
  const resolving = new Set<string>();

  const resolveVersion = (versionName: string): ResolvedRadarVersion => {
    const cached = resolved.get(versionName);
    if (cached) return cached;
    if (resolving.has(versionName)) {
      throw new Error(`Circular radar version inheritance at ${versionName}`);
    }

    const source = sources.get(versionName);
    if (!source) throw new Error(`Unknown base radar version: ${versionName}`);
    resolving.add(versionName);

    const parent = source.baseVersion
      ? resolveVersion(source.baseVersion)
      : undefined;
    const blipsById = new Map(
      (parent?.blips ?? []).map((blip) => [blip.id, { ...blip }]),
    );

    for (const id of source.removed ?? []) {
      if (!blipsById.delete(id)) {
        throw new Error(`Cannot remove unknown technology ${id} from ${versionName}`);
      }
    }

    if ('blips' in source) {
      const layoutIds = new Set<string>();
      for (const layout of source.blips) {
        if (layoutIds.has(layout.id)) {
          throw new Error(`Duplicate blip id in ${versionName}: ${layout.id}`);
        }
        layoutIds.add(layout.id);
        const ring = technologyRings.get(layout.id);
        if (!ring) {
          throw new Error(`No technology metadata found for ${layout.id}`);
        }
        const previous = blipsById.get(layout.id);
        if (previous && previous.number !== layout.number) {
          throw new Error(
            `Blip number changed for ${layout.id}: ${previous.number} → ${layout.number}`,
          );
        }
        blipsById.set(layout.id, { ...layout, ring });
      }

      for (const id of blipsById.keys()) {
        if (!layoutIds.has(id)) {
          throw new Error(`Current version is missing inherited technology: ${id}`);
        }
      }
    } else {
      for (const layout of source.added) {
        if (blipsById.has(layout.id)) {
          throw new Error(`Technology ${layout.id} already exists in ${versionName}`);
        }
        const ring = layout.ring;
        blipsById.set(layout.id, { ...layout, ring });
      }

      for (const [id, ring] of Object.entries(source.overrides)) {
        const blip = blipsById.get(id);
        if (!blip) {
          throw new Error(`Cannot override unknown technology ${id} in ${versionName}`);
        }
        blipsById.set(id, { ...blip, ring });
      }
    }

    const blips = [...blipsById.values()];
    validateUniqueBlips(blips);
    blips.forEach(validateLayout);

    const version: ResolvedRadarVersion = {
      version: source.version,
      date: source.date,
      baseVersion: source.baseVersion,
      blips,
    };
    resolving.delete(versionName);
    resolved.set(versionName, version);
    return version;
  };

  for (const snapshot of snapshots) resolveVersion(snapshot.version);
  resolveVersion(current.version);

  const chain: ResolvedRadarVersion[] = [];
  const chainNames = new Set<string>();
  let cursor: VersionSource | undefined = current;
  while (cursor) {
    if (chainNames.has(cursor.version)) {
      throw new Error(`Circular radar version inheritance at ${cursor.version}`);
    }
    chainNames.add(cursor.version);
    chain.push(resolved.get(cursor.version)!);
    cursor = cursor.baseVersion ? sources.get(cursor.baseVersion) : undefined;
  }

  for (const versionName of sources.keys()) {
    if (!chainNames.has(versionName)) {
      throw new Error(`${versionName} is not part of the current inheritance chain`);
    }
  }

  return chain.reverse();
}

export function compareRadarVersions(
  previous: ResolvedRadarVersion | undefined,
  current: ResolvedRadarVersion,
): VersionChanges {
  const previousById = new Map(
    (previous?.blips ?? []).map((blip) => [blip.id, blip]),
  );
  const currentIds = new Set(current.blips.map((blip) => blip.id));
  const changes: VersionChanges = {
    previousVersion: previous?.version,
    added: [],
    removed: [],
    movedIn: [],
    movedOut: [],
    unchanged: [],
    byId: {},
  };

  const addChange = (change: VersionChange) => {
    changes.byId[change.id] = change;
    if (change.type === 'added') changes.added.push(change);
    if (change.type === 'removed') changes.removed.push(change);
    if (change.type === 'moved-in') changes.movedIn.push(change);
    if (change.type === 'moved-out') changes.movedOut.push(change);
    if (change.type === 'unchanged') changes.unchanged.push(change);
  };

  for (const blip of current.blips) {
    const oldBlip = previousById.get(blip.id);
    if (!oldBlip) {
      addChange({ id: blip.id, type: 'added', ring: blip.ring });
      continue;
    }

    if (oldBlip.ring === blip.ring) {
      addChange({
        id: blip.id,
        type: 'unchanged',
        previousRing: oldBlip.ring,
        ring: blip.ring,
      });
      continue;
    }

    const movedIn = RING_IDS.indexOf(blip.ring) < RING_IDS.indexOf(oldBlip.ring);
    addChange({
      id: blip.id,
      type: movedIn ? 'moved-in' : 'moved-out',
      previousRing: oldBlip.ring,
      ring: blip.ring,
    });
  }

  for (const blip of previous?.blips ?? []) {
    if (!currentIds.has(blip.id)) {
      addChange({
        id: blip.id,
        type: 'removed',
        previousRing: blip.ring,
      });
    }
  }

  return changes;
}

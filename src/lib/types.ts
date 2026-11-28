export type QuadrantId =
  | 'techniques'
  | 'tools'
  | 'platforms'
  | 'languages-and-frameworks';

export type RingId = 'adopt' | 'trial' | 'assess' | 'caution';

export interface HistoryEntry {
  date: string;
  ring: RingId;
  note: string;
}

export interface TechnologyMeta {
  name: string;
  quadrant: QuadrantId;
  ring: RingId;
  description: string;
  lastUpdated: string;
}

export interface BlipLayout {
  id: string;
  number: number;
  angle: number;
}

export interface RadarVersion {
  version: string;
  date: string;
  title: string;
  tagline: string;
  baseVersion?: string;
  removed?: string[];
  blips: BlipLayout[];
}

export interface Blip extends TechnologyMeta, BlipLayout {
  history: HistoryEntry[];
}

export interface QuadrantMeta {
  id: QuadrantId;
  label: string;
  color: string;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export interface RingMeta {
  id: RingId;
  label: string;
  radius: number;
}

export interface CategoryData {
  quadrants: QuadrantMeta[];
  rings: RingMeta[];
}

export interface SnapshotBlipLayout extends BlipLayout {
  ring: RingId;
}

export interface RadarSnapshot {
  version: string;
  date: string;
  baseVersion?: string;
  added: SnapshotBlipLayout[];
  removed: string[];
  overrides: Record<string, RingId>;
}

export interface ResolvedRadarBlip extends BlipLayout {
  ring: RingId;
}

export interface ResolvedRadarVersion {
  version: string;
  date: string;
  baseVersion?: string;
  blips: ResolvedRadarBlip[];
}

export type VersionChangeType =
  | 'added'
  | 'removed'
  | 'moved-in'
  | 'moved-out'
  | 'unchanged';

export interface VersionChange {
  id: string;
  type: VersionChangeType;
  previousRing?: RingId;
  ring?: RingId;
}

export interface VersionChanges {
  previousVersion?: string;
  added: VersionChange[];
  removed: VersionChange[];
  movedIn: VersionChange[];
  movedOut: VersionChange[];
  unchanged: VersionChange[];
  byId: Record<string, VersionChange>;
}

export interface VersionOption {
  id: string;
  slug: string;
  label: string;
  date: string;
  isCurrent: boolean;
}

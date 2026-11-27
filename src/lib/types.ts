export type QuadrantId =
  | 'techniques'
  | 'tools'
  | 'platforms'
  | 'languages-and-frameworks';

export type RingId = 'adopt' | 'trial' | 'assess' | 'caution';

export type Proficiency = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export type EvidenceType = 'github' | 'blog' | 'project' | 'doc' | 'talk';

export interface Evidence {
  type: EvidenceType;
  title: string;
  url: string;
}

export interface HistoryEntry {
  date: string;
  ring: RingId;
  note: string;
}

export interface TechnologyMeta {
  id: string;
  name: string;
  quadrant: QuadrantId;
  ring: RingId;
  proficiency: Proficiency;
  description: string;
  experience: string;
  evidence: Evidence[];
  resources: Evidence[];
  lastUpdated: string;
  isNew: boolean;
  history: HistoryEntry[];
  tags: string[];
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

export interface Blip extends TechnologyMeta, BlipLayout {}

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

export interface ProficiencyMeta {
  id: Proficiency;
  label: string;
}

export interface CategoryData {
  quadrants: QuadrantMeta[];
  rings: RingMeta[];
  proficiencies: ProficiencyMeta[];
}

export type Priority = 'high' | 'medium' | 'low';
export type RoadmapStatus = 'planned' | 'in-progress' | 'done';

export interface RoadmapItem {
  id: string;
  name: string;
  category: QuadrantId;
  targetRing: RingId;
  priority: Priority;
  status: RoadmapStatus;
  rationale: string;
  linkedTechnology?: string;
  targetQuarter?: string;
}

export interface RoadmapData {
  items: RoadmapItem[];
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

export interface TimelineEvent {
  date: string;
  blipId: string;
  name: string;
  from: RingId;
  to: RingId;
  note: string;
  quadrant: QuadrantId;
}

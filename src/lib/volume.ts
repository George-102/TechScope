export type VolumeHalf = 'H1' | 'H2';

/** Thoughtworks 风格：每年 4 月与 10 月各发布一期。 */
export const VOLUME_PUBLISH_MONTHS: Record<VolumeHalf, number> = {
  H1: 4,
  H2: 10,
};

export interface VolumeInfo {
  version: string;
  date: string;
  year: number;
  half: VolumeHalf;
  publishMonth: number;
  slug: string;
}

const pad = (value: number): string => String(value).padStart(2, '0');

export function volumeSlug(version: string): string {
  return version
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * 按日期算出它所属的半年卷期。
 * 1–3 月仍属于上一年 H2（上一期 10 月发布）。
 */
export function volumeForDate(value: string): VolumeInfo {
  const match = /^(\d{4})-(\d{2})/.exec(value);
  if (!match) throw new Error(`Invalid date for volume: ${value}`);

  const year = Number(match[1]);
  const month = Number(match[2]);

  let targetYear = year;
  let half: VolumeHalf;
  if (month >= VOLUME_PUBLISH_MONTHS.H2) {
    half = 'H2';
  } else if (month >= VOLUME_PUBLISH_MONTHS.H1) {
    half = 'H1';
  } else {
    half = 'H2';
    targetYear -= 1;
  }

  const publishMonth = VOLUME_PUBLISH_MONTHS[half];
  const version = `Vol. ${targetYear} ${half}`;
  return {
    version,
    date: `${targetYear}-${pad(publishMonth)}-01`,
    year: targetYear,
    half,
    publishMonth,
    slug: volumeSlug(version),
  };
}

export function previousVolume(info: VolumeInfo): VolumeInfo {
  return info.half === 'H2'
    ? volumeForDate(`${info.year}-04-01`)
    : volumeForDate(`${info.year - 1}-10-01`);
}

export function nextVolume(info: VolumeInfo): VolumeInfo {
  return info.half === 'H1'
    ? volumeForDate(`${info.year}-10-01`)
    : volumeForDate(`${info.year + 1}-04-01`);
}

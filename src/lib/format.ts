import type { ArticleKind, BodyType, Difficulty, MissionStatus, MissionType, RoadmapStatus, SpacecraftStatus, SpacecraftType } from './types';

const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export function num(v: string | number | null | undefined, digits = 2): string | null {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) return String(v);
  if (Math.abs(n) >= 1e9 || (Math.abs(n) > 0 && Math.abs(n) < 1e-3)) return sci(n);
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: digits }).format(n);
}

/** Scientific notation with Unicode superscripts, e.g. 6.42 × 10²³ */
export function sci(n: number): string {
  const [m, e] = n.toExponential(3).split('e');
  const sup: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const exp = String(Number(e)).split('').map((c) => sup[c] ?? c).join('');
  return `${Number(m).toString()} × 10${exp}`;
}

export function distanceKm(v: string | null | undefined): string | null {
  if (!v) return null;
  const n = Number(v);
  if (n >= 1e6) return `${nf.format(n / 1e6)} million km`;
  return `${nf.format(n)} km`;
}

export function date(v: string | null | undefined, style: 'long' | 'short' = 'long'): string | null {
  if (!v) return null;
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-GB', style === 'long' ? { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' } : { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function fileSize(bytes: number | null | undefined): string | null {
  if (!bytes) return null;
  if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function duration(seconds: number | null | undefined): string | null {
  if (!seconds) return null;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m ? `${m} min${s ? ` ${s}s` : ''}` : `${s}s`;
}

export const BODY_TYPE_LABEL: Record<BodyType, string> = { star: 'Star', planet: 'Planet', dwarf_planet: 'Dwarf planet', moon: 'Moon', black_hole: 'Black hole', comet: 'Comet', galaxy: 'Galaxy', other: 'Celestial object' };

const SOLAR_MASS_KG = 1.989e30;

/** Mass for stars/black holes in solar masses, e.g. "4.3 million M☉". */
export function solarMasses(kg: string | null | undefined): string | null {
  if (!kg) return null;
  const m = Number(kg) / SOLAR_MASS_KG;
  if (!Number.isFinite(m) || m <= 0) return null;
  if (m >= 1e9) return `${nf.format(m / 1e9)} billion M☉`;
  if (m >= 1e6) return `${nf.format(m / 1e6)} million M☉`;
  return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: m < 1 ? 3 : 1 }).format(m)} M☉`;
}

export function lightYears(v: string | null | undefined): string | null {
  if (!v) return null;
  const n = Number(v);
  if (n >= 1e9) return `${nf.format(n / 1e9)} billion light-years`;
  if (n >= 1e6) return `${nf.format(n / 1e6)} million light-years`;
  return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: n < 10 ? 2 : 0 }).format(n)} light-years`;
}

/** Long orbital periods read better in years. */
export function period(days: string | null | undefined): string | null {
  if (!days) return null;
  const d = Number(days);
  if (d >= 730) return `${nf.format(d / 365.25)} years`;
  return `${nf.format(d)} days`;
}

export const SPACECRAFT_TYPE_LABEL: Record<SpacecraftType, string> = {
  probe: 'Probe', orbiter: 'Orbiter', lander: 'Lander', rover: 'Rover', space_telescope: 'Space telescope', space_station: 'Space station', crewed_capsule: 'Crewed capsule', other: 'Spacecraft',
};
export const SPACECRAFT_STATUS_LABEL: Record<SpacecraftStatus, string> = { planned: 'Planned', active: 'Active', completed: 'Mission complete', retired: 'Retired', lost: 'Lost' };

export const MISSION_STATUS_LABEL: Record<MissionStatus, string> = { planned: 'Planned', in_progress: 'In progress', on_hold: 'On hold', completed: 'Completed', cancelled: 'Cancelled' };

export const ROADMAP_STATUS_LABEL: Record<RoadmapStatus, string> = { planned: 'Planned', in_progress: 'In progress', completed: 'Completed', on_hold: 'On hold' };

/** Blueprint §17: how each mission type must be presented. */
export const MISSION_TYPE_LABEL: Record<MissionType, string> = {
  real_world: 'Real-world mission',
  historical: 'Historical mission',
  conceptual: 'HyperXion concept',
  research_plan: 'Planned research',
  proposed: 'Proposed mission',
};

export const MISSION_TYPE_NOTE: Record<MissionType, string> = {
  real_world: 'Operated by the organisation named. Status reflects publicly verified information.',
  historical: 'Dates and outcomes are presented as historical information.',
  conceptual: 'This is a HyperXion concept study. Nothing has been built or launched.',
  research_plan: 'This is planned research, not operational activity.',
  proposed: 'This mission is a proposal and has not been formally confirmed.',
};

export const ARTICLE_KIND_LABEL: Record<ArticleKind, string> = { article: 'Article', discovery: 'Discovery', educational: 'Learning' };

export const DIFFICULTY_LABEL: Record<Difficulty, string> = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };

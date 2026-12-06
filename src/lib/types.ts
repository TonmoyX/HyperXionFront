/** Public API response shapes (mirrors the backend presenters). */

export interface Media {
  id: string;
  kind: 'image' | 'video' | 'document';
  mimeType: string;
  url: string;
  width: number | null;
  height: number | null;
  altText: string | null;
  caption: string | null;
  credit: string | null;
  license: string | null;
  sourceUrl: string | null;
  variants: Record<string, { url: string; width: number; height: number; format: string }>;
}

export type BodyType = 'star' | 'planet' | 'dwarf_planet' | 'moon' | 'black_hole' | 'comet' | 'galaxy' | 'other';

export interface BodyCard {
  id: string;
  slug: string;
  name: string;
  bodyType: BodyType;
  shortDescription: string | null;
  diameterKm: string | null;
  meanDistanceFromSunKm: string | null;
  numberOfMoons: number | null;
  massKg: string | null;
  orbitalPeriodDays: string | null;
  isSolarSystem: boolean;
  distanceFromEarthLy: string | null;
  diameterLy: string | null;
  classification: string | null;
  constellation: string | null;
  spectralType: string | null;
  isFeatured: boolean;
  thumbnail: Media | null;
  coverImage: Media | null;
  publishedMoonCount?: number;
}

export interface ScientificSource {
  title: string;
  url?: string;
  publisher?: string;
  accessedAt?: string;
}

export interface BodyDetail extends BodyCard {
  descriptionMd: string | null;
  meanDistanceFromParentKm: string | null;
  rotationPeriodHours: string | null;
  gravityMS2: string | null;
  meanTemperatureC: string | null;
  atmosphereSummary: string | null;
  compositionSummary: string | null;
  discoveryInformation: string | null;
  interestingFacts: string[] | null;
  scientificSources: ScientificSource[] | null;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
  gallery: (Media & { caption: string | null; credit: string | null })[];
  parent: { slug: string; name: string; bodyType: BodyType } | null;
  children: BodyCard[];
  related: {
    missions: { slug: string; title: string; summary: string | null; operationalStatus: MissionStatus; missionType: MissionType }[];
    articles: { slug: string; title: string; summary: string | null; kind: ArticleKind }[];
    quizzes: { slug: string; title: string; difficulty: Difficulty }[];
  };
}

export interface SolarSystem {
  star: BodyCard | null;
  planets: BodyCard[];
  dwarfPlanets: BodyCard[];
  counts: Partial<Record<BodyType, number>>;
}

export type MissionStatus = 'planned' | 'in_progress' | 'on_hold' | 'completed' | 'cancelled';
export type MissionType = 'real_world' | 'historical' | 'conceptual' | 'research_plan' | 'proposed';
export type RoadmapStatus = 'planned' | 'in_progress' | 'completed' | 'on_hold';

export interface MissionCard {
  id: string;
  slug: string;
  missionCode: string;
  title: string;
  missionType: MissionType;
  organization: string | null;
  category: string | null;
  destination: string | null;
  summary: string | null;
  operationalStatus: MissionStatus;
  progressPercent: number;
  launchDate: string | null;
  targetCompletionDate: string | null;
  isFeatured: boolean;
  thumbnail: Media | null;
  coverImage: Media | null;
}

export interface MissionUpdate {
  id: string;
  title: string;
  summary: string | null;
  contentMd: string | null;
  updateType: string;
  eventDate: string | null;
  publishedAt: string | null;
  mission?: { slug: string; title: string };
}

export interface RoadmapItem {
  id: string;
  title: string;
  descriptionMd: string | null;
  status: RoadmapStatus;
  progressPercent: number;
  plannedStartDate: string | null;
  targetDate: string | null;
  completedAt: string | null;
  mission?: { slug: string; title: string };
}

export interface Milestone {
  id: string;
  title: string;
  description: string | null;
  status: RoadmapStatus;
  targetDate: string | null;
  completedAt: string | null;
}

export interface MissionDetail extends MissionCard {
  descriptionMd: string | null;
  objectives: string[] | null;
  plannedStartDate: string | null;
  completionDate: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
  gallery: Media[];
  latestUpdates: MissionUpdate[];
  roadmap: RoadmapItem[];
  milestones: Milestone[];
  relatedArticles: { slug: string; title: string; summary: string | null; kind: ArticleKind }[];
}

export type SpacecraftType = 'probe' | 'orbiter' | 'lander' | 'rover' | 'space_telescope' | 'space_station' | 'crewed_capsule' | 'other';
export type SpacecraftStatus = 'planned' | 'active' | 'completed' | 'retired' | 'lost';

export interface SpacecraftCard {
  id: string;
  slug: string;
  name: string;
  spacecraftType: SpacecraftType;
  operator: string | null;
  missionStatus: SpacecraftStatus;
  destination: string | null;
  shortDescription: string | null;
  launchDate: string | null;
  isFeatured: boolean;
  thumbnail: Media | null;
  coverImage: Media | null;
}

export interface SpacecraftDetail extends SpacecraftCard {
  descriptionMd: string | null;
  endDate: string | null;
  launchVehicle: string | null;
  massKg: string | null;
  powerSource: string | null;
  specs: { label: string; value: string }[] | null;
  interestingFacts: string[] | null;
  scientificSources: ScientificSource[] | null;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
  gallery: Media[];
  mission: { slug: string; title: string; operationalStatus: MissionStatus; progressPercent: number } | null;
  related: SpacecraftCard[];
}

export interface DocumentCard {
  id: string;
  slug: string;
  collection: string;
  title: string;
  summary: string | null;
  topic: string | null;
  level: Difficulty;
  authors: string | null;
  publisher: string | null;
  publishedYear: number | null;
  license: string | null;
  tags: string[];
  isFeatured: boolean;
  downloadCount: number;
  publishedAt: string | null;
  file: { url: string; byteSize: number; filename: string; mimeType: string } | null;
  coverImage: Media | null;
}

export interface DocumentDetail extends DocumentCard {
  descriptionMd: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  sourceUrl: string | null;
  updatedAt: string;
  related: DocumentCard[];
}

export type ArticleKind = 'article' | 'discovery' | 'educational';

export interface ArticleCard {
  id: string;
  slug: string;
  title: string;
  kind: ArticleKind;
  summary: string | null;
  tags: string[];
  isFeatured: boolean;
  publishedAt: string | null;
  author: { displayName: string } | null;
  coverImage: Media | null;
}

export interface ArticleDetail extends ArticleCard {
  contentMd: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
  related: ArticleCard[];
}

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface QuizCard {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  difficulty: Difficulty;
  category: { name: string; slug: string } | null;
  timeLimitSeconds: number | null;
  passingPercentage: number;
  maxAttemptsPerUser: number | null;
  questionCount: number;
}

export interface QuizDetail extends QuizCard {
  descriptionMd: string | null;
  totalPoints: number;
}

export interface QuizCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  quizCount: number;
}

export interface CmsSection {
  id: string;
  sectionKey: string;
  position: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- shape depends on sectionKey (validated by the API)
  content: Record<string, any>;
}

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  pageType: string;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
  sections: CmsSection[];
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  isExternal: boolean;
  children: NavItem[];
}

export interface SiteSettings {
  'site.identity'?: { siteName: string; tagline?: string; logo?: Media | null };
  'site.contact'?: { email?: string; phone?: string; address?: string };
  'site.social'?: { links: { label: string; href: string }[] };
  'site.announcement'?: { enabled: boolean; message: string; href?: string; tone?: 'info' | 'success' | 'warning' };
  'site.seo'?: { defaultTitle: string; titleTemplate?: string; defaultDescription?: string; ogImage?: Media | null; twitterHandle?: string; googleVerification?: string; bingVerification?: string };
  'site.footer'?: { text?: string; copyright?: string };
  'site.music'?: { enabled: boolean; title?: string; credit?: string; volume?: number; audio?: Media | null };
}

export interface Paged<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

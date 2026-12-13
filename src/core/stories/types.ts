import type { DatasetRole, LocalizedText } from '../parser';
import type {
  CrossDatasetDeltas,
  DatasetOverlapMetrics,
  DatasetStatsProfile,
  DecadeStatsBucket,
  LibraryAnalysis,
  NumericSummary,
  PopularityTierSummary,
  ProfileRole,
  QuadrantSummary,
  RankedArtistItem,
  RankedGenreItem,
  SavedAlbumStatItem,
  TimelineSummary,
  TonalitySummary,
  TrackExtremeItem,
  ValenceEnergyQuadrant,
} from '../stats';

export type Locale = 'es' | 'en';

export type StorySourceTarget =
  | 'global'
  | 'primary'
  | 'liked_songs'
  | 'saved_albums'
  | 'primary_vs_liked';

export type StoryChapterId =
  | 'the_archive'
  | 'sonic_dna'
  | 'the_contrast'
  | 'the_evolution'
  | 'the_verdict'
  | 'share_cards';

export interface StoryChapterSpec {
  id: StoryChapterId;
  order: number;
  code: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  primarySource: StorySourceTarget;
  contextSource?: StorySourceTarget;
  fallbackSource?: StorySourceTarget;
}

export interface StoryEditorialTone {
  id: string;
  name: LocalizedText;
  voiceSummary: LocalizedText;
  systemGuidelines: LocalizedText;
}

export type StoryInsightKind =
  | 'popularity_split'
  | 'quadrant_paradox'
  | 'sonic_signature'
  | 'evolution_shift'
  | 'archive_habit'
  | 'artist_concentration';

export interface StoryInsight {
  id: string;
  kind: StoryInsightKind;
  chapterId: StoryChapterId;
  severity: 'highlight' | 'contradiction' | 'notice';
  title: LocalizedText;
  detail: LocalizedText;
  evidence: Record<string, string | number>;
}

export interface BaseVerdictSynthesis {
  headline: LocalizedText;
  summary: LocalizedText;
  observations: LocalizedText[];
  archetypeTag: LocalizedText;
}

export interface ArchiveChapterData {
  id: 'the_archive';
  spec: StoryChapterSpec;
  sourceRole: ProfileRole;
  totalUniqueTracks: number;
  totalDurationMs: number;
  savedAlbumsCount: number;
  topSavedAlbums: SavedAlbumStatItem[];
  timeline: TimelineSummary;
  untaggedGenresRatio: number;
  topArtists: RankedArtistItem[];
  topGenres: RankedGenreItem[];
}

export interface SonicDnaChapterData {
  id: 'sonic_dna';
  spec: StoryChapterSpec;
  sourceRole: ProfileRole;
  profile: DatasetStatsProfile;
  contextProfile: DatasetStatsProfile | null;
  quadrants: QuadrantSummary;
  tonality: TonalitySummary;
  tempo: NumericSummary | null;
  loudness: NumericSummary | null;
}

export interface ContrastChapterData {
  id: 'the_contrast';
  spec: StoryChapterSpec;
  sourceRole: ProfileRole;
  contextProfile: DatasetStatsProfile | null;
  popularityDistribution: PopularityTierSummary;
  popularitySummary: NumericSummary | null;
  popularitySpread: number | null;
  undergroundTracks: TrackExtremeItem[];
  mainstreamTracks: TrackExtremeItem[];
}

export interface EvolutionChapterData {
  id: 'the_evolution';
  spec: StoryChapterSpec;
  mode: 'cross_dataset' | 'single_dataset_decades';
  primaryProfile: DatasetStatsProfile;
  likedProfile: DatasetStatsProfile | null;
  overlapInLiked: DatasetOverlapMetrics | null;
  overlapInSavedAlbums: DatasetOverlapMetrics | null;
  deltas: CrossDatasetDeltas | null;
  decades: DecadeStatsBucket[];
}

export interface VerdictChapterData {
  id: 'the_verdict';
  spec: StoryChapterSpec;
  insights: StoryInsight[];
  baseVerdict: BaseVerdictSynthesis;
}

export interface ShareCardsChapterData {
  id: 'share_cards';
  spec: StoryChapterSpec;
  sonicDnaCard: {
    sourceRole: ProfileRole;
    tempoMean: number | null;
    loudnessMeanDb: number | null;
    dominantKeyMode: LocalizedText | null;
    majorRatio: number;
    minorRatio: number;
    dominantQuadrant: ValenceEnergyQuadrant | null;
  };
  contrastCard: {
    sourceRole: ProfileRole;
    popularitySpread: number | null;
    underground: TrackExtremeItem | null;
    mainstream: TrackExtremeItem | null;
  };
  verdictCard: {
    archetypeTag: LocalizedText;
    headline: LocalizedText;
    totalUniqueTracks: number;
    totalDurationMs: number;
    savedAlbumsCount: number;
    topArtist: RankedArtistItem | null;
  };
  archiveCard: {
    totalUniqueTracks: number;
    totalDurationMs: number;
    uniqueArtistCount: number;
    savedAlbumsCount: number;
    topArtists: RankedArtistItem[];
    topGenres: RankedGenreItem[];
    untaggedGenresRatio: number;
    peakYear: { year: number; count: number } | null;
    peakMonth: { yearMonth: string; count: number } | null;
  };
}

export type ResolvedStoryChapter =
  | ArchiveChapterData
  | SonicDnaChapterData
  | ContrastChapterData
  | EvolutionChapterData
  | VerdictChapterData
  | ShareCardsChapterData;

export interface StoryExecution {
  storyId: string;
  version: string;
  title: LocalizedText;
  tagline: LocalizedText;
  tone: StoryEditorialTone;
  chapters: readonly ResolvedStoryChapter[];
  byId: {
    the_archive: ArchiveChapterData;
    sonic_dna: SonicDnaChapterData;
    the_contrast: ContrastChapterData;
    the_evolution: EvolutionChapterData;
    the_verdict: VerdictChapterData;
    share_cards: ShareCardsChapterData;
  };
  insights: readonly StoryInsight[];
  baseVerdict: BaseVerdictSynthesis;
}

export interface RedactedExtremeTrack {
  trackName: string;
  artists: string[];
  value: number;
}

export interface SummaryPayloadOptions {
  topN?: number;
  extremesLimit?: number;
}

export interface SummaryPayload {
  schemaVersion: '1.0';
  storyId: string;
  locale: Locale;
  editorialTone: {
    id: string;
    voiceSummary: string;
    systemGuidelines: string;
  };
  datasetsLoaded: Array<{
    role: DatasetRole;
    name: string;
    totalTracks: number;
    analyzedTracks: number;
    untaggedGenresRatio: number;
  }>;
  archive: {
    totalUniqueTracks: number;
    totalDurationMinutes: number;
    savedAlbumsCount: number;
    topSavedAlbums: Array<{
      albumName: string;
      primaryArtist: string;
      releaseYear: number | null;
      trackCount: number;
    }>;
    hasValidTimeline: boolean;
    validAddedAtCount: number;
    ignoredSentinel1970Count: number;
    peakYear: { year: number; count: number } | null;
    peakMonth: { yearMonth: string; count: number } | null;
    yearlyTimeline: Array<{ year: number; count: number }>;
    untaggedGenresRatio: number;
  };
  sonicDna: {
    sourceRole: ProfileRole;
    totalTracks: number;
    analyzedTracks: number;
    zeroTempoTracksCount: number;
    danceabilityMean: number | null;
    energyMean: number | null;
    valenceMean: number | null;
    acousticnessMean: number | null;
    instrumentalnessMean: number | null;
    speechinessMean: number | null;
    livenessMean: number | null;
    loudnessMeanDb: number | null;
    tempoMean: number | null;
    tempoMedian: number | null;
    majorRatio: number;
    minorRatio: number;
    dominantKeyMode: string | null;
    dominantQuadrant: ValenceEnergyQuadrant | null;
    quadrantShares: Record<ValenceEnergyQuadrant, number>;
    topTimeSignature: string | null;
  };
  contrast: {
    sourceRole: ProfileRole;
    popularityMean: number | null;
    popularityMedian: number | null;
    popularityMin: number | null;
    popularityMax: number | null;
    popularitySpread: number | null;
    undergroundRatio: number;
    midRatio: number;
    mainstreamRatio: number;
    undergroundTracks: RedactedExtremeTrack[];
    mainstreamTracks: RedactedExtremeTrack[];
    slowestTracks: RedactedExtremeTrack[];
    fastestTracks: RedactedExtremeTrack[];
  };
  evolution: {
    mode: 'cross_dataset' | 'single_dataset_decades';
    overlapInLikedRatio: number | null;
    overlapInSavedAlbumsRatio: number | null;
    releaseYearMedianDelta: number | null;
    valenceMeanDelta: number | null;
    energyMeanDelta: number | null;
    tempoMeanDelta: number | null;
    explicitRatioDelta: number | null;
    risingGenres: Array<{ genre: string; deltaShare: number }>;
    fadingGenres: Array<{ genre: string; deltaShare: number }>;
    decades: Array<{
      decade: number;
      label: string;
      count: number;
      ratio: number;
      meanValence: number | null;
      meanEnergy: number | null;
      meanTempo: number | null;
    }>;
  };
  rankings: {
    spotlightRole: ProfileRole;
    topArtists: Array<{ name: string; trackCount: number; share: number }>;
    topGenres: Array<{ name: string; trackCount: number; share: number }>;
    globalTopArtists: Array<{ name: string; trackCount: number; share: number }> | null;
    globalTopGenres: Array<{ name: string; trackCount: number; share: number }> | null;
  };
  signals: Array<{
    id: string;
    kind: StoryInsightKind;
    severity: StoryInsight['severity'];
    evidence: Record<string, string | number>;
  }>;
}

export interface StoryDefinition {
  readonly id: string;
  readonly version: string;
  readonly title: LocalizedText;
  readonly tagline: LocalizedText;
  readonly tone: StoryEditorialTone;
  readonly chapters: readonly StoryChapterSpec[];
  resolve(analysis: LibraryAnalysis): StoryExecution;
  buildSummaryPayload(
    analysis: LibraryAnalysis,
    locale: Locale,
    options?: SummaryPayloadOptions,
  ): SummaryPayload;
}

import type { DatasetRole, LocalizedText, ParsedDataset, ParsedTrack, SavedAlbum } from '../parser';

export interface NumericSummary {
  count: number;
  mean: number;
  median: number;
  min: number;
  max: number;
}

export type ValenceEnergyQuadrant = 'euphoria' | 'tension' | 'calm' | 'melancholy';

export interface QuadrantCount {
  quadrant: ValenceEnergyQuadrant;
  label: LocalizedText;
  count: number;
  ratio: number;
}

export interface QuadrantSummary {
  classifiedCount: number;
  counts: Record<ValenceEnergyQuadrant, number>;
  ratios: Record<ValenceEnergyQuadrant, number>;
  dominantQuadrant: ValenceEnergyQuadrant | null;
  breakdown: QuadrantCount[];
}

export interface ModeDistribution {
  majorCount: number;
  minorCount: number;
  unknownCount: number;
  knownCount: number;
  majorRatio: number;
  minorRatio: number;
}

export interface KeyDistributionItem {
  pitchClass: number;
  noteName: string;
  count: number;
  ratio: number;
  majorCount: number;
  minorCount: number;
}

export interface KeyModeCount {
  pitchClass: number;
  mode: 0 | 1;
  noteName: string;
  label: LocalizedText;
  shortLabel: string;
  count: number;
  ratio: number;
}

export interface TimeSignatureCount {
  signature: number;
  label: string;
  count: number;
  ratio: number;
}

export interface TonalitySummary {
  mode: ModeDistribution;
  keys: KeyDistributionItem[];
  unknownKeyCount: number;
  keyModes: KeyModeCount[];
  dominantKeyMode: KeyModeCount | null;
  timeSignatures: TimeSignatureCount[];
}

export interface AudioFeatureStatsMap {
  danceability: NumericSummary | null;
  energy: NumericSummary | null;
  loudness: NumericSummary | null;
  speechiness: NumericSummary | null;
  acousticness: NumericSummary | null;
  instrumentalness: NumericSummary | null;
  liveness: NumericSummary | null;
  valence: NumericSummary | null;
  tempo: NumericSummary | null;
  popularity: NumericSummary | null;
  durationMs: NumericSummary | null;
  releaseYear: NumericSummary | null;
}

export interface DecadeStatsBucket {
  decade: number;
  label: string;
  count: number;
  ratio: number;
  meanValence: number | null;
  meanEnergy: number | null;
  meanTempo: number | null;
  meanPopularity: number | null;
  explicitRatio: number;
}

export interface TimelineYearBucket {
  year: number;
  count: number;
}

export interface TimelineMonthBucket {
  yearMonth: string;
  count: number;
}

export interface TimelineSummary {
  hasValidTimeline: boolean;
  validAddedAtCount: number;
  ignoredSentinel1970Count: number;
  byYear: TimelineYearBucket[];
  byMonth: TimelineMonthBucket[];
  peakYear: TimelineYearBucket | null;
  peakMonth: TimelineMonthBucket | null;
}

export interface PopularityBin {
  label: string;
  min: number;
  max: number;
  count: number;
  ratio: number;
}

export interface PopularityTierSummary {
  analyzedCount: number;
  undergroundCount: number;
  midCount: number;
  mainstreamCount: number;
  undergroundRatio: number;
  midRatio: number;
  mainstreamRatio: number;
  bins: PopularityBin[];
}

export interface RankedArtistItem {
  name: string;
  trackCount: number;
  shareOfTracks: number;
  meanPopularity: number | null;
}

export interface RankedGenreItem {
  name: string;
  trackCount: number;
  shareOfTaggedTracks: number;
}

export interface TrackExtremeItem {
  trackUri: string;
  trackName: string;
  albumName: string;
  artists: string[];
  primaryArtist: string;
  releaseYear: number | null;
  value: number;
}

export interface ExtremesSummary {
  lowestPopularity: TrackExtremeItem[];
  highestPopularity: TrackExtremeItem[];
  lowestBpm: TrackExtremeItem[];
  highestBpm: TrackExtremeItem[];
  highestValence: TrackExtremeItem[];
  lowestValence: TrackExtremeItem[];
  highestEnergy: TrackExtremeItem[];
  lowestEnergy: TrackExtremeItem[];
  longestTracks: TrackExtremeItem[];
  shortestTracks: TrackExtremeItem[];
}

export interface SavedAlbumStatItem {
  key: string;
  albumName: string;
  primaryArtist: string;
  releaseYear: number | null;
  trackCount: number;
}

export interface SavedAlbumArtistCount {
  artist: string;
  albumCount: number;
  trackCount: number;
}

export interface SavedAlbumsSummary {
  totalAlbums: number;
  totalAlbumTracks: number;
  averageTracksPerAlbum: number;
  topArtistsBySavedAlbums: SavedAlbumArtistCount[];
  albumsByDecade: Array<{ decade: number; label: string; count: number }>;
  albums: SavedAlbumStatItem[];
}

export type ProfileRole = DatasetRole | 'global';

export interface DatasetStatsProfile {
  datasetId: string;
  datasetName: string;
  role: ProfileRole;
  totalTracks: number;
  analyzedTracks: number;
  partialFeatureTracks: number;
  totalDurationMs: number;
  durationAnalyzedTracks: number;
  averageDurationMs: number | null;
  explicitCount: number;
  explicitRatio: number;
  untaggedGenresCount: number;
  untaggedGenresRatio: number;
  zeroTempoTracksCount: number;
  missingReleaseYearCount: number;
  features: AudioFeatureStatsMap;
  quadrants: QuadrantSummary;
  tonality: TonalitySummary;
  decades: DecadeStatsBucket[];
  timeline: TimelineSummary;
  popularityDistribution: PopularityTierSummary;
  uniqueArtistCount: number;
  topArtists: RankedArtistItem[];
  uniqueGenreCount: number;
  topGenres: RankedGenreItem[];
  extremes: ExtremesSummary;
  savedAlbumsSummary: SavedAlbumsSummary | null;
}

export interface DatasetOverlapMetrics {
  overlapCount: number;
  overlapRatioOfPrimary: number;
  overlapRatioOfTarget: number;
  artistOverlapCount: number;
  artistOverlapRatioOfPrimary: number;
}

export interface GenreShiftItem {
  genre: string;
  primaryShare: number;
  baselineShare: number;
  deltaShare: number;
  primaryCount: number;
  baselineCount: number;
}

export interface GenreShiftsSummary {
  rising: GenreShiftItem[];
  fading: GenreShiftItem[];
}

export interface CrossDatasetDeltas {
  releaseYearMedianDelta: number | null;
  releaseYearMeanDelta: number | null;
  valenceMeanDelta: number | null;
  valenceMedianDelta: number | null;
  energyMeanDelta: number | null;
  energyMedianDelta: number | null;
  danceabilityMeanDelta: number | null;
  tempoMeanDelta: number | null;
  tempoMedianDelta: number | null;
  loudnessMeanDelta: number | null;
  popularityMeanDelta: number | null;
  popularityMedianDelta: number | null;
  explicitRatioDelta: number;
  genreShifts: GenreShiftsSummary;
}

export interface CrossDatasetAnalysis {
  evolutionMode: 'cross_dataset' | 'single_dataset_decades';
  primaryInLikedSongs: DatasetOverlapMetrics | null;
  primaryInSavedAlbums: DatasetOverlapMetrics | null;
  primaryVsLikedDeltas: CrossDatasetDeltas | null;
  primaryVsGlobalDeltas: Omit<CrossDatasetDeltas, 'genreShifts'> | null;
}

export interface GlobalDeduplicationStats {
  totalInputTracks: number;
  uniqueTracks: number;
  crossDatasetDuplicatesRemoved: number;
}

export interface LibraryAnalysis {
  datasets: readonly ParsedDataset[];
  datasetProfiles: readonly DatasetStatsProfile[];
  primary: DatasetStatsProfile | null;
  likedSongs: DatasetStatsProfile | null;
  savedAlbums: DatasetStatsProfile | null;
  extraPlaylists: readonly DatasetStatsProfile[];
  global: DatasetStatsProfile;
  globalTracks: readonly ParsedTrack[];
  globalSavedAlbums: readonly SavedAlbum[];
  deduplication: GlobalDeduplicationStats;
  crossings: CrossDatasetAnalysis;
}

export type StatsErrorCode = 'NO_DATASETS';

export interface StatsError {
  code: StatsErrorCode;
  message: LocalizedText;
}

export type AnalyzeLibraryResult =
  | { ok: true; analysis: LibraryAnalysis }
  | { ok: false; error: StatsError };

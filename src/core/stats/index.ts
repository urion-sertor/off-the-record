export { computeCrossDatasetAnalysis } from './crossings';
export { computeDatasetProfile, computeTracksProfile } from './datasetProfile';
export { analyzeLibrary } from './globalStats';
export { computeMean, computeNumericSummary, roundTo, subtractNullable } from './math';
export {
  classifyValenceEnergyQuadrant,
  formatKeyModeLabel,
  formatPitchClassName,
  formatShortKeyModeLabel,
  isValidMode,
  isValidPitchClass,
  QUADRANT_LABELS,
} from './musicTheory';
export {
  computeBpmDistribution,
  computeLoudnessDistribution,
  extractQuadrantPoints,
  resolveTracksForRole,
} from './visualSeries';
export type { BpmBin, LoudnessBin, QuadrantTrackPoint } from './visualSeries';
export type {
  AnalyzeLibraryResult,
  AudioFeatureStatsMap,
  CrossDatasetAnalysis,
  CrossDatasetDeltas,
  DatasetOverlapMetrics,
  DatasetStatsProfile,
  DecadeStatsBucket,
  ExtremesSummary,
  GenreShiftItem,
  GenreShiftsSummary,
  GlobalDeduplicationStats,
  KeyDistributionItem,
  KeyModeCount,
  LibraryAnalysis,
  ModeDistribution,
  NumericSummary,
  PopularityBin,
  PopularityTierSummary,
  ProfileRole,
  QuadrantCount,
  QuadrantSummary,
  RankedArtistItem,
  RankedGenreItem,
  SavedAlbumArtistCount,
  SavedAlbumsSummary,
  SavedAlbumStatItem,
  StatsError,
  StatsErrorCode,
  TimeSignatureCount,
  TimelineMonthBucket,
  TimelineSummary,
  TimelineYearBucket,
  TonalitySummary,
  TrackExtremeItem,
  ValenceEnergyQuadrant,
} from './types';

import type { DatasetRole, LocalizedText, ParsedTrack } from '../parser';
import type {
  BpmBin,
  DatasetStatsProfile,
  KeyModeCount,
  LoudnessBin,
  QuadrantTrackPoint,
  ValenceEnergyQuadrant,
} from '../stats';

export type ExplorerSubTab = 'tracks' | 'albums' | 'lab' | 'rankings';
export type ExplorerQuadrantViewMode = 'tracks' | 'artists';
export type ExplorerAlbumFilterMode = 'all' | 'multi' | 'saved';

export type ExplorerAlbumSortField =
  | 'trackCount'
  | 'meanPopularity'
  | 'releaseYear'
  | 'albumName'
  | 'primaryArtist'
  | 'meanTempo'
  | 'totalDurationMs';

export interface ExplorerAlbumSortSpec {
  field: ExplorerAlbumSortField;
  direction: ExplorerSortDirection;
}

export interface ExplorerNavigationPreset {
  tab?: ExplorerSubTab;
  filters?: Partial<ExplorerFilterState>;
  albumFilterMode?: ExplorerAlbumFilterMode;
  quadrantMode?: ExplorerQuadrantViewMode;
  openAlbumKey?: string;
  sourceLabel?: LocalizedText;
}

export type ExplorerSortField =
  | 'trackName'
  | 'primaryArtist'
  | 'albumName'
  | 'releaseYear'
  | 'popularity'
  | 'tempo'
  | 'valence'
  | 'energy'
  | 'loudness'
  | 'durationMs'
  | 'key';

export type ExplorerSortDirection = 'asc' | 'desc';

export interface ExplorerSortSpec {
  field: ExplorerSortField;
  direction: ExplorerSortDirection;
}

export interface ExplorerFilterState {
  datasetScope: string;
  searchQuery: string;
  artist: string | null;
  genre: string | null;
  decade: number | null;
  pitchClass: number | null;
  mode: 0 | 1 | null;
  quadrant: ValenceEnergyQuadrant | null;
  bpmMin: number | null;
  bpmMax: number | null;
  popularityMin: number | null;
  popularityMax: number | null;
  explicitOnly: boolean;
}

export interface ExplorerTrackRow {
  track: ParsedTrack;
  datasetIds: string[];
  datasetNames: string[];
  datasetRoles: DatasetRole[];
}

export interface ExplorerFacetCount {
  name: string;
  count: number;
}

export interface ExplorerDecadeFacet {
  decade: number;
  label: string;
  count: number;
}

export interface NumericRangeBounds {
  min: number;
  max: number;
}

export interface ExplorerFacetOptions {
  artists: ExplorerFacetCount[];
  genres: ExplorerFacetCount[];
  decades: ExplorerDecadeFacet[];
  bpmBounds: NumericRangeBounds | null;
  popularityBounds: NumericRangeBounds | null;
}

export interface ExplorerBaseCapsules {
  quadrant: LocalizedText;
  tonality: LocalizedText;
  tempoAndLoudness: LocalizedText;
  popularityAndRankings: LocalizedText;
  albums: LocalizedText;
}

export interface ExplorerAlbumAudioMeans {
  danceability: number | null;
  energy: number | null;
  valence: number | null;
  acousticness: number | null;
  instrumentalness: number | null;
  speechiness: number | null;
  liveness: number | null;
  tempo: number | null;
  loudness: number | null;
  popularity: number | null;
}

export interface ExplorerAlbumSummary {
  key: string;
  albumName: string;
  primaryArtist: string;
  artists: string[];
  releaseDateRaw: string;
  releaseYear: number | null;
  recordLabel: string;
  trackCount: number;
  analyzedTracks: number;
  totalDurationMs: number;
  isSavedAlbum: boolean;
  datasetRoles: DatasetRole[];
  datasetNames: string[];
  genres: string[];
  explicitRatio: number;
  means: ExplorerAlbumAudioMeans;
  dominantQuadrant: ValenceEnergyQuadrant | null;
  dominantKeyMode: KeyModeCount | null;
  majorRatio: number;
  minorRatio: number;
  tracks: ExplorerTrackRow[];
}

export interface ExplorerAlbumDetailTrack {
  row: ExplorerTrackRow;
  matchesActiveFilters: boolean;
}

export interface ExplorerAlbumDetail extends Omit<ExplorerAlbumSummary, 'tracks'> {
  matchingTrackCount: number;
  tracks: ExplorerAlbumDetailTrack[];
}

export interface ExplorerAlbumFilterCounts {
  all: number;
  multi: number;
  saved: number;
}

export interface QuadrantArtistBubble {
  name: string;
  trackCount: number;
  classifiedCount: number;
  valence: number;
  energy: number;
  quadrant: ValenceEnergyQuadrant;
  meanTempo: number | null;
  meanPopularity: number | null;
  meanLoudness: number | null;
  albumCount: number;
  topTrackName: string | null;
  topTrackPopularity: number | null;
}

export interface QuadrantArtistBubblesResult {
  bubbles: QuadrantArtistBubble[];
  totalQualified: number;
  minTracksUsed: number;
  isCapped: boolean;
}

export interface QuadrantDensityCell {
  col: number;
  row: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  count: number;
  intensity: number;
}

export interface QuadrantDensityGrid {
  gridSize: number;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  maxCellCount: number;
  totalInBounds: number;
  cells: QuadrantDensityCell[];
}

export interface ExplorerQueryResult {
  totalInScope: number;
  filteredRows: ExplorerTrackRow[];
  filteredTracks: ParsedTrack[];
  filteredProfile: DatasetStatsProfile;
  albums: ExplorerAlbumSummary[];
  albumCounts: ExplorerAlbumFilterCounts;
  bpmDistribution: BpmBin[];
  loudnessDistribution: LoudnessBin[];
  quadrantPlot: {
    points: QuadrantTrackPoint[];
    totalClassified: number;
    isSampled: boolean;
  };
  quadrantArtistBubbles: QuadrantArtistBubblesResult;
  quadrantDensity: QuadrantDensityGrid;
  quadrantAnchorMean: {
    valence: number | null;
    energy: number | null;
  };
  activeFilterCount: number;
  hasActiveFilters: boolean;
  baseCapsules: ExplorerBaseCapsules;
}

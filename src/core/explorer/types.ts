import type { DatasetRole, LocalizedText, ParsedTrack } from '../parser';
import type {
  BpmBin,
  DatasetStatsProfile,
  LoudnessBin,
  QuadrantTrackPoint,
  ValenceEnergyQuadrant,
} from '../stats';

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
  bpmDistribution: BpmBin[];
  loudnessDistribution: LoudnessBin[];
  quadrantPlot: {
    points: QuadrantTrackPoint[];
    totalClassified: number;
    isSampled: boolean;
  };
  quadrantDensity: QuadrantDensityGrid;
  quadrantAnchorMean: {
    valence: number | null;
    energy: number | null;
  };
  activeFilterCount: number;
  hasActiveFilters: boolean;
  baseCapsules: ExplorerBaseCapsules;
}

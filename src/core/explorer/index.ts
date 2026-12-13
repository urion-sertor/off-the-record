export {
  buildExplorerBaseCapsules,
  buildExplorerDatasetRows,
  countActiveExplorerFilters,
  createDefaultExplorerFilters,
  extractExplorerFacets,
  filterExplorerRows,
  queryExplorer,
  sortExplorerRows,
} from './explorerEngine';
export {
  computeQuadrantDensityGrid,
  extractStratifiedQuadrantPoints,
} from './explorerVisuals';
export type {
  ExplorerBaseCapsules,
  ExplorerDecadeFacet,
  ExplorerFacetCount,
  ExplorerFacetOptions,
  ExplorerFilterState,
  ExplorerQueryResult,
  ExplorerSortDirection,
  ExplorerSortField,
  ExplorerSortSpec,
  ExplorerTrackRow,
  NumericRangeBounds,
  QuadrantDensityCell,
  QuadrantDensityGrid,
} from './types';

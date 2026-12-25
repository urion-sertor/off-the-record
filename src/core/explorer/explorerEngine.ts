import type { DatasetRole, ParsedTrack } from '../parser';
import {
  classifyValenceEnergyQuadrant,
  computeBpmDistribution,
  computeLoudnessDistribution,
  computeMean,
  computeTracksProfile,
  QUADRANT_LABELS,
  type BpmBin,
  type DatasetStatsProfile,
  type LibraryAnalysis,
  type LoudnessBin,
} from '../stats';
import {
  buildExplorerAlbums,
  countExplorerAlbumFilters,
} from './explorerAlbums';
import {
  computeQuadrantArtistBubbles,
  computeQuadrantDensityGrid,
  extractStratifiedQuadrantPoints,
} from './explorerVisuals';
import type {
  ExplorerAlbumFilterCounts,
  ExplorerAlbumSummary,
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
} from './types';

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function createDefaultExplorerFilters(datasetScope = 'global'): ExplorerFilterState {
  return {
    datasetScope,
    searchQuery: '',
    artist: null,
    genre: null,
    decade: null,
    pitchClass: null,
    mode: null,
    quadrant: null,
    bpmMin: null,
    bpmMax: null,
    popularityMin: null,
    popularityMax: null,
    explicitOnly: false,
  };
}

export function countActiveExplorerFilters(filters: ExplorerFilterState): number {
  let count = 0;
  if (filters.searchQuery.trim().length > 0) count++;
  if (filters.artist !== null) count++;
  if (filters.genre !== null) count++;
  if (filters.decade !== null) count++;
  if (filters.pitchClass !== null) count++;
  if (filters.mode !== null) count++;
  if (filters.quadrant !== null) count++;
  if (filters.bpmMin !== null || filters.bpmMax !== null) count++;
  if (filters.popularityMin !== null || filters.popularityMax !== null) count++;
  if (filters.explicitOnly) count++;
  return count;
}

export function buildExplorerDatasetRows(
  analysis: LibraryAnalysis,
  datasetScope: string,
): ExplorerTrackRow[] {
  const membershipMap = new Map<
    string,
    { datasetIds: string[]; datasetNames: string[]; datasetRoles: DatasetRole[] }
  >();

  for (const dataset of analysis.datasets) {
    for (const track of dataset.tracks) {
      const existing = membershipMap.get(track.trackUri);
      if (existing) {
        if (!existing.datasetIds.includes(dataset.id)) {
          existing.datasetIds.push(dataset.id);
          existing.datasetNames.push(dataset.name);
          existing.datasetRoles.push(dataset.role);
        }
      } else {
        membershipMap.set(track.trackUri, {
          datasetIds: [dataset.id],
          datasetNames: [dataset.name],
          datasetRoles: [dataset.role],
        });
      }
    }
  }

  const targetTracks: readonly ParsedTrack[] =
    datasetScope === 'global'
      ? analysis.globalTracks
      : (analysis.datasets.find((dataset) => dataset.id === datasetScope)?.tracks ??
        analysis.globalTracks);

  return targetTracks.map((track) => {
    const membership = membershipMap.get(track.trackUri);
    return {
      track,
      datasetIds: membership ? [...membership.datasetIds] : [],
      datasetNames: membership ? [...membership.datasetNames] : [],
      datasetRoles: membership ? [...membership.datasetRoles] : [],
    };
  });
}

export function extractExplorerFacets(rows: readonly ExplorerTrackRow[]): ExplorerFacetOptions {
  const artistCounts = new Map<string, number>();
  const genreCounts = new Map<string, number>();
  const decadeCounts = new Map<number, number>();

  let minBpm = Number.POSITIVE_INFINITY;
  let maxBpm = Number.NEGATIVE_INFINITY;
  let minPop = Number.POSITIVE_INFINITY;
  let maxPop = Number.NEGATIVE_INFINITY;

  for (const { track } of rows) {
    const uniqueArtists = new Set(track.artists);
    for (const artist of uniqueArtists) {
      artistCounts.set(artist, (artistCounts.get(artist) ?? 0) + 1);
    }

    const uniqueGenres = new Set(track.genres);
    for (const genre of uniqueGenres) {
      genreCounts.set(genre, (genreCounts.get(genre) ?? 0) + 1);
    }

    if (track.releaseYear !== null) {
      const decade = Math.floor(track.releaseYear / 10) * 10;
      decadeCounts.set(decade, (decadeCounts.get(decade) ?? 0) + 1);
    }

    if (track.features.tempo !== null && track.features.tempo > 0) {
      if (track.features.tempo < minBpm) minBpm = track.features.tempo;
      if (track.features.tempo > maxBpm) maxBpm = track.features.tempo;
    }

    if (track.popularity !== null && Number.isFinite(track.popularity)) {
      if (track.popularity < minPop) minPop = track.popularity;
      if (track.popularity > maxPop) maxPop = track.popularity;
    }
  }

  const artists: ExplorerFacetCount[] = Array.from(artistCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));

  const genres: ExplorerFacetCount[] = Array.from(genreCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));

  const decades: ExplorerDecadeFacet[] = Array.from(decadeCounts.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([decade, count]) => ({ decade, label: `${decade}s`, count }));

  return {
    artists,
    genres,
    decades,
    bpmBounds:
      Number.isFinite(minBpm) && Number.isFinite(maxBpm)
        ? { min: Math.floor(minBpm), max: Math.ceil(maxBpm) }
        : null,
    popularityBounds:
      Number.isFinite(minPop) && Number.isFinite(maxPop)
        ? { min: Math.floor(minPop), max: Math.ceil(maxPop) }
        : null,
  };
}

export function filterExplorerRows(
  rows: readonly ExplorerTrackRow[],
  filters: ExplorerFilterState,
): ExplorerTrackRow[] {
  const normalizedQuery = normalizeSearchText(filters.searchQuery);
  const queryTokens = normalizedQuery.length > 0 ? normalizedQuery.split(/\s+/) : [];

  const hasBpmFilter = filters.bpmMin !== null || filters.bpmMax !== null;
  const hasPopFilter = filters.popularityMin !== null || filters.popularityMax !== null;

  return rows.filter(({ track }) => {
    if (filters.artist !== null && !track.artists.includes(filters.artist)) {
      return false;
    }

    if (filters.genre !== null && !track.genres.includes(filters.genre)) {
      return false;
    }

    if (filters.decade !== null) {
      if (track.releaseYear === null) return false;
      const trackDecade = Math.floor(track.releaseYear / 10) * 10;
      if (trackDecade !== filters.decade) return false;
    }

    if (filters.pitchClass !== null && track.features.key !== filters.pitchClass) {
      return false;
    }

    if (filters.mode !== null && track.features.mode !== filters.mode) {
      return false;
    }

    if (filters.quadrant !== null) {
      const { valence, energy } = track.features;
      if (valence === null || energy === null) return false;
      if (classifyValenceEnergyQuadrant(valence, energy) !== filters.quadrant) {
        return false;
      }
    }

    if (hasBpmFilter) {
      const tempo = track.features.tempo;
      if (tempo === null || tempo <= 0) return false;
      if (filters.bpmMin !== null && tempo < filters.bpmMin) return false;
      if (filters.bpmMax !== null) {
        // Integer BPM upper bounds (e.g. 79 or 99 from histogram bins or numeric inputs)
        // match Spotify's fractional tempos up to `< bpmMax + 1` (e.g. 79.46 BPM in `<80`).
        const exceedsMax = Number.isInteger(filters.bpmMax)
          ? tempo >= filters.bpmMax + 1
          : tempo > filters.bpmMax;
        if (exceedsMax) return false;
      }
    }

    if (hasPopFilter) {
      const pop = track.popularity;
      if (pop === null) return false;
      if (filters.popularityMin !== null && pop < filters.popularityMin) return false;
      if (filters.popularityMax !== null && pop > filters.popularityMax) return false;
    }

    if (filters.explicitOnly && !track.explicit) {
      return false;
    }

    if (queryTokens.length > 0) {
      const haystack = normalizeSearchText(
        [
          track.trackName,
          track.albumName,
          track.artists.join(' '),
          track.genres.join(' '),
          track.recordLabel,
        ].join(' '),
      );
      for (const token of queryTokens) {
        if (!haystack.includes(token)) {
          return false;
        }
      }
    }

    return true;
  });
}

function getNumericSortValue(track: ParsedTrack, field: ExplorerSortField): number | null {
  switch (field) {
    case 'releaseYear':
      return track.releaseYear;
    case 'popularity':
      return track.popularity;
    case 'tempo':
      return track.features.tempo !== null && track.features.tempo > 0
        ? track.features.tempo
        : null;
    case 'valence':
      return track.features.valence;
    case 'energy':
      return track.features.energy;
    case 'loudness':
      return track.features.loudness;
    case 'durationMs':
      return track.durationMs !== null && track.durationMs > 0 ? track.durationMs : null;
    case 'key':
      return track.features.key !== null && track.features.key >= 0 && track.features.key <= 11
        ? track.features.key * 2 + (track.features.mode === 1 ? 0 : 1)
        : null;
    default:
      return null;
  }
}

function getTextSortValue(track: ParsedTrack, field: ExplorerSortField): string | null {
  switch (field) {
    case 'trackName':
      return track.trackName;
    case 'primaryArtist':
      return track.primaryArtist;
    case 'albumName':
      return track.albumName;
    default:
      return null;
  }
}

export function sortExplorerRows(
  rows: readonly ExplorerTrackRow[],
  field: ExplorerSortField,
  direction: ExplorerSortDirection,
): ExplorerTrackRow[] {
  const dir = direction === 'asc' ? 1 : -1;
  const isTextField =
    field === 'trackName' || field === 'primaryArtist' || field === 'albumName';

  return [...rows].sort((a, b) => {
    if (isTextField) {
      const left = getTextSortValue(a.track, field) ?? '';
      const right = getTextSortValue(b.track, field) ?? '';
      const diff = left.localeCompare(right, undefined, { sensitivity: 'base' });
      if (diff !== 0) return diff * dir;
    } else {
      const left = getNumericSortValue(a.track, field);
      const right = getNumericSortValue(b.track, field);

      if (left === null && right !== null) return 1;
      if (left !== null && right === null) return -1;
      if (left !== null && right !== null && left !== right) {
        return (left - right) * dir;
      }
    }

    const nameDiff = a.track.trackName.localeCompare(b.track.trackName, undefined, {
      sensitivity: 'base',
    });
    if (nameDiff !== 0) return nameDiff;
    return a.track.trackUri.localeCompare(b.track.trackUri);
  });
}

function pctInt(ratio: number): number {
  return Math.round(ratio * 100);
}

export function buildExplorerBaseCapsules(
  profile: DatasetStatsProfile,
  bpmBins: readonly BpmBin[],
  loudnessBins: readonly LoudnessBin[],
  albums: readonly ExplorerAlbumSummary[] = [],
  albumCounts?: ExplorerAlbumFilterCounts,
): ExplorerBaseCapsules {
  if (profile.totalTracks === 0) {
    return {
      quadrant: {
        es: 'No hay pistas activas con los filtros actuales para trazar el cuadrante emocional.',
        en: 'No active tracks match the current filters to plot the emotional quadrant.',
      },
      tonality: {
        es: 'Ajusta o limpia los filtros para inspeccionar el mapa de tonalidades y modo.',
        en: 'Adjust or clear filters to inspect the key and mode distribution.',
      },
      tempoAndLoudness: {
        es: 'Sin pistas activas para medir pulso en BPM ni presión sonora en dB.',
        en: 'No active tracks available to measure BPM pulse or mastering loudness in dB.',
      },
      popularityAndRankings: {
        es: 'Sin resultados en este filtro para calcular distribución de popularidad o rankings.',
        en: 'No matches under this filter to compute popularity tiers or rankings.',
      },
      albums: {
        es: 'No hay álbumes presentes bajo los filtros actuales.',
        en: 'No albums match the current filter selection.',
      },
    };
  }

  // 1. Quadrant capsule
  const domQuad = profile.quadrants.dominantQuadrant;
  const valenceMean = profile.features.valence?.mean ?? null;
  const energyMean = profile.features.energy?.mean ?? null;
  const quadrant =
    domQuad !== null && valenceMean !== null && energyMean !== null
      ? {
          es: `Predomina ${QUADRANT_LABELS[domQuad].es} (${pctInt(profile.quadrants.ratios[domQuad])} %), con un centro de gravedad en ${pctInt(valenceMean)} % de valencia y ${pctInt(energyMean)} % de energía.`,
          en: `${QUADRANT_LABELS[domQuad].en} leads (${pctInt(profile.quadrants.ratios[domQuad])}%), centered at ${pctInt(valenceMean)}% valence and ${pctInt(energyMean)}% energy.`,
        }
      : {
          es: `Faltan métricas de valencia o energía en esta selección (${profile.quadrants.classifiedCount} pistas clasificadas).`,
          en: `Valence or energy metrics are missing in this selection (${profile.quadrants.classifiedCount} classified tracks).`,
        };

  // 2. Tonality capsule
  const domKey = profile.tonality.dominantKeyMode;
  const modeKnown = profile.tonality.mode.knownCount;
  const tonality =
    domKey !== null && modeKnown > 0
      ? {
          es: `La tonalidad más frecuente es ${domKey.label.es} (${domKey.count} pistas), sobre un balance ${pctInt(profile.tonality.mode.majorRatio)} % Mayor frente a ${pctInt(profile.tonality.mode.minorRatio)} % Menor.`,
          en: `Most frequent key is ${domKey.label.en} (${domKey.count} tracks), across a ${pctInt(profile.tonality.mode.majorRatio)}% Major vs ${pctInt(profile.tonality.mode.minorRatio)}% Minor split.`,
        }
      : {
          es: 'No hay suficientes valores de tonalidad (Key/Mode) en las pistas filtradas.',
          en: 'Not enough Key/Mode values available in the filtered tracks.',
        };

  // 3. Tempo & Loudness capsule
  const tempoMean = profile.features.tempo?.mean ?? null;
  const loudMean = profile.features.loudness?.mean ?? null;
  const topBpmBin = [...bpmBins].sort((a, b) => b.count - a.count)[0];
  const topLoudBin = [...loudnessBins].sort((a, b) => b.count - a.count)[0];
  const tempoAndLoudness =
    tempoMean !== null && loudMean !== null
      ? {
          es: `Pulso medio de ${tempoMean.toFixed(1)} BPM (banda dominante ${topBpmBin?.label ?? '—'}) y masterización en ${loudMean.toFixed(1)} dB (pico en ${topLoudBin?.label ?? '—'} dB).`,
          en: `Average pulse sits at ${tempoMean.toFixed(1)} BPM (peak band ${topBpmBin?.label ?? '—'}) with mastering loudness at ${loudMean.toFixed(1)} dB (peak ${topLoudBin?.label ?? '—'} dB).`,
        }
      : tempoMean !== null
        ? {
            es: `Pulso medio de ${tempoMean.toFixed(1)} BPM con pico en la banda ${topBpmBin?.label ?? '—'}.`,
            en: `Average pulse of ${tempoMean.toFixed(1)} BPM peaking in the ${topBpmBin?.label ?? '—'} band.`,
          }
        : {
            es: 'Esta selección carece de métricas válidas de tempo o volumen en dB.',
            en: 'This selection lacks valid tempo or loudness dB metrics.',
          };

  // 4. Popularity & Rankings capsule
  const popDist = profile.popularityDistribution;
  const popMean = profile.features.popularity?.mean ?? null;
  const topArtist = profile.topArtists[0] ?? null;
  const popularityAndRankings =
    popMean !== null
      ? {
          es: `Popularidad media de ${Math.round(popMean)}/100 (${pctInt(popDist.undergroundRatio)} % underground, ${pctInt(popDist.mainstreamRatio)} % mainstream)${topArtist ? `, liderado por ${topArtist.name} (${topArtist.trackCount}).` : '.'}`,
          en: `Mean popularity sits at ${Math.round(popMean)}/100 (${pctInt(popDist.undergroundRatio)}% underground, ${pctInt(popDist.mainstreamRatio)}% mainstream)${topArtist ? `, led by ${topArtist.name} (${topArtist.trackCount}).` : '.'}`,
        }
      : {
          es: `${profile.totalTracks} pistas filtradas entre ${profile.uniqueArtistCount} artistas únicos.`,
          en: `${profile.totalTracks} filtered tracks across ${profile.uniqueArtistCount} unique artists.`,
        };

  // 5. Albums capsule
  const counts = albumCounts ?? countExplorerAlbumFilters(albums);
  const topAlbum = albums[0] ?? null;
  const albumsCapsule =
    topAlbum !== null
      ? {
          es: `${counts.all} discos detectados (${counts.multi} con ≥ 3 pistas${counts.saved > 0 ? `, ${counts.saved} guardados` : ''}), encabezados por "${topAlbum.albumName}" de ${topAlbum.primaryArtist} (${topAlbum.trackCount} pistas).`,
          en: `${counts.all} albums found (${counts.multi} with ≥ 3 tracks${counts.saved > 0 ? `, ${counts.saved} saved` : ''}), led by "${topAlbum.albumName}" by ${topAlbum.primaryArtist} (${topAlbum.trackCount} tracks).`,
        }
      : {
          es: 'Las pistas filtradas no tienen nombre de álbum etiquetado en Spotify.',
          en: 'Filtered tracks do not include album names in Spotify metadata.',
        };

  return {
    quadrant,
    tonality,
    tempoAndLoudness,
    popularityAndRankings,
    albums: albumsCapsule,
  };
}

export function queryExplorer(
  analysis: LibraryAnalysis,
  filters: ExplorerFilterState,
  sort: ExplorerSortSpec,
  options?: { maxScatterPoints?: number },
): ExplorerQueryResult {
  const scopeRows = buildExplorerDatasetRows(analysis, filters.datasetScope);
  // Pre-quadrant subset keeps the real mean centroid anchored to the single quadrant it falls in
  const preQuadrantRows =
    filters.quadrant !== null
      ? filterExplorerRows(scopeRows, { ...filters, quadrant: null })
      : filterExplorerRows(scopeRows, filters);
  const filteredUnsorted =
    filters.quadrant !== null
      ? filterExplorerRows(preQuadrantRows, filters)
      : preQuadrantRows;
  const filteredRows = sortExplorerRows(filteredUnsorted, sort.field, sort.direction);
  const filteredTracks = filteredRows.map((row) => row.track);

  const anchorValences: number[] = [];
  const anchorEnergies: number[] = [];
  for (const row of preQuadrantRows) {
    if (row.track.features.valence !== null && Number.isFinite(row.track.features.valence)) {
      anchorValences.push(row.track.features.valence);
    }
    if (row.track.features.energy !== null && Number.isFinite(row.track.features.energy)) {
      anchorEnergies.push(row.track.features.energy);
    }
  }
  const quadrantAnchorMean = {
    valence: computeMean(anchorValences),
    energy: computeMean(anchorEnergies),
  };

  const selectedDataset =
    filters.datasetScope === 'global'
      ? null
      : (analysis.datasets.find((dataset) => dataset.id === filters.datasetScope) ?? null);

  const filteredProfile = computeTracksProfile({
    id: selectedDataset ? selectedDataset.id : 'global-filtered',
    name: selectedDataset ? selectedDataset.name : 'Global',
    role: selectedDataset ? selectedDataset.role : 'global',
    tracks: filteredTracks,
    savedAlbums:
      selectedDataset === null
        ? analysis.globalSavedAlbums
        : selectedDataset.role === 'saved_albums'
          ? selectedDataset.savedAlbums
          : [],
  });

  const savedAlbumKeys = new Set(analysis.globalSavedAlbums.map((album) => album.key));
  const savedAlbumsByKey = new Map(analysis.globalSavedAlbums.map((album) => [album.key, album]));
  const albums = buildExplorerAlbums(filteredRows, savedAlbumKeys, savedAlbumsByKey);
  const albumCounts = countExplorerAlbumFilters(albums);

  const bpmDistribution = computeBpmDistribution(filteredTracks);
  const loudnessDistribution = computeLoudnessDistribution(filteredTracks);

  // When zoomed into a specific quadrant, allow showing all tracks in that quadrant (up to generous safety cap)
  const scatterCap = filters.quadrant !== null ? 1000 : (options?.maxScatterPoints ?? 100);
  const quadrantPlot = extractStratifiedQuadrantPoints(filteredTracks, scatterCap);

  // Compute artist centroids on pre-quadrant rows so zooming into a quadrant filters by each artist's true centroid
  const preQuadrantTracks = preQuadrantRows.map((row) => row.track);
  const quadrantArtistBubbles = computeQuadrantArtistBubbles(preQuadrantTracks, {
    maxArtists: 35,
    minTracks: 2,
    quadrantFilter: filters.quadrant,
  });

  const zoomBounds =
    filters.quadrant === 'tension'
      ? { xMin: 0, xMax: 0.5, yMin: 0.5, yMax: 1 }
      : filters.quadrant === 'euphoria'
        ? { xMin: 0.5, xMax: 1, yMin: 0.5, yMax: 1 }
        : filters.quadrant === 'melancholy'
          ? { xMin: 0, xMax: 0.5, yMin: 0, yMax: 0.5 }
          : filters.quadrant === 'calm'
            ? { xMin: 0.5, xMax: 1, yMin: 0, yMax: 0.5 }
            : { xMin: 0, xMax: 1, yMin: 0, yMax: 1 };

  const quadrantDensity = computeQuadrantDensityGrid(filteredTracks, {
    gridSize: 10,
    ...zoomBounds,
  });

  const activeFilterCount = countActiveExplorerFilters(filters);

  return {
    totalInScope: scopeRows.length,
    filteredRows,
    filteredTracks,
    filteredProfile,
    albums,
    albumCounts,
    bpmDistribution,
    loudnessDistribution,
    quadrantPlot,
    quadrantArtistBubbles,
    quadrantDensity,
    quadrantAnchorMean,
    activeFilterCount,
    hasActiveFilters: activeFilterCount > 0,
    baseCapsules: buildExplorerBaseCapsules(
      filteredProfile,
      bpmDistribution,
      loudnessDistribution,
      albums,
      albumCounts,
    ),
  };
}

import type { DatasetRole, SavedAlbum } from '../parser';
import {
  classifyValenceEnergyQuadrant,
  computeMean,
  formatKeyModeLabel,
  formatPitchClassName,
  formatShortKeyModeLabel,
  isValidMode,
  isValidPitchClass,
  type KeyModeCount,
} from '../stats';
import type {
  ExplorerAlbumAudioMeans,
  ExplorerAlbumDetail,
  ExplorerAlbumDetailTrack,
  ExplorerAlbumFilterCounts,
  ExplorerAlbumFilterMode,
  ExplorerAlbumSortField,
  ExplorerAlbumSummary,
  ExplorerSortDirection,
  ExplorerTrackRow,
} from './types';

const ROLE_ORDER: Record<DatasetRole, number> = {
  primary: 0,
  liked_songs: 1,
  saved_albums: 2,
  extra_playlist: 3,
};

export function buildAlbumKey(albumName: string, releaseDateRaw: string): string {
  return `${albumName}::${releaseDateRaw}`;
}

function summarizeAlbumRows(
  key: string,
  rows: readonly ExplorerTrackRow[],
  savedAlbumKeys: ReadonlySet<string>,
  savedAlbumsByKey?: ReadonlyMap<string, SavedAlbum>,
): ExplorerAlbumSummary {
  const firstTrack = rows[0]!.track;
  const savedMeta = savedAlbumsByKey?.get(key) ?? null;

  const primaryArtistCounts = new Map<string, { count: number; firstIndex: number }>();
  const allArtists = new Set<string>();
  const genreCounts = new Map<string, number>();
  const roleSet = new Set<DatasetRole>();
  const datasetNameSet = new Set<string>();
  const keyModeCounts = new Map<string, { pitchClass: number; mode: 0 | 1; count: number }>();

  const danceabilityVals: number[] = [];
  const energyVals: number[] = [];
  const valenceVals: number[] = [];
  const acousticnessVals: number[] = [];
  const instrumentalnessVals: number[] = [];
  const speechinessVals: number[] = [];
  const livenessVals: number[] = [];
  const tempoVals: number[] = [];
  const loudnessVals: number[] = [];
  const popularityVals: number[] = [];

  let analyzedTracks = 0;
  let totalDurationMs = 0;
  let explicitCount = 0;
  let majorCount = 0;
  let minorCount = 0;
  let hasSavedRole = false;
  let recordLabel = '';
  let releaseYear: number | null = savedMeta?.releaseYear ?? null;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!;
    const { track } = row;

    if (track.primaryArtist) {
      const existing = primaryArtistCounts.get(track.primaryArtist);
      if (existing) {
        existing.count++;
      } else {
        primaryArtistCounts.set(track.primaryArtist, { count: 1, firstIndex: i });
      }
    }

    for (const artist of track.artists) {
      if (artist) allArtists.add(artist);
    }

    const uniqueTrackGenres = new Set(track.genres);
    for (const genre of uniqueTrackGenres) {
      if (genre) genreCounts.set(genre, (genreCounts.get(genre) ?? 0) + 1);
    }

    for (const role of row.datasetRoles) {
      roleSet.add(role);
      if (role === 'saved_albums') hasSavedRole = true;
    }
    for (const name of row.datasetNames) {
      if (name) datasetNameSet.add(name);
    }

    if (!recordLabel && track.recordLabel) {
      recordLabel = track.recordLabel;
    }
    if (releaseYear === null && track.releaseYear !== null) {
      releaseYear = track.releaseYear;
    }

    if (track.hasCompleteAudioFeatures) analyzedTracks++;
    if (track.durationMs !== null && Number.isFinite(track.durationMs) && track.durationMs > 0) {
      totalDurationMs += track.durationMs;
    }
    if (track.explicit) explicitCount++;
    if (track.popularity !== null && Number.isFinite(track.popularity)) {
      popularityVals.push(track.popularity);
    }

    const f = track.features;
    if (f.danceability !== null && Number.isFinite(f.danceability)) danceabilityVals.push(f.danceability);
    if (f.energy !== null && Number.isFinite(f.energy)) energyVals.push(f.energy);
    if (f.valence !== null && Number.isFinite(f.valence)) valenceVals.push(f.valence);
    if (f.acousticness !== null && Number.isFinite(f.acousticness)) acousticnessVals.push(f.acousticness);
    if (f.instrumentalness !== null && Number.isFinite(f.instrumentalness)) {
      instrumentalnessVals.push(f.instrumentalness);
    }
    if (f.speechiness !== null && Number.isFinite(f.speechiness)) speechinessVals.push(f.speechiness);
    if (f.liveness !== null && Number.isFinite(f.liveness)) livenessVals.push(f.liveness);
    if (f.tempo !== null && Number.isFinite(f.tempo) && f.tempo > 0) tempoVals.push(f.tempo);
    if (f.loudness !== null && Number.isFinite(f.loudness)) loudnessVals.push(f.loudness);

    const keyVal = f.key;
    const modeVal = f.mode;
    if (isValidMode(modeVal)) {
      if (modeVal === 1) majorCount++;
      else minorCount++;

      if (isValidPitchClass(keyVal)) {
        const kmKey = `${keyVal}:${modeVal}`;
        const existing = keyModeCounts.get(kmKey);
        if (existing) {
          existing.count++;
        } else {
          keyModeCounts.set(kmKey, { pitchClass: keyVal, mode: modeVal, count: 1 });
        }
      }
    }
  }

  let resolvedPrimaryArtist = savedMeta?.primaryArtist || '';
  if (!resolvedPrimaryArtist) {
    const rankedPrimary = Array.from(primaryArtistCounts.entries()).sort(
      (a, b) => b[1].count - a[1].count || a[1].firstIndex - b[1].firstIndex,
    );
    resolvedPrimaryArtist = rankedPrimary[0]?.[0] ?? firstTrack.primaryArtist ?? '';
  }

  const means: ExplorerAlbumAudioMeans = {
    danceability: computeMean(danceabilityVals),
    energy: computeMean(energyVals),
    valence: computeMean(valenceVals),
    acousticness: computeMean(acousticnessVals),
    instrumentalness: computeMean(instrumentalnessVals),
    speechiness: computeMean(speechinessVals),
    liveness: computeMean(livenessVals),
    tempo: computeMean(tempoVals),
    loudness: computeMean(loudnessVals),
    popularity: computeMean(popularityVals),
  };

  const dominantQuadrant =
    means.valence !== null && means.energy !== null
      ? classifyValenceEnergyQuadrant(means.valence, means.energy)
      : null;

  const knownModeCount = majorCount + minorCount;
  const knownKeyModeTotal = Array.from(keyModeCounts.values()).reduce(
    (sum, item) => sum + item.count,
    0,
  );
  const topKeyMode = Array.from(keyModeCounts.values()).sort(
    (a, b) => b.count - a.count || a.pitchClass - b.pitchClass || b.mode - a.mode,
  )[0];

  const dominantKeyMode: KeyModeCount | null = topKeyMode
    ? {
        pitchClass: topKeyMode.pitchClass,
        mode: topKeyMode.mode,
        noteName: formatPitchClassName(topKeyMode.pitchClass),
        label: {
          es: formatKeyModeLabel(topKeyMode.pitchClass, topKeyMode.mode, 'es'),
          en: formatKeyModeLabel(topKeyMode.pitchClass, topKeyMode.mode, 'en'),
        },
        shortLabel: formatShortKeyModeLabel(topKeyMode.pitchClass, topKeyMode.mode),
        count: topKeyMode.count,
        ratio: knownKeyModeTotal > 0 ? topKeyMode.count / knownKeyModeTotal : 0,
      }
    : null;

  const genres = Array.from(genreCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6)
    .map(([genre]) => genre);

  const datasetRoles = Array.from(roleSet).sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b]);

  return {
    key,
    albumName: firstTrack.albumName,
    primaryArtist: resolvedPrimaryArtist,
    artists: Array.from(allArtists),
    releaseDateRaw: firstTrack.releaseDateRaw,
    releaseYear,
    recordLabel,
    trackCount: rows.length,
    analyzedTracks,
    totalDurationMs,
    isSavedAlbum: savedAlbumKeys.has(key) || hasSavedRole,
    datasetRoles,
    datasetNames: Array.from(datasetNameSet),
    genres,
    explicitRatio: rows.length > 0 ? explicitCount / rows.length : 0,
    means,
    dominantQuadrant,
    dominantKeyMode,
    majorRatio: knownModeCount > 0 ? majorCount / knownModeCount : 0,
    minorRatio: knownModeCount > 0 ? minorCount / knownModeCount : 0,
    tracks: [...rows],
  };
}

export function buildExplorerAlbums(
  rows: readonly ExplorerTrackRow[],
  savedAlbumKeys: ReadonlySet<string>,
  savedAlbumsByKey?: ReadonlyMap<string, SavedAlbum>,
): ExplorerAlbumSummary[] {
  const grouped = new Map<string, ExplorerTrackRow[]>();

  for (const row of rows) {
    const albumName = row.track.albumName.trim();
    if (albumName.length === 0) continue;

    const key = buildAlbumKey(row.track.albumName, row.track.releaseDateRaw);
    const bucket = grouped.get(key);
    if (bucket) {
      bucket.push(row);
    } else {
      grouped.set(key, [row]);
    }
  }

  const summaries: ExplorerAlbumSummary[] = [];
  for (const [key, albumRows] of grouped.entries()) {
    summaries.push(summarizeAlbumRows(key, albumRows, savedAlbumKeys, savedAlbumsByKey));
  }

  return sortExplorerAlbums(summaries, 'trackCount', 'desc');
}

export function countExplorerAlbumFilters(
  albums: readonly ExplorerAlbumSummary[],
): ExplorerAlbumFilterCounts {
  let multi = 0;
  let saved = 0;
  for (const album of albums) {
    if (album.trackCount >= 3) multi++;
    if (album.isSavedAlbum) saved++;
  }
  return {
    all: albums.length,
    multi,
    saved,
  };
}

export function filterExplorerAlbums(
  albums: readonly ExplorerAlbumSummary[],
  mode: ExplorerAlbumFilterMode,
): ExplorerAlbumSummary[] {
  if (mode === 'all') return [...albums];
  if (mode === 'multi') return albums.filter((album) => album.trackCount >= 3);
  return albums.filter((album) => album.isSavedAlbum);
}

function getAlbumNumericSortValue(
  album: ExplorerAlbumSummary,
  field: ExplorerAlbumSortField,
): number | null {
  switch (field) {
    case 'trackCount':
      return album.trackCount;
    case 'meanPopularity':
      return album.means.popularity;
    case 'releaseYear':
      return album.releaseYear;
    case 'meanTempo':
      return album.means.tempo;
    case 'totalDurationMs':
      return album.totalDurationMs > 0 ? album.totalDurationMs : null;
    default:
      return null;
  }
}

export function sortExplorerAlbums(
  albums: readonly ExplorerAlbumSummary[],
  field: ExplorerAlbumSortField,
  direction: ExplorerSortDirection,
): ExplorerAlbumSummary[] {
  const dir = direction === 'asc' ? 1 : -1;
  const isTextField = field === 'albumName' || field === 'primaryArtist';

  return [...albums].sort((a, b) => {
    if (isTextField) {
      const left = field === 'albumName' ? a.albumName : a.primaryArtist;
      const right = field === 'albumName' ? b.albumName : b.primaryArtist;
      const diff = left.localeCompare(right, undefined, { sensitivity: 'base' });
      if (diff !== 0) return diff * dir;
    } else {
      const left = getAlbumNumericSortValue(a, field);
      const right = getAlbumNumericSortValue(b, field);

      if (left === null && right !== null) return 1;
      if (left !== null && right === null) return -1;
      if (left !== null && right !== null && left !== right) {
        return (left - right) * dir;
      }
    }

    if (a.trackCount !== b.trackCount) return b.trackCount - a.trackCount;
    const nameDiff = a.albumName.localeCompare(b.albumName, undefined, { sensitivity: 'base' });
    if (nameDiff !== 0) return nameDiff;
    return a.key.localeCompare(b.key);
  });
}

export function buildAlbumDetailInScope(
  albumKey: string,
  scopeRows: readonly ExplorerTrackRow[],
  filteredTrackUris: ReadonlySet<string>,
  savedAlbumKeys: ReadonlySet<string>,
  savedAlbumsByKey?: ReadonlyMap<string, SavedAlbum>,
): ExplorerAlbumDetail | null {
  const albumRows = scopeRows.filter(
    (row) =>
      row.track.albumName.trim().length > 0 &&
      buildAlbumKey(row.track.albumName, row.track.releaseDateRaw) === albumKey,
  );

  if (albumRows.length === 0) {
    return null;
  }

  const summary = summarizeAlbumRows(albumKey, albumRows, savedAlbumKeys, savedAlbumsByKey);
  let matchingTrackCount = 0;
  const tracks: ExplorerAlbumDetailTrack[] = summary.tracks.map((row) => {
    const matchesActiveFilters = filteredTrackUris.has(row.track.trackUri);
    if (matchesActiveFilters) matchingTrackCount++;
    return { row, matchesActiveFilters };
  });

  const { tracks: _omit, ...rest } = summary;
  void _omit;

  return {
    ...rest,
    matchingTrackCount,
    tracks,
  };
}

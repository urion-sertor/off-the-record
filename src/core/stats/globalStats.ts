import type { AudioFeatures, DatasetRole, ParsedDataset, ParsedTrack, SavedAlbum } from '../parser';
import { computeCrossDatasetAnalysis } from './crossings';
import { computeDatasetProfile, computeTracksProfile } from './datasetProfile';
import type { AnalyzeLibraryResult, DatasetStatsProfile } from './types';

const ROLE_PRIORITY: Record<DatasetRole, number> = {
  primary: 0,
  liked_songs: 1,
  saved_albums: 2,
  extra_playlist: 3,
};

function mergeAudioFeatures(primary: AudioFeatures, secondary: AudioFeatures): AudioFeatures {
  const merged: AudioFeatures = {
    danceability: primary.danceability ?? secondary.danceability,
    energy: primary.energy ?? secondary.energy,
    key: primary.key ?? secondary.key,
    loudness: primary.loudness ?? secondary.loudness,
    mode: primary.mode ?? secondary.mode,
    speechiness: primary.speechiness ?? secondary.speechiness,
    acousticness: primary.acousticness ?? secondary.acousticness,
    instrumentalness: primary.instrumentalness ?? secondary.instrumentalness,
    liveness: primary.liveness ?? secondary.liveness,
    valence: primary.valence ?? secondary.valence,
    tempo: primary.tempo ?? secondary.tempo,
    timeSignature: primary.timeSignature ?? secondary.timeSignature,
  };
  return merged;
}

function hasAllFeatures(features: AudioFeatures): boolean {
  return (
    features.danceability !== null &&
    features.energy !== null &&
    features.key !== null &&
    features.loudness !== null &&
    features.mode !== null &&
    features.speechiness !== null &&
    features.acousticness !== null &&
    features.instrumentalness !== null &&
    features.liveness !== null &&
    features.valence !== null &&
    features.tempo !== null &&
    features.timeSignature !== null
  );
}

function pickEarliestValidAddedAt(
  a: ParsedTrack,
  b: ParsedTrack,
): Pick<ParsedTrack, 'addedAt' | 'addedYear' | 'addedYearMonth'> {
  if (a.addedAt === null) {
    return { addedAt: b.addedAt, addedYear: b.addedYear, addedYearMonth: b.addedYearMonth };
  }
  if (b.addedAt === null) {
    return { addedAt: a.addedAt, addedYear: a.addedYear, addedYearMonth: a.addedYearMonth };
  }
  return a.addedAt <= b.addedAt
    ? { addedAt: a.addedAt, addedYear: a.addedYear, addedYearMonth: a.addedYearMonth }
    : { addedAt: b.addedAt, addedYear: b.addedYear, addedYearMonth: b.addedYearMonth };
}

function mergeParsedTracks(preferred: ParsedTrack, incoming: ParsedTrack): ParsedTrack {
  const earliestAdded = pickEarliestValidAddedAt(preferred, incoming);
  const features = mergeAudioFeatures(preferred.features, incoming.features);
  const artists = preferred.artists.length > 0 ? preferred.artists : incoming.artists;
  const genres = preferred.genres.length > 0 ? preferred.genres : incoming.genres;

  return {
    trackUri: preferred.trackUri,
    trackName: preferred.trackName || incoming.trackName,
    albumName: preferred.albumName || incoming.albumName,
    artists,
    primaryArtist: preferred.primaryArtist || incoming.primaryArtist,
    releaseDateRaw: preferred.releaseDateRaw || incoming.releaseDateRaw,
    releaseYear: preferred.releaseYear ?? incoming.releaseYear,
    durationMs: preferred.durationMs ?? incoming.durationMs,
    popularity: preferred.popularity ?? incoming.popularity,
    explicit: preferred.explicit || incoming.explicit,
    addedAt: earliestAdded.addedAt,
    addedYear: earliestAdded.addedYear,
    addedYearMonth: earliestAdded.addedYearMonth,
    genres,
    recordLabel: preferred.recordLabel || incoming.recordLabel,
    features,
    hasCompleteAudioFeatures: hasAllFeatures(features),
  };
}

function deduplicateDatasetsTracks(datasets: readonly ParsedDataset[]): {
  globalTracks: ParsedTrack[];
  totalInputTracks: number;
  crossDatasetDuplicatesRemoved: number;
  ignoredSentinel1970Count: number;
} {
  const orderedDatasets = [...datasets].sort(
    (a, b) => ROLE_PRIORITY[a.role] - ROLE_PRIORITY[b.role],
  );

  const trackMap = new Map<string, ParsedTrack>();
  let totalInputTracks = 0;

  for (const dataset of orderedDatasets) {
    totalInputTracks += dataset.tracks.length;
    for (const track of dataset.tracks) {
      const existing = trackMap.get(track.trackUri);
      if (!existing) {
        trackMap.set(track.trackUri, track);
      } else {
        trackMap.set(track.trackUri, mergeParsedTracks(existing, track));
      }
    }
  }

  const globalTracks = Array.from(trackMap.values());
  const sentinelUris = new Set<string>();
  const validUris = new Set<string>();
  for (const dataset of orderedDatasets) {
    if (dataset.coverage.validAddedAtCount === 0 && dataset.coverage.ignoredSentinel1970Count > 0) {
      for (const track of dataset.tracks) {
        sentinelUris.add(track.trackUri);
      }
    }
  }
  for (const track of globalTracks) {
    if (track.addedAt !== null) {
      validUris.add(track.trackUri);
    }
  }
  let unresolvedSentinelCount = 0;
  for (const uri of sentinelUris) {
    if (!validUris.has(uri)) {
      unresolvedSentinelCount++;
    }
  }

  return {
    globalTracks,
    totalInputTracks,
    crossDatasetDuplicatesRemoved: Math.max(0, totalInputTracks - globalTracks.length),
    ignoredSentinel1970Count: unresolvedSentinelCount,
  };
}

function collectSavedAlbums(datasets: readonly ParsedDataset[]): SavedAlbum[] {
  const albumMap = new Map<string, SavedAlbum>();
  for (const dataset of datasets) {
    if (dataset.role !== 'saved_albums') continue;
    for (const album of dataset.savedAlbums) {
      if (!albumMap.has(album.key)) {
        albumMap.set(album.key, album);
      }
    }
  }
  return Array.from(albumMap.values());
}

export function analyzeLibrary(datasets: readonly ParsedDataset[]): AnalyzeLibraryResult {
  if (datasets.length === 0) {
    return {
      ok: false,
      error: {
        code: 'NO_DATASETS',
        message: {
          es: 'Carga al menos un archivo CSV válido para calcular las estadísticas.',
          en: 'Load at least one valid CSV file to compute statistics.',
        },
      },
    };
  }

  const datasetProfiles = datasets.map(computeDatasetProfile);
  const profileById = new Map(datasetProfiles.map((profile) => [profile.datasetId, profile]));

  const primaryDataset = datasets.find((d) => d.role === 'primary') ?? null;
  const likedDataset = datasets.find((d) => d.role === 'liked_songs') ?? null;
  const savedAlbumsDataset = datasets.find((d) => d.role === 'saved_albums') ?? null;

  const primary: DatasetStatsProfile | null = primaryDataset
    ? (profileById.get(primaryDataset.id) ?? null)
    : null;
  const likedSongs: DatasetStatsProfile | null = likedDataset
    ? (profileById.get(likedDataset.id) ?? null)
    : null;
  const savedAlbums: DatasetStatsProfile | null = savedAlbumsDataset
    ? (profileById.get(savedAlbumsDataset.id) ?? null)
    : null;
  const extraPlaylists = datasetProfiles.filter((profile) => profile.role === 'extra_playlist');

  const {
    globalTracks,
    totalInputTracks,
    crossDatasetDuplicatesRemoved,
    ignoredSentinel1970Count,
  } = deduplicateDatasetsTracks(datasets);
  const globalSavedAlbums = collectSavedAlbums(datasets);

  const global = computeTracksProfile({
    id: 'global',
    name: 'Global Library',
    role: 'global',
    tracks: globalTracks,
    savedAlbums: globalSavedAlbums,
    ignoredSentinel1970Count,
  });

  const crossings = computeCrossDatasetAnalysis({
    primaryTracks: primaryDataset?.tracks ?? null,
    primaryProfile: primary,
    likedTracks: likedDataset?.tracks ?? null,
    likedProfile: likedSongs,
    savedAlbumsTracks: savedAlbumsDataset?.tracks ?? null,
    globalProfile: global,
    datasetCount: datasets.length,
  });

  return {
    ok: true,
    analysis: {
      datasets,
      datasetProfiles,
      primary,
      likedSongs,
      savedAlbums,
      extraPlaylists,
      global,
      globalTracks,
      globalSavedAlbums,
      deduplication: {
        totalInputTracks,
        uniqueTracks: globalTracks.length,
        crossDatasetDuplicatesRemoved,
      },
      crossings,
    },
  };
}

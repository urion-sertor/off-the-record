import type { ParsedTrack } from '../parser';
import { subtractNullable } from './math';
import type {
  CrossDatasetAnalysis,
  CrossDatasetDeltas,
  DatasetOverlapMetrics,
  DatasetStatsProfile,
  GenreShiftItem,
  GenreShiftsSummary,
} from './types';

const MAX_GENRE_SHIFTS = 8;

function computeOverlap(
  primaryTracks: readonly ParsedTrack[],
  targetTracks: readonly ParsedTrack[],
): DatasetOverlapMetrics {
  const targetUris = new Set(targetTracks.map((t) => t.trackUri));
  const targetArtists = new Set(targetTracks.flatMap((t) => t.artists));

  let overlapCount = 0;
  const primaryArtists = new Set<string>();
  for (const track of primaryTracks) {
    if (targetUris.has(track.trackUri)) {
      overlapCount++;
    }
    for (const artist of track.artists) {
      primaryArtists.add(artist);
    }
  }

  let artistOverlapCount = 0;
  for (const artist of primaryArtists) {
    if (targetArtists.has(artist)) {
      artistOverlapCount++;
    }
  }

  return {
    overlapCount,
    overlapRatioOfPrimary: primaryTracks.length > 0 ? overlapCount / primaryTracks.length : 0,
    overlapRatioOfTarget: targetTracks.length > 0 ? overlapCount / targetTracks.length : 0,
    artistOverlapCount,
    artistOverlapRatioOfPrimary:
      primaryArtists.size > 0 ? artistOverlapCount / primaryArtists.size : 0,
  };
}

function computeGenreShifts(
  primaryProfile: DatasetStatsProfile,
  baselineProfile: DatasetStatsProfile,
): GenreShiftsSummary {
  const primaryMap = new Map(primaryProfile.topGenres.map((g) => [g.name, g]));
  const baselineMap = new Map(baselineProfile.topGenres.map((g) => [g.name, g]));
  const allGenres = new Set([...primaryMap.keys(), ...baselineMap.keys()]);

  const shifts: GenreShiftItem[] = [];
  for (const genre of allGenres) {
    const p = primaryMap.get(genre);
    const b = baselineMap.get(genre);
    const primaryShare = p?.shareOfTaggedTracks ?? 0;
    const baselineShare = b?.shareOfTaggedTracks ?? 0;
    const deltaShare = primaryShare - baselineShare;
    if (deltaShare === 0) continue;

    shifts.push({
      genre,
      primaryShare,
      baselineShare,
      deltaShare,
      primaryCount: p?.trackCount ?? 0,
      baselineCount: b?.trackCount ?? 0,
    });
  }

  const rising = shifts
    .filter((item) => item.deltaShare > 0)
    .sort((a, b) => b.deltaShare - a.deltaShare || a.genre.localeCompare(b.genre))
    .slice(0, MAX_GENRE_SHIFTS);

  const fading = shifts
    .filter((item) => item.deltaShare < 0)
    .sort((a, b) => a.deltaShare - b.deltaShare || a.genre.localeCompare(b.genre))
    .slice(0, MAX_GENRE_SHIFTS);

  return { rising, fading };
}

function computeScalarDeltas(
  primary: DatasetStatsProfile,
  baseline: DatasetStatsProfile,
): Omit<CrossDatasetDeltas, 'genreShifts'> {
  return {
    releaseYearMedianDelta: subtractNullable(
      primary.features.releaseYear?.median,
      baseline.features.releaseYear?.median,
    ),
    releaseYearMeanDelta: subtractNullable(
      primary.features.releaseYear?.mean,
      baseline.features.releaseYear?.mean,
    ),
    valenceMeanDelta: subtractNullable(
      primary.features.valence?.mean,
      baseline.features.valence?.mean,
    ),
    valenceMedianDelta: subtractNullable(
      primary.features.valence?.median,
      baseline.features.valence?.median,
    ),
    energyMeanDelta: subtractNullable(
      primary.features.energy?.mean,
      baseline.features.energy?.mean,
    ),
    energyMedianDelta: subtractNullable(
      primary.features.energy?.median,
      baseline.features.energy?.median,
    ),
    danceabilityMeanDelta: subtractNullable(
      primary.features.danceability?.mean,
      baseline.features.danceability?.mean,
    ),
    tempoMeanDelta: subtractNullable(primary.features.tempo?.mean, baseline.features.tempo?.mean),
    tempoMedianDelta: subtractNullable(
      primary.features.tempo?.median,
      baseline.features.tempo?.median,
    ),
    loudnessMeanDelta: subtractNullable(
      primary.features.loudness?.mean,
      baseline.features.loudness?.mean,
    ),
    popularityMeanDelta: subtractNullable(
      primary.features.popularity?.mean,
      baseline.features.popularity?.mean,
    ),
    popularityMedianDelta: subtractNullable(
      primary.features.popularity?.median,
      baseline.features.popularity?.median,
    ),
    explicitRatioDelta: primary.explicitRatio - baseline.explicitRatio,
  };
}

export interface ComputeCrossingsInput {
  primaryTracks: readonly ParsedTrack[] | null;
  primaryProfile: DatasetStatsProfile | null;
  likedTracks: readonly ParsedTrack[] | null;
  likedProfile: DatasetStatsProfile | null;
  savedAlbumsTracks: readonly ParsedTrack[] | null;
  globalProfile: DatasetStatsProfile;
  datasetCount: number;
}

export function computeCrossDatasetAnalysis(input: ComputeCrossingsInput): CrossDatasetAnalysis {
  const {
    primaryTracks,
    primaryProfile,
    likedTracks,
    likedProfile,
    savedAlbumsTracks,
    globalProfile,
    datasetCount,
  } = input;

  const hasCrossEvolution =
    primaryTracks !== null &&
    primaryProfile !== null &&
    likedTracks !== null &&
    likedProfile !== null;

  const primaryInLikedSongs = hasCrossEvolution
    ? computeOverlap(primaryTracks, likedTracks)
    : null;

  const primaryInSavedAlbums =
    primaryTracks !== null && savedAlbumsTracks !== null
      ? computeOverlap(primaryTracks, savedAlbumsTracks)
      : null;

  const primaryVsLikedDeltas: CrossDatasetDeltas | null = hasCrossEvolution
    ? {
        ...computeScalarDeltas(primaryProfile, likedProfile),
        genreShifts: computeGenreShifts(primaryProfile, likedProfile),
      }
    : null;

  const primaryVsGlobalDeltas =
    primaryProfile !== null && datasetCount > 1
      ? computeScalarDeltas(primaryProfile, globalProfile)
      : null;

  return {
    evolutionMode: hasCrossEvolution ? 'cross_dataset' : 'single_dataset_decades',
    primaryInLikedSongs,
    primaryInSavedAlbums,
    primaryVsLikedDeltas,
    primaryVsGlobalDeltas,
  };
}

import type { ParsedDataset, ParsedTrack, SavedAlbum } from '../parser';
import { computeMean, computeNumericSummary } from './math';
import {
  classifyValenceEnergyQuadrant,
  formatKeyModeLabel,
  formatPitchClassName,
  formatShortKeyModeLabel,
  isValidMode,
  isValidPitchClass,
  QUADRANT_LABELS,
} from './musicTheory';
import type {
  AudioFeatureStatsMap,
  DatasetStatsProfile,
  DecadeStatsBucket,
  ExtremesSummary,
  KeyDistributionItem,
  KeyModeCount,
  PopularityBin,
  PopularityTierSummary,
  ProfileRole,
  QuadrantSummary,
  RankedArtistItem,
  RankedGenreItem,
  SavedAlbumArtistCount,
  SavedAlbumsSummary,
  TimeSignatureCount,
  TimelineMonthBucket,
  TimelineSummary,
  TimelineYearBucket,
  TonalitySummary,
  TrackExtremeItem,
  ValenceEnergyQuadrant,
} from './types';

export interface ComputeTracksProfileInput {
  id: string;
  name: string;
  role: ProfileRole;
  tracks: readonly ParsedTrack[];
  savedAlbums?: readonly SavedAlbum[];
  ignoredSentinel1970Count?: number;
}

const DEFAULT_EXTREME_LIMIT = 5;

function collectNumbers(
  tracks: readonly ParsedTrack[],
  extractor: (track: ParsedTrack) => number | null,
): number[] {
  const values: number[] = [];
  for (const track of tracks) {
    const val = extractor(track);
    if (val !== null && Number.isFinite(val)) {
      values.push(val);
    }
  }
  return values;
}

function buildAudioFeaturesSummary(tracks: readonly ParsedTrack[]): AudioFeatureStatsMap {
  return {
    danceability: computeNumericSummary(collectNumbers(tracks, (t) => t.features.danceability)),
    energy: computeNumericSummary(collectNumbers(tracks, (t) => t.features.energy)),
    loudness: computeNumericSummary(collectNumbers(tracks, (t) => t.features.loudness)),
    speechiness: computeNumericSummary(collectNumbers(tracks, (t) => t.features.speechiness)),
    acousticness: computeNumericSummary(collectNumbers(tracks, (t) => t.features.acousticness)),
    instrumentalness: computeNumericSummary(
      collectNumbers(tracks, (t) => t.features.instrumentalness),
    ),
    liveness: computeNumericSummary(collectNumbers(tracks, (t) => t.features.liveness)),
    valence: computeNumericSummary(collectNumbers(tracks, (t) => t.features.valence)),
    // Exclude Tempo <= 0 (spoken interludes / unmeasured skits) from BPM summary
    tempo: computeNumericSummary(
      collectNumbers(tracks, (t) =>
        t.features.tempo !== null && t.features.tempo > 0 ? t.features.tempo : null,
      ),
    ),
    popularity: computeNumericSummary(collectNumbers(tracks, (t) => t.popularity)),
    durationMs: computeNumericSummary(collectNumbers(tracks, (t) => t.durationMs)),
    releaseYear: computeNumericSummary(collectNumbers(tracks, (t) => t.releaseYear)),
  };
}

function buildQuadrantsSummary(tracks: readonly ParsedTrack[]): QuadrantSummary {
  const counts: Record<ValenceEnergyQuadrant, number> = {
    euphoria: 0,
    tension: 0,
    calm: 0,
    melancholy: 0,
  };
  let classifiedCount = 0;

  for (const track of tracks) {
    const { valence, energy } = track.features;
    if (valence === null || energy === null) continue;
    const quadrant = classifyValenceEnergyQuadrant(valence, energy);
    counts[quadrant]++;
    classifiedCount++;
  }

  const ratios: Record<ValenceEnergyQuadrant, number> = {
    euphoria: classifiedCount > 0 ? counts.euphoria / classifiedCount : 0,
    tension: classifiedCount > 0 ? counts.tension / classifiedCount : 0,
    calm: classifiedCount > 0 ? counts.calm / classifiedCount : 0,
    melancholy: classifiedCount > 0 ? counts.melancholy / classifiedCount : 0,
  };

  const order: ValenceEnergyQuadrant[] = ['euphoria', 'tension', 'calm', 'melancholy'];
  let dominantQuadrant: ValenceEnergyQuadrant | null = null;
  let bestCount = 0;
  for (const q of order) {
    if (counts[q] > bestCount) {
      bestCount = counts[q];
      dominantQuadrant = q;
    }
  }

  const breakdown = order.map((quadrant) => ({
    quadrant,
    label: QUADRANT_LABELS[quadrant],
    count: counts[quadrant],
    ratio: ratios[quadrant],
  }));

  return {
    classifiedCount,
    counts,
    ratios,
    dominantQuadrant,
    breakdown,
  };
}

function buildTonalitySummary(tracks: readonly ParsedTrack[]): TonalitySummary {
  let majorCount = 0;
  let minorCount = 0;
  let unknownModeCount = 0;
  let unknownKeyCount = 0;

  const keyCounts = Array.from({ length: 12 }, (_, pitchClass) => ({
    pitchClass,
    noteName: formatPitchClassName(pitchClass),
    count: 0,
    majorCount: 0,
    minorCount: 0,
  }));

  const keyModeMap = new Map<string, { pitchClass: number; mode: 0 | 1; count: number }>();
  const timeSignatureMap = new Map<number, number>();

  for (const track of tracks) {
    const { key, mode, timeSignature } = track.features;
    const validMode = isValidMode(mode);
    const validKey = isValidPitchClass(key);

    if (validMode) {
      if (mode === 1) majorCount++;
      else minorCount++;
    } else {
      unknownModeCount++;
    }

    if (validKey) {
      const bucket = keyCounts[key];
      if (bucket) {
        bucket.count++;
        if (validMode) {
          if (mode === 1) bucket.majorCount++;
          else bucket.minorCount++;
        }
      }
      if (validMode) {
        const kmKey = `${key}:${mode}`;
        const existing = keyModeMap.get(kmKey);
        if (existing) {
          existing.count++;
        } else {
          keyModeMap.set(kmKey, { pitchClass: key, mode, count: 1 });
        }
      }
    } else {
      unknownKeyCount++;
    }

    if (timeSignature !== null && Number.isFinite(timeSignature)) {
      timeSignatureMap.set(timeSignature, (timeSignatureMap.get(timeSignature) ?? 0) + 1);
    }
  }

  const knownModeCount = majorCount + minorCount;
  const knownKeyCount = tracks.length - unknownKeyCount;
  const knownKeyModeTotal = Array.from(keyModeMap.values()).reduce((sum, item) => sum + item.count, 0);

  const keys: KeyDistributionItem[] = keyCounts.map((item) => ({
    ...item,
    ratio: knownKeyCount > 0 ? item.count / knownKeyCount : 0,
  }));

  const keyModes: KeyModeCount[] = Array.from(keyModeMap.values())
    .sort((a, b) => b.count - a.count || a.pitchClass - b.pitchClass || b.mode - a.mode)
    .map((item) => ({
      pitchClass: item.pitchClass,
      mode: item.mode,
      noteName: formatPitchClassName(item.pitchClass),
      label: {
        es: formatKeyModeLabel(item.pitchClass, item.mode, 'es'),
        en: formatKeyModeLabel(item.pitchClass, item.mode, 'en'),
      },
      shortLabel: formatShortKeyModeLabel(item.pitchClass, item.mode),
      count: item.count,
      ratio: knownKeyModeTotal > 0 ? item.count / knownKeyModeTotal : 0,
    }));

  const tsTotal = Array.from(timeSignatureMap.values()).reduce((sum, c) => sum + c, 0);
  const timeSignatures: TimeSignatureCount[] = Array.from(timeSignatureMap.entries())
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .map(([signature, count]) => ({
      signature,
      label: `${signature}/4`,
      count,
      ratio: tsTotal > 0 ? count / tsTotal : 0,
    }));

  return {
    mode: {
      majorCount,
      minorCount,
      unknownCount: unknownModeCount,
      knownCount: knownModeCount,
      majorRatio: knownModeCount > 0 ? majorCount / knownModeCount : 0,
      minorRatio: knownModeCount > 0 ? minorCount / knownModeCount : 0,
    },
    keys,
    unknownKeyCount,
    keyModes,
    dominantKeyMode: keyModes[0] ?? null,
    timeSignatures,
  };
}

function buildDecadesSummary(tracks: readonly ParsedTrack[]): DecadeStatsBucket[] {
  const decadeMap = new Map<number, ParsedTrack[]>();
  let tracksWithYear = 0;

  for (const track of tracks) {
    if (track.releaseYear === null) continue;
    tracksWithYear++;
    const decade = Math.floor(track.releaseYear / 10) * 10;
    const list = decadeMap.get(decade);
    if (list) {
      list.push(track);
    } else {
      decadeMap.set(decade, [track]);
    }
  }

  return Array.from(decadeMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([decade, bucketTracks]) => {
      const explicitCount = bucketTracks.filter((t) => t.explicit).length;
      return {
        decade,
        label: `${decade}s`,
        count: bucketTracks.length,
        ratio: tracksWithYear > 0 ? bucketTracks.length / tracksWithYear : 0,
        meanValence: computeMean(collectNumbers(bucketTracks, (t) => t.features.valence)),
        meanEnergy: computeMean(collectNumbers(bucketTracks, (t) => t.features.energy)),
        meanTempo: computeMean(
          collectNumbers(bucketTracks, (t) =>
            t.features.tempo !== null && t.features.tempo > 0 ? t.features.tempo : null,
          ),
        ),
        meanPopularity: computeMean(collectNumbers(bucketTracks, (t) => t.popularity)),
        explicitRatio: bucketTracks.length > 0 ? explicitCount / bucketTracks.length : 0,
      };
    });
}

function buildTimelineSummary(
  tracks: readonly ParsedTrack[],
  ignoredSentinel1970Count: number,
): TimelineSummary {
  const yearMap = new Map<number, number>();
  const monthMap = new Map<string, number>();
  let validAddedAtCount = 0;

  for (const track of tracks) {
    if (track.addedYear === null || track.addedYearMonth === null) continue;
    validAddedAtCount++;
    yearMap.set(track.addedYear, (yearMap.get(track.addedYear) ?? 0) + 1);
    monthMap.set(track.addedYearMonth, (monthMap.get(track.addedYearMonth) ?? 0) + 1);
  }

  const byYear: TimelineYearBucket[] = Array.from(yearMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([year, count]) => ({ year, count }));

  const byMonth: TimelineMonthBucket[] = Array.from(monthMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([yearMonth, count]) => ({ yearMonth, count }));

  const peakYear =
    [...byYear].sort((a, b) => b.count - a.count || b.year - a.year)[0] ?? null;
  const peakMonth =
    [...byMonth].sort((a, b) => b.count - a.count || b.yearMonth.localeCompare(a.yearMonth))[0] ??
    null;

  return {
    hasValidTimeline: validAddedAtCount > 0,
    validAddedAtCount,
    ignoredSentinel1970Count,
    byYear,
    byMonth,
    peakYear,
    peakMonth,
  };
}

function buildPopularityDistribution(tracks: readonly ParsedTrack[]): PopularityTierSummary {
  const bins: PopularityBin[] = Array.from({ length: 10 }, (_, idx) => {
    const min = idx * 10;
    const max = idx === 9 ? 100 : min + 9;
    return {
      label: `${min}-${max}`,
      min,
      max,
      count: 0,
      ratio: 0,
    };
  });

  let analyzedCount = 0;
  let undergroundCount = 0;
  let midCount = 0;
  let mainstreamCount = 0;

  for (const track of tracks) {
    const pop = track.popularity;
    if (pop === null || !Number.isFinite(pop)) continue;

    analyzedCount++;
    const clamped = Math.max(0, Math.min(100, pop));
    const binIdx = clamped === 100 ? 9 : Math.floor(clamped / 10);
    const bin = bins[binIdx];
    if (bin) bin.count++;

    if (clamped < 30) undergroundCount++;
    else if (clamped < 70) midCount++;
    else mainstreamCount++;
  }

  for (const bin of bins) {
    bin.ratio = analyzedCount > 0 ? bin.count / analyzedCount : 0;
  }

  return {
    analyzedCount,
    undergroundCount,
    midCount,
    mainstreamCount,
    undergroundRatio: analyzedCount > 0 ? undergroundCount / analyzedCount : 0,
    midRatio: analyzedCount > 0 ? midCount / analyzedCount : 0,
    mainstreamRatio: analyzedCount > 0 ? mainstreamCount / analyzedCount : 0,
    bins,
  };
}

function buildArtistRankings(tracks: readonly ParsedTrack[]): RankedArtistItem[] {
  const artistMap = new Map<string, { trackCount: number; popSum: number; popCount: number }>();

  for (const track of tracks) {
    // Exportify puts all credited artists in Artist Name(s); deduplicate within track
    const uniqueTrackArtists = new Set(track.artists);
    for (const artist of uniqueTrackArtists) {
      const current = artistMap.get(artist);
      if (current) {
        current.trackCount++;
        if (track.popularity !== null) {
          current.popSum += track.popularity;
          current.popCount++;
        }
      } else {
        artistMap.set(artist, {
          trackCount: 1,
          popSum: track.popularity ?? 0,
          popCount: track.popularity !== null ? 1 : 0,
        });
      }
    }
  }

  const totalTracks = tracks.length;
  return Array.from(artistMap.entries())
    .sort((a, b) => b[1].trackCount - a[1].trackCount || a[0].localeCompare(b[0]))
    .map(([name, info]) => ({
      name,
      trackCount: info.trackCount,
      shareOfTracks: totalTracks > 0 ? info.trackCount / totalTracks : 0,
      meanPopularity: info.popCount > 0 ? info.popSum / info.popCount : null,
    }));
}

function buildGenreRankings(
  tracks: readonly ParsedTrack[],
  taggedTracksCount: number,
): RankedGenreItem[] {
  const genreMap = new Map<string, number>();

  for (const track of tracks) {
    if (track.genres.length === 0) continue;
    const uniqueGenres = new Set(track.genres.map((g) => g.trim()).filter((g) => g.length > 0));
    for (const genre of uniqueGenres) {
      genreMap.set(genre, (genreMap.get(genre) ?? 0) + 1);
    }
  }

  return Array.from(genreMap.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, trackCount]) => ({
      name,
      trackCount,
      shareOfTaggedTracks: taggedTracksCount > 0 ? trackCount / taggedTracksCount : 0,
    }));
}

function selectTopExtremes(
  tracks: readonly ParsedTrack[],
  extractor: (track: ParsedTrack) => number | null,
  direction: 'asc' | 'desc',
  limit = DEFAULT_EXTREME_LIMIT,
): TrackExtremeItem[] {
  const candidates: TrackExtremeItem[] = [];
  for (const track of tracks) {
    const value = extractor(track);
    if (value === null || !Number.isFinite(value)) continue;
    candidates.push({
      trackUri: track.trackUri,
      trackName: track.trackName,
      albumName: track.albumName,
      artists: [...track.artists],
      primaryArtist: track.primaryArtist,
      releaseYear: track.releaseYear,
      value,
    });
  }

  candidates.sort((a, b) => {
    const diff = direction === 'asc' ? a.value - b.value : b.value - a.value;
    if (diff !== 0) return diff;
    const nameDiff = a.trackName.localeCompare(b.trackName);
    if (nameDiff !== 0) return nameDiff;
    return a.trackUri.localeCompare(b.trackUri);
  });

  return candidates.slice(0, limit);
}

function buildExtremesSummary(tracks: readonly ParsedTrack[]): ExtremesSummary {
  const positiveTempo = (track: ParsedTrack) =>
    track.features.tempo !== null && track.features.tempo > 0 ? track.features.tempo : null;
  const positiveDuration = (track: ParsedTrack) =>
    track.durationMs !== null && track.durationMs > 0 ? track.durationMs : null;

  return {
    lowestPopularity: selectTopExtremes(tracks, (t) => t.popularity, 'asc'),
    highestPopularity: selectTopExtremes(tracks, (t) => t.popularity, 'desc'),
    lowestBpm: selectTopExtremes(tracks, positiveTempo, 'asc'),
    highestBpm: selectTopExtremes(tracks, positiveTempo, 'desc'),
    highestValence: selectTopExtremes(tracks, (t) => t.features.valence, 'desc'),
    lowestValence: selectTopExtremes(tracks, (t) => t.features.valence, 'asc'),
    highestEnergy: selectTopExtremes(tracks, (t) => t.features.energy, 'desc'),
    lowestEnergy: selectTopExtremes(tracks, (t) => t.features.energy, 'asc'),
    longestTracks: selectTopExtremes(tracks, positiveDuration, 'desc'),
    shortestTracks: selectTopExtremes(tracks, positiveDuration, 'asc'),
  };
}

function buildSavedAlbumsSummary(savedAlbums: readonly SavedAlbum[]): SavedAlbumsSummary | null {
  if (savedAlbums.length === 0) {
    return null;
  }

  let totalAlbumTracks = 0;
  const artistMap = new Map<string, { albumCount: number; trackCount: number }>();
  const decadeMap = new Map<number, number>();

  for (const album of savedAlbums) {
    totalAlbumTracks += album.trackCount;
    const artistKey = album.primaryArtist || 'Unknown Artist';
    const existing = artistMap.get(artistKey);
    if (existing) {
      existing.albumCount++;
      existing.trackCount += album.trackCount;
    } else {
      artistMap.set(artistKey, { albumCount: 1, trackCount: album.trackCount });
    }

    if (album.releaseYear !== null) {
      const decade = Math.floor(album.releaseYear / 10) * 10;
      decadeMap.set(decade, (decadeMap.get(decade) ?? 0) + 1);
    }
  }

  const topArtistsBySavedAlbums: SavedAlbumArtistCount[] = Array.from(artistMap.entries())
    .sort(
      (a, b) =>
        b[1].albumCount - a[1].albumCount ||
        b[1].trackCount - a[1].trackCount ||
        a[0].localeCompare(b[0]),
    )
    .map(([artist, stats]) => ({
      artist,
      albumCount: stats.albumCount,
      trackCount: stats.trackCount,
    }));

  const albumsByDecade = Array.from(decadeMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([decade, count]) => ({ decade, label: `${decade}s`, count }));

  const albums = [...savedAlbums]
    .sort(
      (a, b) =>
        b.trackCount - a.trackCount ||
        a.albumName.localeCompare(b.albumName) ||
        a.key.localeCompare(b.key),
    )
    .map((album) => ({
      key: album.key,
      albumName: album.albumName,
      primaryArtist: album.primaryArtist,
      releaseYear: album.releaseYear,
      trackCount: album.trackCount,
    }));

  return {
    totalAlbums: savedAlbums.length,
    totalAlbumTracks,
    averageTracksPerAlbum: totalAlbumTracks / savedAlbums.length,
    topArtistsBySavedAlbums,
    albumsByDecade,
    albums,
  };
}

export function computeTracksProfile(input: ComputeTracksProfileInput): DatasetStatsProfile {
  const { id, name, role, tracks, savedAlbums = [], ignoredSentinel1970Count = 0 } = input;
  const totalTracks = tracks.length;

  let analyzedTracks = 0;
  let totalDurationMs = 0;
  let durationAnalyzedTracks = 0;
  let explicitCount = 0;
  let untaggedGenresCount = 0;
  let zeroTempoTracksCount = 0;
  let missingReleaseYearCount = 0;

  for (const track of tracks) {
    if (track.hasCompleteAudioFeatures) analyzedTracks++;
    if (track.durationMs !== null && Number.isFinite(track.durationMs)) {
      totalDurationMs += track.durationMs;
      durationAnalyzedTracks++;
    }
    if (track.explicit) explicitCount++;
    if (track.genres.length === 0) untaggedGenresCount++;
    if (track.features.tempo !== null && track.features.tempo <= 0) zeroTempoTracksCount++;
    if (track.releaseYear === null) missingReleaseYearCount++;
  }

  const partialFeatureTracks = totalTracks - analyzedTracks;
  const taggedTracksCount = totalTracks - untaggedGenresCount;

  return {
    datasetId: id,
    datasetName: name,
    role,
    totalTracks,
    analyzedTracks,
    partialFeatureTracks,
    totalDurationMs,
    durationAnalyzedTracks,
    averageDurationMs: durationAnalyzedTracks > 0 ? totalDurationMs / durationAnalyzedTracks : null,
    explicitCount,
    explicitRatio: totalTracks > 0 ? explicitCount / totalTracks : 0,
    untaggedGenresCount,
    untaggedGenresRatio: totalTracks > 0 ? untaggedGenresCount / totalTracks : 0,
    zeroTempoTracksCount,
    missingReleaseYearCount,
    features: buildAudioFeaturesSummary(tracks),
    quadrants: buildQuadrantsSummary(tracks),
    tonality: buildTonalitySummary(tracks),
    decades: buildDecadesSummary(tracks),
    timeline: buildTimelineSummary(tracks, ignoredSentinel1970Count),
    popularityDistribution: buildPopularityDistribution(tracks),
    uniqueArtistCount: new Set(tracks.flatMap((t) => t.artists)).size,
    topArtists: buildArtistRankings(tracks),
    uniqueGenreCount: new Set(tracks.flatMap((t) => t.genres)).size,
    topGenres: buildGenreRankings(tracks, taggedTracksCount),
    extremes: buildExtremesSummary(tracks),
    savedAlbumsSummary: buildSavedAlbumsSummary(savedAlbums),
  };
}

export function computeDatasetProfile(dataset: ParsedDataset): DatasetStatsProfile {
  return computeTracksProfile({
    id: dataset.id,
    name: dataset.name,
    role: dataset.role,
    tracks: dataset.tracks,
    savedAlbums: dataset.role === 'saved_albums' ? dataset.savedAlbums : [],
    ignoredSentinel1970Count: dataset.coverage.ignoredSentinel1970Count,
  });
}

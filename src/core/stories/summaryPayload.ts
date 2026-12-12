import { roundTo, type DatasetStatsProfile, type LibraryAnalysis, type TrackExtremeItem } from '../stats';
import type {
  Locale,
  RedactedExtremeTrack,
  StoryDefinition,
  SummaryPayload,
  SummaryPayloadOptions,
} from './types';

const DEFAULT_TOP_N = 10;
const DEFAULT_EXTREMES_LIMIT = 5;

const FORBIDDEN_KEY_PATTERN = /^(track_?uri|isrc|added_?by|raw_?rows|raw_?tracks|added_?at)$/i;
const FORBIDDEN_VALUE_PATTERN = /spotify:(track|album|artist|user):/i;

function roundNullable(value: number | null | undefined, decimals: number): number | null {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return null;
  }
  return roundTo(value, decimals);
}

function redactExtremeTracks(
  items: readonly TrackExtremeItem[],
  limit: number,
  decimals = 2,
): RedactedExtremeTrack[] {
  return items.slice(0, limit).map((item) => ({
    trackName: item.trackName,
    artists: [...item.artists],
    value: roundTo(item.value, decimals),
  }));
}

function formatRankings(profile: DatasetStatsProfile, topN: number) {
  return {
    topArtists: profile.topArtists.slice(0, topN).map((artist) => ({
      name: artist.name,
      trackCount: artist.trackCount,
      share: roundTo(artist.shareOfTracks, 4),
    })),
    topGenres: profile.topGenres.slice(0, topN).map((genre) => ({
      name: genre.name,
      trackCount: genre.trackCount,
      share: roundTo(genre.shareOfTaggedTracks, 4),
    })),
  };
}

export function buildStorySummaryPayload(
  story: StoryDefinition,
  analysis: LibraryAnalysis,
  locale: Locale,
  options: SummaryPayloadOptions = {},
): SummaryPayload {
  const topN = Math.max(1, Math.min(25, options.topN ?? DEFAULT_TOP_N));
  const extremesLimit = Math.max(1, Math.min(5, options.extremesLimit ?? DEFAULT_EXTREMES_LIMIT));

  const execution = story.resolve(analysis);
  const { the_archive, sonic_dna, the_contrast, the_evolution } = execution.byId;
  const spotlight = sonic_dna.profile;
  const spotlightRankings = formatRankings(spotlight, topN);
  const hasMultipleDatasets = analysis.datasets.length > 1;
  const globalRankings = hasMultipleDatasets ? formatRankings(analysis.global, topN) : null;

  const popMin = the_contrast.popularitySummary?.min ?? null;
  const popMax = the_contrast.popularitySummary?.max ?? null;

  const payload: SummaryPayload = {
    schemaVersion: '1.0',
    storyId: story.id,
    locale,
    editorialTone: {
      id: story.tone.id,
      voiceSummary: story.tone.voiceSummary[locale],
      systemGuidelines: story.tone.systemGuidelines[locale],
    },
    datasetsLoaded: analysis.datasets.map((dataset) => ({
      role: dataset.role,
      name: dataset.name,
      totalTracks: dataset.coverage.totalTracks,
      analyzedTracks: dataset.coverage.analyzedTracks,
      untaggedGenresRatio: roundTo(dataset.coverage.untaggedGenresRatio, 4),
    })),
    archive: {
      totalUniqueTracks: the_archive.totalUniqueTracks,
      totalDurationMinutes: Math.round(the_archive.totalDurationMs / 60_000),
      savedAlbumsCount: the_archive.savedAlbumsCount,
      topSavedAlbums: the_archive.topSavedAlbums.slice(0, extremesLimit).map((album) => ({
        albumName: album.albumName,
        primaryArtist: album.primaryArtist,
        releaseYear: album.releaseYear,
        trackCount: album.trackCount,
      })),
      hasValidTimeline: the_archive.timeline.hasValidTimeline,
      validAddedAtCount: the_archive.timeline.validAddedAtCount,
      ignoredSentinel1970Count: the_archive.timeline.ignoredSentinel1970Count,
      peakYear: the_archive.timeline.peakYear,
      peakMonth: the_archive.timeline.peakMonth,
      yearlyTimeline: the_archive.timeline.byYear,
      untaggedGenresRatio: roundTo(the_archive.untaggedGenresRatio, 4),
    },
    sonicDna: {
      sourceRole: sonic_dna.sourceRole,
      totalTracks: spotlight.totalTracks,
      analyzedTracks: spotlight.analyzedTracks,
      zeroTempoTracksCount: spotlight.zeroTempoTracksCount,
      danceabilityMean: roundNullable(spotlight.features.danceability?.mean, 3),
      energyMean: roundNullable(spotlight.features.energy?.mean, 3),
      valenceMean: roundNullable(spotlight.features.valence?.mean, 3),
      acousticnessMean: roundNullable(spotlight.features.acousticness?.mean, 3),
      instrumentalnessMean: roundNullable(spotlight.features.instrumentalness?.mean, 4),
      speechinessMean: roundNullable(spotlight.features.speechiness?.mean, 3),
      livenessMean: roundNullable(spotlight.features.liveness?.mean, 3),
      loudnessMeanDb: roundNullable(spotlight.features.loudness?.mean, 2),
      tempoMean: roundNullable(spotlight.features.tempo?.mean, 1),
      tempoMedian: roundNullable(spotlight.features.tempo?.median, 1),
      majorRatio: roundTo(spotlight.tonality.mode.majorRatio, 4),
      minorRatio: roundTo(spotlight.tonality.mode.minorRatio, 4),
      dominantKeyMode: spotlight.tonality.dominantKeyMode?.label[locale] ?? null,
      dominantQuadrant: spotlight.quadrants.dominantQuadrant,
      quadrantShares: {
        euphoria: roundTo(spotlight.quadrants.ratios.euphoria, 4),
        tension: roundTo(spotlight.quadrants.ratios.tension, 4),
        calm: roundTo(spotlight.quadrants.ratios.calm, 4),
        melancholy: roundTo(spotlight.quadrants.ratios.melancholy, 4),
      },
      topTimeSignature: spotlight.tonality.timeSignatures[0]?.label ?? null,
    },
    contrast: {
      sourceRole: the_contrast.sourceRole,
      popularityMean: roundNullable(the_contrast.popularitySummary?.mean, 1),
      popularityMedian: roundNullable(the_contrast.popularitySummary?.median, 1),
      popularityMin: popMin,
      popularityMax: popMax,
      popularitySpread: the_contrast.popularitySpread,
      undergroundRatio: roundTo(the_contrast.popularityDistribution.undergroundRatio, 4),
      midRatio: roundTo(the_contrast.popularityDistribution.midRatio, 4),
      mainstreamRatio: roundTo(the_contrast.popularityDistribution.mainstreamRatio, 4),
      undergroundTracks: redactExtremeTracks(the_contrast.undergroundTracks, extremesLimit, 0),
      mainstreamTracks: redactExtremeTracks(the_contrast.mainstreamTracks, extremesLimit, 0),
      slowestTracks: redactExtremeTracks(spotlight.extremes.lowestBpm, extremesLimit, 1),
      fastestTracks: redactExtremeTracks(spotlight.extremes.highestBpm, extremesLimit, 1),
    },
    evolution: {
      mode: the_evolution.mode,
      overlapInLikedRatio: roundNullable(the_evolution.overlapInLiked?.overlapRatioOfPrimary, 4),
      overlapInSavedAlbumsRatio: roundNullable(
        the_evolution.overlapInSavedAlbums?.overlapRatioOfPrimary,
        4,
      ),
      releaseYearMedianDelta: roundNullable(the_evolution.deltas?.releaseYearMedianDelta, 1),
      valenceMeanDelta: roundNullable(the_evolution.deltas?.valenceMeanDelta, 3),
      energyMeanDelta: roundNullable(the_evolution.deltas?.energyMeanDelta, 3),
      tempoMeanDelta: roundNullable(the_evolution.deltas?.tempoMeanDelta, 1),
      explicitRatioDelta: roundNullable(the_evolution.deltas?.explicitRatioDelta, 4),
      risingGenres: (the_evolution.deltas?.genreShifts.rising ?? [])
        .slice(0, 5)
        .map((g) => ({ genre: g.genre, deltaShare: roundTo(g.deltaShare, 4) })),
      fadingGenres: (the_evolution.deltas?.genreShifts.fading ?? [])
        .slice(0, 5)
        .map((g) => ({ genre: g.genre, deltaShare: roundTo(g.deltaShare, 4) })),
      decades: the_evolution.decades.map((bucket) => ({
        decade: bucket.decade,
        label: bucket.label,
        count: bucket.count,
        ratio: roundTo(bucket.ratio, 4),
        meanValence: roundNullable(bucket.meanValence, 3),
        meanEnergy: roundNullable(bucket.meanEnergy, 3),
        meanTempo: roundNullable(bucket.meanTempo, 1),
      })),
    },
    rankings: {
      spotlightRole: spotlight.role,
      topArtists: spotlightRankings.topArtists,
      topGenres: spotlightRankings.topGenres,
      globalTopArtists: globalRankings?.topArtists ?? null,
      globalTopGenres: globalRankings?.topGenres ?? null,
    },
    signals: execution.insights.map((insight) => ({
      id: insight.id,
      kind: insight.kind,
      severity: insight.severity,
      evidence: { ...insight.evidence },
    })),
  };

  assertSummaryPayloadPrivacy(payload);
  return payload;
}

function scanValueForLeaks(value: unknown, path: string): void {
  if (value === null || value === undefined) return;

  if (typeof value === 'string') {
    if (FORBIDDEN_VALUE_PATTERN.test(value)) {
      throw new Error(`SummaryPayload privacy violation at ${path}: Spotify URI detected.`);
    }
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => scanValueForLeaks(item, `${path}[${index}]`));
    return;
  }

  if (typeof value === 'object') {
    for (const [key, entry] of Object.entries(value)) {
      if (FORBIDDEN_KEY_PATTERN.test(key)) {
        throw new Error(`SummaryPayload privacy violation: forbidden key "${key}" at ${path}.`);
      }
      scanValueForLeaks(entry, `${path}.${key}`);
    }
  }
}

export function assertSummaryPayloadPrivacy(payload: SummaryPayload): void {
  scanValueForLeaks(payload, 'SummaryPayload');

  if (payload.contrast.undergroundTracks.length > DEFAULT_EXTREMES_LIMIT) {
    throw new Error('SummaryPayload privacy violation: undergroundTracks exceeds 5 items.');
  }
  if (payload.contrast.mainstreamTracks.length > DEFAULT_EXTREMES_LIMIT) {
    throw new Error('SummaryPayload privacy violation: mainstreamTracks exceeds 5 items.');
  }
  if (payload.contrast.slowestTracks.length > DEFAULT_EXTREMES_LIMIT) {
    throw new Error('SummaryPayload privacy violation: slowestTracks exceeds 5 items.');
  }
  if (payload.contrast.fastestTracks.length > DEFAULT_EXTREMES_LIMIT) {
    throw new Error('SummaryPayload privacy violation: fastestTracks exceeds 5 items.');
  }
}

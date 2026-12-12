import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseExportifyCsv, type ParsedDataset } from '../../../src/core/parser';
import {
  analyzeLibrary,
  classifyValenceEnergyQuadrant,
  computeDatasetProfile,
  computeNumericSummary,
  formatKeyModeLabel,
} from '../../../src/core/stats';

const FIXTURES_DIR = path.resolve(process.cwd(), 'tests', 'fixtures');
const DEMO_DIR = path.resolve(process.cwd(), 'public', 'demo');

const HEADER = [
  'Track URI',
  'ISRC',
  'Track Name',
  'Album Name',
  'Artist Name(s)',
  'Release Date',
  'Duration (ms)',
  'Popularity',
  'Explicit',
  'Added By',
  'Added At',
  'Genres',
  'Record Label',
  'Danceability',
  'Energy',
  'Key',
  'Loudness',
  'Mode',
  'Speechiness',
  'Acousticness',
  'Instrumentalness',
  'Liveness',
  'Valence',
  'Tempo',
  'Time Signature',
].join(',');

function parseRequired(
  csvText: string,
  name: string,
  role: ParsedDataset['role'],
): ParsedDataset {
  const result = parseExportifyCsv({ csvText, name, role });
  if (!result.ok) {
    throw new Error(`Unexpected parse failure for ${name}: ${result.error.message.en}`);
  }
  return result.dataset;
}

function readFixture(fileName: string): string {
  return fs.readFileSync(path.join(FIXTURES_DIR, fileName), 'utf8');
}

function readDemo(fileName: string): string {
  return fs.readFileSync(path.join(DEMO_DIR, fileName), 'utf8');
}

describe('stats math and quadrant helpers', () => {
  it('computes exact mean, median (odd and even), min, and max', () => {
    expect(computeNumericSummary([])).toBeNull();
    expect(computeNumericSummary([10, 30, 20])).toEqual({
      count: 3,
      mean: 20,
      median: 20,
      min: 10,
      max: 30,
    });
    expect(computeNumericSummary([10, 40, 20, 30])).toEqual({
      count: 4,
      mean: 25,
      median: 25,
      min: 10,
      max: 40,
    });
  });

  it('classifies valence and energy into the four editorial quadrants', () => {
    expect(classifyValenceEnergyQuadrant(0.75, 0.8)).toBe('euphoria');
    expect(classifyValenceEnergyQuadrant(0.25, 0.8)).toBe('tension');
    expect(classifyValenceEnergyQuadrant(0.75, 0.3)).toBe('calm');
    expect(classifyValenceEnergyQuadrant(0.25, 0.3)).toBe('melancholy');
    // Boundary at 0.5 belongs to upper half
    expect(classifyValenceEnergyQuadrant(0.5, 0.5)).toBe('euphoria');
  });
});

describe('computeDatasetProfile', () => {
  it('excludes null audio features without imputing 0 and reports accurate analyzedTracks ratios', () => {
    const csv = [
      HEADER,
      'spotify:track:1,ISRC1,Song A,Album A,Artist 1,2020-01-01,200000,80,true,,2024-01-10T10:00:00Z,"indie,pop",Label,0.8,0.6,0,-4,1,0.05,0.1,0,0.1,0.8,120,4',
      'spotify:track:2,ISRC2,Song B,Album B,Artist 2,2022-05-01,100000,20,false,,2024-02-10T10:00:00Z,,Label,,,,,,,,,,0.2,,4',
      'spotify:track:3,ISRC3,Song C,Album C,Artist 1;Artist 3,1995,300000,0,false,,1970-01-01T00:00:00Z,pop,Label,0.4,0.2,9,-8,0,0.04,0.5,0.2,0.1,0.2,80,3',
    ].join('\n');

    const dataset = parseRequired(csv, 'mixed.csv', 'primary');
    const profile = computeDatasetProfile(dataset);

    expect(profile.totalTracks).toBe(3);
    expect(profile.analyzedTracks).toBe(2);
    expect(profile.partialFeatureTracks).toBe(1);
    expect(profile.untaggedGenresCount).toBe(1);
    expect(profile.untaggedGenresRatio).toBeCloseTo(1 / 3, 5);

    // Danceability has only 2 non-null values (0.8, 0.4) -> mean 0.6 (must NOT impute 0 for Song B)
    expect(profile.features.danceability?.count).toBe(2);
    expect(profile.features.danceability?.mean).toBeCloseTo(0.6, 5);
    expect(profile.features.danceability?.median).toBeCloseTo(0.6, 5);

    // Valence has 3 values (0.8, 0.2, 0.2) -> mean 0.4, median 0.2
    expect(profile.features.valence?.count).toBe(3);
    expect(profile.features.valence?.mean).toBeCloseTo(0.4, 5);
    expect(profile.features.valence?.median).toBeCloseTo(0.2, 5);

    // Popularity keeps 0 faithfully (80, 20, 0)
    expect(profile.features.popularity?.count).toBe(3);
    expect(profile.features.popularity?.mean).toBeCloseTo(100 / 3, 5);
    expect(profile.features.popularity?.median).toBe(20);
    expect(profile.extremes.lowestPopularity[0]).toMatchObject({
      trackName: 'Song C',
      value: 0,
    });
    expect(profile.extremes.highestPopularity[0]).toMatchObject({
      trackName: 'Song A',
      value: 80,
    });

    // Mode only counts the 2 tracks where mode is known (1 major, 1 minor)
    expect(profile.tonality.mode.majorCount).toBe(1);
    expect(profile.tonality.mode.minorCount).toBe(1);
    expect(profile.tonality.mode.unknownCount).toBe(1);
    expect(profile.tonality.mode.majorRatio).toBeCloseTo(0.5, 5);
    expect(profile.tonality.mode.minorRatio).toBeCloseTo(0.5, 5);

    // Timeline excludes 1970 sentinel
    expect(profile.timeline.hasValidTimeline).toBe(true);
    expect(profile.timeline.validAddedAtCount).toBe(2);
    expect(profile.timeline.ignoredSentinel1970Count).toBe(1);
    expect(profile.timeline.byYear).toEqual([{ year: 2024, count: 2 }]);
    expect(profile.timeline.byMonth).toEqual([
      { yearMonth: '2024-01', count: 1 },
      { yearMonth: '2024-02', count: 1 },
    ]);

    // Artists count every artist listed in artists[] (Artist 1 appears twice)
    expect(profile.topArtists[0]).toMatchObject({ name: 'Artist 1', trackCount: 2 });
    // Genres exclude empty genres and count pop twice, indie once
    expect(profile.topGenres[0]).toMatchObject({ name: 'pop', trackCount: 2 });
    expect(profile.topGenres.some((g) => g.name === 'indie')).toBe(true);
  });

  it('excludes Tempo <= 0 spoken interludes from BPM mean/median/extremes while tracking zeroTempoTracksCount', () => {
    const dataset = parseRequired(
      readFixture('exportify-saved-albums-sample.csv'),
      'saved-albums.csv',
      'saved_albums',
    );
    const profile = computeDatasetProfile(dataset);

    expect(profile.zeroTempoTracksCount).toBe(2);
    const positiveTempoCount = dataset.tracks.filter(
      (t) => t.features.tempo !== null && t.features.tempo > 0,
    ).length;
    expect(profile.features.tempo?.count).toBe(positiveTempoCount);
    expect(positiveTempoCount).toBe(64);
    expect(profile.features.tempo?.min).toBeGreaterThan(0);
    expect(profile.extremes.lowestBpm[0]?.value).toBeGreaterThan(0);

    // Saved albums summary preserves grouping across featurings from S-01
    expect(profile.savedAlbumsSummary).not.toBeNull();
    expect(profile.savedAlbumsSummary?.totalAlbums).toBe(4);
    expect(
      profile.savedAlbumsSummary?.topArtistsBySavedAlbums.some(
        (item) => item.artist === 'Alvaro Diaz',
      ),
    ).toBe(true);
  });

  it('marks timeline as empty when dataset only has 1970-01-01 sentinel dates', () => {
    const dataset = parseRequired(
      readFixture('exportify-top-sample.csv'),
      'top-sample.csv',
      'primary',
    );
    const profile = computeDatasetProfile(dataset);

    expect(profile.timeline.hasValidTimeline).toBe(false);
    expect(profile.timeline.byYear).toEqual([]);
    expect(profile.timeline.byMonth).toEqual([]);
    expect(profile.timeline.peakYear).toBeNull();
    expect(profile.timeline.peakMonth).toBeNull();
    expect(profile.timeline.ignoredSentinel1970Count).toBe(12);
  });
});

describe('analyzeLibrary: Global deduplication and cross-dataset comparisons', () => {
  it('returns an explicit error when called with zero datasets', () => {
    const result = analyzeLibrary([]);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('NO_DATASETS');
  });

  it('deduplicates across datasets by Track URI and preserves earliest valid Added At over 1970 sentinels', () => {
    const primaryCsv = [
      HEADER,
      'spotify:track:shared,ISRC1,Shared Hit,Album 1,Artist A,2024-01-01,200000,90,true,,1970-01-01T00:00:00Z,pop,Label,0.8,0.8,0,-5,1,0.05,0.1,0,0.1,0.8,125,4',
      'spotify:track:p-only,ISRC2,Primary Only,Album 2,Artist B,2025-01-01,180000,40,false,,1970-01-01T00:00:00Z,indie,Label,0.6,0.7,2,-6,0,0.04,0.2,0,0.1,0.6,110,4',
    ].join('\n');

    const likedCsv = [
      HEADER,
      'spotify:track:shared,ISRC1,Shared Hit,Album 1,Artist A,2024-01-01,200000,90,true,,2024-06-15T12:00:00Z,pop,Label,0.8,0.8,0,-5,1,0.05,0.1,0,0.1,0.8,125,4',
      'spotify:track:l-only-1,ISRC3,Old Gem,Album 3,Artist C,2010-01-01,240000,30,false,,2021-03-01T12:00:00Z,rock,Label,0.4,0.4,5,-9,0,0.03,0.6,0.1,0.1,0.2,90,4',
      'spotify:track:l-only-2,ISRC4,Older Gem,Album 4,Artist C,2000-01-01,220000,20,false,,2021-03-20T12:00:00Z,rock,Label,0.4,0.4,5,-9,0,0.03,0.6,0.1,0.1,0.2,90,4',
    ].join('\n');

    const albumsCsv = [
      HEADER,
      'spotify:track:shared,ISRC1,Shared Hit,Album 1,Artist A,2024-01-01,200000,90,true,,2025-01-01T12:00:00Z,pop,Label,0.8,0.8,0,-5,1,0.05,0.1,0,0.1,0.8,125,4',
      'spotify:track:a-only,ISRC5,Album Cut,Album 1,Artist A;Artist D,2024-01-01,210000,50,false,,2025-01-01T12:00:00Z,pop,Label,0.7,0.7,0,-5,1,0.04,0.1,0,0.1,0.7,120,4',
    ].join('\n');

    const primary = parseRequired(primaryCsv, 'top.csv', 'primary');
    const liked = parseRequired(likedCsv, 'liked.csv', 'liked_songs');
    const albums = parseRequired(albumsCsv, 'albums.csv', 'saved_albums');

    const res = analyzeLibrary([primary, liked, albums]);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const { global, crossings } = res.analysis;

    // 2 + 3 + 2 raw parsed = 7, unique URIs = 5 (shared appears 3 times -> 2 cross-dataset dupes)
    expect(global.totalTracks).toBe(5);
    expect(res.analysis.deduplication.totalInputTracks).toBe(7);
    expect(res.analysis.deduplication.crossDatasetDuplicatesRemoved).toBe(2);

    // Earliest valid Added At for `shared` (2024-06 from liked, ignoring 1970 from primary and later 2025 from albums)
    expect(global.timeline.validAddedAtCount).toBe(4);
    expect(global.timeline.byMonth).toContainEqual({ yearMonth: '2024-06', count: 1 });
    expect(global.timeline.peakMonth).toEqual({ yearMonth: '2021-03', count: 2 });
    expect(global.savedAlbumsSummary?.totalAlbums).toBe(1);

    // Crossings: 1 of 2 primary tracks is in liked (50%) and in saved albums (50%)
    expect(crossings.evolutionMode).toBe('cross_dataset');
    expect(crossings.primaryInLikedSongs?.overlapCount).toBe(1);
    expect(crossings.primaryInLikedSongs?.overlapRatioOfPrimary).toBeCloseTo(0.5, 5);
    expect(crossings.primaryInSavedAlbums?.overlapCount).toBe(1);
    expect(crossings.primaryInSavedAlbums?.overlapRatioOfPrimary).toBeCloseTo(0.5, 5);

    // Deltas (primary - liked):
    // primary release years: [2024, 2025] -> median 2024.5; liked: [2000, 2010, 2024] -> median 2010 -> delta +14.5
    expect(crossings.primaryVsLikedDeltas?.releaseYearMedianDelta).toBeCloseTo(14.5, 5);
    // primary valence: [0.8, 0.6] -> mean 0.7; liked: [0.8, 0.2, 0.2] -> mean 0.4 -> delta +0.3
    expect(crossings.primaryVsLikedDeltas?.valenceMeanDelta).toBeCloseTo(0.3, 5);
    // primary explicit: 1/2 = 0.5; liked: 1/3 -> delta +1/6
    expect(crossings.primaryVsLikedDeltas?.explicitRatioDelta).toBeCloseTo(0.5 - 1 / 3, 5);

    // Genre shifts: rock dropped from liked (2/3) to primary (0), indie rose from 0 to 1/2
    expect(
      crossings.primaryVsLikedDeltas?.genreShifts.rising.some((g) => g.genre === 'indie'),
    ).toBe(true);
    expect(
      crossings.primaryVsLikedDeltas?.genreShifts.fading.some((g) => g.genre === 'rock'),
    ).toBe(true);
  });

  it('uses single_dataset_decades fallback when only 1 CSV exists without Liked Songs', () => {
    const csv = [
      HEADER,
      'spotify:track:1,ISRC1,Eighties Cut,Album A,Artist A,1985-03-01,200000,70,false,,2024-01-01T00:00:00Z,synthpop,Label,0.7,0.8,0,-6,1,0.04,0.1,0,0.1,0.8,118,4',
      'spotify:track:2,ISRC2,Modern Cut,Album B,Artist B,2024-06-01,180000,85,true,,2024-02-01T00:00:00Z,trap,Label,0.8,0.6,7,-5,0,0.12,0.2,0,0.1,0.4,140,4',
    ].join('\n');

    const primary = parseRequired(csv, 'single.csv', 'primary');
    const res = analyzeLibrary([primary]);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.analysis.crossings.evolutionMode).toBe('single_dataset_decades');
    expect(res.analysis.crossings.primaryInLikedSongs).toBeNull();
    expect(res.analysis.crossings.primaryVsLikedDeltas).toBeNull();
    expect(res.analysis.primary?.decades.map((d) => d.decade)).toEqual([1980, 2020]);
  });

  it('analyzes the full public/demo pack accurately', () => {
    const top = parseRequired(readDemo('demo-top-tracks.csv'), 'demo-top-tracks.csv', 'primary');
    const liked = parseRequired(
      readDemo('demo-liked-songs.csv'),
      'demo-liked-songs.csv',
      'liked_songs',
    );
    const albums = parseRequired(
      readDemo('demo-saved-albums.csv'),
      'demo-saved-albums.csv',
      'saved_albums',
    );

    const res = analyzeLibrary([top, liked, albums]);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const { global, primary, likedSongs, savedAlbums, crossings } = res.analysis;
    expect(primary?.totalTracks).toBe(98);
    expect(likedSongs?.totalTracks).toBe(480);
    expect(savedAlbums?.totalTracks).toBe(337);
    expect(savedAlbums?.savedAlbumsSummary?.totalAlbums).toBe(25);
    expect(global.totalTracks).toBe(772);
    expect(global.zeroTempoTracksCount).toBe(3);
    expect(global.timeline.hasValidTimeline).toBe(true);
    expect(primary?.timeline.hasValidTimeline).toBe(false);
    expect(crossings.evolutionMode).toBe('cross_dataset');
    expect(crossings.primaryInLikedSongs?.overlapCount).toBeGreaterThan(0);
    expect(crossings.primaryInSavedAlbums?.overlapCount).toBeGreaterThan(0);
  });

  it('tracks partial audio feature coverage accurately on real liked edge-case fixture and extra playlists', () => {
    const likedEdge = parseRequired(
      readFixture('exportify-liked-edge-cases.csv'),
      'liked-edge.csv',
      'liked_songs',
    );
    const topSample = parseRequired(readFixture('exportify-top-sample.csv'), 'top.csv', 'primary');
    const extraSample = parseRequired(
      readFixture('exportify-top-sample.csv'),
      'extra.csv',
      'extra_playlist',
    );

    const res = analyzeLibrary([topSample, likedEdge, extraSample]);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.analysis.likedSongs?.totalTracks).toBe(22);
    expect(res.analysis.likedSongs?.analyzedTracks).toBe(19);
    expect(res.analysis.likedSongs?.partialFeatureTracks).toBe(3);
    expect(res.analysis.likedSongs?.features.danceability?.count).toBe(19);
    expect(res.analysis.extraPlaylists.length).toBe(1);
    expect(formatKeyModeLabel(0, 1, 'es')).toBe('Do mayor');
    expect(formatKeyModeLabel(9, 0, 'en')).toBe('A Minor');
  });
});

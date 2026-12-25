import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildExplorerDatasetRows,
  computeQuadrantDensityGrid,
  countActiveExplorerFilters,
  createDefaultExplorerFilters,
  extractExplorerFacets,
  extractStratifiedQuadrantPoints,
  filterExplorerRows,
  queryExplorer,
  sortExplorerRows,
} from '../../../src/core/explorer';
import { parseExportifyCsv, type ParsedDataset } from '../../../src/core/parser';
import { analyzeLibrary } from '../../../src/core/stats';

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

function createFixtureAnalysis() {
  const topCsv = [
    HEADER,
    // Shared with liked_songs: Latin trap with Spanish accents, high energy, high valence (euphoria), Key 9 Minor, 128 BPM, -4.5 dB, pop 88
    'spotify:track:1,I1,Canción Nocturna,Álbum Uno,Álvaro Díaz;Feid,2024-03-15,195000,88,true,,1970-01-01T00:00:00Z,"latin trap, urbano latino",Universal,0.78,0.82,9,-4.5,0,0.09,0.12,0.0,0.14,0.72,128.4,4',
    // Underground acoustic ballad: low energy, low valence (melancholy), Key 0 Major, 74 BPM, -14.8 dB, pop 14, untagged genres
    'spotify:track:2,I2,Quiet Tape,Basement Sessions,"Tyler, The Creator",2017-07-21,245000,14,false,,1970-01-01T00:00:00Z,,Indie Press,0.42,0.28,0,-14.8,1,0.04,0.84,0.25,0.09,0.22,74.2,3',
    // Skit with tempo 0 & missing loudness/popularity to test null-safe sorting & filtering
    'spotify:track:3,I3,Interlude Zero,Basement Sessions,"Tyler, The Creator",2017-07-21,42000,,false,,1970-01-01T00:00:00Z,,Indie Press,0.3,0.2,2,,0,0.88,0.6,0.0,0.3,0.35,0,4',
  ].join('\n');

  const likedCsv = [
    HEADER,
    // Duplicate URI of track:1 to test cross-dataset membership preservation
    'spotify:track:1,I1,Canción Nocturna,Álbum Uno,Álvaro Díaz;Feid,2024-03-15,195000,88,true,,2024-04-01T12:00:00Z,"latin trap, urbano latino",Universal,0.78,0.82,9,-4.5,0,0.09,0.12,0.0,0.14,0.72,128.4,4',
    // 1990s high tension track: high energy, low valence (tension), Key 4 Minor, 144 BPM, -6.2 dB, pop 61
    'spotify:track:4,I4,Static Pulse,Midnight Wire,Portishead,1994-08-22,260000,61,false,,2022-11-10T09:00:00Z,"trip hop, electronic",Go! Beat,0.55,0.76,4,-6.2,0,0.05,0.18,0.42,0.12,0.24,144.0,4',
    // Calm 1980s track: low energy, high valence (calm), Key 7 Major, 98 BPM, -11.2 dB, pop 45
    'spotify:track:5,I5,Sunlit Drift,Horizon,Sade,1984-07-16,220000,45,false,,2021-05-03T18:00:00Z,"soul, quiet storm",Epic,0.68,0.34,7,-11.2,1,0.03,0.52,0.08,0.10,0.78,98.0,4',
  ].join('\n');

  const top = parseRequired(topCsv, 'Top 2024.csv', 'primary');
  const liked = parseRequired(likedCsv, 'Liked_Songs.csv', 'liked_songs');
  const result = analyzeLibrary([top, liked]);
  if (!result.ok) {
    throw new Error('Failed to build fixture analysis');
  }
  return { analysis: result.analysis, top, liked };
}

describe('Explorer pure core engine', () => {
  it('builds deduplicated global rows with full cross-dataset membership metadata', () => {
    const { analysis, top, liked } = createFixtureAnalysis();

    const globalRows = buildExplorerDatasetRows(analysis, 'global');
    expect(globalRows).toHaveLength(5);

    const sharedRow = globalRows.find((row) => row.track.trackUri === 'spotify:track:1');
    expect(sharedRow?.datasetIds).toEqual([top.id, liked.id]);
    expect(sharedRow?.datasetRoles).toEqual(['primary', 'liked_songs']);
    expect(sharedRow?.datasetNames).toEqual(['Top 2024.csv', 'Liked_Songs.csv']);

    const topOnlyRows = buildExplorerDatasetRows(analysis, top.id);
    expect(topOnlyRows).toHaveLength(3);
    const sharedInTop = topOnlyRows.find((row) => row.track.trackUri === 'spotify:track:1');
    // Still knows it also exists in Liked Songs
    expect(sharedInTop?.datasetRoles).toEqual(['primary', 'liked_songs']);
  });

  it('extracts sorted facets (artists, genres, decades, numeric bounds) from scope rows', () => {
    const { analysis } = createFixtureAnalysis();
    const rows = buildExplorerDatasetRows(analysis, 'global');
    const facets = extractExplorerFacets(rows);

    expect(facets.artists[0]).toEqual({ name: 'Tyler, The Creator', count: 2 });
    expect(facets.artists.map((a) => a.name)).toContain('Feid');
    expect(facets.genres.map((g) => g.name)).toContain('latin trap');
    expect(facets.decades).toEqual([
      { decade: 1980, label: '1980s', count: 1 },
      { decade: 1990, label: '1990s', count: 1 },
      { decade: 2010, label: '2010s', count: 2 },
      { decade: 2020, label: '2020s', count: 1 },
    ]);
    expect(facets.bpmBounds).toEqual({ min: 74, max: 144 });
    expect(facets.popularityBounds).toEqual({ min: 14, max: 88 });
  });

  it('matches diacritic-insensitive search queries and combined facet filters', () => {
    const { analysis } = createFixtureAnalysis();
    const rows = buildExplorerDatasetRows(analysis, 'global');

    // Diacritic-insensitive search across track name, artist, album, genre, and label
    const byAccentlessTrack = filterExplorerRows(rows, {
      ...createDefaultExplorerFilters(),
      searchQuery: 'cancion alvaro',
    });
    expect(byAccentlessTrack.map((r) => r.track.trackUri)).toEqual(['spotify:track:1']);

    const byLabel = filterExplorerRows(rows, {
      ...createDefaultExplorerFilters(),
      searchQuery: 'go! beat',
    });
    expect(byLabel.map((r) => r.track.trackUri)).toEqual(['spotify:track:4']);

    // Artist filter matches featured artists too
    const byFeatured = filterExplorerRows(rows, {
      ...createDefaultExplorerFilters(),
      artist: 'Feid',
    });
    expect(byFeatured.map((r) => r.track.trackUri)).toEqual(['spotify:track:1']);

    // Decade + Quadrant + Key + Mode filters
    const byDecade = filterExplorerRows(rows, {
      ...createDefaultExplorerFilters(),
      decade: 2010,
    });
    expect(byDecade.map((r) => r.track.trackUri)).toEqual(['spotify:track:2', 'spotify:track:3']);

    const byQuadrant = filterExplorerRows(rows, {
      ...createDefaultExplorerFilters(),
      quadrant: 'tension',
    });
    expect(byQuadrant.map((r) => r.track.trackUri)).toEqual(['spotify:track:4']);

    const byKeyAndMode = filterExplorerRows(rows, {
      ...createDefaultExplorerFilters(),
      pitchClass: 7,
      mode: 1,
    });
    expect(byKeyAndMode.map((r) => r.track.trackUri)).toEqual(['spotify:track:5']);

    // BPM bounds exclude 0-BPM skits and match histogram integer edges accurately for fractional tempos
    const byBpm = filterExplorerRows(rows, {
      ...createDefaultExplorerFilters(),
      bpmMin: 90,
      bpmMax: 135,
    });
    expect(byBpm.map((r) => r.track.trackUri)).toEqual(['spotify:track:1', 'spotify:track:5']);

    const fractionalCsv = [
      HEADER,
      'spotify:track:f1,IF1,Under80,A,Art,2024,180000,50,false,,2024-01-01T00:00:00Z,pop,L,0.5,0.5,0,-6,1,0.04,0.2,0,0.1,0.5,79.462,4',
      'spotify:track:f2,IF2,At80,A,Art,2024,180000,50,false,,2024-01-01T00:00:00Z,pop,L,0.5,0.5,0,-6,1,0.04,0.2,0,0.1,0.5,80.0,4',
      'spotify:track:f3,IF3,TopOf99,A,Art,2024,180000,50,false,,2024-01-01T00:00:00Z,pop,L,0.5,0.5,0,-6,1,0.04,0.2,0,0.1,0.5,99.914,4',
      'spotify:track:f4,IF4,At100,A,Art,2024,180000,50,false,,2024-01-01T00:00:00Z,pop,L,0.5,0.5,0,-6,1,0.04,0.2,0,0.1,0.5,100.0,4',
    ].join('\n');
    const fracDataset = parseRequired(fractionalCsv, 'frac.csv', 'primary');
    const fracAnalysis = analyzeLibrary([fracDataset]);
    expect(fracAnalysis.ok).toBe(true);
    if (fracAnalysis.ok) {
      const fracRows = buildExplorerDatasetRows(fracAnalysis.analysis, 'global');
      const under80 = filterExplorerRows(fracRows, {
        ...createDefaultExplorerFilters(),
        bpmMin: null,
        bpmMax: 79,
      });
      expect(under80.map((r) => r.track.trackUri)).toEqual(['spotify:track:f1']);

      const band80to99 = filterExplorerRows(fracRows, {
        ...createDefaultExplorerFilters(),
        bpmMin: 80,
        bpmMax: 99,
      });
      expect(band80to99.map((r) => r.track.trackUri)).toEqual([
        'spotify:track:f2',
        'spotify:track:f3',
      ]);
    }

    // Popularity bounds exclude tracks with null popularity
    const byPop = filterExplorerRows(rows, {
      ...createDefaultExplorerFilters(),
      popularityMin: 0,
      popularityMax: 50,
    });
    expect(byPop.map((r) => r.track.trackUri)).toEqual(['spotify:track:2', 'spotify:track:5']);

    // Explicit-only filter
    const byExplicit = filterExplorerRows(rows, {
      ...createDefaultExplorerFilters(),
      explicitOnly: true,
    });
    expect(byExplicit.map((r) => r.track.trackUri)).toEqual(['spotify:track:1']);
  });

  it('sorts rows cleanly while always keeping null and zero-tempo values last', () => {
    const { analysis } = createFixtureAnalysis();
    const rows = buildExplorerDatasetRows(analysis, 'global');

    const tempoAsc = sortExplorerRows(rows, 'tempo', 'asc');
    expect(tempoAsc.map((r) => r.track.trackUri)).toEqual([
      'spotify:track:2', // 74.2
      'spotify:track:5', // 98.0
      'spotify:track:1', // 128.4
      'spotify:track:4', // 144.0
      'spotify:track:3', // 0 -> treated as null -> always last
    ]);

    const tempoDesc = sortExplorerRows(rows, 'tempo', 'desc');
    expect(tempoDesc.map((r) => r.track.trackUri)).toEqual([
      'spotify:track:4', // 144.0
      'spotify:track:1', // 128.4
      'spotify:track:5', // 98.0
      'spotify:track:2', // 74.2
      'spotify:track:3', // 0 -> still last!
    ]);

    const popAsc = sortExplorerRows(rows, 'popularity', 'asc');
    expect(popAsc[popAsc.length - 1]?.track.trackUri).toBe('spotify:track:3');

    const popDesc = sortExplorerRows(rows, 'popularity', 'desc');
    expect(popDesc[0]?.track.trackUri).toBe('spotify:track:1');
    expect(popDesc[popDesc.length - 1]?.track.trackUri).toBe('spotify:track:3');
  });

  it('recomputes reactive cross-filtered stats, distributions, and bilingual base capsules in queryExplorer', () => {
    const { analysis } = createFixtureAnalysis();

    const fullResult = queryExplorer(
      analysis,
      createDefaultExplorerFilters('global'),
      { field: 'popularity', direction: 'desc' },
    );

    expect(fullResult.totalInScope).toBe(5);
    expect(fullResult.filteredRows).toHaveLength(5);
    expect(fullResult.hasActiveFilters).toBe(false);
    expect(fullResult.activeFilterCount).toBe(0);
    expect(fullResult.filteredProfile.totalTracks).toBe(5);
    expect(fullResult.quadrantPlot.totalClassified).toBe(5);
    expect(fullResult.bpmDistribution.reduce((s, b) => s + b.count, 0)).toBe(4);
    expect(fullResult.loudnessDistribution.reduce((s, b) => s + b.count, 0)).toBe(4);
    expect(fullResult.baseCapsules.quadrant.es.length).toBeGreaterThan(10);
    expect(fullResult.baseCapsules.tonality.en.length).toBeGreaterThan(10);
    expect(fullResult.baseCapsules.tempoAndLoudness.es.length).toBeGreaterThan(10);
    expect(fullResult.baseCapsules.popularityAndRankings.en.length).toBeGreaterThan(10);

    // Filtered subset: only minor mode tracks (track:1, track:3, track:4)
    const minorFilters = {
      ...createDefaultExplorerFilters('global'),
      mode: 0 as const,
      genre: 'trip hop',
    };
    expect(countActiveExplorerFilters(minorFilters)).toBe(2);

    const filteredResult = queryExplorer(analysis, minorFilters, {
      field: 'trackName',
      direction: 'asc',
    });

    expect(filteredResult.hasActiveFilters).toBe(true);
    expect(filteredResult.activeFilterCount).toBe(2);
    expect(filteredResult.filteredRows.map((r) => r.track.trackUri)).toEqual(['spotify:track:4']);
    expect(filteredResult.filteredProfile.totalTracks).toBe(1);
    expect(filteredResult.filteredProfile.quadrants.dominantQuadrant).toBe('tension');
    expect(filteredResult.filteredProfile.topArtists[0]?.name).toBe('Portishead');

    // Quadrant zoom must keep quadrantAnchorMean anchored to pre-quadrant filters (not recalculated inside zoomed quadrant)
    const zoomedCalm = queryExplorer(
      analysis,
      { ...createDefaultExplorerFilters('global'), quadrant: 'calm' },
      { field: 'popularity', direction: 'desc' },
    );
    expect(zoomedCalm.quadrantAnchorMean.valence).toBeCloseTo(
      fullResult.filteredProfile.features.valence!.mean,
      5,
    );
    expect(zoomedCalm.quadrantAnchorMean.energy).toBeCloseTo(
      fullResult.filteredProfile.features.energy!.mean,
      5,
    );
    // Anchor mean does NOT equal Calm-only mean
    expect(zoomedCalm.quadrantAnchorMean.valence).not.toBeCloseTo(
      zoomedCalm.filteredProfile.features.valence!.mean,
      2,
    );

    // Empty filter match produces safe non-throwing profile and fallback capsules
    const emptyResult = queryExplorer(
      analysis,
      { ...createDefaultExplorerFilters('global'), searchQuery: 'no-such-track-xyz' },
      { field: 'trackName', direction: 'asc' },
    );
    expect(emptyResult.filteredRows).toHaveLength(0);
    expect(emptyResult.filteredProfile.totalTracks).toBe(0);
    expect(emptyResult.baseCapsules.quadrant.es.length).toBeGreaterThan(5);
    expect(emptyResult.baseCapsules.quadrant.en.length).toBeGreaterThan(5);
  });

  it('computes 10x10 quadrant density grids and stratified point caps accurately', () => {
    const denseRows = [HEADER];
    // 140 tracks: 100 in tension, 20 in euphoria, 15 in melancholy, 5 in calm
    for (let i = 0; i < 140; i++) {
      const valence = i < 100 ? 0.25 : i < 120 ? 0.82 : i < 135 ? 0.18 : 0.78;
      const energy = i < 100 ? 0.82 : i < 120 ? 0.85 : i < 135 ? 0.22 : 0.28;
      const artist = i < 60 ? 'Heavy Tension Artist' : i < 100 ? 'Second Artist' : `Artist ${i % 10}`;
      denseRows.push(
        `spotify:track:d${i},I${i},Song ${i},Alb ${i % 5},${artist},2024,180000,${40 + (i % 50)},false,,2024-01-01T00:00:00Z,pop,Label,0.6,${energy},0,-6,1,0.04,0.2,0,0.1,${valence},120,4`,
      );
    }

    const dataset = parseRequired(denseRows.join('\n'), 'dense.csv', 'primary');

    // 1. Density grid covers 100% of tracks inside bounds
    const fullDensity = computeQuadrantDensityGrid(dataset.tracks, { gridSize: 10 });
    expect(fullDensity.totalInBounds).toBe(140);
    expect(fullDensity.maxCellCount).toBe(100);
    expect(fullDensity.cells.reduce((s, c) => s + c.count, 0)).toBe(140);

    // Zoomed tension bounds [0..0.5] x [0.5..1] capture only the 100 tension tracks
    const zoomedDensity = computeQuadrantDensityGrid(dataset.tracks, {
      gridSize: 10,
      xMin: 0,
      xMax: 0.5,
      yMin: 0.5,
      yMax: 1,
    });
    expect(zoomedDensity.totalInBounds).toBe(100);

    // 2. Stratified sampling caps at 100 while preserving representation in every non-empty quadrant
    const stratified = extractStratifiedQuadrantPoints(dataset.tracks, 100);
    expect(stratified.totalClassified).toBe(140);
    expect(stratified.isSampled).toBe(true);
    expect(stratified.points.length).toBeLessThanOrEqual(100);
    expect(stratified.points.length).toBeGreaterThanOrEqual(95);
    expect(stratified.points.some((p) => p.quadrant === 'calm')).toBe(true);
    expect(stratified.points.some((p) => p.quadrant === 'euphoria')).toBe(true);
    expect(stratified.points.some((p) => p.quadrant === 'melancholy')).toBe(true);
    expect(stratified.points.some((p) => p.quadrant === 'tension')).toBe(true);
  });

  it('maintains pure TypeScript architecture boundary in src/core/explorer', () => {
    const explorerDir = path.resolve(process.cwd(), 'src', 'core', 'explorer');
    const files = fs.readdirSync(explorerDir).filter((file) => file.endsWith('.ts'));
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const content = fs.readFileSync(path.join(explorerDir, file), 'utf8');
      expect(content).not.toMatch(/from\s+['"]react['"]/);
      expect(content).not.toMatch(/\b(window|document|localStorage|sessionStorage|fetch)\b/);
    }
  });
});

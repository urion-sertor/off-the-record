import { describe, expect, it } from 'vitest';
import type { AiContradictionSpectrum } from '../../../src/core/ai';
import {
  buildAlbumDetailInScope,
  buildAlbumKey,
  buildExplorerAlbums,
  buildExplorerDatasetRows,
  computeQuadrantArtistBubbles,
  createDefaultExplorerFilters,
  filterExplorerAlbums,
  queryExplorer,
  resolveInsightExplorerPreset,
  resolveSpectrumExplorerPreset,
  sortExplorerAlbums,
} from '../../../src/core/explorer';
import { parseExportifyCsv, type ParsedDataset } from '../../../src/core/parser';
import { analyzeLibrary } from '../../../src/core/stats';
import { OFF_THE_RECORD_STORY, resolveStoryAnalysis } from '../../../src/core/stories';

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

function createMultiDatasetFixture() {
  // Primary (Top): 1 track from saved album "Midnight LP", 1 collab-first track from "Basement Sessions", 1 standalone single
  const topCsv = [
    HEADER,
    // Saved album track 1 (also in saved_albums)
    'spotify:track:m1,I1,Opening Cut,Midnight LP,Portishead,1994-08-22,240000,72,false,,1970-01-01T00:00:00Z,"trip hop, electronic",Go! Beat,0.58,0.74,9,-6.0,0,0.05,0.20,0.30,0.12,0.22,120.0,4',
    // Collab-first track on a 3-track non-saved album by "Tyler, The Creator"
    'spotify:track:t1,I2,Guest Intro,Basement Sessions,"Feid;Tyler, The Creator",2019-05-17,200000,84,true,,1970-01-01T00:00:00Z,"hip hop, alternative",Columbia,0.75,0.80,0,-5.0,1,0.12,0.15,0.01,0.11,0.76,128.0,4',
    // Underground track with empty albumName (must not create blank album row)
    'spotify:track:u1,I3,Ghost Demo,,Burial,2007-11-05,280000,12,false,,1970-01-01T00:00:00Z,"uk garage, dubstep",Hyperdub,0.50,0.62,2,-9.5,0,0.06,0.35,0.70,0.10,0.16,136.0,4',
  ].join('\n');

  // Liked Songs: 2 more tracks from "Basement Sessions" (primary artist Tyler, The Creator) + 1 calm Sade track
  const likedCsv = [
    HEADER,
    'spotify:track:t2,I4,Velvet Hook,Basement Sessions,"Tyler, The Creator",2019-05-17,210000,66,true,,2022-02-14T10:00:00Z,"hip hop, neo soul",Columbia,0.72,0.68,0,-6.0,1,0.10,0.24,0.02,0.15,0.64,104.0,4',
    // Skit with tempo 0 & missing popularity to test null-safe album means
    'spotify:track:t3,I5,Studio Skit,Basement Sessions,"Tyler, The Creator",2019-05-17,45000,,false,,2022-02-14T10:05:00Z,,Columbia,0.30,0.20,9,-14.0,0,0.85,0.65,0.0,0.25,0.30,0,4',
    'spotify:track:s1,I6,Quiet Drift,Love Deluxe,Sade,1992-10-26,250000,55,false,,2021-06-01T12:00:00Z,"soul, quiet storm",Epic,0.68,0.30,7,-11.0,1,0.03,0.58,0.08,0.09,0.74,94.0,4',
  ].join('\n');

  // Saved Albums: 3 full tracks of "Midnight LP" (m1 overlaps with Top, m2 and m3 only here)
  const savedAlbumsCsv = [
    HEADER,
    'spotify:track:m1,I1,Opening Cut,Midnight LP,Portishead,1994-08-22,240000,72,false,,2020-09-01T10:00:00Z,"trip hop, electronic",Go! Beat,0.58,0.74,9,-6.0,0,0.05,0.20,0.30,0.12,0.22,120.0,4',
    'spotify:track:m2,I7,Roads Fade,Midnight LP,Portishead,1994-08-22,260000,60,false,,2020-09-01T10:00:00Z,"trip hop",Go! Beat,0.46,0.58,9,-8.0,0,0.04,0.40,0.45,0.11,0.18,96.0,4',
    'spotify:track:m3,I8,Glory Outro,Midnight LP,"Portishead;Beth Gibbons",1994-08-22,220000,64,false,,2020-09-01T10:00:00Z,"trip hop",Go! Beat,0.52,0.66,4,-7.0,0,0.05,0.25,0.20,0.14,0.26,114.0,4',
  ].join('\n');

  const top = parseRequired(topCsv, 'Top 2024.csv', 'primary');
  const liked = parseRequired(likedCsv, 'Liked_Songs.csv', 'liked_songs');
  const albums = parseRequired(savedAlbumsCsv, 'Saved_Albums.csv', 'saved_albums');

  const result = analyzeLibrary([top, liked, albums]);
  if (!result.ok) {
    throw new Error('Failed to build multi-dataset fixture');
  }
  return { analysis: result.analysis, top, liked, albums };
}

describe('Explorer Albums pure core (S-05b)', () => {
  it('aggregates albums across all CSVs with accurate saved status, primary artist, and acoustic DNA', () => {
    const { analysis } = createMultiDatasetFixture();
    const rows = buildExplorerDatasetRows(analysis, 'global');
    const savedAlbumKeys = new Set(analysis.globalSavedAlbums.map((a) => a.key));
    const savedByKey = new Map(analysis.globalSavedAlbums.map((a) => [a.key, a]));

    const albums = buildExplorerAlbums(rows, savedAlbumKeys, savedByKey);

    // 3 named albums (Midnight LP, Basement Sessions, Love Deluxe); empty albumName skipped
    expect(albums).toHaveLength(3);
    expect(albums.some((a) => a.albumName === '')).toBe(false);

    const midnightKey = buildAlbumKey('Midnight LP', '1994-08-22');
    const midnight = albums.find((a) => a.key === midnightKey);
    expect(midnight).toBeDefined();
    expect(midnight?.isSavedAlbum).toBe(true);
    expect(midnight?.primaryArtist).toBe('Portishead');
    expect(midnight?.artists).toContain('Beth Gibbons');
    expect(midnight?.trackCount).toBe(3);
    expect(midnight?.totalDurationMs).toBe(720000);
    expect(midnight?.releaseYear).toBe(1994);
    expect(midnight?.recordLabel).toBe('Go! Beat');
    expect(midnight?.datasetRoles).toEqual(['primary', 'saved_albums']);
    expect(midnight?.means.tempo).toBeCloseTo((120 + 96 + 114) / 3, 4);
    expect(midnight?.means.loudness).toBeCloseTo(-7.0, 4);
    expect(midnight?.means.popularity).toBeCloseTo((72 + 60 + 64) / 3, 4);
    expect(midnight?.dominantQuadrant).toBe('tension');
    expect(midnight?.dominantKeyMode?.pitchClass).toBe(9);
    expect(midnight?.dominantKeyMode?.mode).toBe(0);
    expect(midnight?.minorRatio).toBe(1);
    expect(midnight?.genres[0]).toBe('trip hop');

    // Non-saved 3-track album where track 1 had a guest listed first: majority primary artist wins
    const basement = albums.find((a) => a.albumName === 'Basement Sessions');
    expect(basement).toBeDefined();
    expect(basement?.isSavedAlbum).toBe(false);
    expect(basement?.primaryArtist).toBe('Tyler, The Creator');
    expect(basement?.trackCount).toBe(3);
    // Tempo ignores 0-BPM skit (only 128 and 104 count)
    expect(basement?.means.tempo).toBeCloseTo((128 + 104) / 2, 4);
    // Popularity ignores null skit (only 84 and 66 count)
    expect(basement?.means.popularity).toBeCloseTo((84 + 66) / 2, 4);
    expect(basement?.explicitRatio).toBeCloseTo(2 / 3, 4);
  });

  it('filters albums cleanly by all / multi (>=3 tracks) / saved and sorts null-safely', () => {
    const { analysis } = createMultiDatasetFixture();
    const result = queryExplorer(
      analysis,
      createDefaultExplorerFilters('global'),
      { field: 'popularity', direction: 'desc' },
    );

    expect(result.albumCounts).toEqual({ all: 3, multi: 2, saved: 1 });
    expect(filterExplorerAlbums(result.albums, 'all')).toHaveLength(3);
    expect(filterExplorerAlbums(result.albums, 'multi').map((a) => a.albumName).sort()).toEqual([
      'Basement Sessions',
      'Midnight LP',
    ]);
    expect(filterExplorerAlbums(result.albums, 'saved').map((a) => a.albumName)).toEqual([
      'Midnight LP',
    ]);

    const byYearAsc = sortExplorerAlbums(result.albums, 'releaseYear', 'asc');
    expect(byYearAsc.map((a) => a.releaseYear)).toEqual([1992, 1994, 2019]);

    const byPopDesc = sortExplorerAlbums(result.albums, 'meanPopularity', 'desc');
    expect(byPopDesc[0]?.albumName).toBe('Basement Sessions'); // 75
    expect(byPopDesc[1]?.albumName).toBe('Midnight LP'); // 65.33
    expect(byPopDesc[2]?.albumName).toBe('Love Deluxe'); // 55
  });

  it('builds complete scope album detail for drawer while flagging tracks matching active filters', () => {
    const { analysis } = createMultiDatasetFixture();
    const scopeRows = buildExplorerDatasetRows(analysis, 'global');

    // Simulate active filter BPM >= 120 (only 1 track of Basement Sessions matches: t1 at 128 BPM)
    const filtered = queryExplorer(
      analysis,
      { ...createDefaultExplorerFilters('global'), bpmMin: 120 },
      { field: 'popularity', direction: 'desc' },
    );
    const matchingUris = new Set(filtered.filteredRows.map((r) => r.track.trackUri));
    const savedAlbumKeys = new Set(analysis.globalSavedAlbums.map((a) => a.key));
    const savedByKey = new Map(analysis.globalSavedAlbums.map((a) => [a.key, a]));

    const basementKey = buildAlbumKey('Basement Sessions', '2019-05-17');
    const detail = buildAlbumDetailInScope(
      basementKey,
      scopeRows,
      matchingUris,
      savedAlbumKeys,
      savedByKey,
    );

    expect(detail).not.toBeNull();
    // Drawer shows ALL 3 tracks from the scope, not just the 1 filtered track
    expect(detail?.trackCount).toBe(3);
    expect(detail?.tracks).toHaveLength(3);
    expect(detail?.matchingTrackCount).toBe(1);
    expect(detail?.tracks.filter((t) => t.matchesActiveFilters).map((t) => t.row.track.trackUri)).toEqual([
      'spotify:track:t1',
    ]);
    // Acoustic DNA reflects the full album in scope
    expect(detail?.means.tempo).toBeCloseTo(116, 4);
  });
});

describe('Explorer Quadrant Artist Bubbles pure core (S-05b)', () => {
  it('computes mean acoustic centroids per artist, caps accurately, and filters zoomed quadrants by true centroid', () => {
    const rows = [HEADER];
    // Artist Alpha: 2 tension tracks (v=0.2, e=0.8) + 1 euphoria track (v=0.7, e=0.8) -> true centroid v=0.367, e=0.8 (tension!)
    rows.push(
      'spotify:track:a1,I1,A1,AlbA,Artist Alpha,2024,180000,80,false,,2024-01-01T00:00:00Z,rock,L,0.5,0.80,0,-5,0,0.05,0.1,0,0.1,0.20,130,4',
    );
    rows.push(
      'spotify:track:a2,I2,A2,AlbA,Artist Alpha,2024,180000,60,false,,2024-01-01T00:00:00Z,rock,L,0.5,0.80,0,-5,0,0.05,0.1,0,0.1,0.20,120,4',
    );
    rows.push(
      'spotify:track:a3,I3,A3,AlbA2,Artist Alpha,2024,180000,90,false,,2024-01-01T00:00:00Z,rock,L,0.5,0.80,0,-5,0,0.05,0.1,0,0.1,0.70,0,4',
    );
    // 4 more multi-track artists in other quadrants so minTracks=2 stays active (>= 4 qualified)
    for (let idx = 0; idx < 4; idx++) {
      const name = `Artist ${idx + 1}`;
      const v = idx % 2 === 0 ? 0.78 : 0.22;
      const e = idx < 2 ? 0.82 : 0.28;
      rows.push(
        `spotify:track:b${idx}a,IB,B${idx}a,Alb${idx},${name},2023,200000,70,false,,2024-01-01T00:00:00Z,pop,L,0.6,${e},0,-6,1,0.04,0.2,0,0.1,${v},110,4`,
      );
      rows.push(
        `spotify:track:b${idx}b,IB,B${idx}b,Alb${idx},${name},2023,200000,50,false,,2024-01-01T00:00:00Z,pop,L,0.6,${e},0,-6,1,0.04,0.2,0,0.1,${v},100,4`,
      );
    }
    // Single-track artist should be excluded when >= 4 artists have >= 2 tracks
    rows.push(
      'spotify:track:solo1,IS,Solo Hit,AlbSolo,One Hit Artist,2022,190000,95,false,,2024-01-01T00:00:00Z,pop,L,0.7,0.75,0,-5,1,0.04,0.2,0,0.1,0.85,122,4',
    );

    const dataset = parseRequired(rows.join('\n'), 'artists.csv', 'primary');
    const result = computeQuadrantArtistBubbles(dataset.tracks, { maxArtists: 4, minTracks: 2 });

    expect(result.minTracksUsed).toBe(2);
    expect(result.totalQualified).toBe(5);
    expect(result.isCapped).toBe(true);
    expect(result.bubbles).toHaveLength(4);

    const alpha = result.bubbles[0];
    expect(alpha?.name).toBe('Artist Alpha');
    expect(alpha?.trackCount).toBe(3);
    expect(alpha?.albumCount).toBe(2);
    expect(alpha?.valence).toBeCloseTo((0.2 + 0.2 + 0.7) / 3, 4);
    expect(alpha?.energy).toBeCloseTo(0.8, 4);
    expect(alpha?.quadrant).toBe('tension');
    // Tempo ignores 0-BPM track a3
    expect(alpha?.meanTempo).toBeCloseTo(125, 4);
    expect(alpha?.topTrackName).toBe('A3');
    expect(alpha?.topTrackPopularity).toBe(90);

    // Zoomed into euphoria: Artist Alpha MUST NOT appear because its true centroid is in tension
    const zoomedEuphoria = computeQuadrantArtistBubbles(dataset.tracks, {
      minTracks: 2,
      quadrantFilter: 'euphoria',
    });
    expect(zoomedEuphoria.bubbles.some((b) => b.name === 'Artist Alpha')).toBe(false);
    expect(zoomedEuphoria.bubbles.every((b) => b.quadrant === 'euphoria')).toBe(true);
  });

  it('gracefully falls back to minTracks = 1 on small filtered subsets', () => {
    const { analysis } = createMultiDatasetFixture();
    const res = computeQuadrantArtistBubbles(analysis.globalTracks, { minTracks: 2 });
    // Fewer than 4 artists have >= 2 tracks -> falls back to 1
    expect(res.minTracksUsed).toBe(1);
    expect(res.bubbles.length).toBeGreaterThanOrEqual(4);
  });
});

describe('Story to Explorer deep-link preset resolvers (S-05b)', () => {
  it('maps deterministic StoryInsights and dynamic AI spectra to accurate Explorer presets', () => {
    const { analysis } = createMultiDatasetFixture();
    const story = resolveStoryAnalysis(OFF_THE_RECORD_STORY, analysis);

    const popInsight = story.insights.find((i) => i.kind === 'popularity_split');
    expect(popInsight).toBeDefined();
    if (popInsight) {
      const preset = resolveInsightExplorerPreset(popInsight, analysis, story);
      expect(preset.tab).toBe('tracks');
      expect(preset.filters?.popularityMax).toBe(29);
    }

    const albumInsight = story.insights.find((i) => i.kind === 'archive_habit');
    expect(albumInsight).toBeDefined();
    if (albumInsight) {
      const preset = resolveInsightExplorerPreset(albumInsight, analysis, story);
      expect(preset.tab).toBe('albums');
      expect(preset.albumFilterMode).toBe('saved');
    }

    const artistInsight = story.insights.find((i) => i.kind === 'artist_concentration');
    expect(artistInsight).toBeDefined();
    if (artistInsight) {
      const preset = resolveInsightExplorerPreset(artistInsight, analysis, story);
      expect(preset.tab).toBe('tracks');
      expect(preset.filters?.artist).toBeTruthy();
    }

    // Dynamic AI spectrum mentioning underground vs mainstream
    const contrastSpectrum: AiContradictionSpectrum = {
      title: 'Del sótano al estadio',
      leftPole: 'Underground 12/100',
      rightPole: 'Mainstream 84/100',
      balanceRatio: 64,
      take: 'Saltas entre joyas ocultas y éxitos masivos sin filtro.',
      severity: 'contradiction',
    };
    const contrastPreset = resolveSpectrumExplorerPreset(contrastSpectrum, analysis, story);
    expect(contrastPreset.tab).toBe('tracks');
    expect(contrastPreset.filters?.popularityMax).toBe(29);

    // Dynamic AI spectrum mentioning an actual artist name
    const artistSpectrum: AiContradictionSpectrum = {
      title: 'Fidelidad a Portishead',
      leftPole: 'Variedad',
      rightPole: 'Portishead 3 temas',
      balanceRatio: 72,
      take: 'Portishead domina tu rotación oscura.',
      severity: 'highlight',
    };
    const artistPreset = resolveSpectrumExplorerPreset(artistSpectrum, analysis, story);
    expect(artistPreset.tab).toBe('tracks');
    expect(artistPreset.filters?.artist).toBe('Portishead');

    // Dynamic AI spectrum leaning mainstream even when titled "Underground vs Mainstream"
    const mainstreamSpectrum: AiContradictionSpectrum = {
      title: 'Underground vs Mainstream',
      leftPole: 'Underground',
      rightPole: 'Mainstream',
      balanceRatio: 85,
      take: 'Tu rotación se inclina claramente hacia hits globales.',
      severity: 'highlight',
    };
    const mainstreamPreset = resolveSpectrumExplorerPreset(mainstreamSpectrum, analysis, story);
    expect(mainstreamPreset.tab).toBe('tracks');
    expect(mainstreamPreset.filters?.popularityMin).toBe(70);

    // Whole-phrase matching: short genre "soul" must not falsely match inside unrelated words
    const noSubstringSpectrum: AiContradictionSpectrum = {
      title: 'Energía y popularidad',
      leftPole: 'Pistas tranquilas',
      rightPole: 'Pulso tenso',
      balanceRatio: 74,
      take: 'Tu tensión domina el cuadrante.',
      severity: 'notice',
    };
    const noSubstringPreset = resolveSpectrumExplorerPreset(noSubstringSpectrum, analysis, story);
    expect(noSubstringPreset.filters?.genre).toBeUndefined();

    // Dynamic AI spectrum mentioning Tension / minor keys
    const tensionSpectrum: AiContradictionSpectrum = {
      title: 'Pulso de Tensión nocturna',
      leftPole: 'Calma 10%',
      rightPole: 'Tensión 60%',
      balanceRatio: 78,
      take: 'Tu energía vive en el cuadrante de Tensión.',
      severity: 'contradiction',
    };
    const tensionPreset = resolveSpectrumExplorerPreset(tensionSpectrum, analysis, story);
    expect(tensionPreset.tab).toBe('lab');
    expect(tensionPreset.filters?.quadrant).toBe('tension');
  });
});

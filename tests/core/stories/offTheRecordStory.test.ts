import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseExportifyCsv, type ParsedDataset } from '../../../src/core/parser';
import { analyzeLibrary } from '../../../src/core/stats';
import {
  assertSummaryPayloadPrivacy,
  buildSummaryPayload,
  getStoryDefinition,
  listStoryDefinitions,
  OFF_THE_RECORD_STORY,
  resolveStoryAnalysis,
} from '../../../src/core/stories';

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

function readDemo(fileName: string): string {
  return fs.readFileSync(path.join(DEMO_DIR, fileName), 'utf8');
}

describe('StoryDefinition registry and V1 contract', () => {
  it('registers off-the-record-edition with 6 chapters and editorial tone metadata', () => {
    const story = getStoryDefinition('off-the-record-edition');
    expect(story).toBe(OFF_THE_RECORD_STORY);
    expect(listStoryDefinitions().map((s) => s.id)).toContain('off-the-record-edition');
    expect(story.chapters.map((c) => c.id)).toEqual([
      'the_archive',
      'sonic_dna',
      'the_contrast',
      'the_evolution',
      'the_verdict',
      'share_cards',
    ]);
    expect(story.tone.systemGuidelines.es.length).toBeGreaterThan(20);
    expect(story.tone.systemGuidelines.en.length).toBeGreaterThan(20);
  });

  it('resolves hybrid sources per chapter when primary, liked_songs, and saved_albums are loaded', () => {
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

    const analysisResult = analyzeLibrary([top, liked, albums]);
    expect(analysisResult.ok).toBe(true);
    if (!analysisResult.ok) return;

    const execution = resolveStoryAnalysis(OFF_THE_RECORD_STORY, analysisResult.analysis);

    expect(execution.storyId).toBe('off-the-record-edition');
    expect(execution.chapters.length).toBe(6);

    // Ch 1 (The Archive): Global deduplicated + Saved Albums + Global timeline
    expect(execution.byId.the_archive.sourceRole).toBe('global');
    expect(execution.byId.the_archive.totalUniqueTracks).toBe(772);
    expect(execution.byId.the_archive.savedAlbumsCount).toBe(25);
    expect(execution.byId.the_archive.timeline.hasValidTimeline).toBe(true);

    // Ch 2 (Sonic DNA) & Ch 3 (The Contrast): Primary prioritized with Global context
    expect(execution.byId.sonic_dna.sourceRole).toBe('primary');
    expect(execution.byId.sonic_dna.profile.totalTracks).toBe(98);
    expect(execution.byId.sonic_dna.contextProfile?.totalTracks).toBe(772);

    expect(execution.byId.the_contrast.sourceRole).toBe('primary');
    expect(execution.byId.the_contrast.undergroundTracks.length).toBe(5);
    expect(execution.byId.the_contrast.mainstreamTracks.length).toBe(5);
    expect(execution.byId.the_contrast.popularitySpread).toBeGreaterThanOrEqual(70);

    // Ch 4 (The Evolution): Cross-dataset mode (Liked Songs vs Primary)
    expect(execution.byId.the_evolution.mode).toBe('cross_dataset');
    expect(execution.byId.the_evolution.deltas).not.toBeNull();
    expect(execution.byId.the_evolution.overlapInLiked).not.toBeNull();

    // Ch 5 (The Verdict): Deterministic bilingual Base Mode synthesis + insights
    expect(execution.insights.length).toBeGreaterThan(0);
    expect(execution.baseVerdict.headline.es.length).toBeGreaterThan(0);
    expect(execution.baseVerdict.headline.en.length).toBeGreaterThan(0);
    expect(execution.baseVerdict.observations.length).toBeGreaterThan(0);

    // Ch 6 (Share Cards): Pre-verified 4 card data blocks
    expect(execution.byId.share_cards.contrastCard.underground?.trackName).toBeDefined();
    expect(execution.byId.share_cards.contrastCard.mainstream?.trackName).toBeDefined();
    expect(execution.byId.share_cards.archiveCard.totalUniqueTracks).toBe(772);
    expect(execution.byId.share_cards.archiveCard.topArtists.length).toBeGreaterThan(0);
    expect(execution.byId.share_cards.archiveCard.topArtists.length).toBeLessThanOrEqual(5);
    expect(execution.byId.share_cards.archiveCard.savedAlbumsCount).toBe(25);
    expect(execution.byId.share_cards.verdictCard.totalDurationMs).toBeGreaterThan(0);
  });

  it('falls back cleanly to single_dataset_decades and primary/global when only 1 CSV exists', () => {
    const singleCsv = [
      HEADER,
      'spotify:track:1,ISRC1,Old Soul,Album 1,Artist A,1978-01-01,200000,12,false,,1970-01-01T00:00:00Z,soul,Label,0.6,0.4,5,-8,0,0.04,0.5,0,0.1,0.3,92,4',
      'spotify:track:2,ISRC2,Club Storm,Album 2,Artist B,2025-05-01,180000,91,true,,1970-01-01T00:00:00Z,electronic,Label,0.8,0.9,9,-4,0,0.08,0.05,0,0.2,0.2,134,4',
    ].join('\n');

    const primary = parseRequired(singleCsv, 'only-one.csv', 'primary');
    const analysisResult = analyzeLibrary([primary]);
    expect(analysisResult.ok).toBe(true);
    if (!analysisResult.ok) return;

    const execution = resolveStoryAnalysis(OFF_THE_RECORD_STORY, analysisResult.analysis);

    expect(execution.byId.the_archive.savedAlbumsCount).toBe(0);
    expect(execution.byId.the_archive.timeline.hasValidTimeline).toBe(false);
    expect(execution.byId.the_evolution.mode).toBe('single_dataset_decades');
    expect(execution.byId.the_evolution.decades.map((d) => d.decade)).toEqual([1970, 2020]);
    expect(execution.insights.some((i) => i.kind === 'popularity_split')).toBe(true);
    expect(execution.insights.some((i) => i.kind === 'quadrant_paradox')).toBe(true);
  });
});

describe('SummaryPayload builder and strict privacy contract', () => {
  it('builds a compact bilingual SummaryPayload without raw rows, Track URI, ISRC, or Added By', () => {
    const secretCsv = [
      HEADER,
      'spotify:track:SECRET_URI_001,SECRET_ISRC_1,Underground Song,Secret Album,Artist X,2019-01-01,180000,8,false,SECRET_USER_NAME,2022-05-01T10:00:00Z,indie,Label,0.5,0.4,0,-7,0,0.04,0.5,0.1,0.1,0.3,95,4',
      'spotify:track:SECRET_URI_002,SECRET_ISRC_2,Mainstream Hit,Hit Album,Artist Y,2025-01-01,200000,94,true,SECRET_USER_NAME,2025-05-01T10:00:00Z,pop,Label,0.8,0.9,7,-4,1,0.08,0.05,0,0.2,0.8,128,4',
    ].join('\n');

    const primary = parseRequired(secretCsv, 'secret.csv', 'primary');
    const analysisResult = analyzeLibrary([primary]);
    expect(analysisResult.ok).toBe(true);
    if (!analysisResult.ok) return;

    const payloadEs = buildSummaryPayload(analysisResult.analysis, 'es', {
      topN: 10,
      extremesLimit: 5,
    });
    const payloadEn = buildSummaryPayload(analysisResult.analysis, 'en', {
      topN: 10,
      extremesLimit: 5,
    });

    expect(payloadEs.locale).toBe('es');
    expect(payloadEn.locale).toBe('en');
    expect(payloadEs.schemaVersion).toBe('1.0');
    expect(payloadEs.storyId).toBe('off-the-record-edition');

    const serializedEs = JSON.stringify(payloadEs);
    expect(serializedEs).not.toContain('SECRET_URI');
    expect(serializedEs).not.toContain('spotify:track:');
    expect(serializedEs).not.toContain('SECRET_ISRC');
    expect(serializedEs).not.toContain('SECRET_USER_NAME');
    expect(serializedEs).not.toContain('trackUri');
    expect(serializedEs).not.toContain('isrc');
    expect(serializedEs).not.toContain('addedBy');

    expect(() => assertSummaryPayloadPrivacy(payloadEs)).not.toThrow();
    expect(() => assertSummaryPayloadPrivacy(payloadEn)).not.toThrow();

    // Representative extreme tracks contain only trackName, artists, value
    const extremeTrack = payloadEs.contrast.undergroundTracks[0];
    expect(extremeTrack).toEqual({
      trackName: 'Underground Song',
      artists: ['Artist X'],
      value: 8,
    });
  });

  it('bounds top rankings to topN (10) and extremes to extremesLimit (5) on the full demo pack', () => {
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

    const analysisResult = analyzeLibrary([top, liked, albums]);
    expect(analysisResult.ok).toBe(true);
    if (!analysisResult.ok) return;

    const payload = buildSummaryPayload(analysisResult.analysis, 'en');
    expect(payload.rankings.topArtists.length).toBeLessThanOrEqual(10);
    expect(payload.rankings.topGenres.length).toBeLessThanOrEqual(10);
    expect(payload.contrast.undergroundTracks.length).toBeLessThanOrEqual(5);
    expect(payload.contrast.mainstreamTracks.length).toBeLessThanOrEqual(5);
    expect(payload.contrast.slowestTracks.length).toBeLessThanOrEqual(5);
    expect(payload.contrast.fastestTracks.length).toBeLessThanOrEqual(5);
    expect(payload.evolution.mode).toBe('cross_dataset');
    expect(payload.archive.savedAlbumsCount).toBe(25);
    expect(() => assertSummaryPayloadPrivacy(payload)).not.toThrow();

    const serialized = JSON.stringify(payload);
    expect(serialized).not.toContain('spotify:track:');
    // Ensure compact payload footprint well under raw CSV size
    expect(serialized.length).toBeLessThan(16_000);
  });

  it('rejects tampered payloads containing forbidden URI or raw metadata fields', () => {
    const top = parseRequired(readDemo('demo-top-tracks.csv'), 'demo-top-tracks.csv', 'primary');
    const analysisResult = analyzeLibrary([top]);
    expect(analysisResult.ok).toBe(true);
    if (!analysisResult.ok) return;

    const payload = buildSummaryPayload(analysisResult.analysis, 'es');
    const tampered = {
      ...payload,
      contrast: {
        ...payload.contrast,
        undergroundTracks: [
          {
            trackName: 'Leak',
            artists: ['A'],
            value: 10,
            trackUri: 'spotify:track:12345',
          } as unknown as (typeof payload.contrast.undergroundTracks)[number],
        ],
      },
    };

    expect(() => assertSummaryPayloadPrivacy(tampered)).toThrow();

    const leakedAddedBy = {
      ...payload,
      signals: [
        {
          id: 'leak',
          kind: 'archive_habit' as const,
          severity: 'notice' as const,
          evidence: { addedBy: 'secret_user' },
        },
      ],
    };
    expect(() => assertSummaryPayloadPrivacy(leakedAddedBy)).toThrow();
    expect(() => getStoryDefinition('non-existent')).toThrow();
  });

  it('populates loudnessMeanDb and key/mode faithfully inside SummaryPayload', () => {
    const top = parseRequired(readDemo('demo-top-tracks.csv'), 'demo-top-tracks.csv', 'primary');
    const analysisResult = analyzeLibrary([top]);
    expect(analysisResult.ok).toBe(true);
    if (!analysisResult.ok) return;

    const payloadEs = buildSummaryPayload(analysisResult.analysis, 'es');
    expect(payloadEs.sonicDna.loudnessMeanDb).not.toBeNull();
    expect(payloadEs.sonicDna.loudnessMeanDb!).toBeLessThan(0);
    expect(payloadEs.sonicDna.dominantKeyMode).not.toBeNull();
    expect(payloadEs.sonicDna.tempoMean).toBeGreaterThan(0);
  });
});

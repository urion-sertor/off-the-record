import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  inferDatasetRoleFromFilename,
  parseExportifyCsv,
  reassignDatasetRole,
  REQUIRED_EXPORTIFY_COLUMNS,
} from '../../../src/core/parser';

const FIXTURES_DIR = path.resolve(process.cwd(), 'tests', 'fixtures');

function readFixture(fileName: string): string {
  return fs.readFileSync(path.join(FIXTURES_DIR, fileName), 'utf8');
}

const VALID_HEADER = [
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

describe('parseExportifyCsv', () => {
  describe('Rule 1: UTF-8 BOM stripping and schema validation', () => {
    it('strips UTF-8 BOM before parsing headers so Track URI is intact', () => {
      const csvText = readFixture('exportify-top-sample.csv');
      expect(csvText.charCodeAt(0)).toBe(0xfeff);

      const result = parseExportifyCsv({
        csvText,
        name: 'exportify-top-sample.csv',
        role: 'primary',
      });

      expect(result.ok).toBe(true);
      if (!result.ok) return;

      expect(result.dataset.tracks.length).toBe(12);
      expect(result.dataset.tracks[0]?.trackUri).toMatch(/^spotify:track:/);
    });

    it('rejects files missing critical Exportify columns with localized es/en error', () => {
      const csvWithoutValenceAndTempo = [
        'Track URI,Track Name,Artist Name(s),Release Date,Popularity,Danceability,Energy',
        'spotify:track:abc,Song,Artist,2024-01-01,50,0.5,0.6',
      ].join('\n');

      const result = parseExportifyCsv({
        csvText: csvWithoutValenceAndTempo,
        name: 'broken.csv',
        role: 'primary',
      });

      expect(result.ok).toBe(false);
      if (result.ok) return;

      expect(result.error.code).toBe('MISSING_REQUIRED_COLUMNS');
      expect(result.error.missingColumns).toEqual(['Valence', 'Tempo']);
      expect(result.error.message.es).toContain('Valence');
      expect(result.error.message.en).toContain('Tempo');
    });

    it('rejects empty files with EMPTY_FILE error', () => {
      const result = parseExportifyCsv({
        csvText: '   \n  ',
        name: 'empty.csv',
        role: 'primary',
      });

      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.error.code).toBe('EMPTY_FILE');
      expect(result.error.message.es.length).toBeGreaterThan(0);
      expect(result.error.message.en.length).toBeGreaterThan(0);
    });

    it('rejects files with valid headers but zero track rows', () => {
      const result = parseExportifyCsv({
        csvText: `${VALID_HEADER}\n`,
        name: 'headers-only.csv',
        role: 'primary',
      });

      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.error.code).toBe('NO_TRACK_ROWS');
    });

    it('discards Added By and ISRC from parsed tracks for privacy hygiene', () => {
      const csv = [
        VALID_HEADER,
        'spotify:track:1,US123456,Song,Album,Artist,2024-01-01,180000,70,false,secret_user_id,2024-05-01T12:00:00Z,pop,Label,0.7,0.8,5,-5,1,0.05,0.1,0,0.2,0.6,120,4',
      ].join('\n');

      const result = parseExportifyCsv({
        csvText: csv,
        name: 'privacy.csv',
        role: 'primary',
      });

      expect(result.ok).toBe(true);
      if (!result.ok) return;

      const serialized = JSON.stringify(result.dataset);
      expect(serialized).not.toContain('secret_user_id');
      expect(serialized).not.toContain('US123456');
      expect('addedBy' in (result.dataset.tracks[0] ?? {})).toBe(false);
      expect('isrc' in (result.dataset.tracks[0] ?? {})).toBe(false);
    });

    it('exposes the 9 critical required Exportify columns', () => {
      expect(REQUIRED_EXPORTIFY_COLUMNS).toEqual([
        'Track URI',
        'Track Name',
        'Artist Name(s)',
        'Release Date',
        'Popularity',
        'Danceability',
        'Energy',
        'Valence',
        'Tempo',
      ]);
    });
  });

  describe('Rule 2: Artist splitting exclusively on semicolon', () => {
    it('keeps comma-containing artist names intact and splits semicolon collaborations', () => {
      const result = parseExportifyCsv({
        csvText: readFixture('exportify-liked-edge-cases.csv'),
        name: 'liked-edge-cases.csv',
        role: 'liked_songs',
      });

      expect(result.ok).toBe(true);
      if (!result.ok) return;

      const tylerTrack = result.dataset.tracks.find((t) =>
        t.artists.includes('Tyler, The Creator'),
      );
      expect(tylerTrack).toBeDefined();
      expect(tylerTrack?.artists).toEqual(['Tyler, The Creator']);
      expect(tylerTrack?.primaryArtist).toBe('Tyler, The Creator');

      const multiArtistTrack = result.dataset.tracks.find((t) => t.artists.length > 1);
      expect(multiArtistTrack).toBeDefined();
      expect(multiArtistTrack?.artists.every((a) => a === a.trim() && a.length > 0)).toBe(true);
    });
  });

  describe('Rule 3: Empty Genres handling and untaggedGenresRatio', () => {
    it('keeps empty genres as empty array without creating fake labels and computes untaggedGenresRatio', () => {
      const result = parseExportifyCsv({
        csvText: readFixture('exportify-top-sample.csv'),
        name: 'top-sample.csv',
        role: 'primary',
      });

      expect(result.ok).toBe(true);
      if (!result.ok) return;

      const untagged = result.dataset.tracks.filter((t) => t.genres.length === 0);
      expect(untagged.length).toBe(6);
      expect(result.dataset.coverage.untaggedGenresCount).toBe(6);
      expect(result.dataset.coverage.untaggedGenresRatio).toBeCloseTo(6 / 12, 5);
      expect(
        result.dataset.tracks.some((t) =>
          t.genres.some((g) => g.toLowerCase().includes('sin género')),
        ),
      ).toBe(false);
    });
  });

  describe('Rule 4: Missing audio features vs explicit 0 values', () => {
    it('parses empty numeric audio features as null (never imputing 0) and tracks analyzedTracks', () => {
      const result = parseExportifyCsv({
        csvText: readFixture('exportify-liked-edge-cases.csv'),
        name: 'liked-edge-cases.csv',
        role: 'liked_songs',
      });

      expect(result.ok).toBe(true);
      if (!result.ok) return;

      expect(result.dataset.coverage.totalTracks).toBe(22);
      expect(result.dataset.coverage.partialFeatureTracks).toBe(3);
      expect(result.dataset.coverage.analyzedTracks).toBe(19);

      const missingTrack = result.dataset.tracks.find((t) => !t.hasCompleteAudioFeatures);
      expect(missingTrack).toBeDefined();
      expect(missingTrack?.features.danceability).toBeNull();
      expect(missingTrack?.features.energy).toBeNull();
      expect(missingTrack?.features.valence).toBeNull();
      expect(missingTrack?.features.tempo).toBeNull();
      expect(result.dataset.warnings.some((w) => w.code === 'MISSING_AUDIO_FEATURES')).toBe(true);
    });

    it('preserves explicit 0 values for Tempo and Time Signature instead of converting them to null', () => {
      const result = parseExportifyCsv({
        csvText: readFixture('exportify-saved-albums-sample.csv'),
        name: 'saved-albums-sample.csv',
        role: 'saved_albums',
      });

      expect(result.ok).toBe(true);
      if (!result.ok) return;

      const spokenTracks = result.dataset.tracks.filter((t) => t.features.tempo === 0);
      expect(spokenTracks.length).toBe(2);
      expect(spokenTracks[0]?.features.timeSignature).toBe(0);
      expect(spokenTracks[0]?.hasCompleteAudioFeatures).toBe(true);
    });
  });

  describe('Rule 5: Added At 1970-01-01 sentinel filtering', () => {
    it('nullifies 1970-01-01 sentinel timestamps and emits NO_VALID_ADDED_AT warning', () => {
      const result = parseExportifyCsv({
        csvText: readFixture('exportify-top-sample.csv'),
        name: 'top-sample.csv',
        role: 'primary',
      });

      expect(result.ok).toBe(true);
      if (!result.ok) return;

      expect(result.dataset.coverage.ignoredSentinel1970Count).toBe(12);
      expect(result.dataset.coverage.validAddedAtCount).toBe(0);
      expect(result.dataset.tracks.every((t) => t.addedAt === null && t.addedYear === null)).toBe(
        true,
      );
      expect(result.dataset.warnings.some((w) => w.code === 'NO_VALID_ADDED_AT')).toBe(true);
    });

    it('extracts addedYear and addedYearMonth literally from valid ISO timestamps', () => {
      const result = parseExportifyCsv({
        csvText: readFixture('exportify-liked-edge-cases.csv'),
        name: 'liked-edge-cases.csv',
        role: 'liked_songs',
      });

      expect(result.ok).toBe(true);
      if (!result.ok) return;

      expect(result.dataset.coverage.validAddedAtCount).toBe(22);
      const first = result.dataset.tracks[0];
      expect(first?.addedAt).toMatch(/^\d{4}-\d{2}-\d{2}/);
      expect(first?.addedYear).toBe(Number.parseInt(first!.addedAt!.slice(0, 4), 10));
      expect(first?.addedYearMonth).toBe(first!.addedAt!.slice(0, 7));
    });
  });

  describe('Rule 6: Partial Release Date literal year extraction', () => {
    it('extracts releaseYear literally from YYYY and YYYY-MM without Date UTC shifts', () => {
      const fixtureResult = parseExportifyCsv({
        csvText: readFixture('exportify-liked-edge-cases.csv'),
        name: 'liked-edge-cases.csv',
        role: 'liked_songs',
      });

      expect(fixtureResult.ok).toBe(true);
      if (!fixtureResult.ok) return;

      const yearOnlyTracks = fixtureResult.dataset.tracks.filter((t) =>
        /^\d{4}$/.test(t.releaseDateRaw),
      );
      expect(yearOnlyTracks.length).toBe(4);
      for (const track of yearOnlyTracks) {
        expect(track.releaseYear).toBe(Number.parseInt(track.releaseDateRaw, 10));
      }

      const syntheticCsv = [
        VALID_HEADER,
        'spotify:track:ym,ISRC1,Track YM,Album YM,Artist A,1999-01,200000,60,false,,2024-01-01T00:00:00Z,rock,Label,0.5,0.6,0,-6,1,0.04,0.2,0,0.1,0.5,110,4',
        'spotify:track:y,ISRC2,Track Y,Album Y,Artist B,1975,200000,60,false,,2024-01-01T00:00:00Z,rock,Label,0.5,0.6,0,-6,1,0.04,0.2,0,0.1,0.5,110,4',
      ].join('\n');

      const syntheticResult = parseExportifyCsv({
        csvText: syntheticCsv,
        name: 'partial-dates.csv',
        role: 'primary',
      });
      expect(syntheticResult.ok).toBe(true);
      if (!syntheticResult.ok) return;

      expect(syntheticResult.dataset.tracks[0]?.releaseYear).toBe(1999);
      expect(syntheticResult.dataset.tracks[1]?.releaseYear).toBe(1975);
    });
  });

  describe('Rule 7: Track URI deduplication and Saved Albums grouping', () => {
    it('deduplicates repeated Track URIs and groups Saved Albums by (Album Name, Release Date) using first track artist', () => {
      const result = parseExportifyCsv({
        csvText: readFixture('exportify-saved-albums-sample.csv'),
        name: 'saved-albums-sample.csv',
        role: 'saved_albums',
      });

      expect(result.ok).toBe(true);
      if (!result.ok) return;

      expect(result.dataset.coverage.rawRows).toBe(86);
      expect(result.dataset.coverage.duplicateTracksRemoved).toBe(19);
      expect(result.dataset.coverage.totalTracks).toBe(67);
      expect(result.dataset.coverage.savedAlbumsCount).toBe(4);
      expect(result.dataset.savedAlbums.length).toBe(4);
      expect(result.dataset.warnings.some((w) => w.code === 'DUPLICATE_URIS_REMOVED')).toBe(true);

      const firstAlbum = result.dataset.savedAlbums.find(
        (a) => a.albumName === 'THE FIRST TIME',
      );
      expect(firstAlbum).toBeDefined();
      expect(firstAlbum?.trackCount).toBe(20);

      // Multi-artist album with featurings keeps the primary artist of the first track
      const multiArtistAlbum = result.dataset.savedAlbums.find(
        (a) => a.albumName === 'Felicilandia',
      );
      expect(multiArtistAlbum).toBeDefined();
      expect(multiArtistAlbum?.primaryArtist).toBe('Alvaro Diaz');
    });
  });

  describe('Additional edge cases and demo pack integrity', () => {
    it('handles CRLF, quoted commas, invalid release dates, empty Track URIs, and mixed 1970 Added At', () => {
      const csv = [
        VALID_HEADER,
        'spotify:track:1,,"Track ""Alpha"", Pt. 1",Album A,Artist 1,unknown,180000,70,TRUE,,1970-01-01T00:00:00Z,,Label,0.5,0.6,0,-5,1,0.04,0.2,0,0.1,0.5,115,4',
        ',,Missing URI Row,Album B,Artist 2,2020-01-01,180000,40,false,,2024-03-10T10:00:00Z,indie,Label,0.5,0.6,0,-5,1,0.04,0.2,0,0.1,0.5,115,4',
        'spotify:track:2,,Track Beta,Album B,Artist 2,2020-01-01,180000,40,false,,2024-03-10T10:00:00Z,indie,Label,0.5,0.6,0,-5,1,0.04,0.2,0,0.1,0.5,115,4',
      ].join('\r\n');

      const result = parseExportifyCsv({
        csvText: csv,
        name: 'mixed.csv',
        role: 'primary',
      });

      expect(result.ok).toBe(true);
      if (!result.ok) return;

      expect(result.dataset.coverage.skippedInvalidRows).toBe(1);
      expect(result.dataset.coverage.totalTracks).toBe(2);
      expect(result.dataset.coverage.missingReleaseYearCount).toBe(1);
      expect(result.dataset.coverage.ignoredSentinel1970Count).toBe(1);
      expect(result.dataset.coverage.validAddedAtCount).toBe(1);
      expect(result.dataset.tracks[0]?.trackName).toBe('Track "Alpha", Pt. 1');
      expect(result.dataset.tracks[0]?.explicit).toBe(true);
      expect(result.dataset.tracks[0]?.addedAt).toBeNull();
      expect(result.dataset.tracks[1]?.addedYearMonth).toBe('2024-03');
      expect(result.dataset.warnings.some((w) => w.code === 'SKIPPED_INVALID_ROWS')).toBe(true);
      expect(result.dataset.warnings.some((w) => w.code === 'NO_VALID_ADDED_AT')).toBe(false);
    });

    it('parses the complete anonymized public/demo pack cleanly', () => {
      const demoDir = path.resolve(process.cwd(), 'public', 'demo');
      const top = parseExportifyCsv({
        csvText: fs.readFileSync(path.join(demoDir, 'demo-top-tracks.csv'), 'utf8'),
        name: 'demo-top-tracks.csv',
        role: 'primary',
      });
      const liked = parseExportifyCsv({
        csvText: fs.readFileSync(path.join(demoDir, 'demo-liked-songs.csv'), 'utf8'),
        name: 'demo-liked-songs.csv',
        role: 'liked_songs',
      });
      const albums = parseExportifyCsv({
        csvText: fs.readFileSync(path.join(demoDir, 'demo-saved-albums.csv'), 'utf8'),
        name: 'demo-saved-albums.csv',
        role: 'saved_albums',
      });

      expect(top.ok && liked.ok && albums.ok).toBe(true);
      if (!top.ok || !liked.ok || !albums.ok) return;

      expect(top.dataset.coverage.totalTracks).toBe(98);
      expect(liked.dataset.coverage.totalTracks).toBe(480);
      expect(albums.dataset.coverage.totalTracks).toBe(337);
      expect(albums.dataset.coverage.savedAlbumsCount).toBe(25);
    });
  });

  describe('Role inference and reassignment helpers', () => {
    it('infers Exportify roles from filenames and avoids duplicate primary playlists', () => {
      expect(inferDatasetRoleFromFilename('Liked_Songs.csv', [])).toBe('liked_songs');
      expect(inferDatasetRoleFromFilename('demo-liked-songs.csv', ['primary'])).toBe('liked_songs');
      expect(inferDatasetRoleFromFilename('Saved_Albums.csv', [])).toBe('saved_albums');
      expect(inferDatasetRoleFromFilename('Tus_canciones_mas_escuchadas.csv', [])).toBe('primary');
      expect(inferDatasetRoleFromFilename('Otra_playlist.csv', ['primary'])).toBe('extra_playlist');
    });

    it('recomputes savedAlbums and coverage when reassigning role to or from saved_albums', () => {
      const parsedAsPrimary = parseExportifyCsv({
        csvText: readFixture('exportify-saved-albums-sample.csv'),
        name: 'Saved_Albums.csv',
        role: 'primary',
      });
      expect(parsedAsPrimary.ok).toBe(true);
      if (!parsedAsPrimary.ok) return;

      expect(parsedAsPrimary.dataset.savedAlbums).toEqual([]);
      expect(parsedAsPrimary.dataset.coverage.savedAlbumsCount).toBe(0);

      const asAlbums = reassignDatasetRole(parsedAsPrimary.dataset, 'saved_albums');
      expect(asAlbums.role).toBe('saved_albums');
      expect(asAlbums.savedAlbums.length).toBe(4);
      expect(asAlbums.coverage.savedAlbumsCount).toBe(4);

      const backToExtra = reassignDatasetRole(asAlbums, 'extra_playlist');
      expect(backToExtra.role).toBe('extra_playlist');
      expect(backToExtra.savedAlbums).toEqual([]);
      expect(backToExtra.coverage.savedAlbumsCount).toBe(0);
    });
  });
});

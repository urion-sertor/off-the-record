import type { AudioFeatures } from './types';

export const UTF8_BOM = '\uFEFF';

export const REQUIRED_EXPORTIFY_COLUMNS = [
  'Track URI',
  'Track Name',
  'Artist Name(s)',
  'Release Date',
  'Popularity',
  'Danceability',
  'Energy',
  'Valence',
  'Tempo',
] as const;

export const AUDIO_FEATURE_COLUMN_MAP: ReadonlyArray<{
  column: string;
  key: keyof AudioFeatures;
}> = [
  { column: 'Danceability', key: 'danceability' },
  { column: 'Energy', key: 'energy' },
  { column: 'Key', key: 'key' },
  { column: 'Loudness', key: 'loudness' },
  { column: 'Mode', key: 'mode' },
  { column: 'Speechiness', key: 'speechiness' },
  { column: 'Acousticness', key: 'acousticness' },
  { column: 'Instrumentalness', key: 'instrumentalness' },
  { column: 'Liveness', key: 'liveness' },
  { column: 'Valence', key: 'valence' },
  { column: 'Tempo', key: 'tempo' },
  { column: 'Time Signature', key: 'timeSignature' },
];

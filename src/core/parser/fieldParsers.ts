import { AUDIO_FEATURE_COLUMN_MAP, UTF8_BOM } from './constants';
import type { AudioFeatures } from './types';

const RELEASE_DATE_PATTERN = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/;
const ADDED_AT_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/;
const SENTINEL_1970_PREFIX = '1970-01-01';

export function stripUtf8Bom(rawCsv: string): string {
  return rawCsv.startsWith(UTF8_BOM) ? rawCsv.slice(1) : rawCsv;
}

function splitTrimmedList(rawValue: string | undefined, delimiter: string): string[] {
  if (!rawValue) return [];
  return rawValue
    .split(delimiter)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function parseArtists(rawValue: string | undefined): string[] {
  // Exportify separates multiple artists strictly with ';' so names like "Tyler, The Creator" remain intact.
  return splitTrimmedList(rawValue, ';');
}

export function parseGenres(rawValue: string | undefined): string[] {
  return splitTrimmedList(rawValue, ',');
}

export function parseNullableNumber(rawValue: string | undefined): number | null {
  if (rawValue === undefined) return null;
  const trimmed = rawValue.trim();
  if (trimmed.length === 0) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseExplicit(rawValue: string | undefined): boolean {
  if (!rawValue) return false;
  const normalized = rawValue.trim().toLowerCase();
  return normalized === 'true' || normalized === '1';
}

export function parseReleaseDate(rawValue: string | undefined): {
  releaseDateRaw: string;
  releaseYear: number | null;
} {
  const releaseDateRaw = (rawValue ?? '').trim();
  if (releaseDateRaw.length === 0) {
    return { releaseDateRaw: '', releaseYear: null };
  }

  const match = RELEASE_DATE_PATTERN.exec(releaseDateRaw);
  if (!match?.[1]) {
    return { releaseDateRaw, releaseYear: null };
  }

  const releaseYear = Number.parseInt(match[1], 10);
  if (!Number.isFinite(releaseYear) || releaseYear < 1000 || releaseYear > 2100) {
    return { releaseDateRaw, releaseYear: null };
  }

  return { releaseDateRaw, releaseYear };
}

export interface ParsedAddedAtResult {
  addedAt: string | null;
  addedYear: number | null;
  addedYearMonth: string | null;
  status: 'valid' | 'empty' | 'sentinel_1970' | 'invalid';
}

export function parseAddedAt(rawValue: string | undefined): ParsedAddedAtResult {
  const trimmed = (rawValue ?? '').trim();
  if (trimmed.length === 0) {
    return { addedAt: null, addedYear: null, addedYearMonth: null, status: 'empty' };
  }

  if (trimmed.startsWith(SENTINEL_1970_PREFIX)) {
    return { addedAt: null, addedYear: null, addedYearMonth: null, status: 'sentinel_1970' };
  }

  const match = ADDED_AT_DATE_PATTERN.exec(trimmed);
  if (!match?.[1] || !match[2]) {
    return { addedAt: null, addedYear: null, addedYearMonth: null, status: 'invalid' };
  }

  const addedYear = Number.parseInt(match[1], 10);
  const addedYearMonth = `${match[1]}-${match[2]}`;
  return {
    addedAt: trimmed,
    addedYear,
    addedYearMonth,
    status: 'valid',
  };
}

export function parseAudioFeatures(row: Record<string, string>): {
  features: AudioFeatures;
  hasCompleteAudioFeatures: boolean;
} {
  const features: AudioFeatures = {
    danceability: null,
    energy: null,
    key: null,
    loudness: null,
    mode: null,
    speechiness: null,
    acousticness: null,
    instrumentalness: null,
    liveness: null,
    valence: null,
    tempo: null,
    timeSignature: null,
  };

  let hasCompleteAudioFeatures = true;
  for (const { column, key } of AUDIO_FEATURE_COLUMN_MAP) {
    const value = parseNullableNumber(row[column]);
    features[key] = value;
    if (value === null) {
      hasCompleteAudioFeatures = false;
    }
  }

  return { features, hasCompleteAudioFeatures };
}

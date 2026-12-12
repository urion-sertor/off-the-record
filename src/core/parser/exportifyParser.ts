import Papa from 'papaparse';
import { REQUIRED_EXPORTIFY_COLUMNS } from './constants';
import {
  parseAddedAt,
  parseArtists,
  parseAudioFeatures,
  parseExplicit,
  parseGenres,
  parseNullableNumber,
  parseReleaseDate,
  stripUtf8Bom,
} from './fieldParsers';
import type {
  DatasetRole,
  ParseCoverage,
  ParseCsvInput,
  ParseDatasetResult,
  ParsedDataset,
  ParsedTrack,
  ParseWarning,
  SavedAlbum,
} from './types';

function normalizeFilename(fileName: string): string {
  return fileName
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function inferDatasetRoleFromFilename(
  fileName: string,
  existingRoles: readonly DatasetRole[],
): DatasetRole {
  const normalized = normalizeFilename(fileName);

  if (/(^|[^a-z])(liked|me[_ -]?gusta|canciones[_ -]?que[_ -]?te[_ -]?gustan)/.test(normalized)) {
    return 'liked_songs';
  }

  if (/(^|[^a-z])(saved[_ -]?albums?|albums?|albumes)/.test(normalized)) {
    return 'saved_albums';
  }

  return existingRoles.includes('primary') ? 'extra_playlist' : 'primary';
}

export function reassignDatasetRole(dataset: ParsedDataset, nextRole: DatasetRole): ParsedDataset {
  if (dataset.role === nextRole) {
    return dataset;
  }

  const savedAlbums = nextRole === 'saved_albums' ? groupSavedAlbums(dataset.tracks) : [];

  return {
    ...dataset,
    role: nextRole,
    savedAlbums,
    coverage: {
      ...dataset.coverage,
      savedAlbumsCount: savedAlbums.length,
    },
  };
}

function groupSavedAlbums(tracks: ParsedTrack[]): SavedAlbum[] {
  const albumMap = new Map<
    string,
    {
      albumName: string;
      releaseDateRaw: string;
      releaseYear: number | null;
      primaryArtist: string;
      trackUris: string[];
    }
  >();

  for (const track of tracks) {
    const key = `${track.albumName}::${track.releaseDateRaw}`;
    const existing = albumMap.get(key);
    if (existing) {
      existing.trackUris.push(track.trackUri);
      continue;
    }

    albumMap.set(key, {
      albumName: track.albumName,
      releaseDateRaw: track.releaseDateRaw,
      releaseYear: track.releaseYear,
      primaryArtist: track.primaryArtist,
      trackUris: [track.trackUri],
    });
  }

  return Array.from(albumMap.entries()).map(([key, album]) => ({
    key,
    albumName: album.albumName,
    releaseDateRaw: album.releaseDateRaw,
    releaseYear: album.releaseYear,
    primaryArtist: album.primaryArtist,
    trackUris: album.trackUris,
    trackCount: album.trackUris.length,
  }));
}

function buildWarnings(coverage: ParseCoverage): ParseWarning[] {
  const warnings: ParseWarning[] = [];

  if (coverage.validAddedAtCount === 0) {
    warnings.push({
      code: 'NO_VALID_ADDED_AT',
      count: coverage.ignoredSentinel1970Count + coverage.emptyAddedAtCount,
      message: {
        es: 'Este archivo no incluye fechas Added At válidas (p. ej. fechas 1970-01-01 de Wrapped); la evolución temporal de guardado no aplica a esta lista.',
        en: 'This file has no valid Added At timestamps (e.g. 1970-01-01 Wrapped sentinels); accumulation timeline peaks are skipped for this dataset.',
      },
    });
  }

  if (coverage.partialFeatureTracks > 0) {
    warnings.push({
      code: 'MISSING_AUDIO_FEATURES',
      count: coverage.partialFeatureTracks,
      message: {
        es: `${coverage.partialFeatureTracks} pista(s) no tienen métricas acústicas completas y se excluyen solo de los cálculos afectados.`,
        en: `${coverage.partialFeatureTracks} track(s) are missing audio features and are excluded only from affected calculations.`,
      },
    });
  }

  if (coverage.untaggedGenresCount > 0) {
    const pct = Math.round(coverage.untaggedGenresRatio * 100);
    warnings.push({
      code: 'UNTAGGED_GENRES',
      count: coverage.untaggedGenresCount,
      message: {
        es: `${coverage.untaggedGenresCount} pista(s) (${pct}%) no tienen género etiquetado en Spotify y se excluyen del ranking de géneros.`,
        en: `${coverage.untaggedGenresCount} track(s) (${pct}%) have empty genres in Spotify and are excluded from genre rankings.`,
      },
    });
  }

  if (coverage.duplicateTracksRemoved > 0) {
    warnings.push({
      code: 'DUPLICATE_URIS_REMOVED',
      count: coverage.duplicateTracksRemoved,
      message: {
        es: `Se deduplicaron ${coverage.duplicateTracksRemoved} fila(s) con Track URI repetido antes de calcular estadísticas.`,
        en: `Deduplicated ${coverage.duplicateTracksRemoved} row(s) with repeated Track URIs before computing metrics.`,
      },
    });
  }

  if (coverage.skippedInvalidRows > 0) {
    warnings.push({
      code: 'SKIPPED_INVALID_ROWS',
      count: coverage.skippedInvalidRows,
      message: {
        es: `Se omitieron ${coverage.skippedInvalidRows} fila(s) sin Track URI válido.`,
        en: `Skipped ${coverage.skippedInvalidRows} row(s) without a valid Track URI.`,
      },
    });
  }

  return warnings;
}

export function parseExportifyCsv(input: ParseCsvInput): ParseDatasetResult {
  const cleanCsv = stripUtf8Bom(input.csvText);
  if (cleanCsv.trim().length === 0) {
    return {
      ok: false,
      error: {
        code: 'EMPTY_FILE',
        message: {
          es: `El archivo "${input.name}" está vacío.`,
          en: `File "${input.name}" is empty.`,
        },
      },
    };
  }

  const parsed = Papa.parse<Record<string, string>>(cleanCsv, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header) => header.trim(),
  });

  const fields = parsed.meta.fields ?? [];
  if (fields.length === 0) {
    return {
      ok: false,
      error: {
        code: 'MALFORMED_CSV',
        message: {
          es: `No se pudieron leer las cabeceras CSV de "${input.name}".`,
          en: `Could not read CSV headers from "${input.name}".`,
        },
      },
    };
  }

  const fieldSet = new Set(fields);
  const missingColumns = REQUIRED_EXPORTIFY_COLUMNS.filter((col) => !fieldSet.has(col));
  if (missingColumns.length > 0) {
    const joined = missingColumns.join(', ');
    return {
      ok: false,
      error: {
        code: 'MISSING_REQUIRED_COLUMNS',
        missingColumns: [...missingColumns],
        message: {
          es: `El archivo "${input.name}" no tiene el formato Exportify esperado. Faltan columnas críticas: ${joined}.`,
          en: `File "${input.name}" does not match the Exportify format. Missing critical columns: ${joined}.`,
        },
      },
    };
  }

  if (parsed.data.length === 0) {
    if (parsed.errors.length > 0) {
      return {
        ok: false,
        error: {
          code: 'MALFORMED_CSV',
          message: {
            es: `El archivo "${input.name}" tiene un formato CSV dañado y no pudo procesarse.`,
            en: `File "${input.name}" has malformed CSV syntax and could not be parsed.`,
          },
        },
      };
    }

    return {
      ok: false,
      error: {
        code: 'NO_TRACK_ROWS',
        message: {
          es: `El archivo "${input.name}" incluye cabeceras válidas pero no contiene ninguna canción.`,
          en: `File "${input.name}" has valid headers but contains no track rows.`,
        },
      },
    };
  }

  const seenUris = new Set<string>();
  const tracks: ParsedTrack[] = [];
  let duplicateTracksRemoved = 0;
  let skippedInvalidRows = 0;
  let analyzedTracks = 0;
  let partialFeatureTracks = 0;
  let untaggedGenresCount = 0;
  let validAddedAtCount = 0;
  let ignoredSentinel1970Count = 0;
  let emptyAddedAtCount = 0;
  let missingReleaseYearCount = 0;

  for (const row of parsed.data) {
    const trackUri = (row['Track URI'] ?? '').trim();
    if (trackUri.length === 0) {
      skippedInvalidRows++;
      continue;
    }

    if (seenUris.has(trackUri)) {
      duplicateTracksRemoved++;
      continue;
    }
    seenUris.add(trackUri);

    const artists = parseArtists(row['Artist Name(s)']);
    const genres = parseGenres(row['Genres']);
    const { releaseDateRaw, releaseYear } = parseReleaseDate(row['Release Date']);
    const added = parseAddedAt(row['Added At']);
    const { features, hasCompleteAudioFeatures } = parseAudioFeatures(row);

    if (hasCompleteAudioFeatures) {
      analyzedTracks++;
    } else {
      partialFeatureTracks++;
    }

    if (genres.length === 0) {
      untaggedGenresCount++;
    }

    if (added.status === 'valid') {
      validAddedAtCount++;
    } else if (added.status === 'sentinel_1970') {
      ignoredSentinel1970Count++;
    } else if (added.status === 'empty') {
      emptyAddedAtCount++;
    }

    if (releaseYear === null) {
      missingReleaseYearCount++;
    }

    // Added By and ISRC are intentionally discarded at parse time and never retained in memory.
    tracks.push({
      trackUri,
      trackName: (row['Track Name'] ?? '').trim(),
      albumName: (row['Album Name'] ?? '').trim(),
      artists,
      primaryArtist: artists[0] ?? '',
      releaseDateRaw,
      releaseYear,
      durationMs: parseNullableNumber(row['Duration (ms)']),
      popularity: parseNullableNumber(row['Popularity']),
      explicit: parseExplicit(row['Explicit']),
      addedAt: added.addedAt,
      addedYear: added.addedYear,
      addedYearMonth: added.addedYearMonth,
      genres,
      recordLabel: (row['Record Label'] ?? '').trim(),
      features,
      hasCompleteAudioFeatures,
    });
  }

  if (tracks.length === 0) {
    return {
      ok: false,
      error: {
        code: 'NO_TRACK_ROWS',
        message: {
          es: `No se encontraron pistas válidas con Track URI en "${input.name}".`,
          en: `No valid tracks with Track URI were found in "${input.name}".`,
        },
      },
    };
  }

  const savedAlbums = input.role === 'saved_albums' ? groupSavedAlbums(tracks) : [];

  const coverage: ParseCoverage = {
    rawRows: parsed.data.length,
    totalTracks: tracks.length,
    duplicateTracksRemoved,
    skippedInvalidRows,
    analyzedTracks,
    partialFeatureTracks,
    untaggedGenresCount,
    untaggedGenresRatio: tracks.length > 0 ? untaggedGenresCount / tracks.length : 0,
    validAddedAtCount,
    ignoredSentinel1970Count,
    emptyAddedAtCount,
    missingReleaseYearCount,
    savedAlbumsCount: savedAlbums.length,
  };

  return {
    ok: true,
    dataset: {
      id: input.id ?? `${input.role}-${input.name}`,
      name: input.name,
      role: input.role,
      tracks,
      savedAlbums,
      coverage,
      warnings: buildWarnings(coverage),
    },
  };
}

export type DatasetRole = 'primary' | 'liked_songs' | 'saved_albums' | 'extra_playlist';

export interface LocalizedText {
  es: string;
  en: string;
}

export interface AudioFeatures {
  danceability: number | null;
  energy: number | null;
  key: number | null;
  loudness: number | null;
  mode: number | null;
  speechiness: number | null;
  acousticness: number | null;
  instrumentalness: number | null;
  liveness: number | null;
  valence: number | null;
  tempo: number | null;
  timeSignature: number | null;
}

export interface ParsedTrack {
  trackUri: string;
  trackName: string;
  albumName: string;
  artists: string[];
  primaryArtist: string;
  releaseDateRaw: string;
  releaseYear: number | null;
  durationMs: number | null;
  popularity: number | null;
  explicit: boolean;
  addedAt: string | null;
  addedYear: number | null;
  addedYearMonth: string | null;
  genres: string[];
  recordLabel: string;
  features: AudioFeatures;
  hasCompleteAudioFeatures: boolean;
}

export interface SavedAlbum {
  key: string;
  albumName: string;
  releaseDateRaw: string;
  releaseYear: number | null;
  primaryArtist: string;
  trackUris: string[];
  trackCount: number;
}

export interface ParseCoverage {
  rawRows: number;
  totalTracks: number;
  duplicateTracksRemoved: number;
  skippedInvalidRows: number;
  analyzedTracks: number;
  partialFeatureTracks: number;
  untaggedGenresCount: number;
  untaggedGenresRatio: number;
  validAddedAtCount: number;
  ignoredSentinel1970Count: number;
  emptyAddedAtCount: number;
  missingReleaseYearCount: number;
  savedAlbumsCount: number;
}

export type ParseWarningCode =
  | 'NO_VALID_ADDED_AT'
  | 'MISSING_AUDIO_FEATURES'
  | 'UNTAGGED_GENRES'
  | 'DUPLICATE_URIS_REMOVED'
  | 'SKIPPED_INVALID_ROWS';

export interface ParseWarning {
  code: ParseWarningCode;
  count?: number;
  message: LocalizedText;
}

export type ParseErrorCode =
  | 'EMPTY_FILE'
  | 'MALFORMED_CSV'
  | 'MISSING_REQUIRED_COLUMNS'
  | 'NO_TRACK_ROWS';

export interface ParseError {
  code: ParseErrorCode;
  missingColumns?: string[];
  message: LocalizedText;
}

export interface ParsedDataset {
  id: string;
  name: string;
  role: DatasetRole;
  tracks: ParsedTrack[];
  savedAlbums: SavedAlbum[];
  coverage: ParseCoverage;
  warnings: ParseWarning[];
}

export type ParseDatasetResult =
  | { ok: true; dataset: ParsedDataset }
  | { ok: false; error: ParseError };

export interface ParseCsvInput {
  csvText: string;
  name: string;
  role: DatasetRole;
  id?: string;
}

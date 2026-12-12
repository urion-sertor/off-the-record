import { useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  Disc3,
  FileSpreadsheet,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  reassignDatasetRole,
  type DatasetRole,
  type ParseError,
  type ParsedDataset,
} from '../core/parser';
import { loadDemoDatasets, loadLocalCsvFiles } from '../services/csvLoader';

type Locale = 'es' | 'en';
type UploadRoleMode = 'auto' | DatasetRole;

const SINGLETON_ROLES = new Set<DatasetRole>(['primary', 'liked_songs', 'saved_albums']);

const COPY = {
  es: {
    eyebrow: 'S-01 · ESQUELETO DE VERIFICACIÓN DEL PARSER',
    title: 'Off The Record',
    subtitle:
      'Verificación de ingesta Exportify 100 % en cliente. Carga la biblioteca demo anonimizada o sube tus CSVs locales para auditar deduplicación, features ausentes y fechas centinela.',
    loadDemo: 'Cargar biblioteca demo',
    loadingDemo: 'Leyendo archivos...',
    clearAll: 'Limpiar todo',
    roleLabel: 'Rol al subir',
    autoRole: 'Detección automática (por archivo)',
    chooseFiles: 'Seleccionar CSV(s)',
    datasetRoleAria: 'Cambiar rol del archivo',
    removeDatasetAria: 'Eliminar archivo',
    emptyState:
      'Aún no hay datasets en memoria. Pulsa "Cargar biblioteca demo" o selecciona uno o varios CSV de Exportify.',
    tracksLabel: 'Pistas únicas',
    analyzedLabel: 'Features completas',
    untaggedLabel: 'Sin género',
    duplicatesLabel: 'Duplicados quitados',
    validDatesLabel: 'Fechas válidas',
    sentinel1970Label: 'Centinela 1970',
    albumsLabel: 'Álbumes únicos',
    warningsTitle: 'Advertencias de cobertura',
    sampleTracksTitle: 'Muestra parseada (primeras 3 pistas)',
    roles: {
      primary: 'Playlist principal',
      liked_songs: 'Liked Songs',
      saved_albums: 'Saved Albums',
      extra_playlist: 'Playlist extra',
    },
  },
  en: {
    eyebrow: 'S-01 · PARSER VERIFICATION SKELETON',
    title: 'Off The Record',
    subtitle:
      'Client-side Exportify ingestion check. Fetch the anonymized demo pack or upload local CSVs to inspect deduplication, missing audio features, and sentinel timestamps.',
    loadDemo: 'Load sample library',
    loadingDemo: 'Reading files...',
    clearAll: 'Clear all',
    roleLabel: 'Upload role',
    autoRole: 'Auto-detect (by filename)',
    chooseFiles: 'Select CSV(s)',
    datasetRoleAria: 'Change dataset role',
    removeDatasetAria: 'Remove dataset',
    emptyState:
      'No datasets loaded yet. Click "Load sample library" or pick one or more Exportify CSV files.',
    tracksLabel: 'Unique tracks',
    analyzedLabel: 'Complete features',
    untaggedLabel: 'Untagged genres',
    duplicatesLabel: 'Duplicates removed',
    validDatesLabel: 'Valid dates',
    sentinel1970Label: '1970 sentinels',
    albumsLabel: 'Unique albums',
    warningsTitle: 'Coverage notices',
    sampleTracksTitle: 'Parsed sample (first 3 tracks)',
    roles: {
      primary: 'Primary playlist',
      liked_songs: 'Liked Songs',
      saved_albums: 'Saved Albums',
      extra_playlist: 'Extra playlist',
    },
  },
} as const;

function upsertDatasets(existing: ParsedDataset[], incoming: ParsedDataset[]): ParsedDataset[] {
  let next = [...existing];
  for (const item of incoming) {
    next = next.filter((current) => current.id !== item.id);
    if (SINGLETON_ROLES.has(item.role)) {
      next = next.filter((current) => current.role !== item.role);
    }
    next.push(item);
  }
  return next;
}

export function App() {
  const [locale, setLocale] = useState<Locale>('es');
  const [datasets, setDatasets] = useState<ParsedDataset[]>([]);
  const [errors, setErrors] = useState<ParseError[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadRoleMode, setUploadRoleMode] = useState<UploadRoleMode>('auto');

  const t = COPY[locale];

  async function handleLoadDemo() {
    setIsLoading(true);
    setErrors([]);
    try {
      const results = await loadDemoDatasets();
      const loaded: ParsedDataset[] = [];
      const failed: ParseError[] = [];

      for (const result of results) {
        if (result.ok) {
          loaded.push(result.dataset);
        } else {
          failed.push(result.error);
        }
      }

      setDatasets(loaded);
      setErrors(failed);
    } catch {
      setErrors([
        {
          code: 'EMPTY_FILE',
          message: {
            es: 'Error de red al cargar los archivos demo desde /demo/.',
            en: 'Network error while fetching demo files from /demo/.',
          },
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleLocalFilesChange(event: ChangeEvent<HTMLInputElement>) {
    const fileList = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = '';
    if (fileList.length === 0) return;

    setIsLoading(true);
    try {
      const results = await loadLocalCsvFiles(
        fileList,
        uploadRoleMode,
        datasets.map((item) => item.role),
      );

      const loaded: ParsedDataset[] = [];
      const failed: ParseError[] = [];
      for (const result of results) {
        if (result.ok) {
          loaded.push(result.dataset);
        } else {
          failed.push(result.error);
        }
      }

      if (loaded.length > 0) {
        setDatasets((prev) => upsertDatasets(prev, loaded));
      }
      setErrors(failed);
    } finally {
      setIsLoading(false);
    }
  }

  function handleChangeDatasetRole(datasetId: string, nextRole: DatasetRole) {
    setDatasets((prev) => {
      const target = prev.find((item) => item.id === datasetId);
      if (!target || target.role === nextRole) return prev;

      return prev.map((item) => {
        if (item.id === datasetId) {
          return reassignDatasetRole(item, nextRole);
        }
        // Keep singleton roles unique by demoting any displaced singleton to extra_playlist.
        if (SINGLETON_ROLES.has(nextRole) && item.role === nextRole) {
          return reassignDatasetRole(item, 'extra_playlist');
        }
        return item;
      });
    });
  }

  function handleRemoveDataset(datasetId: string) {
    setDatasets((prev) => prev.filter((item) => item.id !== datasetId));
  }

  function handleClearAll() {
    setDatasets([]);
    setErrors([]);
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
          <div className="min-w-0 max-w-2xl">
            <p className="font-mono-tabular text-xs tracking-widest text-[var(--accent-brass)]">
              {t.eyebrow}
            </p>
            <h1 className="font-display mt-2 text-3xl font-normal tracking-tight sm:text-4xl">
              {t.title}
            </h1>
            <p className="mt-3 text-sm text-[var(--ink-secondary)] sm:text-base">{t.subtitle}</p>
          </div>

          <div
            role="group"
            aria-label="Language"
            className="inline-flex border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
          >
            {(['es', 'en'] as const).map((lang) => {
              const active = locale === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLocale(lang)}
                  className={`font-mono-tabular cursor-pointer px-3 py-1.5 text-xs uppercase transition-colors ${
                    active
                      ? 'bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </header>

        <section className="mt-8 grid gap-4 border-b border-[var(--border-hairline)] pb-8 sm:grid-cols-[1fr_auto] sm:items-end">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="csv-role-select"
                className="block text-xs font-medium tracking-wide text-[var(--ink-secondary)]"
              >
                {t.roleLabel}
              </label>
              <select
                id="csv-role-select"
                value={uploadRoleMode}
                onChange={(event) => setUploadRoleMode(event.target.value as UploadRoleMode)}
                className="mt-1.5 w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--accent-vermilion)] focus:outline-none"
              >
                <option value="auto">{t.autoRole}</option>
                <option value="primary">{t.roles.primary}</option>
                <option value="liked_songs">{t.roles.liked_songs}</option>
                <option value="saved_albums">{t.roles.saved_albums}</option>
                <option value="extra_playlist">{t.roles.extra_playlist}</option>
              </select>
            </div>

            <label className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-elevated)]">
              <Upload className="h-4 w-4 text-[var(--ink-secondary)]" strokeWidth={1.5} />
              <span>{t.chooseFiles}</span>
              <input
                type="file"
                accept=".csv,text/csv"
                multiple
                onChange={handleLocalFilesChange}
                className="sr-only"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {datasets.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-secondary)] transition-colors hover:border-[var(--state-error)]/60 hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
                <span>{t.clearAll}</span>
              </button>
            )}

            <button
              type="button"
              disabled={isLoading}
              onClick={handleLoadDemo}
              className="inline-flex cursor-pointer items-center justify-center gap-2 bg-[var(--accent-vermilion)] px-5 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
              ) : (
                <Disc3 className="h-4 w-4" strokeWidth={1.5} />
              )}
              <span>{isLoading ? t.loadingDemo : t.loadDemo}</span>
            </button>
          </div>
        </section>

        {errors.length > 0 && (
          <section
            role="alert"
            className="mt-6 border border-[var(--state-error)]/50 bg-[var(--bg-surface)] p-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--state-error)]"
                strokeWidth={1.5}
              />
              <div className="min-w-0 space-y-1 text-sm">
                {errors.map((error, index) => (
                  <p key={`${error.code}-${index}`} className="break-words text-[var(--ink-primary)]">
                    {error.message[locale]}
                  </p>
                ))}
              </div>
            </div>
          </section>
        )}

        {datasets.length === 0 && errors.length === 0 ? (
          <section className="mt-8 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--ink-secondary)]">
            {t.emptyState}
          </section>
        ) : (
          <section className="mt-8 divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
            {datasets.map((dataset) => {
              const untaggedPct = Math.round(dataset.coverage.untaggedGenresRatio * 100);
              return (
                <article key={dataset.id} className="py-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <FileSpreadsheet
                        className="h-4 w-4 shrink-0 text-[var(--accent-vermilion)]"
                        strokeWidth={1.5}
                      />
                      <h2 className="truncate font-medium text-[var(--ink-primary)]">
                        {dataset.name}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`${t.datasetRoleAria}: ${dataset.name}`}
                        value={dataset.role}
                        onChange={(event) =>
                          handleChangeDatasetRole(dataset.id, event.target.value as DatasetRole)
                        }
                        className="font-mono-tabular border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--state-ok)] focus:border-[var(--accent-vermilion)] focus:outline-none"
                      >
                        <option value="primary">{t.roles.primary}</option>
                        <option value="liked_songs">{t.roles.liked_songs}</option>
                        <option value="saved_albums">{t.roles.saved_albums}</option>
                        <option value="extra_playlist">{t.roles.extra_playlist}</option>
                      </select>

                      <button
                        type="button"
                        aria-label={`${t.removeDatasetAria}: ${dataset.name}`}
                        onClick={() => handleRemoveDataset(dataset.id)}
                        className="inline-flex cursor-pointer items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 text-[var(--ink-secondary)] transition-colors hover:border-[var(--state-error)]/60 hover:text-[var(--state-error)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                    <div>
                      <dt className="text-xs text-[var(--ink-secondary)]">{t.tracksLabel}</dt>
                      <dd className="font-mono-tabular mt-0.5 text-lg text-[var(--ink-primary)]">
                        {dataset.coverage.totalTracks}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[var(--ink-secondary)]">{t.analyzedLabel}</dt>
                      <dd className="font-mono-tabular mt-0.5 text-lg text-[var(--ink-primary)]">
                        {dataset.coverage.analyzedTracks} / {dataset.coverage.totalTracks}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[var(--ink-secondary)]">{t.untaggedLabel}</dt>
                      <dd className="font-mono-tabular mt-0.5 text-lg text-[var(--accent-brass)]">
                        {untaggedPct}%
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[var(--ink-secondary)]">
                        {dataset.role === 'saved_albums' ? t.albumsLabel : t.duplicatesLabel}
                      </dt>
                      <dd className="font-mono-tabular mt-0.5 text-lg text-[var(--ink-primary)]">
                        {dataset.role === 'saved_albums'
                          ? dataset.coverage.savedAlbumsCount
                          : dataset.coverage.duplicateTracksRemoved}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[var(--ink-secondary)]">{t.validDatesLabel}</dt>
                      <dd className="font-mono-tabular mt-0.5 text-sm text-[var(--ink-secondary)]">
                        {dataset.coverage.validAddedAtCount}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[var(--ink-secondary)]">{t.sentinel1970Label}</dt>
                      <dd className="font-mono-tabular mt-0.5 text-sm text-[var(--ink-secondary)]">
                        {dataset.coverage.ignoredSentinel1970Count}
                      </dd>
                    </div>
                    {dataset.role === 'saved_albums' && (
                      <div>
                        <dt className="text-xs text-[var(--ink-secondary)]">{t.duplicatesLabel}</dt>
                        <dd className="font-mono-tabular mt-0.5 text-sm text-[var(--ink-secondary)]">
                          {dataset.coverage.duplicateTracksRemoved}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {dataset.warnings.length > 0 && (
                    <div className="mt-4 border-l-2 border-[var(--state-warn)] pl-3">
                      <p className="text-xs font-medium text-[var(--state-warn)]">
                        {t.warningsTitle}
                      </p>
                      <ul className="mt-1 space-y-1 text-xs text-[var(--ink-secondary)]">
                        {dataset.warnings.map((warning) => (
                          <li key={warning.code}>{warning.message[locale]}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-4">
                    <p className="text-xs text-[var(--ink-muted)]">{t.sampleTracksTitle}</p>
                    <ul className="mt-2 divide-y divide-[var(--border-hairline)]">
                      {dataset.tracks.slice(0, 3).map((track) => (
                        <li
                          key={track.trackUri}
                          className="flex flex-wrap items-baseline justify-between gap-2 py-1.5 text-xs"
                        >
                          <div className="min-w-0 flex-1 truncate">
                            <span className="text-[var(--ink-primary)]">{track.trackName}</span>
                            <span className="text-[var(--ink-secondary)]">
                              {' · '}
                              {track.artists.join(', ')}
                            </span>
                          </div>
                          <span className="font-mono-tabular shrink-0 text-[var(--ink-secondary)]">
                            {track.releaseYear ?? '—'} ·{' '}
                            {track.features.tempo !== null
                              ? `${Math.round(track.features.tempo)} BPM`
                              : '—'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}

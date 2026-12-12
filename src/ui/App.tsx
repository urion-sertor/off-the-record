import { useState, type ChangeEvent } from 'react';
import { AlertTriangle, CheckCircle2, Disc3, FileSpreadsheet, Loader2, Upload } from 'lucide-react';
import type { DatasetRole, ParseError, ParsedDataset } from '../core/parser';
import { loadDemoDatasets, loadLocalCsvFile } from '../services/csvLoader';

type Locale = 'es' | 'en';

const COPY = {
  es: {
    eyebrow: 'S-01 · ESQUELETO DE VERIFICACIÓN DEL PARSER',
    title: 'Off The Record',
    subtitle:
      'Verificación de ingesta Exportify 100 % en cliente. Carga la biblioteca demo anonimizada o prueba un CSV local para auditar deduplicación, features ausentes y fechas centinela.',
    loadDemo: 'Cargar biblioteca demo',
    loadingDemo: 'Leyendo archivos demo...',
    localTitle: 'Probar CSV local',
    roleLabel: 'Rol del archivo',
    chooseFile: 'Seleccionar archivo .csv',
    emptyState: 'Aún no hay datasets en memoria. Pulsa "Cargar biblioteca demo" o selecciona un CSV de Exportify.',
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
      'Client-side Exportify ingestion check. Fetch the anonymized demo pack or test a local CSV to inspect deduplication, missing audio features, and sentinel timestamps.',
    loadDemo: 'Load sample library',
    loadingDemo: 'Reading demo files...',
    localTitle: 'Test local CSV',
    roleLabel: 'Dataset role',
    chooseFile: 'Select .csv file',
    emptyState: 'No datasets loaded yet. Click "Load sample library" or pick an Exportify CSV file.',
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

export function App() {
  const [locale, setLocale] = useState<Locale>('es');
  const [datasets, setDatasets] = useState<ParsedDataset[]>([]);
  const [errors, setErrors] = useState<ParseError[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<DatasetRole>('primary');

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

  async function handleLocalFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setIsLoading(true);
    try {
      const result = await loadLocalCsvFile(file, selectedRole);
      if (result.ok) {
        setErrors([]);
        setDatasets((prev) => {
          const withoutSameRole = prev.filter((item) => item.id !== result.dataset.id);
          return [...withoutSameRole, result.dataset];
        });
      } else {
        setErrors([result.error]);
      }
    } finally {
      setIsLoading(false);
    }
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

        <section className="mt-8 grid gap-6 border-b border-[var(--border-hairline)] pb-8 sm:grid-cols-[1fr_auto] sm:items-end">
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
                value={selectedRole}
                onChange={(event) => setSelectedRole(event.target.value as DatasetRole)}
                className="mt-1.5 w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--accent-vermilion)] focus:outline-none"
              >
                <option value="primary">{t.roles.primary}</option>
                <option value="liked_songs">{t.roles.liked_songs}</option>
                <option value="saved_albums">{t.roles.saved_albums}</option>
                <option value="extra_playlist">{t.roles.extra_playlist}</option>
              </select>
            </div>

            <label className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-elevated)]">
              <Upload className="h-4 w-4 text-[var(--ink-secondary)]" strokeWidth={1.5} />
              <span>{t.chooseFile}</span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleLocalFileChange}
                className="sr-only"
              />
            </label>
          </div>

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
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileSpreadsheet
                        className="h-4 w-4 shrink-0 text-[var(--accent-vermilion)]"
                        strokeWidth={1.5}
                      />
                      <h2 className="truncate font-medium text-[var(--ink-primary)]">
                        {dataset.name}
                      </h2>
                    </div>
                    <span className="font-mono-tabular inline-flex items-center gap-1.5 text-xs text-[var(--state-ok)]">
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      {t.roles[dataset.role]}
                    </span>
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
                            {track.features.tempo !== null ? `${Math.round(track.features.tempo)} BPM` : '—'}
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

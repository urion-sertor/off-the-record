import { Fragment, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import {
  buildAlbumKey,
  type ExplorerSortField,
  type ExplorerSortSpec,
  type ExplorerTrackRow,
} from '../../core/explorer';
import { formatKeyModeLabel, formatShortKeyModeLabel } from '../../core/stats';
import type { Locale } from '../../core/stories';
import {
  formatArtistsList,
  formatBpm,
  formatDb,
  formatInteger,
  formatPercent,
} from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';

interface ExplorerTracksTableProps {
  rows: readonly ExplorerTrackRow[];
  sort: ExplorerSortSpec;
  locale: Locale;
  hasActiveFilters: boolean;
  onSortChange: (nextSort: ExplorerSortSpec) => void;
  onSelectArtist: (artist: string) => void;
  onSelectGenre: (genre: string) => void;
  onSelectDecade: (decade: number) => void;
  onOpenAlbum: (albumKey: string) => void;
  onResetFilters: () => void;
}

const PAGE_SIZE = 50;

function formatTrackDurationClock(durationMs: number | null): string {
  if (durationMs === null || durationMs <= 0) return '—';
  const totalSec = Math.round(durationMs / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function formatKeyShort(key: number | null, mode: number | null): string {
  if (key === null || key < 0 || key > 11) return '—';
  if (mode === 0 || mode === 1) {
    return formatShortKeyModeLabel(key, mode);
  }
  return formatShortKeyModeLabel(key, 1).replace(/m$/, '');
}

function formatKeyLong(key: number | null, mode: number | null, locale: Locale): string {
  if (key === null || key < 0 || key > 11) return '—';
  if (mode === 0 || mode === 1) {
    return formatKeyModeLabel(key, mode, locale);
  }
  return '—';
}

const UNIT_FEATURES = [
  'danceability',
  'energy',
  'valence',
  'acousticness',
  'instrumentalness',
  'speechiness',
  'liveness',
] as const;

export function ExplorerTracksTable({
  rows,
  sort,
  locale,
  hasActiveFilters,
  onSortChange,
  onSelectArtist,
  onSelectGenre,
  onSelectDecade,
  onOpenAlbum,
  onResetFilters,
}: ExplorerTracksTableProps) {
  const t = UI_MESSAGES[locale];
  const querySignature = `${rows.length}:${sort.field}:${sort.direction}:${rows[0]?.track.trackUri ?? ''}`;
  const [pageState, setPageState] = useState<{ sig: string; page: number }>({
    sig: querySignature,
    page: 1,
  });
  const [expandedUri, setExpandedUri] = useState<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = pageState.sig === querySignature ? pageState.page : 1;
  const safePage = Math.min(currentPage, totalPages);

  function goToPage(nextPage: number) {
    setPageState({ sig: querySignature, page: Math.max(1, Math.min(totalPages, nextPage)) });
    setExpandedUri(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageRows = rows.slice(startIndex, startIndex + PAGE_SIZE);

  function toggleSort(field: ExplorerSortField) {
    if (sort.field === field) {
      onSortChange({
        field,
        direction: sort.direction === 'asc' ? 'desc' : 'asc',
      });
    } else {
      const defaultDesc =
        field === 'popularity' ||
        field === 'tempo' ||
        field === 'energy' ||
        field === 'valence' ||
        field === 'releaseYear' ||
        field === 'durationMs' ||
        field === 'loudness';
      onSortChange({
        field,
        direction: defaultDesc ? 'desc' : 'asc',
      });
    }
  }

  function renderSortIcon(field: ExplorerSortField) {
    if (sort.field !== field) {
      return (
        <ArrowUpDown className="h-3 w-3 text-[var(--ink-muted)]" strokeWidth={1.5} aria-hidden="true" />
      );
    }
    return sort.direction === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-[var(--accent-vermilion)]" strokeWidth={1.75} aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3 w-3 text-[var(--accent-vermilion)]" strokeWidth={1.75} aria-hidden="true" />
    );
  }

  function renderExpandedSheet(row: ExplorerTrackRow) {
    const { track } = row;
    const decade = track.releaseYear !== null ? Math.floor(track.releaseYear / 10) * 10 : null;

    return (
      <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 px-4 py-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: 7 Normalized Audio Features (0..100%) */}
          <div className="lg:col-span-7">
            <p className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[var(--accent-brass)]">
              {t.explorer.sheetAudioFeaturesTitle}
            </p>

            <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {UNIT_FEATURES.map((featureKey) => {
                const value = track.features[featureKey];
                const pct = value !== null ? Math.max(0, Math.min(100, Math.round(value * 100))) : null;
                return (
                  <div key={featureKey}>
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <dt className="text-[var(--ink-secondary)]">
                        {t.explorer.featureLabels[featureKey]}
                      </dt>
                      <dd className="font-mono-tabular text-[11px] text-[var(--ink-primary)]">
                        {value !== null ? formatPercent(value, locale) : '—'}
                      </dd>
                    </div>
                    <div className="mt-1 h-1 w-full bg-[var(--bg-canvas)]">
                      {pct !== null ? (
                        <div
                          className="h-full bg-[var(--accent-vermilion)]/85"
                          style={{ width: `${pct}%` }}
                        />
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </dl>

            {/* Studio Scalar Readings */}
            <dl className="font-mono-tabular mt-4 grid grid-cols-2 gap-3 border-t border-[var(--border-hairline)] pt-3 text-xs sm:grid-cols-4">
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                  Tempo
                </dt>
                <dd className="mt-0.5 text-[var(--ink-primary)]">
                  {track.features.tempo !== null && track.features.tempo > 0
                    ? formatBpm(track.features.tempo, locale)
                    : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                  {t.explorer.featureLabels.loudness}
                </dt>
                <dd className="mt-0.5 text-[var(--ink-primary)]">
                  {formatDb(track.features.loudness, locale)}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                  {t.explorer.filterKeyMode}
                </dt>
                <dd className="mt-0.5 text-[var(--ink-primary)]">
                  {formatKeyLong(track.features.key, track.features.mode, locale)}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                  {t.explorer.featureLabels.timeSignature}
                </dt>
                <dd className="mt-0.5 text-[var(--ink-primary)]">
                  {track.features.timeSignature !== null ? `${track.features.timeSignature}/4` : '—'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right: Metadata + Drill-down Pills + Dataset Membership */}
          <div className="space-y-4 border-t border-[var(--border-hairline)] pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div>
              <p className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
                {t.explorer.sheetMetadataTitle}
              </p>

              <dl className="mt-2.5 space-y-1.5 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--ink-secondary)]">{t.explorer.sheetAlbum}</dt>
                  <dd className="min-w-0 truncate text-right text-[var(--ink-primary)]">
                    {track.albumName ? (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenAlbum(buildAlbumKey(track.albumName, track.releaseDateRaw))
                        }
                        aria-label={t.explorer.albumOpenAria(track.albumName)}
                        className="max-w-full cursor-pointer truncate text-right text-[var(--ink-primary)] underline decoration-[var(--border-hairline)] underline-offset-2 transition-colors hover:text-[var(--accent-vermilion)] hover:decoration-[var(--accent-vermilion)]"
                      >
                        {track.albumName}
                      </button>
                    ) : (
                      '—'
                    )}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--ink-secondary)]">{t.explorer.sheetRelease}</dt>
                  <dd className="font-mono-tabular text-[var(--ink-primary)]">
                    {track.releaseDateRaw || '—'}
                    {decade !== null ? (
                      <button
                        type="button"
                        onClick={() => onSelectDecade(decade)}
                        className="ml-2 cursor-pointer text-[11px] text-[var(--accent-brass)] underline-offset-2 hover:underline"
                      >
                        ({decade}s)
                      </button>
                    ) : null}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--ink-secondary)]">{t.explorer.sheetAddedAt}</dt>
                  <dd className="font-mono-tabular text-[var(--ink-secondary)]">
                    {track.addedAt ? track.addedAt.slice(0, 10) : t.explorer.sheetAddedAtUnknown}
                  </dd>
                </div>
                {track.recordLabel ? (
                  <div className="flex justify-between gap-3">
                    <dt className="text-[var(--ink-secondary)]">{t.explorer.sheetLabel}</dt>
                    <dd className="min-w-0 truncate text-right text-[var(--ink-secondary)]">
                      {track.recordLabel}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>

            {/* Clickable Artists & Genres Drill-down */}
            <div>
              <p className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                {t.explorer.sheetFilterByArtistGenre}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {track.artists.map((artist) => (
                  <button
                    key={artist}
                    type="button"
                    onClick={() => onSelectArtist(artist)}
                    className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]"
                  >
                    {artist}
                  </button>
                ))}
                {track.genres.map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => onSelectGenre(genre)}
                    className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] capitalize text-[var(--accent-brass)] transition-colors hover:border-[var(--accent-brass)]"
                  >
                    {genre}
                  </button>
                ))}
              </div>
            </div>

            {/* Datasets Presence */}
            {row.datasetRoles.length > 0 ? (
              <div>
                <p className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                  {t.explorer.sheetPresentIn}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {row.datasetRoles.map((role, idx) => (
                    <span
                      key={`${row.datasetIds[idx]}-${idx}`}
                      className="font-mono-tabular border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]"
                    >
                      {t.roles[role]}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="border-b border-[var(--border-hairline)] py-14 text-center">
        <p className="font-display text-xl text-[var(--ink-primary)]">
          {t.explorer.emptyTitle}
        </p>
        <p className="mx-auto mt-2 max-w-md text-xs text-[var(--ink-secondary)]">
          {t.explorer.emptyBody}
        </p>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex cursor-pointer items-center gap-1.5 border border-[var(--accent-vermilion)]/70 bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
            <span>{t.explorer.clearFiltersCta}</span>
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      {/* Mobile Compact Sort Bar (< md) */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] py-2.5 md:hidden">
        <label htmlFor="explorer-mobile-sort" className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
          {t.explorer.mobileSortLabel}
        </label>
        <div className="flex items-center gap-1.5">
          <select
            id="explorer-mobile-sort"
            value={sort.field}
            onChange={(event) =>
              onSortChange({
                field: event.target.value as ExplorerSortField,
                direction: sort.direction,
              })
            }
            className="h-8 cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--ink-primary)]"
          >
            <option value="popularity">{t.explorer.colPopularity}</option>
            <option value="trackName">{t.explorer.colTrack}</option>
            <option value="primaryArtist">{t.explorer.filterArtist}</option>
            <option value="releaseYear">{t.explorer.colYear}</option>
            <option value="tempo">BPM</option>
            <option value="valence">Valence</option>
            <option value="energy">Energy</option>
            <option value="durationMs">{t.explorer.colDuration}</option>
          </select>
          <button
            type="button"
            aria-label={t.explorer.toggleSortDirAria}
            onClick={() =>
              onSortChange({
                field: sort.field,
                direction: sort.direction === 'asc' ? 'desc' : 'asc',
              })
            }
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
          >
            {sort.direction === 'asc' ? (
              <ArrowUp className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
            ) : (
              <ArrowDown className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Compact Editorial Rows (< md, zero clunky horizontal scroll) */}
      <div className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)] md:hidden">
        {pageRows.map((row) => {
          const { track } = row;
          const isExpanded = expandedUri === track.trackUri;
          return (
            <div key={track.trackUri}>
              <div
                role="button"
                tabIndex={0}
                aria-expanded={isExpanded}
                onClick={() => setExpandedUri(isExpanded ? null : track.trackUri)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setExpandedUri(isExpanded ? null : track.trackUri);
                  }
                }}
                className={`block w-full cursor-pointer px-2.5 py-3.5 text-left transition-colors ${
                  isExpanded ? 'bg-[var(--bg-surface)]/75' : 'hover:bg-[var(--bg-surface)]/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                      {track.trackName}
                      {track.explicit ? (
                        <span className="font-mono-tabular ml-1.5 inline-block border border-[var(--border-hairline)] px-1 text-[9px] text-[var(--ink-secondary)]">
                          E
                        </span>
                      ) : null}
                    </p>
                    <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[var(--ink-secondary)]">
                      <span className="min-w-0 max-w-full truncate">
                        {formatArtistsList(track.artists, locale)}
                      </span>
                      {track.albumName ? (
                        <>
                          <span aria-hidden="true" className="shrink-0 text-[var(--ink-muted)]">
                            ·
                          </span>
                          <button
                            type="button"
                            aria-label={t.explorer.albumOpenAria(track.albumName)}
                            onClick={(event) => {
                              event.stopPropagation();
                              onOpenAlbum(buildAlbumKey(track.albumName, track.releaseDateRaw));
                            }}
                            className="min-w-0 max-w-full cursor-pointer truncate text-left text-[var(--ink-secondary)] underline decoration-[var(--border-hairline)] underline-offset-2 transition-colors hover:text-[var(--accent-vermilion)] hover:decoration-[var(--accent-vermilion)]"
                          >
                            {track.albumName}
                          </button>
                        </>
                      ) : null}
                      {track.releaseYear ? (
                        <span className="font-mono-tabular shrink-0 text-[11px] text-[var(--ink-secondary)]">
                          · {track.releaseYear}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <span className="shrink-0 pt-0.5 text-[var(--ink-muted)]">
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
                    ) : (
                      <ChevronDown className="h-4 w-4" strokeWidth={1.5} />
                    )}
                  </span>
                </div>

                <div className="font-mono-tabular mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--ink-secondary)]">
                  <span>
                    {t.explorer.colPopularity}{' '}
                    <strong className="font-normal text-[var(--ink-primary)]">
                      {track.popularity !== null ? track.popularity : '—'}
                    </strong>
                  </span>
                  <span>
                    {track.features.tempo !== null && track.features.tempo > 0
                      ? `${Math.round(track.features.tempo)} BPM`
                      : '— BPM'}
                  </span>
                  <span>{formatKeyShort(track.features.key, track.features.mode)}</span>
                  <span>
                    V {track.features.valence !== null ? formatPercent(track.features.valence, locale) : '—'}
                  </span>
                  <span>
                    E {track.features.energy !== null ? formatPercent(track.features.energy, locale) : '—'}
                  </span>
                </div>
              </div>

              {isExpanded ? renderExpandedSheet(row) : null}
            </div>
          );
        })}
      </div>

      {/* Desktop Full Sortable Table (md+) */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border-hairline)] font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              <th scope="col" className="py-3 pl-3 pr-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('trackName')}
                  className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[var(--ink-primary)]"
                >
                  <span>{t.explorer.colTrack}</span>
                  {renderSortIcon('trackName')}
                </button>
              </th>
              <th scope="col" className="px-2 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('releaseYear')}
                  className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[var(--ink-primary)]"
                >
                  <span>{t.explorer.colYear}</span>
                  {renderSortIcon('releaseYear')}
                </button>
              </th>
              <th scope="col" className="px-2 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('key')}
                  className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[var(--ink-primary)]"
                >
                  <span>{t.explorer.colKey}</span>
                  {renderSortIcon('key')}
                </button>
              </th>
              <th scope="col" className="px-2 py-3 text-right font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('tempo')}
                  className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[var(--ink-primary)]"
                >
                  <span>BPM</span>
                  {renderSortIcon('tempo')}
                </button>
              </th>
              <th scope="col" className="px-2 py-3 text-right font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('popularity')}
                  className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[var(--ink-primary)]"
                >
                  <span>{t.explorer.colPopularity}</span>
                  {renderSortIcon('popularity')}
                </button>
              </th>
              <th scope="col" className="px-2 py-3 text-right font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('valence')}
                  className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[var(--ink-primary)]"
                >
                  <span>Val</span>
                  {renderSortIcon('valence')}
                </button>
              </th>
              <th scope="col" className="px-2 py-3 text-right font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('energy')}
                  className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[var(--ink-primary)]"
                >
                  <span>Ene</span>
                  {renderSortIcon('energy')}
                </button>
              </th>
              <th scope="col" className="py-3 pl-2 text-right font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('durationMs')}
                  className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[var(--ink-primary)]"
                >
                  <span>{t.explorer.colDuration}</span>
                  {renderSortIcon('durationMs')}
                </button>
              </th>
              <th scope="col" className="w-10 py-3 pr-3" />
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
            {pageRows.map((row) => {
              const { track } = row;
              const isExpanded = expandedUri === track.trackUri;
              return (
                <Fragment key={track.trackUri}>
                  <tr
                    tabIndex={0}
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedUri(isExpanded ? null : track.trackUri)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setExpandedUri(isExpanded ? null : track.trackUri);
                      }
                    }}
                    className={`cursor-pointer transition-colors ${
                      isExpanded
                        ? 'bg-[var(--bg-surface)]'
                        : 'hover:bg-[var(--bg-elevated)]/65'
                    }`}
                  >
                    <td className="max-w-[340px] py-3 pl-3 pr-3">
                      <p className="truncate font-medium text-[var(--ink-primary)]">
                        {track.trackName}
                        {track.explicit ? (
                          <span className="font-mono-tabular ml-1.5 inline-block border border-[var(--border-hairline)] px-1 text-[9px] text-[var(--ink-secondary)]">
                            E
                          </span>
                        ) : null}
                      </p>
                      <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[11px] text-[var(--ink-secondary)]">
                        <span className="min-w-0 max-w-[56%] truncate">
                          {formatArtistsList(track.artists, locale)}
                        </span>
                        {track.albumName ? (
                          <>
                            <span aria-hidden="true" className="shrink-0 text-[var(--ink-muted)]">
                              ·
                            </span>
                            <button
                              type="button"
                              aria-label={t.explorer.albumOpenAria(track.albumName)}
                              onClick={(event) => {
                                event.stopPropagation();
                                onOpenAlbum(buildAlbumKey(track.albumName, track.releaseDateRaw));
                              }}
                              className="min-w-0 flex-1 cursor-pointer truncate text-left text-[var(--ink-secondary)] underline decoration-[var(--border-hairline)] underline-offset-2 transition-colors hover:text-[var(--accent-vermilion)] hover:decoration-[var(--accent-vermilion)]"
                            >
                              {track.albumName}
                            </button>
                          </>
                        ) : null}
                      </div>
                    </td>

                    <td className="font-mono-tabular whitespace-nowrap px-2 py-3 text-[var(--ink-secondary)]">
                      {track.releaseYear ?? '—'}
                    </td>

                    <td className="font-mono-tabular whitespace-nowrap px-2 py-3 text-[var(--ink-secondary)]">
                      {formatKeyShort(track.features.key, track.features.mode)}
                    </td>

                    <td className="font-mono-tabular whitespace-nowrap px-2 py-3 text-right text-[var(--ink-primary)]">
                      {track.features.tempo !== null && track.features.tempo > 0
                        ? Math.round(track.features.tempo)
                        : '—'}
                    </td>

                    <td className="font-mono-tabular whitespace-nowrap px-2 py-3 text-right">
                      {track.popularity !== null ? (
                        <span
                          className={
                            track.popularity >= 70
                              ? 'text-[var(--accent-vermilion)]'
                              : track.popularity < 30
                                ? 'text-[var(--accent-brass)]'
                                : 'text-[var(--ink-primary)]'
                          }
                        >
                          {track.popularity}
                        </span>
                      ) : (
                        <span className="text-[var(--ink-secondary)]">—</span>
                      )}
                    </td>

                    <td className="font-mono-tabular whitespace-nowrap px-2 py-3 text-right text-[var(--ink-secondary)]">
                      {track.features.valence !== null
                        ? formatPercent(track.features.valence, locale)
                        : '—'}
                    </td>

                    <td className="font-mono-tabular whitespace-nowrap px-2 py-3 text-right text-[var(--ink-secondary)]">
                      {track.features.energy !== null
                        ? formatPercent(track.features.energy, locale)
                        : '—'}
                    </td>

                    <td className="font-mono-tabular whitespace-nowrap py-3 pl-2 text-right text-[var(--ink-secondary)]">
                      {formatTrackDurationClock(track.durationMs)}
                    </td>

                    <td className="py-3 pl-2 pr-3 text-right text-[var(--ink-muted)]">
                      {isExpanded ? (
                        <ChevronUp
                          className="ml-auto h-3.5 w-3.5 text-[var(--accent-vermilion)]"
                          strokeWidth={1.5}
                        />
                      ) : (
                        <ChevronDown className="ml-auto h-3.5 w-3.5" strokeWidth={1.5} />
                      )}
                    </td>
                  </tr>

                  {isExpanded ? (
                    <tr>
                      <td colSpan={9} className="p-0">
                        {renderExpandedSheet(row)}
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <p className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
            {formatInteger(startIndex + 1, locale)}–
            {formatInteger(Math.min(startIndex + PAGE_SIZE, rows.length), locale)} /{' '}
            {formatInteger(rows.length, locale)}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => goToPage(safePage - 1)}
              className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-secondary)]/60 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{t.explorer.prevPage}</span>
            </button>
            <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => goToPage(safePage + 1)}
              className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-secondary)]/60 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <span>{t.explorer.nextPage}</span>
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

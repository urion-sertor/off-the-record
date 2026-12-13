import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Disc3,
  RotateCcw,
} from 'lucide-react';
import {
  filterExplorerAlbums,
  sortExplorerAlbums,
  type ExplorerAlbumFilterCounts,
  type ExplorerAlbumFilterMode,
  type ExplorerAlbumSortField,
  type ExplorerAlbumSortSpec,
  type ExplorerAlbumSummary,
} from '../../core/explorer';
import { QUADRANT_LABELS } from '../../core/stats';
import type { Locale } from '../../core/stories';
import {
  formatBpm,
  formatDb,
  formatDurationReadable,
  formatInteger,
} from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';
import { ExplorerCapsuleNote } from './ExplorerCapsuleNote';

interface ExplorerAlbumsTabProps {
  albums: readonly ExplorerAlbumSummary[];
  albumCounts: ExplorerAlbumFilterCounts;
  filterMode: ExplorerAlbumFilterMode;
  hasSavedAlbumsDataset: boolean;
  hasActiveFilters: boolean;
  isNarrowed: boolean;
  filteredTotalTracks: number;
  aiAlbumNote: string | null;
  baseAlbumCapsule: string;
  locale: Locale;
  onFilterModeChange: (mode: ExplorerAlbumFilterMode) => void;
  onOpenAlbum: (albumKey: string) => void;
  onSelectArtist: (artist: string) => void;
  onResetFilters: () => void;
}

const PAGE_SIZE = 40;

export function ExplorerAlbumsTab({
  albums,
  albumCounts,
  filterMode,
  hasSavedAlbumsDataset,
  hasActiveFilters,
  isNarrowed,
  filteredTotalTracks,
  aiAlbumNote,
  baseAlbumCapsule,
  locale,
  onFilterModeChange,
  onOpenAlbum,
  onSelectArtist,
  onResetFilters,
}: ExplorerAlbumsTabProps) {
  const t = UI_MESSAGES[locale];
  const [sort, setSort] = useState<ExplorerAlbumSortSpec>({
    field: 'trackCount',
    direction: 'desc',
  });

  const visibleAlbums = useMemo(() => {
    const modeFiltered = filterExplorerAlbums(albums, filterMode);
    return sortExplorerAlbums(modeFiltered, sort.field, sort.direction);
  }, [albums, filterMode, sort]);

  const querySignature = `${visibleAlbums.length}:${filterMode}:${sort.field}:${sort.direction}:${visibleAlbums[0]?.key ?? ''}`;
  const [pageState, setPageState] = useState<{ sig: string; page: number }>({
    sig: querySignature,
    page: 1,
  });

  const totalPages = Math.max(1, Math.ceil(visibleAlbums.length / PAGE_SIZE));
  const currentPage = pageState.sig === querySignature ? pageState.page : 1;
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageAlbums = visibleAlbums.slice(startIndex, startIndex + PAGE_SIZE);

  function goToPage(nextPage: number) {
    setPageState({ sig: querySignature, page: Math.max(1, Math.min(totalPages, nextPage)) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const quickModes: ReadonlyArray<{
    id: ExplorerAlbumFilterMode;
    label: string;
    count: number;
  }> = [
    { id: 'all', label: t.explorer.albumsFilterAll, count: albumCounts.all },
    { id: 'multi', label: t.explorer.albumsFilterMulti, count: albumCounts.multi },
    { id: 'saved', label: t.explorer.albumsFilterSaved, count: albumCounts.saved },
  ];

  const useAiNote = aiAlbumNote !== null && aiAlbumNote.trim().length > 0;

  return (
    <div className="space-y-6">
      <ExplorerCapsuleNote
        text={useAiNote ? aiAlbumNote : baseAlbumCapsule}
        isAiMode={useAiNote}
        isFiltered={isNarrowed}
        filteredCount={filteredTotalTracks}
        locale={locale}
      />

      {/* Quick Filter Pills (All / >= 3 tracks / Saved) + Sort Control */}
      <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label={t.explorer.albumsFilterAria}
          className="inline-flex flex-wrap border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
        >
          {quickModes.map((item) => {
            const active = filterMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onFilterModeChange(item.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs transition-colors ${
                  active
                    ? 'bg-[var(--bg-elevated)] font-medium text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`font-mono-tabular text-[11px] ${
                    active ? 'text-[var(--accent-vermilion)]' : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  {formatInteger(item.count, locale)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="explorer-albums-sort"
            className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]"
          >
            {t.explorer.mobileSortLabel}
          </label>
          <select
            id="explorer-albums-sort"
            aria-label={t.explorer.albumsSortLabel}
            value={sort.field}
            onChange={(event) => {
              const nextField = event.target.value as ExplorerAlbumSortField;
              const defaultAsc = nextField === 'albumName' || nextField === 'primaryArtist';
              setSort({ field: nextField, direction: defaultAsc ? 'asc' : 'desc' });
            }}
            className="h-8 cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--ink-primary)]"
          >
            <option value="trackCount">{t.explorer.albumsSortTracks}</option>
            <option value="meanPopularity">{t.explorer.albumsSortPop}</option>
            <option value="releaseYear">{t.explorer.albumsSortYear}</option>
            <option value="albumName">{t.explorer.albumsSortName}</option>
            <option value="primaryArtist">{t.explorer.albumsSortArtist}</option>
            <option value="meanTempo">{t.explorer.albumsSortBpm}</option>
          </select>
          <button
            type="button"
            aria-label={t.explorer.toggleSortDirAria}
            onClick={() =>
              setSort((prev) => ({
                ...prev,
                direction: prev.direction === 'asc' ? 'desc' : 'asc',
              }))
            }
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-secondary)]/60"
          >
            {sort.direction === 'asc' ? (
              <ArrowUp className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
            ) : (
              <ArrowDown className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Empty States */}
      {visibleAlbums.length === 0 ? (
        <div className="border-b border-[var(--border-hairline)] py-14 text-center">
          <p className="font-display text-xl text-[var(--ink-primary)]">
            {t.explorer.albumsEmptyTitle}
          </p>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[var(--ink-secondary)]">
            {filterMode === 'saved' && !hasSavedAlbumsDataset
              ? t.explorer.albumsEmptySavedBody
              : filterMode === 'multi'
                ? t.explorer.albumsEmptyMultiBody
                : t.explorer.albumsEmptyBody}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {filterMode !== 'all' ? (
              <button
                type="button"
                onClick={() => onFilterModeChange('all')}
                className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-brass)]"
              >
                {t.explorer.albumsFilterAll} ({formatInteger(albumCounts.all, locale)})
              </button>
            ) : null}
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--accent-vermilion)]/70 bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
                <span>{t.explorer.clearFiltersCta}</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <>
          {/* Editorial Album Ledger */}
          <ol className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
            {pageAlbums.map((album, idx) => {
              const rankNumber = startIndex + idx + 1;
              return (
                <li key={album.key}>
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label={t.explorer.albumOpenAria(album.albumName)}
                    onClick={() => onOpenAlbum(album.key)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onOpenAlbum(album.key);
                      }
                    }}
                    className="group flex cursor-pointer flex-col gap-3 px-1.5 py-4 transition-colors hover:bg-[var(--bg-surface)]/75 md:flex-row md:items-center md:justify-between md:gap-6"
                  >
                    {/* Left: Album Identity */}
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span className="font-mono-tabular w-7 shrink-0 pt-0.5 text-[11px] text-[var(--ink-secondary)]">
                        {String(rankNumber).padStart(2, '0')}
                      </span>

                      <Disc3
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          album.isSavedAlbum
                            ? 'text-[var(--accent-brass)]'
                            : 'text-[var(--ink-muted)] group-hover:text-[var(--accent-vermilion)]'
                        }`}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <p className="min-w-0 truncate text-sm font-medium text-[var(--ink-primary)] transition-colors group-hover:text-[var(--accent-vermilion)] sm:text-[15px]">
                            {album.albumName}
                          </p>
                          {album.isSavedAlbum ? (
                            <span className="font-mono-tabular shrink-0 border border-[var(--accent-brass)]/55 bg-[var(--accent-brass)]/10 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-[var(--accent-brass)]">
                              {t.explorer.albumsSavedBadge}
                            </span>
                          ) : null}
                        </div>

                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--ink-secondary)]">
                          <button
                            type="button"
                            disabled={!album.primaryArtist}
                            onClick={(event) => {
                              event.stopPropagation();
                              if (!album.primaryArtist) return;
                              onSelectArtist(album.primaryArtist);
                            }}
                            className="max-w-full cursor-pointer truncate text-left underline-offset-2 hover:text-[var(--ink-primary)] hover:underline disabled:cursor-default disabled:no-underline"
                          >
                            {album.primaryArtist || (locale === 'es' ? 'Artista desconocido' : 'Unknown artist')}
                          </button>
                          {album.releaseYear !== null ? (
                            <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                              · {album.releaseYear}
                            </span>
                          ) : null}
                          {album.genres.length > 0 ? (
                            <span className="hidden truncate capitalize text-[11px] text-[var(--ink-secondary)] sm:inline">
                              · {album.genres.slice(0, 2).join(', ')}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {/* Right: Acoustic DNA Strip + Track Count */}
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 pl-10 md:shrink-0 md:justify-end md:pl-0">
                      <div className="font-mono-tabular flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--ink-secondary)]">
                        {album.dominantQuadrant ? (
                          <span className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[var(--ink-primary)]">
                            {QUADRANT_LABELS[album.dominantQuadrant][locale]}
                          </span>
                        ) : null}
                        <span>{formatBpm(album.means.tempo, locale)}</span>
                        <span className="hidden sm:inline">
                          {formatDb(album.means.loudness, locale)}
                        </span>
                        {album.dominantKeyMode ? (
                          <span className="hidden text-[var(--accent-brass)] lg:inline">
                            {album.dominantKeyMode.shortLabel}
                          </span>
                        ) : null}
                        {album.means.popularity !== null ? (
                          <span>
                            {Math.round(album.means.popularity)}
                            <span className="text-[var(--ink-secondary)]">/100</span>
                          </span>
                        ) : null}
                      </div>

                      <div className="font-mono-tabular flex shrink-0 items-center gap-2 text-xs">
                        <span className="text-[var(--ink-primary)]">
                          {t.chapter1.albumCutsUnit(album.trackCount)}
                        </span>
                        {album.totalDurationMs > 0 ? (
                          <span className="hidden text-[11px] text-[var(--ink-secondary)] sm:inline">
                            · {formatDurationReadable(album.totalDurationMs, locale)}
                          </span>
                        ) : null}
                        <ChevronRight
                          className="h-3.5 w-3.5 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-vermilion)]"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Pagination Footer */}
          {totalPages > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <p className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                {formatInteger(startIndex + 1, locale)}–
                {formatInteger(Math.min(startIndex + PAGE_SIZE, visibleAlbums.length), locale)} /{' '}
                {formatInteger(visibleAlbums.length, locale)} {t.explorer.albumsCountSuffix}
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
        </>
      )}
    </div>
  );
}

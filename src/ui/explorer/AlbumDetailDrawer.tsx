import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Disc3, Filter, Info, ListMusic, X } from 'lucide-react';
import type { ExplorerAlbumDetail } from '../../core/explorer';
import { formatShortKeyModeLabel, QUADRANT_LABELS } from '../../core/stats';
import type { Locale } from '../../core/stories';
import {
  formatArtistsList,
  formatBpm,
  formatDb,
  formatDurationReadable,
  formatInteger,
  formatPercent,
} from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';

interface AlbumDetailDrawerProps {
  detail: ExplorerAlbumDetail | null;
  hasActiveFilters: boolean;
  locale: Locale;
  onClose: () => void;
  onFilterByArtist: (artist: string) => void;
  onFilterByGenre: (genre: string) => void;
  onViewAlbumInTracks: (albumName: string) => void;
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

function formatTrackClock(durationMs: number | null): string {
  if (durationMs === null || durationMs <= 0) return '—';
  const totalSec = Math.round(durationMs / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function AlbumDetailDrawer({
  detail,
  hasActiveFilters,
  locale,
  onClose,
  onFilterByArtist,
  onFilterByGenre,
  onViewAlbumInTracks,
}: AlbumDetailDrawerProps) {
  const t = UI_MESSAGES[locale];
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!detail) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [detail, onClose]);

  return (
    <AnimatePresence>
      {detail ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="album-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.05 : 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0D0C0B]/78 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          {/* Slide-over Editorial Panel */}
          <motion.aside
            initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: prefersReducedMotion ? 0.08 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-dvh w-full max-w-xl flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
          >
            {/* Sticky Top Bar */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 px-5 py-3.5 backdrop-blur-sm sm:px-6">
              <div className="flex min-w-0 items-center gap-2">
                <Disc3
                  className={`h-4 w-4 shrink-0 ${
                    detail.isSavedAlbum
                      ? 'text-[var(--accent-brass)]'
                      : 'text-[var(--accent-vermilion)]'
                  }`}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <p className="font-mono-tabular truncate text-[10px] uppercase tracking-[0.18em] text-[var(--accent-brass)]">
                  {t.explorer.albumDrawerEyebrow}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t.explorer.albumDrawerCloseAria}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
              {/* Album Identity */}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {detail.isSavedAlbum ? (
                    <span className="font-mono-tabular border border-[var(--accent-brass)]/65 bg-[var(--accent-brass)]/12 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[var(--accent-brass)]">
                      {t.explorer.albumsSavedBadge}
                    </span>
                  ) : null}
                  {detail.datasetRoles.map((role) => (
                    <span
                      key={role}
                      className="font-mono-tabular border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]"
                    >
                      {t.roles[role]}
                    </span>
                  ))}
                </div>

                <h2
                  id="album-drawer-title"
                  className="font-display mt-3 break-words text-2xl font-normal leading-tight text-[var(--ink-primary)] sm:text-3xl"
                >
                  {detail.albumName}
                </h2>

                <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[var(--ink-secondary)]">
                  <button
                    type="button"
                    disabled={!detail.primaryArtist}
                    onClick={() => {
                      if (!detail.primaryArtist) return;
                      onFilterByArtist(detail.primaryArtist);
                      onClose();
                    }}
                    className="cursor-pointer font-medium text-[var(--ink-primary)] underline-offset-2 transition-colors hover:text-[var(--accent-vermilion)] hover:underline disabled:cursor-default disabled:no-underline"
                  >
                    {detail.primaryArtist ||
                      (locale === 'es' ? 'Artista desconocido' : 'Unknown artist')}
                  </button>
                  {detail.releaseDateRaw ? (
                    <span className="font-mono-tabular text-xs">· {detail.releaseDateRaw}</span>
                  ) : null}
                  {detail.recordLabel ? (
                    <span className="truncate text-xs text-[var(--ink-muted)]">
                      · {detail.recordLabel}
                    </span>
                  ) : null}
                </div>

                <p className="font-mono-tabular mt-3 text-xs text-[var(--ink-secondary)]">
                  {t.chapter1.albumCutsUnit(detail.trackCount)}
                  {detail.totalDurationMs > 0
                    ? ` · ${formatDurationReadable(detail.totalDurationMs, locale)}`
                    : ''}
                  {detail.explicitRatio > 0
                    ? ` · ${formatPercent(detail.explicitRatio, locale)} ${t.explorer.filterExplicitOnly.toLowerCase()}`
                    : ''}
                </p>

                {/* Quick Drawer Actions */}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onViewAlbumInTracks(detail.albumName);
                      onClose();
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--accent-vermilion)]/70 bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
                  >
                    <ListMusic
                      className="h-3.5 w-3.5 text-[var(--accent-vermilion)]"
                      strokeWidth={1.5}
                    />
                    <span>{t.explorer.albumDrawerFilterByAlbum}</span>
                  </button>

                  {detail.primaryArtist ? (
                    <button
                      type="button"
                      onClick={() => {
                        onFilterByArtist(detail.primaryArtist);
                        onClose();
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-brass)]/70 hover:text-[var(--ink-primary)]"
                    >
                      <Filter
                        className="h-3.5 w-3.5 text-[var(--accent-brass)]"
                        strokeWidth={1.5}
                      />
                      <span>{t.explorer.albumDrawerFilterByArtist}</span>
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Acoustic DNA Section */}
              <section className="mt-6 border-t border-[var(--border-hairline)] pt-5">
                <h3 className="font-mono-tabular text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--accent-brass)]">
                  {t.explorer.albumDrawerDnaTitle}
                </h3>

                {/* 4 Studio Key Readings */}
                <dl className="font-mono-tabular mt-3.5 grid grid-cols-2 gap-x-4 gap-y-3 border-b border-[var(--border-hairline)] pb-4 text-xs sm:grid-cols-4">
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                      {t.explorer.filterQuadrant}
                    </dt>
                    <dd className="mt-0.5 text-[var(--accent-vermilion)]">
                      {detail.dominantQuadrant
                        ? QUADRANT_LABELS[detail.dominantQuadrant][locale]
                        : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                      BPM
                    </dt>
                    <dd className="mt-0.5 text-[var(--ink-primary)]">
                      {formatBpm(detail.means.tempo, locale)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                      {t.explorer.featureLabels.loudness}
                    </dt>
                    <dd className="mt-0.5 text-[var(--ink-primary)]">
                      {formatDb(detail.means.loudness, locale)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                      {t.explorer.colPopularity}
                    </dt>
                    <dd className="mt-0.5 text-[var(--ink-primary)]">
                      {detail.means.popularity !== null
                        ? `${Math.round(detail.means.popularity)}/100`
                        : '—'}
                    </dd>
                  </div>
                </dl>

                {detail.dominantKeyMode ? (
                  <p className="font-mono-tabular mt-3 text-[11px] text-[var(--ink-secondary)]">
                    {t.explorer.filterKeyMode}:{' '}
                    <span className="text-[var(--ink-primary)]">
                      {detail.dominantKeyMode.label[locale]}
                    </span>{' '}
                    · {t.explorer.modeMajor} {formatPercent(detail.majorRatio, locale)} /{' '}
                    {t.explorer.modeMinor} {formatPercent(detail.minorRatio, locale)}
                  </p>
                ) : null}

                {/* 7 Normalized Audio Feature Bars */}
                <dl className="mt-4 grid grid-cols-1 gap-x-5 gap-y-2.5 sm:grid-cols-2">
                  {UNIT_FEATURES.map((featureKey) => {
                    const value = detail.means[featureKey];
                    const pct =
                      value !== null ? Math.max(0, Math.min(100, Math.round(value * 100))) : null;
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
                        <div className="mt-1 h-1 w-full bg-[var(--bg-surface)]">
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

                {/* Genres */}
                {detail.genres.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {detail.genres.map((genre) => (
                      <button
                        key={genre}
                        type="button"
                        onClick={() => {
                          onFilterByGenre(genre);
                          onClose();
                        }}
                        className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] capitalize text-[var(--accent-brass)] transition-colors hover:border-[var(--accent-brass)]"
                      >
                        {genre}
                      </button>
                    ))}
                  </div>
                ) : null}
              </section>

              {/* Full Scope Tracklist */}
              <section className="mt-7 border-t border-[var(--border-hairline)] pt-5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-mono-tabular text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--ink-secondary)]">
                    {t.explorer.albumDrawerTracklistTitle}
                  </h3>
                  <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                    {formatInteger(detail.trackCount, locale)} {t.explorer.tracksCountSuffix}
                  </span>
                </div>

                {hasActiveFilters && detail.matchingTrackCount < detail.trackCount ? (
                  <p className="mt-3 flex items-start gap-2 border-l-2 border-[var(--accent-brass)] bg-[var(--bg-surface)]/75 px-3 py-2 text-[11px] text-[var(--ink-secondary)]">
                    <Info
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-brass)]"
                      strokeWidth={1.5}
                    />
                    <span>
                      {t.explorer.albumDrawerPartialFilterNote(
                        formatInteger(detail.matchingTrackCount, locale),
                        formatInteger(detail.trackCount, locale),
                      )}
                    </span>
                  </p>
                ) : null}

                <ol className="mt-3 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                  {detail.tracks.map(({ row, matchesActiveFilters }, idx) => {
                    const { track } = row;
                    const keyShort =
                      track.features.key !== null &&
                      track.features.key >= 0 &&
                      track.features.key <= 11 &&
                      (track.features.mode === 0 || track.features.mode === 1)
                        ? formatShortKeyModeLabel(track.features.key, track.features.mode)
                        : '—';

                    return (
                      <li
                        key={track.trackUri}
                        className={`py-3 transition-colors ${
                          hasActiveFilters && matchesActiveFilters
                            ? 'bg-[var(--accent-vermilion)]/[0.06] px-2 -mx-2'
                            : hasActiveFilters && !matchesActiveFilters
                              ? 'opacity-65'
                              : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 flex-1 items-baseline gap-2.5">
                            <span className="font-mono-tabular w-5 shrink-0 text-[11px] text-[var(--ink-muted)]">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                <p className="min-w-0 break-words text-sm font-medium text-[var(--ink-primary)]">
                                  {track.trackName}
                                </p>
                                {track.explicit ? (
                                  <span className="font-mono-tabular inline-block border border-[var(--border-hairline)] px-1 text-[9px] text-[var(--ink-secondary)]">
                                    E
                                  </span>
                                ) : null}
                                {hasActiveFilters && matchesActiveFilters ? (
                                  <span className="font-mono-tabular bg-[var(--accent-vermilion)]/18 px-1.5 py-0.2 text-[9px] uppercase tracking-wider text-[var(--accent-vermilion)]">
                                    {t.explorer.albumDrawerMatchesFilterBadge}
                                  </span>
                                ) : null}
                              </div>
                              <p className="mt-0.5 truncate text-xs text-[var(--ink-secondary)]">
                                {formatArtistsList(track.artists, locale)}
                              </p>
                            </div>
                          </div>

                          <span className="font-mono-tabular shrink-0 text-xs text-[var(--ink-secondary)]">
                            {formatTrackClock(track.durationMs)}
                          </span>
                        </div>

                        <div className="font-mono-tabular mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 pl-7 text-[11px] text-[var(--ink-muted)]">
                          <span>
                            {t.explorer.colPopularity}{' '}
                            <strong className="font-normal text-[var(--ink-primary)]">
                              {track.popularity ?? '—'}
                            </strong>
                          </span>
                          <span>
                            {track.features.tempo !== null && track.features.tempo > 0
                              ? `${Math.round(track.features.tempo)} BPM`
                              : '— BPM'}
                          </span>
                          <span>{keyShort}</span>
                          <span>
                            V{' '}
                            {track.features.valence !== null
                              ? formatPercent(track.features.valence, locale)
                              : '—'}
                          </span>
                          <span>
                            E{' '}
                            {track.features.energy !== null
                              ? formatPercent(track.features.energy, locale)
                              : '—'}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

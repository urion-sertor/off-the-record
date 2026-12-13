import { useState } from 'react';
import { ArrowRight, Disc3, Info } from 'lucide-react';
import type { AiExplorerCapsules } from '../../core/ai';
import type {
  ExplorerAlbumFilterMode,
  ExplorerFilterState,
  ExplorerQueryResult,
} from '../../core/explorer';
import type { Locale } from '../../core/stories';
import { formatInteger, formatPercent } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';
import { ExplorerCapsuleNote } from './ExplorerCapsuleNote';

interface ExplorerRankingsProps {
  result: ExplorerQueryResult;
  filters: ExplorerFilterState;
  aiCapsules: AiExplorerCapsules | null;
  locale: Locale;
  onSelectArtist: (artist: string) => void;
  onSelectGenre: (genre: string) => void;
  onOpenAlbum: (albumKey: string) => void;
  onOpenAlbumsTab: (mode: ExplorerAlbumFilterMode) => void;
}

const INITIAL_LIMIT = 20;

export function ExplorerRankings({
  result,
  filters,
  aiCapsules,
  locale,
  onSelectArtist,
  onSelectGenre,
  onOpenAlbum,
  onOpenAlbumsTab,
}: ExplorerRankingsProps) {
  const t = UI_MESSAGES[locale];
  const { filteredProfile, baseCapsules } = result;
  const isAi = aiCapsules !== null;
  const isNarrowed = result.hasActiveFilters || filters.datasetScope !== 'global';

  const [artistsLimit, setArtistsLimit] = useState(INITIAL_LIMIT);
  const [genresLimit, setGenresLimit] = useState(INITIAL_LIMIT);
  const [albumsLimit, setAlbumsLimit] = useState(INITIAL_LIMIT);

  const artists = filteredProfile.topArtists;
  const genres = filteredProfile.topGenres;
  const savedAlbums = filteredProfile.savedAlbumsSummary;

  const maxArtistCount = artists[0]?.trackCount ?? 1;
  const maxGenreCount = genres[0]?.trackCount ?? 1;

  return (
    <div className="space-y-10">
      <ExplorerCapsuleNote
        text={
          isAi ? aiCapsules.popularityAndRankings : baseCapsules.popularityAndRankings[locale]
        }
        isAiMode={isAi}
        isFiltered={isNarrowed}
        filteredCount={filteredProfile.totalTracks}
        locale={locale}
      />

      {/* Two-Column Complete Rankings: Artists + Genres */}
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Complete Artist Ranking */}
        <section aria-labelledby="ranking-artists-heading" className="min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
            <h2
              id="ranking-artists-heading"
              className="font-display text-2xl font-normal text-[var(--ink-primary)]"
            >
              {t.explorer.rankingsArtistsTitle}
            </h2>
            <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
              {formatInteger(filteredProfile.uniqueArtistCount, locale)}{' '}
              {t.explorer.uniqueLabel}
            </span>
          </div>

          {artists.length === 0 ? (
            <p className="py-8 text-xs text-[var(--ink-secondary)]">{t.explorer.emptyTitle}</p>
          ) : (
            <>
              <ol className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
                {artists.slice(0, artistsLimit).map((artist, idx) => {
                  const isActive = filters.artist === artist.name;
                  const pctBar = Math.max(
                    4,
                    Math.round((artist.trackCount / maxArtistCount) * 100),
                  );
                  return (
                    <li key={artist.name}>
                      <button
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => onSelectArtist(artist.name)}
                        className={`group block w-full cursor-pointer px-1.5 py-2.5 text-left transition-colors ${
                          isActive
                            ? 'bg-[var(--accent-vermilion)]/12'
                            : 'hover:bg-[var(--bg-surface)]/65'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <div className="flex min-w-0 items-baseline gap-2.5">
                            <span
                              className={`font-mono-tabular w-6 shrink-0 text-[11px] ${
                                idx === 0 || isActive
                                  ? 'text-[var(--accent-vermilion)]'
                                  : 'text-[var(--ink-secondary)]'
                              }`}
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="truncate text-sm text-[var(--ink-primary)] group-hover:text-[var(--accent-vermilion)]">
                              {artist.name}
                            </span>
                          </div>

                          <div className="font-mono-tabular flex shrink-0 items-baseline gap-2.5 text-[11px] text-[var(--ink-secondary)]">
                            <span className="text-[var(--ink-primary)]">
                              {formatInteger(artist.trackCount, locale)}
                            </span>
                            <span className="hidden sm:inline">
                              {formatPercent(artist.shareOfTracks, locale, 1)}
                            </span>
                            {artist.meanPopularity !== null ? (
                              <span className="text-[var(--ink-secondary)]">
                                {Math.round(artist.meanPopularity)}p
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <div className="mt-1.5 pl-8">
                          <div className="h-[2px] w-full bg-[var(--bg-surface)]">
                            <div
                              className={`h-full ${
                                idx === 0 || isActive
                                  ? 'bg-[var(--accent-vermilion)]'
                                  : 'bg-[var(--accent-brass)]/70'
                              }`}
                              style={{ width: `${pctBar}%` }}
                            />
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>

              {artists.length > artistsLimit ? (
                <button
                  type="button"
                  onClick={() => setArtistsLimit((prev) => prev + 30)}
                  className="mt-3 cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-mono-tabular text-[11px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--ink-secondary)]/60 hover:text-[var(--ink-primary)]"
                >
                  {t.explorer.showMoreCta(
                    formatInteger(artists.length - artistsLimit, locale),
                  )}
                </button>
              ) : null}
            </>
          )}
        </section>

        {/* Complete Genre Ranking */}
        <section aria-labelledby="ranking-genres-heading" className="min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
            <h2
              id="ranking-genres-heading"
              className="font-display text-2xl font-normal text-[var(--ink-primary)]"
            >
              {t.explorer.rankingsGenresTitle}
            </h2>
            <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
              {formatInteger(filteredProfile.uniqueGenreCount, locale)}{' '}
              {t.explorer.uniqueLabel}
            </span>
          </div>

          {filteredProfile.untaggedGenresCount > 0 ? (
            <p className="mt-3 flex items-start gap-2 border-l-2 border-[var(--state-warn)] bg-[var(--bg-surface)]/70 px-3 py-2 text-[11px] text-[var(--ink-secondary)]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--state-warn)]" strokeWidth={1.5} />
              <span>
                {t.explorer.untaggedGenresNotice(
                  formatPercent(filteredProfile.untaggedGenresRatio, locale),
                  formatInteger(filteredProfile.untaggedGenresCount, locale),
                )}
              </span>
            </p>
          ) : null}

          {genres.length === 0 ? (
            <p className="py-8 text-xs text-[var(--ink-secondary)]">
              {t.explorer.noGenresAvailable}
            </p>
          ) : (
            <>
              <ol className="mt-2 divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
                {genres.slice(0, genresLimit).map((genre, idx) => {
                  const isActive = filters.genre === genre.name;
                  const pctBar = Math.max(
                    4,
                    Math.round((genre.trackCount / maxGenreCount) * 100),
                  );
                  return (
                    <li key={genre.name}>
                      <button
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => onSelectGenre(genre.name)}
                        className={`group block w-full cursor-pointer px-1.5 py-2.5 text-left transition-colors ${
                          isActive
                            ? 'bg-[var(--accent-brass)]/14'
                            : 'hover:bg-[var(--bg-surface)]/65'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <div className="flex min-w-0 items-baseline gap-2.5">
                            <span
                              className={`font-mono-tabular w-6 shrink-0 text-[11px] ${
                                idx === 0 || isActive
                                  ? 'text-[var(--accent-brass)]'
                                  : 'text-[var(--ink-secondary)]'
                              }`}
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="truncate text-sm capitalize text-[var(--ink-primary)] group-hover:text-[var(--accent-brass)]">
                              {genre.name}
                            </span>
                          </div>

                          <div className="font-mono-tabular flex shrink-0 items-baseline gap-2.5 text-[11px] text-[var(--ink-secondary)]">
                            <span className="text-[var(--ink-primary)]">
                              {formatInteger(genre.trackCount, locale)}
                            </span>
                            <span>{formatPercent(genre.shareOfTaggedTracks, locale, 1)}</span>
                          </div>
                        </div>

                        <div className="mt-1.5 pl-8">
                          <div className="h-[2px] w-full bg-[var(--bg-surface)]">
                            <div
                              className={`h-full ${
                                idx === 0 || isActive
                                  ? 'bg-[var(--accent-vermilion)]'
                                  : 'bg-[var(--accent-brass)]/70'
                              }`}
                              style={{ width: `${pctBar}%` }}
                            />
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>

              {genres.length > genresLimit ? (
                <button
                  type="button"
                  onClick={() => setGenresLimit((prev) => prev + 30)}
                  className="mt-3 cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-mono-tabular text-[11px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--ink-secondary)]/60 hover:text-[var(--ink-primary)]"
                >
                  {t.explorer.showMoreCta(
                    formatInteger(genres.length - genresLimit, locale),
                  )}
                </button>
              ) : null}
            </>
          )}
        </section>
      </div>

      {/* Saved Albums Ledger */}
      <section
        aria-labelledby="ranking-albums-heading"
        className="border-t border-[var(--border-hairline)] pt-8"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
          <div className="flex items-center gap-2">
            <Disc3 className="h-4 w-4 text-[var(--accent-brass)]" strokeWidth={1.5} />
            <h2
              id="ranking-albums-heading"
              className="font-display text-2xl font-normal text-[var(--ink-primary)]"
            >
              {t.explorer.rankingsAlbumsTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {savedAlbums ? (
              <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                {formatInteger(savedAlbums.totalAlbums, locale)} {t.explorer.albumsCountSuffix} ·{' '}
                {formatInteger(savedAlbums.totalAlbumTracks, locale)} {t.explorer.tracksCountSuffix}
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => onOpenAlbumsTab(savedAlbums ? 'saved' : 'all')}
              className="font-mono-tabular inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]/70"
            >
              <span>{t.explorer.albumsViewAllCta}</span>
              <ArrowRight className="h-3 w-3 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {savedAlbums && savedAlbums.albums.length > 0 ? (
          <>
            <ol className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
              {savedAlbums.albums.slice(0, albumsLimit).map((album, idx) => (
                <li key={album.key}>
                  <button
                    type="button"
                    aria-label={t.explorer.albumOpenAria(album.albumName)}
                    onClick={() => onOpenAlbum(album.key)}
                    className="group flex w-full cursor-pointer items-center justify-between gap-4 px-1.5 py-3 text-left transition-colors hover:bg-[var(--bg-surface)]/65"
                  >
                    <div className="flex min-w-0 items-baseline gap-3">
                      <span className="font-mono-tabular w-6 shrink-0 text-[11px] text-[var(--ink-secondary)]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent-vermilion)]">
                          {album.albumName}
                        </p>
                        <p className="truncate text-xs text-[var(--ink-secondary)]">
                          {album.primaryArtist}
                          {album.releaseYear ? ` · ${album.releaseYear}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="font-mono-tabular flex shrink-0 items-center gap-2 text-xs text-[var(--ink-secondary)]">
                      <span>{t.chapter1.albumCutsUnit(album.trackCount)}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-vermilion)]"
                        strokeWidth={1.5}
                      />
                    </div>
                  </button>
                </li>
              ))}
            </ol>

            {savedAlbums.albums.length > albumsLimit ? (
              <button
                type="button"
                onClick={() => setAlbumsLimit((prev) => prev + 30)}
                className="mt-3 cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-mono-tabular text-[11px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--ink-secondary)]/60 hover:text-[var(--ink-primary)]"
              >
                {t.explorer.showMoreCta(
                  formatInteger(savedAlbums.albums.length - albumsLimit, locale),
                )}
              </button>
            ) : null}
          </>
        ) : (
          <p className="mt-4 border-l-2 border-[var(--border-hairline)] bg-[var(--bg-surface)]/60 px-4 py-3 text-xs text-[var(--ink-secondary)]">
            {t.explorer.noSavedAlbumsNote}
          </p>
        )}
      </section>
    </div>
  );
}

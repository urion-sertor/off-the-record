import type { TrackExtremeItem } from '../../core/stats';
import type { ContrastChapterData, Locale } from '../../core/stories';
import { formatArtistsList, formatInteger, formatPercent } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';
import { ChapterHeader } from '../components/ChapterHeader';
import { ChapterReveal, EditorialBlock } from '../components/EditorialMotion';

interface Chapter03ContrastProps {
  chapter: ContrastChapterData;
  locale: Locale;
}

interface SecondaryTrackListProps {
  title: string;
  tracks: readonly TrackExtremeItem[];
  scoreColorClass: string;
  locale: Locale;
}

function SecondaryTrackList({
  title,
  tracks,
  scoreColorClass,
  locale,
}: SecondaryTrackListProps) {
  const t = UI_MESSAGES[locale];
  if (tracks.length === 0) return null;

  return (
    <div className="min-w-0">
      <h3 className="font-mono-tabular text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
        {title}
      </h3>

      <ol className="mt-3 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
        {tracks.map((track, idx) => (
          <li
            key={track.trackUri}
            className="flex items-start justify-between gap-3 py-3 text-sm"
          >
            <div className="flex min-w-0 flex-1 items-baseline gap-2.5">
              <span className="font-mono-tabular shrink-0 text-[11px] text-[var(--ink-muted)]">
                0{idx + 2}
              </span>
              <div className="min-w-0 flex-1">
                <p className="break-words font-medium leading-snug text-[var(--ink-primary)]">
                  {track.trackName}
                </p>
                <p className="mt-0.5 break-words text-xs text-[var(--ink-secondary)]">
                  {formatArtistsList(track.artists, locale)}
                  {track.releaseYear ? ` · ${track.releaseYear}` : ''}
                </p>
              </div>
            </div>
            <span className={`font-mono-tabular shrink-0 text-sm font-medium ${scoreColorClass}`}>
              {formatInteger(track.value, locale)}
              <span className="text-[11px] text-[var(--ink-secondary)]">
                {t.chapter3.popularityUnit}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Chapter03Contrast({ chapter, locale }: Chapter03ContrastProps) {
  const t = UI_MESSAGES[locale];
  const dist = chapter.popularityDistribution;
  const topUnderground = chapter.undergroundTracks[0] ?? null;
  const topMainstream = chapter.mainstreamTracks[0] ?? null;
  const restUnderground = chapter.undergroundTracks.slice(1, 5);
  const restMainstream = chapter.mainstreamTracks.slice(1, 5);

  const leaningSentence =
    dist.undergroundRatio >= 0.35
      ? t.chapter3.leadLeanUnderground(formatPercent(dist.undergroundRatio, locale))
      : dist.mainstreamRatio >= 0.45
        ? t.chapter3.leadLeanMainstream(formatPercent(dist.mainstreamRatio, locale))
        : t.chapter3.leadLeanBalanced(
            formatPercent(dist.undergroundRatio, locale),
            formatPercent(dist.mainstreamRatio, locale),
          );

  return (
    <ChapterReveal id="the_contrast">
      <ChapterHeader spec={chapter.spec} locale={locale} />

      {/* Plain-text editorial storytelling */}
      <div className="editorial-measure space-y-3 text-base leading-relaxed text-[var(--ink-primary)] sm:text-lg">
        {topUnderground && topMainstream && chapter.popularitySpread !== null ? (
          <p>
            {t.chapter3.leadSpread(
              topUnderground.trackName,
              topUnderground.primaryArtist || formatArtistsList(topUnderground.artists, locale),
              formatInteger(topUnderground.value, locale),
              topMainstream.trackName,
              topMainstream.primaryArtist || formatArtistsList(topMainstream.artists, locale),
              formatInteger(topMainstream.value, locale),
              formatInteger(chapter.popularitySpread, locale),
            )}
          </p>
        ) : null}

        <p className="text-sm text-[var(--ink-secondary)] sm:text-base">{leaningSentence}</p>
      </div>

      {/* Hero Head-to-Head Duel (#1 Underground vs #1 Mainstream) */}
      {topUnderground && topMainstream ? (
        <EditorialBlock className="mt-10 grid gap-6 border-y border-[var(--border-hairline)] py-7 md:grid-cols-2 md:gap-0 md:divide-x md:divide-[var(--border-hairline)]">
          <div className="min-w-0 md:pr-8">
            <p className="font-mono-tabular text-[11px] tracking-[0.16em] text-[var(--accent-brass)]">
              {t.chapter3.duelUndergroundLabel}
            </p>
            <p className="font-display mt-3 break-words text-2xl font-normal leading-snug text-[var(--ink-primary)] sm:text-[1.75rem]">
              {topUnderground.trackName}
            </p>
            <p className="mt-1.5 break-words text-sm text-[var(--ink-secondary)]">
              {formatArtistsList(topUnderground.artists, locale)}
              {topUnderground.releaseYear ? ` · ${topUnderground.releaseYear}` : ''}
            </p>
            <p className="font-mono-tabular mt-4 text-2xl text-[var(--accent-brass)]">
              {formatInteger(topUnderground.value, locale)}
              <span className="text-sm text-[var(--ink-secondary)]">
                {t.chapter3.popularityUnit}
              </span>
            </p>
          </div>

          <div className="min-w-0 border-t border-[var(--border-hairline)] pt-6 md:border-t-0 md:pl-8 md:pt-0">
            <p className="font-mono-tabular text-[11px] tracking-[0.16em] text-[var(--accent-vermilion)]">
              {t.chapter3.duelMainstreamLabel}
            </p>
            <p className="font-display mt-3 break-words text-2xl font-normal leading-snug text-[var(--ink-primary)] sm:text-[1.75rem]">
              {topMainstream.trackName}
            </p>
            <p className="mt-1.5 break-words text-sm text-[var(--ink-secondary)]">
              {formatArtistsList(topMainstream.artists, locale)}
              {topMainstream.releaseYear ? ` · ${topMainstream.releaseYear}` : ''}
            </p>
            <p className="font-mono-tabular mt-4 text-2xl text-[var(--accent-vermilion)]">
              {formatInteger(topMainstream.value, locale)}
              <span className="text-sm text-[var(--ink-secondary)]">
                {t.chapter3.popularityUnit}
              </span>
            </p>
          </div>
        </EditorialBlock>
      ) : null}

      {/* Remaining extremes (#02–#05) without duplicating #01 */}
      {restUnderground.length > 0 || restMainstream.length > 0 ? (
        <EditorialBlock className="mt-8 grid gap-10 md:grid-cols-2">
          <SecondaryTrackList
            title={t.chapter3.restUndergroundTitle}
            tracks={restUnderground}
            scoreColorClass="text-[var(--accent-brass)]"
            locale={locale}
          />
          <SecondaryTrackList
            title={t.chapter3.restMainstreamTitle}
            tracks={restMainstream}
            scoreColorClass="text-[var(--accent-vermilion)]"
            locale={locale}
          />
        </EditorialBlock>
      ) : null}
    </ChapterReveal>
  );
}

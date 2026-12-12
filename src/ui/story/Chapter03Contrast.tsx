import { motion } from 'framer-motion';
import type { AiContrastChapter, AiMotionProfile } from '../../core/ai';
import type { TrackExtremeItem } from '../../core/stats';
import type { ContrastChapterData, Locale } from '../../core/stories';
import { formatArtistsList, formatInteger, formatPercent } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';
import { AiLinerNote } from '../components/AiLinerNote';
import { ChapterHeader } from '../components/ChapterHeader';
import { ChapterReveal, EditorialBlock } from '../components/EditorialMotion';
import { getMotionTiming } from '../components/motionProfiles';

interface Chapter03ContrastProps {
  chapter: ContrastChapterData;
  aiChapter?: AiContrastChapter | null;
  motionProfile?: AiMotionProfile | null;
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

export function Chapter03Contrast({
  chapter,
  aiChapter = null,
  motionProfile = null,
  locale,
}: Chapter03ContrastProps) {
  const t = UI_MESSAGES[locale];
  const timing = getMotionTiming(motionProfile);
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

  const minPos = topUnderground ? Math.max(0, Math.min(100, topUnderground.value)) : 0;
  const maxPos = topMainstream ? Math.max(minPos, Math.min(100, topMainstream.value)) : 100;

  return (
    <ChapterReveal id="the_contrast" motionProfile={motionProfile}>
      <ChapterHeader spec={chapter.spec} locale={locale} />

      {/* Plain-text editorial storytelling (Surgical AI Take or Base Mode) */}
      {aiChapter ? (
        <AiLinerNote
          headline={aiChapter.headline}
          take={aiChapter.take}
          motionProfile={motionProfile}
          locale={locale}
        />
      ) : (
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
      )}

      {/* Animated Popularity Spread Clash Bar (AI Mode) */}
      {aiChapter && topUnderground && topMainstream && chapter.popularitySpread !== null ? (
        <EditorialBlock className="mt-8" motionProfile={motionProfile}>
          <div className="bg-[var(--bg-surface)]/75 px-4 py-3.5 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--accent-brass)]">
                {formatInteger(topUnderground.value, locale)}/100
              </span>
              <span className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)]">
                {aiChapter.duelVerdictTag}
              </span>
              <span className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--accent-vermilion)]">
                {formatInteger(topMainstream.value, locale)}/100
              </span>
            </div>

            <div className="relative mt-2.5 h-2 w-full bg-[var(--bg-canvas)]">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: timing.duration * 1.2, ease: timing.ease }}
                style={{
                  left: `${minPos}%`,
                  width: `${Math.max(4, maxPos - minPos)}%`,
                  transformOrigin: 'center',
                }}
                className="absolute bottom-0 top-0 bg-gradient-to-r from-[var(--accent-brass)] to-[var(--accent-vermilion)]"
              />
              <span
                style={{ left: `${minPos}%` }}
                className="absolute top-1/2 h-3 w-1 -translate-x-1/2 -translate-y-1/2 bg-[var(--accent-brass)]"
                aria-hidden="true"
              />
              <span
                style={{ left: `${maxPos}%` }}
                className="absolute top-1/2 h-3 w-1 -translate-x-1/2 -translate-y-1/2 bg-[var(--accent-vermilion)]"
                aria-hidden="true"
              />
            </div>

            <p className="font-mono-tabular mt-1.5 text-center text-[10px] uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
              {locale === 'es'
                ? `Brecha real de ${formatInteger(chapter.popularitySpread, locale)} puntos`
                : `${formatInteger(chapter.popularitySpread, locale)}-point popularity chasm`}
            </p>
          </div>
        </EditorialBlock>
      ) : null}

      {/* Hero Head-to-Head Duel (#1 Underground vs #1 Mainstream) */}
      {topUnderground && topMainstream ? (
        <EditorialBlock
          motionProfile={motionProfile}
          className={`${
            aiChapter ? 'mt-0 border-b' : 'mt-10 border-y'
          } grid gap-6 border-[var(--border-hairline)] py-7 md:grid-cols-2 md:gap-0 md:divide-x md:divide-[var(--border-hairline)]`}
        >
          <motion.div
            initial={aiChapter ? { opacity: 0, x: -10 } : false}
            whileInView={aiChapter ? { opacity: 1, x: 0 } : undefined}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: timing.duration, ease: timing.ease }}
            className="min-w-0 md:pr-8"
          >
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
            {aiChapter?.undergroundCaption ? (
              <p className="mt-3.5 border-l-2 border-[var(--accent-brass)] bg-[var(--bg-surface)]/70 py-2 pl-3 pr-2 text-xs italic leading-relaxed text-[var(--ink-primary)]/90">
                {aiChapter.undergroundCaption}
              </p>
            ) : null}
          </motion.div>

          <motion.div
            initial={aiChapter ? { opacity: 0, x: 10 } : false}
            whileInView={aiChapter ? { opacity: 1, x: 0 } : undefined}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: timing.duration, delay: timing.stagger, ease: timing.ease }}
            className="min-w-0 border-t border-[var(--border-hairline)] pt-6 md:border-t-0 md:pl-8 md:pt-0"
          >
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
            {aiChapter?.mainstreamCaption ? (
              <p className="mt-3.5 border-l-2 border-[var(--accent-vermilion)] bg-[var(--bg-surface)]/70 py-2 pl-3 pr-2 text-xs italic leading-relaxed text-[var(--ink-primary)]/90">
                {aiChapter.mainstreamCaption}
              </p>
            ) : null}
          </motion.div>
        </EditorialBlock>
      ) : null}

      {/* Remaining extremes (#02–#05) without duplicating #01 */}
      {restUnderground.length > 0 || restMainstream.length > 0 ? (
        <EditorialBlock className="mt-8 grid gap-10 md:grid-cols-2" motionProfile={motionProfile}>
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

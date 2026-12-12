import { motion } from 'framer-motion';
import type { AiArchiveChapter, AiMotionProfile } from '../../core/ai';
import type { ArchiveChapterData, Locale } from '../../core/stories';
import { formatInteger, formatYearMonthLabel } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';
import { AiLinerNote } from '../components/AiLinerNote';
import { ChapterHeader } from '../components/ChapterHeader';
import { ChapterReveal, EditorialBlock } from '../components/EditorialMotion';
import { getMotionTiming } from '../components/motionProfiles';
import { TimelineChart } from '../charts/TimelineChart';

interface Chapter01ArchiveProps {
  chapter: ArchiveChapterData;
  uniqueArtistCount: number;
  topSavedAlbumArtist: string | null;
  aiChapter?: AiArchiveChapter | null;
  motionProfile?: AiMotionProfile | null;
  locale: Locale;
}

export function Chapter01Archive({
  chapter,
  uniqueArtistCount,
  topSavedAlbumArtist,
  aiChapter = null,
  motionProfile = null,
  locale,
}: Chapter01ArchiveProps) {
  const t = UI_MESSAGES[locale];
  const timing = getMotionTiming(motionProfile);
  const topArtist = chapter.topArtists[0]?.name ?? null;
  const hasTimeline = chapter.timeline.hasValidTimeline;
  const hasSavedAlbums = chapter.topSavedAlbums.length > 0;
  const voicesLimit = hasTimeline ? 4 : 5;
  const voices = chapter.topArtists.slice(0, voicesLimit);
  const maxVoiceCount = Math.max(1, voices[0]?.trackCount ?? 1);

  return (
    <ChapterReveal id="the_archive" motionProfile={motionProfile}>
      <ChapterHeader spec={chapter.spec} locale={locale} />

      {/* Editorial narrative lead (Surgical AI Take or Base Mode) */}
      {aiChapter ? (
        <AiLinerNote
          headline={aiChapter.headline}
          take={aiChapter.take}
          motionProfile={motionProfile}
          locale={locale}
        />
      ) : (
        <div className="editorial-measure space-y-3 text-base leading-relaxed text-[var(--ink-primary)] sm:text-lg">
          <p>
            {t.chapter1.leadScale(
              formatInteger(chapter.totalUniqueTracks, locale),
              formatInteger(uniqueArtistCount, locale),
              topArtist,
            )}
          </p>

          {chapter.savedAlbumsCount > 0 ? (
            <p className="text-sm text-[var(--ink-secondary)] sm:text-base">
              {t.chapter1.leadAlbums(
                formatInteger(chapter.savedAlbumsCount, locale),
                topSavedAlbumArtist,
              )}
            </p>
          ) : null}

          {hasTimeline && chapter.timeline.peakMonth ? (
            <p className="text-sm text-[var(--ink-secondary)] sm:text-base">
              {t.chapter1.leadPeak(
                formatYearMonthLabel(chapter.timeline.peakMonth.yearMonth, locale),
                formatInteger(chapter.timeline.peakMonth.count, locale),
              )}
            </p>
          ) : null}
        </div>
      )}

      {/* Single focal visual: Timeline with AI peak callout pinned above */}
      {hasTimeline ? (
        <EditorialBlock className="mt-10" motionProfile={motionProfile}>
          <TimelineChart
            timeline={chapter.timeline}
            peakCallout={aiChapter?.peakCallout ?? null}
            locale={locale}
          />
        </EditorialBlock>
      ) : null}

      {/* Concise human anchors: Top recurring voices (+ Saved Albums if present) */}
      <EditorialBlock
        motionProfile={motionProfile}
        className={`mt-10 grid gap-10 border-t border-[var(--border-hairline)] pt-8 ${
          hasSavedAlbums ? 'md:grid-cols-2' : ''
        }`}
      >
        <div className="min-w-0">
          <h3 className="font-mono-tabular text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
            {t.chapter1.topVoicesTitle}
          </h3>
          <ol className="mt-4 space-y-3.5">
            {voices.map((artist, idx) => {
              const barPct = (artist.trackCount / maxVoiceCount) * 100;
              return (
                <li key={artist.name} className="min-w-0">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate text-[var(--ink-primary)]">
                      <span className="font-mono-tabular mr-2.5 text-xs text-[var(--ink-muted)]">
                        0{idx + 1}
                      </span>
                      {artist.name}
                    </span>
                    <span className="font-mono-tabular shrink-0 text-xs text-[var(--ink-secondary)]">
                      {t.chapter1.tracksUnit(artist.trackCount)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-[2px] w-full bg-[var(--bg-surface)]">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{
                        duration: timing.duration,
                        delay: idx * timing.stagger,
                        ease: timing.ease,
                      }}
                      style={{
                        width: `${barPct}%`,
                        opacity: idx === 0 ? 0.95 : 0.6,
                        transformOrigin: 'left',
                      }}
                      className="h-full bg-[var(--accent-vermilion)]"
                    />
                  </div>
                  {idx === 0 && aiChapter?.topArtistTake ? (
                    <p className="mt-1.5 border-l border-[var(--accent-vermilion)]/60 pl-2.5 text-xs italic text-[var(--ink-secondary)]">
                      {aiChapter.topArtistTake}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>

          {!hasTimeline ? (
            <p className="editorial-measure mt-5 text-xs text-[var(--ink-secondary)]">
              {aiChapter?.peakCallout ? aiChapter.peakCallout : t.chapter1.timelineWrappedAside}
            </p>
          ) : null}
        </div>

        {hasSavedAlbums ? (
          <div className="min-w-0">
            <h3 className="font-mono-tabular text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              {t.chapter1.savedAlbumsTitle}
            </h3>
            {aiChapter?.albumShelfTake ? (
              <p className="mt-2 border-l border-[var(--accent-brass)]/70 pl-2.5 text-xs italic text-[var(--ink-secondary)]">
                {aiChapter.albumShelfTake}
              </p>
            ) : null}
            <ul className="mt-4 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              {chapter.topSavedAlbums.slice(0, 4).map((album, idx) => (
                <li
                  key={album.key}
                  className="flex items-baseline justify-between gap-3 py-3 text-sm"
                >
                  <div className="flex min-w-0 flex-1 items-baseline gap-2.5">
                    <span className="font-mono-tabular shrink-0 text-xs text-[var(--ink-muted)]">
                      0{idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-[var(--ink-primary)]">
                        {album.albumName}
                      </p>
                      <p className="truncate text-xs text-[var(--ink-secondary)]">
                        {album.primaryArtist}
                        {album.releaseYear ? ` · ${album.releaseYear}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tabular shrink-0 text-xs text-[var(--accent-brass)]">
                    {t.chapter1.albumCutsUnit(album.trackCount)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </EditorialBlock>
    </ChapterReveal>
  );
}

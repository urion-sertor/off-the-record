import { motion } from 'framer-motion';
import type { AiArchiveChapter, AiMotionProfile } from '../../../core/ai';
import type { ArchiveChapterData, Locale } from '../../../core/stories';
import { formatInteger, formatYearMonthLabel } from '../../i18n/formatters';
import { UI_MESSAGES } from '../../i18n/messages';
import { getMotionTiming } from '../../components/motionProfiles';
import { TimelineChart } from '../../charts/TimelineChart';
import { AnimatedCounter, MaskedLineReveal } from '../StagePrimitives';

interface Scene01ArchiveProps {
  chapter: ArchiveChapterData;
  uniqueArtistCount: number;
  topSavedAlbumArtist: string | null;
  aiChapter?: AiArchiveChapter | null;
  motionProfile?: AiMotionProfile | null;
  locale: Locale;
}

export function Scene01Archive({
  chapter,
  uniqueArtistCount,
  topSavedAlbumArtist,
  aiChapter = null,
  motionProfile = null,
  locale,
}: Scene01ArchiveProps) {
  const t = UI_MESSAGES[locale];
  const timing = getMotionTiming(motionProfile);
  const topArtist = chapter.topArtists[0]?.name ?? null;
  const hasTimeline = chapter.timeline.hasValidTimeline;
  const hasSavedAlbums = chapter.topSavedAlbums.length > 0;
  const voices = chapter.topArtists.slice(0, 4);
  const maxVoiceCount = Math.max(1, voices[0]?.trackCount ?? 1);

  return (
    <div className="mx-auto w-full max-w-5xl py-2 sm:py-4">
      {/* Beat 1: Eyebrow + Masked Display Title */}
      <p className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[var(--accent-vermilion)]">
        01 / {chapter.spec.title[locale].toUpperCase()}
      </p>

      <MaskedLineReveal delay={0.06} motionProfile={motionProfile} className="mt-2">
        <h2 className="font-display text-3xl font-normal leading-[1.08] tracking-tight text-[var(--ink-primary)] sm:text-5xl">
          {aiChapter ? aiChapter.headline : chapter.spec.title[locale]}
        </h2>
      </MaskedLineReveal>

      {/* Beat 2: Giant Hero Counters Strip */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: timing.blockDuration, delay: 0.2, ease: timing.ease }}
        className="mt-5 grid grid-cols-2 gap-4 border-y border-[var(--border-hairline)] py-4 sm:grid-cols-3"
      >
        <div>
          <AnimatedCounter
            value={chapter.totalUniqueTracks}
            delay={0.22}
            formatter={(v) => formatInteger(Math.round(v), locale)}
            className="block text-3xl font-medium text-[var(--ink-primary)] sm:text-4xl"
          />
          <span className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
            {locale === 'es' ? 'Canciones únicas' : 'Unique tracks'}
          </span>
        </div>

        <div>
          <AnimatedCounter
            value={uniqueArtistCount}
            delay={0.32}
            formatter={(v) => formatInteger(Math.round(v), locale)}
            className="block text-3xl font-medium text-[var(--accent-brass)] sm:text-4xl"
          />
          <span className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
            {locale === 'es' ? 'Artistas distintos' : 'Distinct artists'}
          </span>
        </div>

        {chapter.savedAlbumsCount > 0 ? (
          <div className="col-span-2 border-t border-[var(--border-hairline)] pt-3 sm:col-span-1 sm:border-t-0 sm:pt-0">
            <AnimatedCounter
              value={chapter.savedAlbumsCount}
              delay={0.42}
              formatter={(v) => formatInteger(Math.round(v), locale)}
              className="block text-3xl font-medium text-[var(--accent-vermilion)] sm:text-4xl"
            />
            <span className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              {locale === 'es' ? 'Discos completos' : 'Full albums'}
            </span>
          </div>
        ) : null}
      </motion.div>

      {/* Beat 3: Concise Editorial Take */}
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: timing.blockDuration, delay: 0.32, ease: timing.ease }}
        className="editorial-measure mt-4 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base"
      >
        {aiChapter
          ? aiChapter.take
          : t.chapter1.leadScale(
              formatInteger(chapter.totalUniqueTracks, locale),
              formatInteger(uniqueArtistCount, locale),
              topArtist,
            )}
      </motion.p>

      {/* Beat 4: Two-column Theatrical Data Stage */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: timing.duration, delay: 0.42, ease: timing.ease }}
        className="mt-6 grid gap-8 lg:grid-cols-12"
      >
        {/* Left: Timeline or Album Shelf */}
        <div className="min-w-0 lg:col-span-7">
          {hasTimeline ? (
            <TimelineChart
              timeline={chapter.timeline}
              peakCallout={
                aiChapter?.peakCallout ??
                (chapter.timeline.peakMonth
                  ? t.chapter1.leadPeak(
                      formatYearMonthLabel(chapter.timeline.peakMonth.yearMonth, locale),
                      formatInteger(chapter.timeline.peakMonth.count, locale),
                    )
                  : null)
              }
              locale={locale}
            />
          ) : (
            <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 p-5">
              <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--accent-brass)]">
                {t.chapter1.timelineTitle}
              </p>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                {aiChapter?.peakCallout ?? t.chapter1.timelineWrappedAside}
              </p>
            </div>
          )}
        </div>

        {/* Right: Animated Top Voices + Saved Albums */}
        <div className="min-w-0 space-y-6 lg:col-span-5">
          <div>
            <h3 className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              {t.chapter1.topVoicesTitle}
            </h3>
            <ol className="mt-3 space-y-3">
              {voices.map((artist, idx) => {
                const barPct = (artist.trackCount / maxVoiceCount) * 100;
                return (
                  <li key={artist.name} className="min-w-0">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="min-w-0 truncate text-[var(--ink-primary)]">
                        <span className="font-mono-tabular mr-2 text-xs text-[var(--ink-muted)]">
                          0{idx + 1}
                        </span>
                        {artist.name}
                      </span>
                      <span className="font-mono-tabular shrink-0 text-xs text-[var(--ink-secondary)]">
                        {t.chapter1.tracksUnit(artist.trackCount)}
                      </span>
                    </div>
                    <div className="mt-1 h-[3px] w-full bg-[var(--bg-surface)]">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: 0.7,
                          delay: 0.5 + idx * 0.09,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        style={{
                          width: `${barPct}%`,
                          opacity: idx === 0 ? 1 : 0.6,
                          transformOrigin: 'left',
                        }}
                        className="h-full bg-[var(--accent-vermilion)]"
                      />
                    </div>
                    {idx === 0 && aiChapter?.topArtistTake ? (
                      <p className="mt-1.5 border-l border-[var(--accent-vermilion)]/70 pl-2.5 text-xs italic text-[var(--ink-secondary)]">
                        {aiChapter.topArtistTake}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </div>

          {hasSavedAlbums ? (
            <div className="border-t border-[var(--border-hairline)] pt-4">
              <h3 className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                {t.chapter1.savedAlbumsTitle}
              </h3>
              <p className="mt-1 text-xs italic text-[var(--ink-secondary)]">
                {aiChapter?.albumShelfTake ??
                  t.chapter1.leadAlbums(
                    formatInteger(chapter.savedAlbumsCount, locale),
                    topSavedAlbumArtist,
                  )}
              </p>
              <ul className="mt-2.5 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                {chapter.topSavedAlbums.slice(0, 3).map((album, idx) => (
                  <li
                    key={album.key}
                    className="flex items-baseline justify-between gap-2 py-2 text-xs"
                  >
                    <span className="min-w-0 truncate text-[var(--ink-primary)]">
                      <span className="font-mono-tabular mr-2 text-[11px] text-[var(--ink-muted)]">
                        0{idx + 1}
                      </span>
                      {album.albumName}
                    </span>
                    <span className="font-mono-tabular shrink-0 text-[11px] text-[var(--accent-brass)]">
                      {t.chapter1.albumCutsUnit(album.trackCount)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </motion.div>
    </div>
  );
}

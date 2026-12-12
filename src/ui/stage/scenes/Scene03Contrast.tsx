import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { AiContrastChapter, AiMotionProfile } from '../../../core/ai';
import type { ContrastChapterData, Locale } from '../../../core/stories';
import { formatArtistsList, formatInteger, formatPercent } from '../../i18n/formatters';
import { UI_MESSAGES } from '../../i18n/messages';
import { getMotionTiming } from '../../components/motionProfiles';
import { AnimatedCounter, MaskedLineReveal } from '../StagePrimitives';

interface Scene03ContrastProps {
  chapter: ContrastChapterData;
  aiChapter?: AiContrastChapter | null;
  motionProfile?: AiMotionProfile | null;
  locale: Locale;
}

export function Scene03Contrast({
  chapter,
  aiChapter = null,
  motionProfile = null,
  locale,
}: Scene03ContrastProps) {
  const t = UI_MESSAGES[locale];
  const timing = getMotionTiming(motionProfile);
  const [showMoreExtremes, setShowMoreExtremes] = useState(false);

  const dist = chapter.popularityDistribution;
  const topUnderground = chapter.undergroundTracks[0] ?? null;
  const topMainstream = chapter.mainstreamTracks[0] ?? null;
  const restUnderground = chapter.undergroundTracks.slice(1, 5);
  const restMainstream = chapter.mainstreamTracks.slice(1, 5);

  const minPos = topUnderground ? Math.max(0, Math.min(100, topUnderground.value)) : 0;
  const maxPos = topMainstream ? Math.max(minPos, Math.min(100, topMainstream.value)) : 100;

  const baseLead =
    dist.undergroundRatio >= 0.35
      ? t.chapter3.leadLeanUnderground(formatPercent(dist.undergroundRatio, locale))
      : dist.mainstreamRatio >= 0.45
        ? t.chapter3.leadLeanMainstream(formatPercent(dist.mainstreamRatio, locale))
        : t.chapter3.leadLeanBalanced(
            formatPercent(dist.undergroundRatio, locale),
            formatPercent(dist.mainstreamRatio, locale),
          );

  return (
    <div className="mx-auto w-full max-w-5xl py-2 sm:py-4">
      <p className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[var(--accent-vermilion)]">
        03 / {chapter.spec.title[locale].toUpperCase()}
      </p>

      <MaskedLineReveal delay={0.05} motionProfile={motionProfile} className="mt-2">
        <h2 className="font-display text-3xl font-normal leading-[1.08] tracking-tight text-[var(--ink-primary)] sm:text-5xl">
          {aiChapter ? aiChapter.headline : chapter.spec.title[locale]}
        </h2>
      </MaskedLineReveal>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: timing.blockDuration, delay: 0.2, ease: timing.ease }}
        className="editorial-measure mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base"
      >
        {aiChapter ? aiChapter.take : baseLead}
      </motion.p>

      {/* Centerpiece Clash Counter + Expanding Chasm Beam */}
      {chapter.popularitySpread !== null && topUnderground && topMainstream ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: timing.duration, delay: 0.28, ease: timing.ease }}
          className="mt-6 border-y border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 px-4 py-4 sm:px-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <span className="font-mono-tabular text-xs text-[var(--accent-brass)]">
              {formatInteger(topUnderground.value, locale)}/100
            </span>

            <div className="text-center">
              <AnimatedCounter
                value={chapter.popularitySpread}
                delay={0.32}
                suffix={locale === 'es' ? ' PTS DE BRECHA' : ' PT CHASM'}
                className="text-lg font-medium tracking-[0.08em] text-[var(--ink-primary)] sm:text-2xl"
              />
              {aiChapter?.duelVerdictTag ? (
                <p className="font-mono-tabular mt-0.5 text-[11px] uppercase tracking-[0.14em] text-[var(--accent-vermilion)]">
                  {aiChapter.duelVerdictTag}
                </p>
              ) : null}
            </div>

            <span className="font-mono-tabular text-xs text-[var(--accent-vermilion)]">
              {formatInteger(topMainstream.value, locale)}/100
            </span>
          </div>

          <div className="relative mt-3 h-2 w-full bg-[var(--bg-canvas)]">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              style={{
                left: `${minPos}%`,
                width: `${Math.max(4, maxPos - minPos)}%`,
                transformOrigin: 'center',
              }}
              className="absolute bottom-0 top-0 bg-gradient-to-r from-[var(--accent-brass)] to-[var(--accent-vermilion)]"
            />
          </div>
        </motion.div>
      ) : null}

      {/* Split-Screen Dramatic Clash Cards */}
      {topUnderground && topMainstream ? (
        <div className="grid border-b border-[var(--border-hairline)] md:grid-cols-2 md:divide-x md:divide-[var(--border-hairline)]">
          {/* Underground Slams From Left */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="min-w-0 py-6 md:pr-8"
          >
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[var(--accent-brass)]">
              {t.chapter3.duelUndergroundLabel}
            </p>
            <p className="font-display mt-3 break-words text-2xl font-normal leading-snug text-[var(--ink-primary)] sm:text-3xl">
              {topUnderground.trackName}
            </p>
            <p className="mt-1.5 break-words text-sm text-[var(--ink-secondary)]">
              {formatArtistsList(topUnderground.artists, locale)}
              {topUnderground.releaseYear ? ` · ${topUnderground.releaseYear}` : ''}
            </p>

            <div className="mt-4">
              <AnimatedCounter
                value={topUnderground.value}
                delay={0.55}
                className="text-4xl font-medium text-[var(--accent-brass)]"
              />
              <span className="font-mono-tabular text-sm text-[var(--ink-secondary)]">
                {t.chapter3.popularityUnit}
              </span>
            </div>

            {aiChapter?.undergroundCaption ? (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.72 }}
                className="mt-4 border-l-2 border-[var(--accent-brass)] bg-[var(--bg-surface)]/75 py-2.5 pl-3.5 pr-3 text-xs italic leading-relaxed text-[var(--ink-primary)]/92"
              >
                {aiChapter.undergroundCaption}
              </motion.p>
            ) : null}
          </motion.div>

          {/* Mainstream Slams From Right */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.52, ease: [0.16, 1, 0.3, 1] }}
            className="min-w-0 border-t border-[var(--border-hairline)] py-6 md:border-t-0 md:pl-8"
          >
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[var(--accent-vermilion)]">
              {t.chapter3.duelMainstreamLabel}
            </p>
            <p className="font-display mt-3 break-words text-2xl font-normal leading-snug text-[var(--ink-primary)] sm:text-3xl">
              {topMainstream.trackName}
            </p>
            <p className="mt-1.5 break-words text-sm text-[var(--ink-secondary)]">
              {formatArtistsList(topMainstream.artists, locale)}
              {topMainstream.releaseYear ? ` · ${topMainstream.releaseYear}` : ''}
            </p>

            <div className="mt-4">
              <AnimatedCounter
                value={topMainstream.value}
                delay={0.62}
                className="text-4xl font-medium text-[var(--accent-vermilion)]"
              />
              <span className="font-mono-tabular text-sm text-[var(--ink-secondary)]">
                {t.chapter3.popularityUnit}
              </span>
            </div>

            {aiChapter?.mainstreamCaption ? (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.8 }}
                className="mt-4 border-l-2 border-[var(--accent-vermilion)] bg-[var(--bg-surface)]/75 py-2.5 pl-3.5 pr-3 text-xs italic leading-relaxed text-[var(--ink-primary)]/92"
              >
                {aiChapter.mainstreamCaption}
              </motion.p>
            ) : null}
          </motion.div>
        </div>
      ) : null}

      {/* Optional drawer for #02–#05 extremes keeping the stage clean */}
      {restUnderground.length > 0 || restMainstream.length > 0 ? (
        <div className="mt-4">
          <button
            type="button"
            aria-expanded={showMoreExtremes}
            onClick={() => setShowMoreExtremes((prev) => !prev)}
            className="font-mono-tabular inline-flex cursor-pointer items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
          >
            {showMoreExtremes ? (
              <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.5} />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
            )}
            <span>
              {locale === 'es'
                ? showMoreExtremes
                  ? 'Ocultar lista #02–#05'
                  : 'Ver otros extremos (#02–#05)'
                : showMoreExtremes
                  ? 'Hide #02–#05 list'
                  : 'Inspect #02–#05 extremes'}
            </span>
          </button>

          {showMoreExtremes ? (
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              <ul className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] text-xs">
                {restUnderground.map((track, idx) => (
                  <li key={track.trackUri} className="flex items-baseline justify-between gap-2 py-2.5">
                    <span className="min-w-0 truncate text-[var(--ink-primary)]">
                      <span className="font-mono-tabular mr-2 text-[11px] text-[var(--ink-muted)]">
                        0{idx + 2}
                      </span>
                      {track.trackName}
                    </span>
                    <span className="font-mono-tabular shrink-0 text-[var(--accent-brass)]">
                      {formatInteger(track.value, locale)}/100
                    </span>
                  </li>
                ))}
              </ul>
              <ul className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] text-xs">
                {restMainstream.map((track, idx) => (
                  <li key={track.trackUri} className="flex items-baseline justify-between gap-2 py-2.5">
                    <span className="min-w-0 truncate text-[var(--ink-primary)]">
                      <span className="font-mono-tabular mr-2 text-[11px] text-[var(--ink-muted)]">
                        0{idx + 2}
                      </span>
                      {track.trackName}
                    </span>
                    <span className="font-mono-tabular shrink-0 text-[var(--accent-vermilion)]">
                      {formatInteger(track.value, locale)}/100
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

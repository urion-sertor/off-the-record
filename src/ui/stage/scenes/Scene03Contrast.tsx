import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { AiContrastChapter, AiMotionProfile } from '../../../core/ai';
import type { ExplorerNavigationPreset } from '../../../core/explorer';
import type { ContrastChapterData, Locale } from '../../../core/stories';
import { formatArtistsList, formatInteger, formatPercent } from '../../i18n/formatters';
import { UI_MESSAGES } from '../../i18n/messages';
import { getMotionTiming } from '../../components/motionProfiles';
import { AnimatedCounter, MaskedLineReveal } from '../StagePrimitives';

interface Scene03ContrastProps {
  chapter: ContrastChapterData;
  spotlightScopeId: string;
  aiChapter?: AiContrastChapter | null;
  motionProfile?: AiMotionProfile | null;
  locale: Locale;
  onOpenExplorer: (preset?: ExplorerNavigationPreset) => void;
}

export function Scene03Contrast({
  chapter,
  spotlightScopeId,
  aiChapter = null,
  motionProfile = null,
  locale,
  onOpenExplorer,
}: Scene03ContrastProps) {
  const t = UI_MESSAGES[locale];
  const timing = getMotionTiming(motionProfile);

  const dist = chapter.popularityDistribution;
  const topUnderground = chapter.undergroundTracks[0] ?? null;
  const topMainstream = chapter.mainstreamTracks[0] ?? null;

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
        02 / {chapter.spec.title[locale].toUpperCase()}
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

      {/* Split-Screen Dramatic Clash Cards + Direct Explorer Deep Links */}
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

            <button
              type="button"
              onClick={() =>
                onOpenExplorer({
                  tab: 'tracks',
                  filters: { datasetScope: spotlightScopeId, popularityMax: 29 },
                  sourceLabel: {
                    es: 'El Contraste · Pistas underground (<30)',
                    en: 'The Contrast · Underground cuts (<30)',
                  },
                })
              }
              className="font-mono-tabular mt-4 inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-brass)] hover:text-[var(--accent-brass)]"
            >
              <span>{t.story.exploreUndergroundCta}</span>
              <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
            </button>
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

            <button
              type="button"
              onClick={() =>
                onOpenExplorer({
                  tab: 'tracks',
                  filters: { datasetScope: spotlightScopeId, popularityMin: 70 },
                  sourceLabel: {
                    es: 'El Contraste · Hits mainstream (70+)',
                    en: 'The Contrast · Mainstream hits (70+)',
                  },
                })
              }
              className="font-mono-tabular mt-4 inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion)]"
            >
              <span>{t.story.exploreMainstreamCta}</span>
              <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
            </button>
          </motion.div>
        </div>
      ) : null}
    </div>
  );
}

import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { AiEvolutionChapter, AiMotionProfile } from '../../../core/ai';
import type { ExplorerNavigationPreset } from '../../../core/explorer';
import type { EvolutionChapterData, Locale } from '../../../core/stories';
import {
  formatPercent,
  formatSignedDelta,
  formatSignedPercentagePoints,
} from '../../i18n/formatters';
import { UI_MESSAGES } from '../../i18n/messages';
import { getMotionTiming } from '../../components/motionProfiles';
import { DecadesArcChart } from '../../charts/DecadesArcChart';
import { EvolutionComparisonChart } from '../../charts/EvolutionComparisonChart';
import { AnimatedCounter, MaskedLineReveal } from '../StagePrimitives';

interface Scene04EvolutionProps {
  chapter: EvolutionChapterData;
  spotlightScopeId: string;
  aiChapter?: AiEvolutionChapter | null;
  motionProfile?: AiMotionProfile | null;
  locale: Locale;
  onOpenExplorer: (preset?: ExplorerNavigationPreset) => void;
}

export function Scene04Evolution({
  chapter,
  spotlightScopeId,
  aiChapter = null,
  motionProfile = null,
  locale,
  onOpenExplorer,
}: Scene04EvolutionProps) {
  const t = UI_MESSAGES[locale];
  const timing = getMotionTiming(motionProfile);

  const isCrossMode =
    chapter.mode === 'cross_dataset' &&
    chapter.likedProfile !== null &&
    chapter.deltas !== null &&
    chapter.overlapInLiked !== null;

  const risingGenres = (chapter.deltas?.genreShifts.rising ?? [])
    .filter((g) => g.deltaShare >= 0.025)
    .slice(0, 4);
  const fadingGenres = (chapter.deltas?.genreShifts.fading ?? [])
    .filter((g) => g.deltaShare <= -0.025)
    .slice(0, 4);
  const hasGenres = risingGenres.length > 0 || fadingGenres.length > 0;

  const overlapPct = isCrossMode && chapter.overlapInLiked
    ? Math.round(chapter.overlapInLiked.overlapRatioOfPrimary * 100)
    : null;
  const yearDelta = chapter.deltas?.releaseYearMedianDelta ?? null;

  const topDecadeBucket = [...chapter.decades].sort((a, b) => b.count - a.count)[0] ?? null;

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

      {/* Hero Loyalty / Decades Counter Strip */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: timing.blockDuration, delay: 0.2, ease: timing.ease }}
        className="mt-4 flex flex-wrap items-baseline gap-x-8 gap-y-2 border-y border-[var(--border-hairline)] py-3.5"
      >
        {isCrossMode && overlapPct !== null ? (
          <>
            <div>
              <AnimatedCounter
                value={overlapPct}
                delay={0.22}
                suffix="%"
                className="text-3xl font-medium text-[var(--accent-vermilion)] sm:text-4xl"
              />
              <span className="font-mono-tabular ml-2 text-xs text-[var(--ink-secondary)]">
                {locale === 'es' ? 'ya vivía en tus Me gusta' : 'already in Liked Songs'}
              </span>
            </div>

            {yearDelta !== null ? (
              <div className="font-mono-tabular text-sm text-[var(--accent-brass)]">
                {locale === 'es' ? 'Época: ' : 'Era: '}
                {formatSignedDelta(yearDelta, locale, 1, locale === 'es' ? ' años' : ' yrs')}
              </div>
            ) : null}
          </>
        ) : (
          <div>
            <AnimatedCounter
              value={chapter.decades.length}
              delay={0.22}
              className="text-3xl font-medium text-[var(--accent-brass)] sm:text-4xl"
            />
            <span className="font-mono-tabular ml-2 text-xs text-[var(--ink-secondary)]">
              {locale === 'es' ? 'décadas cruzadas' : 'decades spanned'}
              {topDecadeBucket ? ` · ${topDecadeBucket.label}` : ''}
            </span>
          </div>
        )}
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: timing.blockDuration, delay: 0.3, ease: timing.ease }}
        className="editorial-measure mt-3.5 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base"
      >
        {aiChapter
          ? aiChapter.take
          : isCrossMode && chapter.overlapInLiked
            ? chapter.overlapInLiked.overlapRatioOfPrimary < 0.35
              ? t.chapter4.loyaltyLow(formatPercent(chapter.overlapInLiked.overlapRatioOfPrimary, locale))
              : chapter.overlapInLiked.overlapRatioOfPrimary < 0.6
                ? t.chapter4.loyaltyMid(formatPercent(chapter.overlapInLiked.overlapRatioOfPrimary, locale))
                : t.chapter4.loyaltyHigh(formatPercent(chapter.overlapInLiked.overlapRatioOfPrimary, locale))
            : topDecadeBucket
              ? t.chapter4.decadesSingleLead(topDecadeBucket.label)
              : t.chapter4.noDecadesData}
      </motion.p>

      {/* Main Theatrical Stage */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: timing.duration, delay: 0.4, ease: timing.ease }}
        className={`mt-6 grid gap-8 ${isCrossMode && hasGenres ? 'lg:grid-cols-12' : ''}`}
      >
        <div className={`min-w-0 ${isCrossMode && hasGenres ? 'lg:col-span-7' : ''}`}>
          {isCrossMode && chapter.likedProfile ? (
            <EvolutionComparisonChart
              primaryProfile={chapter.primaryProfile}
              likedProfile={chapter.likedProfile}
              focusTrait={aiChapter?.focusTrait ?? null}
              pivotCallout={aiChapter?.pivotCallout ?? null}
              locale={locale}
            />
          ) : (
            <DecadesArcChart
              decades={chapter.decades}
              preferredMetric={aiChapter?.focusTrait === 'energy' ? 'energy' : 'valence'}
              pivotCallout={aiChapter?.pivotCallout ?? null}
              locale={locale}
            />
          )}
        </div>

        {isCrossMode && hasGenres ? (
          <div className="min-w-0 space-y-5 lg:col-span-5">
            <div>
              <h3 className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                {t.chapter4.genreShiftsTitle}
              </h3>
              {aiChapter?.genreShiftTake ? (
                <p className="mt-1.5 border-l border-[var(--accent-brass)]/70 pl-2.5 text-xs italic text-[var(--ink-secondary)]">
                  {aiChapter.genreShiftTake}
                </p>
              ) : null}
            </div>

            {risingGenres.length > 0 ? (
              <div>
                <p className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[var(--accent-vermilion)]">
                  {t.chapter4.risingGenresTitle}
                </p>
                <ul className="mt-2 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                  {risingGenres.map((item, idx) => (
                    <motion.li
                      key={item.genre}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + idx * 0.07, duration: 0.3 }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onOpenExplorer({
                            tab: 'tracks',
                            filters: { datasetScope: spotlightScopeId, genre: item.genre },
                            sourceLabel: {
                              es: `Evolución · Género en ascenso: ${item.genre}`,
                              en: `Evolution · Rising genre: ${item.genre}`,
                            },
                          })
                        }
                        className="group flex w-full cursor-pointer items-baseline justify-between gap-2 py-2 text-left text-xs transition-colors hover:bg-[var(--bg-surface)]/50"
                      >
                        <span className="min-w-0 truncate capitalize text-[var(--ink-primary)] group-hover:text-[var(--accent-vermilion)]">
                          {item.genre}
                        </span>
                        <span className="font-mono-tabular inline-flex shrink-0 items-center gap-1 text-[var(--accent-vermilion)]">
                          <span>{formatSignedPercentagePoints(item.deltaShare, locale, 0)}</span>
                          <ArrowUpRight className="h-3 w-3 opacity-60" strokeWidth={1.5} />
                        </span>
                      </button>
                    </motion.li>
                  ))}
                </ul>
              </div>
            ) : null}

            {fadingGenres.length > 0 ? (
              <div>
                <p className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[var(--accent-brass)]">
                  {t.chapter4.fadingGenresTitle}
                </p>
                <ul className="mt-2 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                  {fadingGenres.map((item, idx) => (
                    <motion.li
                      key={item.genre}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.55 + idx * 0.07, duration: 0.3 }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onOpenExplorer({
                            tab: 'tracks',
                            filters: { datasetScope: 'global', genre: item.genre },
                            sourceLabel: {
                              es: `Evolución · Género en retirada: ${item.genre}`,
                              en: `Evolution · Fading genre: ${item.genre}`,
                            },
                          })
                        }
                        className="group flex w-full cursor-pointer items-baseline justify-between gap-2 py-2 text-left text-xs transition-colors hover:bg-[var(--bg-surface)]/50"
                      >
                        <span className="min-w-0 truncate capitalize text-[var(--ink-primary)] group-hover:text-[var(--accent-brass)]">
                          {item.genre}
                        </span>
                        <span className="font-mono-tabular inline-flex shrink-0 items-center gap-1 text-[var(--accent-brass)]">
                          <span>{formatSignedPercentagePoints(item.deltaShare, locale, 0)}</span>
                          <ArrowUpRight className="h-3 w-3 opacity-60" strokeWidth={1.5} />
                        </span>
                      </button>
                    </motion.li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </motion.div>

      <div className="mt-5">
        <button
          type="button"
          onClick={() =>
            onOpenExplorer({
              tab: isCrossMode ? 'rankings' : 'lab',
              filters: { datasetScope: spotlightScopeId },
              sourceLabel: {
                es: 'La Evolución · Rotación principal',
                en: 'The Evolution · Primary rotation',
              },
            })
          }
          className="font-mono-tabular inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]/75 hover:text-[var(--accent-vermilion)]"
        >
          <span>{t.story.checkInExplorerCta}</span>
          <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

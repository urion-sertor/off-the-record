import type { AiEvolutionChapter, AiMotionProfile } from '../../core/ai';
import type { EvolutionChapterData, Locale } from '../../core/stories';
import {
  formatDecimal,
  formatPercent,
  formatSignedDelta,
  formatSignedPercentagePoints,
} from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';
import { AiLinerNote } from '../components/AiLinerNote';
import { ChapterHeader } from '../components/ChapterHeader';
import { ChapterReveal, EditorialBlock } from '../components/EditorialMotion';
import { DecadesArcChart } from '../charts/DecadesArcChart';
import { EvolutionComparisonChart } from '../charts/EvolutionComparisonChart';

interface Chapter04EvolutionProps {
  chapter: EvolutionChapterData;
  aiChapter?: AiEvolutionChapter | null;
  motionProfile?: AiMotionProfile | null;
  locale: Locale;
}

function joinNaturalClauses(clauses: string[], locale: Locale): string {
  if (clauses.length === 0) return '';
  if (clauses.length === 1) return clauses[0] ?? '';
  const conj = locale === 'es' ? ' y ' : ' and ';
  return `${clauses.slice(0, -1).join(', ')}${conj}${clauses[clauses.length - 1]}`;
}

export function Chapter04Evolution({
  chapter,
  aiChapter = null,
  motionProfile = null,
  locale,
}: Chapter04EvolutionProps) {
  const t = UI_MESSAGES[locale];
  const isCrossMode =
    chapter.mode === 'cross_dataset' &&
    chapter.likedProfile !== null &&
    chapter.deltas !== null &&
    chapter.overlapInLiked !== null;

  // Build plain-language narrative covering ONLY shifts that are actually noticeable (Base Mode)
  const shiftClauses: string[] = [];
  if (isCrossMode && chapter.deltas) {
    const {
      releaseYearMedianDelta,
      valenceMeanDelta,
      energyMeanDelta,
      tempoMeanDelta,
      explicitRatioDelta,
    } = chapter.deltas;

    if (releaseYearMedianDelta !== null && Math.abs(releaseYearMedianDelta) >= 1.5) {
      const years = formatDecimal(Math.abs(releaseYearMedianDelta), locale, 1);
      shiftClauses.push(
        releaseYearMedianDelta > 0
          ? t.chapter4.shiftNewerEra(years)
          : t.chapter4.shiftOlderEra(years),
      );
    }

    if (valenceMeanDelta !== null && Math.abs(valenceMeanDelta) >= 0.04) {
      const pts = formatSignedPercentagePoints(valenceMeanDelta, locale, 0);
      shiftClauses.push(
        valenceMeanDelta > 0 ? t.chapter4.shiftBrighter(pts) : t.chapter4.shiftDarker(pts),
      );
    }

    if (energyMeanDelta !== null && Math.abs(energyMeanDelta) >= 0.04) {
      const pts = formatSignedPercentagePoints(energyMeanDelta, locale, 0);
      shiftClauses.push(
        energyMeanDelta > 0 ? t.chapter4.shiftMoreEnergy(pts) : t.chapter4.shiftCalmer(pts),
      );
    }

    if (tempoMeanDelta !== null && Math.abs(tempoMeanDelta) >= 4) {
      const bpm = formatSignedDelta(tempoMeanDelta, locale, 0, ' BPM');
      shiftClauses.push(
        tempoMeanDelta > 0 ? t.chapter4.shiftFaster(bpm) : t.chapter4.shiftSlower(bpm),
      );
    }

    if (Math.abs(explicitRatioDelta) >= 0.05) {
      const pts = formatSignedPercentagePoints(explicitRatioDelta, locale, 0);
      shiftClauses.push(
        explicitRatioDelta > 0
          ? t.chapter4.shiftMoreExplicit(pts)
          : t.chapter4.shiftLessExplicit(pts),
      );
    }
  }

  const risingGenres = (chapter.deltas?.genreShifts.rising ?? [])
    .filter((g) => g.deltaShare >= 0.025)
    .slice(0, 4);
  const fadingGenres = (chapter.deltas?.genreShifts.fading ?? [])
    .filter((g) => g.deltaShare <= -0.025)
    .slice(0, 4);
  const hasMeaningfulGenreShifts = risingGenres.length > 0 || fadingGenres.length > 0;

  // Decades fallback copy
  const topDecadeBucket = [...chapter.decades].sort((a, b) => b.count - a.count)[0] ?? null;
  const firstDecade = chapter.decades[0] ?? null;
  const lastDecade = chapter.decades[chapter.decades.length - 1] ?? null;

  return (
    <ChapterReveal id="the_evolution" motionProfile={motionProfile}>
      <ChapterHeader spec={chapter.spec} locale={locale} />

      {isCrossMode && chapter.likedProfile && chapter.deltas && chapter.overlapInLiked ? (
        <>
          {/* Headline loyalty reading + real shifts (Surgical AI Take or Base Mode) */}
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
                {(() => {
                  const ratio = chapter.overlapInLiked.overlapRatioOfPrimary;
                  const pct = formatPercent(ratio, locale);
                  if (ratio < 0.35) return t.chapter4.loyaltyLow(pct);
                  if (ratio < 0.6) return t.chapter4.loyaltyMid(pct);
                  return t.chapter4.loyaltyHigh(pct);
                })()}
              </p>

              <p className="text-sm text-[var(--ink-secondary)] sm:text-base">
                {shiftClauses.length > 0
                  ? (() => {
                      const joined = joinNaturalClauses(shiftClauses.slice(0, 3), locale);
                      return `${joined.charAt(0).toUpperCase()}${joined.slice(1)}.`;
                    })()
                  : t.chapter4.shiftStableSummary}
                {chapter.overlapInSavedAlbums &&
                chapter.overlapInSavedAlbums.overlapRatioOfPrimary >= 0.1
                  ? ` ${t.chapter4.loyaltyAlbumsAddon(
                      formatPercent(chapter.overlapInSavedAlbums.overlapRatioOfPrimary, locale),
                    )}`
                  : ''}
              </p>
            </div>
          )}

          {/* Focal visual: Historic vs Current grouped bars with AI focus spotlight */}
          <EditorialBlock className="mt-10" motionProfile={motionProfile}>
            <EvolutionComparisonChart
              primaryProfile={chapter.primaryProfile}
              likedProfile={chapter.likedProfile}
              focusTrait={aiChapter?.focusTrait ?? null}
              pivotCallout={aiChapter?.pivotCallout ?? null}
              locale={locale}
            />
          </EditorialBlock>

          {/* Rising vs Fading Genres (with dynamic AI shift caption) */}
          {hasMeaningfulGenreShifts ? (
            <EditorialBlock
              motionProfile={motionProfile}
              className="mt-10 border-t border-[var(--border-hairline)] pt-8"
            >
              <h3 className="font-mono-tabular text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                {t.chapter4.genreShiftsTitle}
              </h3>

              {aiChapter?.genreShiftTake ? (
                <p className="mt-2 border-l border-[var(--accent-brass)]/70 pl-3 text-xs italic text-[var(--ink-secondary)]">
                  {aiChapter.genreShiftTake}
                </p>
              ) : null}

              <div className="mt-4 grid gap-8 md:grid-cols-2">
                {risingGenres.length > 0 ? (
                  <div className="min-w-0">
                    <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--accent-vermilion)]">
                      {t.chapter4.risingGenresTitle}
                    </p>
                    <ul className="mt-2.5 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                      {risingGenres.map((item) => (
                        <li
                          key={item.genre}
                          className="flex items-baseline justify-between gap-3 py-2.5 text-sm"
                        >
                          <span className="min-w-0 truncate capitalize text-[var(--ink-primary)]">
                            {item.genre}
                          </span>
                          <span className="font-mono-tabular shrink-0 text-xs text-[var(--accent-vermilion)]">
                            {formatSignedPercentagePoints(item.deltaShare, locale, 0)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {fadingGenres.length > 0 ? (
                  <div className="min-w-0">
                    <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--accent-brass)]">
                      {t.chapter4.fadingGenresTitle}
                    </p>
                    <ul className="mt-2.5 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                      {fadingGenres.map((item) => (
                        <li
                          key={item.genre}
                          className="flex items-baseline justify-between gap-3 py-2.5 text-sm"
                        >
                          <span className="min-w-0 truncate capitalize text-[var(--ink-primary)]">
                            {item.genre}
                          </span>
                          <span className="font-mono-tabular shrink-0 text-xs text-[var(--accent-brass)]">
                            {formatSignedPercentagePoints(item.deltaShare, locale, 0)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </EditorialBlock>
          ) : null}
        </>
      ) : (
        /* Single-dataset Decades Fallback Mode */
        <>
          {aiChapter ? (
            <AiLinerNote
              headline={aiChapter.headline}
              take={aiChapter.take}
              motionProfile={motionProfile}
              locale={locale}
            />
          ) : (
            <div className="editorial-measure space-y-3 text-base leading-relaxed text-[var(--ink-primary)] sm:text-lg">
              {chapter.decades.length >= 2 && firstDecade && lastDecade && topDecadeBucket ? (
                <p>
                  {t.chapter4.decadesLead(
                    chapter.decades.length,
                    firstDecade.label,
                    lastDecade.label,
                    topDecadeBucket.label,
                  )}
                </p>
              ) : topDecadeBucket ? (
                <p>{t.chapter4.decadesSingleLead(topDecadeBucket.label)}</p>
              ) : (
                <p>{t.chapter4.noDecadesData}</p>
              )}
              <p className="text-xs text-[var(--ink-secondary)] sm:text-sm">
                {t.chapter4.decadesAside}
              </p>
            </div>
          )}

          {chapter.decades.length > 0 ? (
            <EditorialBlock className="mt-10" motionProfile={motionProfile}>
              <DecadesArcChart
                decades={chapter.decades}
                preferredMetric={aiChapter?.focusTrait === 'energy' ? 'energy' : 'valence'}
                pivotCallout={aiChapter?.pivotCallout ?? null}
                locale={locale}
              />
              {aiChapter?.genreShiftTake ? (
                <p className="mt-3 border-l border-[var(--accent-brass)]/70 pl-3 text-xs italic text-[var(--ink-secondary)]">
                  {aiChapter.genreShiftTake}
                </p>
              ) : null}
            </EditorialBlock>
          ) : null}
        </>
      )}
    </ChapterReveal>
  );
}

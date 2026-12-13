import { ArrowUpRight, Disc3, Users } from 'lucide-react';
import type {
  AiArchiveChapter,
  AiEvolutionChapter,
  AiMotionProfile,
  AiSonicDnaChapter,
} from '../../core/ai';
import type { ExplorerNavigationPreset } from '../../core/explorer';
import { QUADRANT_LABELS, type LibraryAnalysis } from '../../core/stats';
import type { Locale, StoryExecution } from '../../core/stories';
import { EvolutionComparisonChart } from '../charts/EvolutionComparisonChart';
import { EditorialBlock } from '../components/EditorialMotion';
import {
  formatBpm,
  formatDb,
  formatDecimal,
  formatInteger,
  formatPercent,
  formatSignedDelta,
  formatSignedPercentagePoints,
  formatYearMonthLabel,
} from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';

interface DossierPulseEvolutionProps {
  analysis: LibraryAnalysis;
  story: StoryExecution;
  spotlightScopeId: string;
  aiArchive: AiArchiveChapter | null;
  aiSonicDna: AiSonicDnaChapter | null;
  aiEvolution: AiEvolutionChapter | null;
  motionProfile: AiMotionProfile | null;
  locale: Locale;
  onOpenExplorer: (preset?: ExplorerNavigationPreset) => void;
}

export function DossierPulseEvolution({
  analysis,
  story,
  spotlightScopeId,
  aiArchive,
  aiSonicDna,
  aiEvolution,
  motionProfile,
  locale,
  onOpenExplorer,
}: DossierPulseEvolutionProps) {
  const t = UI_MESSAGES[locale];
  const { the_archive, sonic_dna, the_evolution } = story.byId;

  const dominantQuad = sonic_dna.quadrants.dominantQuadrant;
  const tempoMean = sonic_dna.tempo?.mean ?? null;
  const loudnessMean = sonic_dna.loudness?.mean ?? null;
  const minorRatio = sonic_dna.tonality.mode.minorRatio;
  const topArtist = the_archive.topArtists[0] ?? null;

  const isCrossMode =
    the_evolution.mode === 'cross_dataset' &&
    the_evolution.likedProfile !== null &&
    the_evolution.deltas !== null &&
    the_evolution.overlapInLiked !== null;

  const risingGenres = (the_evolution.deltas?.genreShifts.rising ?? [])
    .filter((g) => g.deltaShare >= 0.025)
    .slice(0, 4);
  const fadingGenres = (the_evolution.deltas?.genreShifts.fading ?? [])
    .filter((g) => g.deltaShare <= -0.025)
    .slice(0, 4);

  const topDecade = [...the_evolution.decades].sort((a, b) => b.count - a.count)[0] ?? null;
  const firstDecade = the_evolution.decades[0] ?? null;
  const lastDecade = the_evolution.decades[the_evolution.decades.length - 1] ?? null;

  const dnaFallbackLead = dominantQuad
    ? t.chapter2.leadDominant(
        QUADRANT_LABELS[dominantQuad][locale],
        formatPercent(sonic_dna.quadrants.ratios[dominantQuad], locale),
      )
    : sonic_dna.spec.subtitle[locale];

  return (
    <section
      id="dossier-pulse_evolution"
      aria-labelledby="dossier-pulse-heading"
      className="scroll-mt-28 border-t border-[var(--border-hairline)] py-12 sm:py-16"
    >
      <p className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[var(--accent-vermilion)]">
        04 / {t.story.dossierSections.pulse_evolution.toUpperCase()}
      </p>

      <EditorialBlock
        motionProfile={motionProfile}
        className="mt-5 grid gap-10 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-[var(--border-hairline)]"
      >
        {/* Left Column: Sonic Pulse & Archive Anchors (zero duplicated scatter/timeline) */}
        <div className="min-w-0 lg:pr-8">
          <h2
            id="dossier-pulse-heading"
            className="font-display text-2xl font-normal tracking-tight text-[var(--ink-primary)]"
          >
            {aiSonicDna ? aiSonicDna.headline : t.story.pulseArchiveTitle}
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {aiSonicDna ? aiSonicDna.take : dnaFallbackLead}
          </p>

          {/* 4 Studio Telemetry Key Readings */}
          <dl className="font-mono-tabular mt-5 grid grid-cols-2 gap-4 border-y border-[var(--border-hairline)] py-4 text-xs">
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                {t.explorer.filterQuadrant}
              </dt>
              <dd className="mt-0.5 text-sm text-[var(--accent-vermilion)]">
                {dominantQuad ? QUADRANT_LABELS[dominantQuad][locale] : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                {locale === 'es' ? 'Pulso medio' : 'Mean pulse'}
              </dt>
              <dd className="mt-0.5 text-sm text-[var(--ink-primary)]">
                {formatBpm(tempoMean, locale)}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                {t.explorer.featureLabels.loudness}
              </dt>
              <dd className="mt-0.5 text-sm text-[var(--ink-primary)]">
                {formatDb(loudnessMean, locale)}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                {t.explorer.filterKeyMode}
              </dt>
              <dd className="mt-0.5 truncate text-sm text-[var(--accent-brass)]">
                {sonic_dna.tonality.dominantKeyMode
                  ? sonic_dna.tonality.dominantKeyMode.label[locale]
                  : `${formatPercent(minorRatio, locale)} ${t.explorer.modeMinor}`}
              </dd>
            </div>
          </dl>

          {/* AI Studio Micro-Readings OR Concise Archive Anchors */}
          {aiSonicDna && aiSonicDna.studioReadings.length > 0 ? (
            <dl className="mt-4 divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
              {aiSonicDna.studioReadings.map((reading, idx) => (
                <div key={`${reading.label}-${idx}`} className="py-2.5">
                  <dt className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--accent-brass)]">
                    {reading.label}
                  </dt>
                  <dd className="mt-0.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {reading.take}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}

          {/* Archive Human Anchors (Top Artist + Peak Month + Saved Albums) */}
          <div className="mt-4 space-y-2 text-xs text-[var(--ink-secondary)]">
            {topArtist ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  {locale === 'es' ? 'Eje principal:' : 'Center anchor:'}{' '}
                  <button
                    type="button"
                    onClick={() =>
                      onOpenExplorer({
                        tab: 'tracks',
                        filters: { datasetScope: 'global', artist: topArtist.name },
                        sourceLabel: {
                          es: `Archivo · ${topArtist.name}`,
                          en: `Archive · ${topArtist.name}`,
                        },
                      })
                    }
                    className="cursor-pointer font-medium text-[var(--ink-primary)] underline decoration-[var(--border-hairline)] underline-offset-2 hover:text-[var(--accent-vermilion)] hover:decoration-[var(--accent-vermilion)]"
                  >
                    {topArtist.name}
                  </button>{' '}
                  <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                    ({t.chapter1.tracksUnit(topArtist.trackCount)})
                  </span>
                </span>
              </div>
            ) : null}

            {aiArchive?.topArtistTake ? (
              <p className="border-l border-[var(--accent-vermilion)]/65 pl-2.5 italic text-[var(--ink-secondary)]">
                {aiArchive.topArtistTake}
              </p>
            ) : null}

            {the_archive.timeline.hasValidTimeline && the_archive.timeline.peakMonth ? (
              <p>
                {aiArchive?.peakCallout ??
                  t.chapter1.leadPeak(
                    formatYearMonthLabel(the_archive.timeline.peakMonth.yearMonth, locale),
                    formatInteger(the_archive.timeline.peakMonth.count, locale),
                  )}
              </p>
            ) : null}
          </div>

          {/* Direct Explorer Shortcuts */}
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                onOpenExplorer({
                  tab: 'lab',
                  filters: { datasetScope: spotlightScopeId, quadrant: dominantQuad },
                  quadrantMode: 'tracks',
                  sourceLabel: {
                    es: 'Pulso acústico · Laboratorio',
                    en: 'Sonic pulse · Acoustic Lab',
                  },
                })
              }
              className="font-mono-tabular inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]/75 hover:text-[var(--accent-vermilion)]"
            >
              <span>{t.story.openLabCta}</span>
              <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenExplorer({
                  tab: 'lab',
                  filters: { datasetScope: spotlightScopeId },
                  quadrantMode: 'artists',
                  sourceLabel: {
                    es: 'Cuadrante emocional · Vista Artistas',
                    en: 'Emotional quadrant · Artists view',
                  },
                })
              }
              className="font-mono-tabular inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-brass)] hover:text-[var(--accent-brass)]"
            >
              <Users className="h-3 w-3 text-[var(--accent-brass)]" strokeWidth={1.5} />
              <span>{t.story.openArtistMapCta}</span>
            </button>

            {the_archive.savedAlbumsCount > 0 ? (
              <button
                type="button"
                onClick={() =>
                  onOpenExplorer({
                    tab: 'albums',
                    filters: { datasetScope: 'global' },
                    albumFilterMode: 'saved',
                    sourceLabel: {
                      es: `Archivo · ${the_archive.savedAlbumsCount} discos guardados`,
                      en: `Archive · ${the_archive.savedAlbumsCount} saved albums`,
                    },
                  })
                }
                className="font-mono-tabular inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-brass)] hover:text-[var(--accent-brass)]"
              >
                <Disc3 className="h-3 w-3 text-[var(--accent-brass)]" strokeWidth={1.5} />
                <span>
                  {t.story.openSavedAlbumsCta} ({formatInteger(the_archive.savedAlbumsCount, locale)})
                </span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Right Column: The Evolution (Cross-Dataset or Decades) */}
        <div className="min-w-0 border-t border-[var(--border-hairline)] pt-8 lg:border-t-0 lg:pl-8 lg:pt-0">
          <h2 className="font-display text-2xl font-normal tracking-tight text-[var(--ink-primary)]">
            {aiEvolution ? aiEvolution.headline : the_evolution.spec.title[locale]}
          </h2>

          {isCrossMode &&
          the_evolution.likedProfile &&
          the_evolution.deltas &&
          the_evolution.overlapInLiked ? (
            <>
              <div className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-y border-[var(--border-hairline)] py-3.5">
                <div>
                  <span className="font-mono-tabular text-2xl font-medium text-[var(--accent-vermilion)] sm:text-3xl">
                    {formatPercent(the_evolution.overlapInLiked.overlapRatioOfPrimary, locale)}
                  </span>
                  <span className="font-mono-tabular ml-2 text-xs text-[var(--ink-secondary)]">
                    {locale === 'es' ? 'ya vivía en tus Me gusta' : 'already in Liked Songs'}
                  </span>
                </div>

                {the_evolution.deltas.releaseYearMedianDelta !== null &&
                Math.abs(the_evolution.deltas.releaseYearMedianDelta) >= 1 ? (
                  <span className="font-mono-tabular text-xs text-[var(--accent-brass)]">
                    {locale === 'es' ? 'Época: ' : 'Era: '}
                    {formatSignedDelta(
                      the_evolution.deltas.releaseYearMedianDelta,
                      locale,
                      1,
                      locale === 'es' ? ' años' : ' yrs',
                    )}
                  </span>
                ) : null}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {aiEvolution
                  ? aiEvolution.take
                  : (() => {
                      const ratio = the_evolution.overlapInLiked.overlapRatioOfPrimary;
                      const pct = formatPercent(ratio, locale);
                      if (ratio < 0.35) return t.chapter4.loyaltyLow(pct);
                      if (ratio < 0.6) return t.chapter4.loyaltyMid(pct);
                      return t.chapter4.loyaltyHigh(pct);
                    })()}
              </p>

              {/* Unique Story Visual: Liked vs Primary Acoustic Trait Comparison */}
              <div className="mt-5">
                <EvolutionComparisonChart
                  primaryProfile={the_evolution.primaryProfile}
                  likedProfile={the_evolution.likedProfile}
                  focusTrait={aiEvolution?.focusTrait ?? null}
                  pivotCallout={aiEvolution?.pivotCallout ?? null}
                  locale={locale}
                />
              </div>

              {/* Clickable Genre Shift Chips -> Filter directly in Explorer */}
              {risingGenres.length > 0 || fadingGenres.length > 0 ? (
                <div className="mt-5 border-t border-[var(--border-hairline)] pt-4">
                  <p className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
                    {t.chapter4.genreShiftsTitle}
                  </p>
                  {aiEvolution?.genreShiftTake ? (
                    <p className="mt-1.5 border-l border-[var(--accent-brass)]/70 pl-2.5 text-xs italic text-[var(--ink-secondary)]">
                      {aiEvolution.genreShiftTake}
                    </p>
                  ) : null}

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {risingGenres.map((item) => (
                      <button
                        key={`rise-${item.genre}`}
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
                        className="font-mono-tabular inline-flex cursor-pointer items-center gap-1.5 border border-[var(--accent-vermilion)]/55 bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]"
                      >
                        <span className="capitalize">{item.genre}</span>
                        <span className="text-[var(--accent-vermilion)]">
                          {formatSignedPercentagePoints(item.deltaShare, locale, 0)}
                        </span>
                      </button>
                    ))}
                    {fadingGenres.map((item) => (
                      <button
                        key={`fade-${item.genre}`}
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
                        className="font-mono-tabular inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-brass)] hover:text-[var(--ink-primary)]"
                      >
                        <span className="capitalize">{item.genre}</span>
                        <span className="text-[var(--accent-brass)]">
                          {formatSignedPercentagePoints(item.deltaShare, locale, 0)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            /* Single-dataset Decades Fallback */
            <>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {aiEvolution
                  ? aiEvolution.take
                  : the_evolution.decades.length >= 2 && firstDecade && lastDecade && topDecade
                    ? t.chapter4.decadesLead(
                        the_evolution.decades.length,
                        firstDecade.label,
                        lastDecade.label,
                        topDecade.label,
                      )
                    : topDecade
                      ? t.chapter4.decadesSingleLead(topDecade.label)
                      : t.chapter4.noDecadesData}
              </p>

              {the_evolution.decades.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-2 border-y border-[var(--border-hairline)] py-4">
                  {the_evolution.decades.map((bucket) => (
                    <button
                      key={bucket.decade}
                      type="button"
                      onClick={() =>
                        onOpenExplorer({
                          tab: 'tracks',
                          filters: { datasetScope: spotlightScopeId, decade: bucket.decade },
                          sourceLabel: {
                            es: `Evolución · Década ${bucket.label}`,
                            en: `Evolution · ${bucket.label}`,
                          },
                        })
                      }
                      className="font-mono-tabular inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]/75"
                    >
                      <span>{bucket.label}</span>
                      <span className="text-[var(--accent-brass)]">
                        {formatInteger(bucket.count, locale)}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}

              {!analysis.likedSongs ? (
                <p className="mt-3 text-xs text-[var(--ink-secondary)]">{t.chapter4.decadesAside}</p>
              ) : null}
            </>
          )}

          {/* Direct check button for Evolution */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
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
              className="font-mono-tabular inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]/75 hover:text-[var(--accent-vermilion)]"
            >
              <span>{t.story.checkInExplorerCta}</span>
              <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
            </button>

            {the_evolution.deltas?.tempoMeanDelta !== null &&
            the_evolution.deltas?.tempoMeanDelta !== undefined &&
            Math.abs(the_evolution.deltas.tempoMeanDelta) >= 4 ? (
              <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                {locale === 'es' ? 'Pulso:' : 'Pulse:'}{' '}
                {formatDecimal(Math.abs(the_evolution.deltas.tempoMeanDelta), locale, 0)} BPM{' '}
                {the_evolution.deltas.tempoMeanDelta > 0 ? '↑' : '↓'}
              </span>
            ) : null}
          </div>
        </div>
      </EditorialBlock>
    </section>
  );
}

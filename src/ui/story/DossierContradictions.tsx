import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ImageDown, KeyRound, Quote } from 'lucide-react';
import type { AiMotionProfile, AiVerdictNarrative } from '../../core/ai';
import {
  resolveInsightExplorerPreset,
  resolveSpectrumExplorerPreset,
  type ExplorerNavigationPreset,
} from '../../core/explorer';
import type { LibraryAnalysis } from '../../core/stats';
import type { Locale, StoryExecution } from '../../core/stories';
import { EditorialBlock } from '../components/EditorialMotion';
import { EditorialNote } from '../components/EditorialNote';
import { getMotionTiming } from '../components/motionProfiles';
import { UI_MESSAGES } from '../i18n/messages';

interface DossierContradictionsProps {
  analysis: LibraryAnalysis;
  story: StoryExecution;
  aiVerdict: AiVerdictNarrative | null;
  motionProfile: AiMotionProfile | null;
  isByokReady: boolean;
  isGeneratingAi: boolean;
  locale: Locale;
  onOpenExplorer: (preset?: ExplorerNavigationPreset) => void;
  onOpenCards: () => void;
  onOpenByokModal: () => void;
  onGenerateAi: () => void;
}

export function DossierContradictions({
  analysis,
  story,
  aiVerdict,
  motionProfile,
  isByokReady,
  isGeneratingAi,
  locale,
  onOpenExplorer,
  onOpenCards,
  onOpenByokModal,
  onGenerateAi,
}: DossierContradictionsProps) {
  const t = UI_MESSAGES[locale];
  const prefersReducedMotion = useReducedMotion();
  const timing = getMotionTiming(motionProfile);
  const { insights, baseVerdict } = story.byId.the_verdict;
  const isAiActive = aiVerdict !== null;

  return (
    <section
      id="dossier-contradictions"
      aria-labelledby="dossier-contradictions-heading"
      className="scroll-mt-28 border-t border-[var(--border-hairline)] py-12 sm:py-16"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[var(--accent-vermilion)]">
            02 / {t.story.dossierSections.contradictions.toUpperCase()}
          </p>
          <h2
            id="dossier-contradictions-heading"
            className="font-display mt-2 text-2xl font-normal tracking-tight text-[var(--ink-primary)] sm:text-3xl"
          >
            {isAiActive ? t.byok.verdictAiFindingsTitle : t.chapter5.findingsTitle}
          </h2>
        </div>
      </div>

      <EditorialBlock className="mt-6" motionProfile={motionProfile}>
        {isAiActive ? (
          <>
            <ol className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              {aiVerdict.spectra.map((spectrum, idx) => {
                const clampedRatio = Math.max(4, Math.min(96, Math.round(spectrum.balanceRatio)));
                const accentClass =
                  spectrum.severity === 'contradiction'
                    ? 'text-[var(--accent-vermilion)]'
                    : spectrum.severity === 'highlight'
                      ? 'text-[var(--accent-brass)]'
                      : 'text-[var(--ink-secondary)]';
                const needleBg =
                  spectrum.severity === 'contradiction'
                    ? 'bg-[var(--accent-vermilion)]'
                    : 'bg-[var(--accent-brass)]';
                const preset = resolveSpectrumExplorerPreset(spectrum, analysis, story);

                return (
                  <motion.li
                    key={`${spectrum.title}-${idx}`}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: timing.blockDuration,
                      delay: idx * timing.stagger,
                      ease: timing.ease,
                    }}
                    className="py-5 transition-colors hover:bg-[var(--bg-surface)]/35 sm:px-2"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <div className="flex items-baseline gap-3">
                        <span className={`font-mono-tabular text-xs ${accentClass}`}>
                          0{idx + 1}
                        </span>
                        <h3 className="text-sm font-medium text-[var(--ink-primary)] sm:text-base">
                          {spectrum.title}
                        </h3>
                      </div>
                      <span className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                        {t.chapter5.severityLabels[spectrum.severity]}
                      </span>
                    </div>

                    <div className="mt-3.5 sm:pl-7">
                      <div className="font-mono-tabular flex items-baseline justify-between gap-3 text-[11px]">
                        <span className="min-w-0 truncate text-[var(--accent-brass)]">
                          {spectrum.leftPole}
                        </span>
                        <span className="min-w-0 truncate text-right text-[var(--accent-vermilion)]">
                          {spectrum.rightPole}
                        </span>
                      </div>

                      <div className="relative mt-2 h-2 w-full bg-[var(--bg-surface)]">
                        <span
                          aria-hidden="true"
                          className="absolute bottom-0 left-1/2 top-0 w-[1px] bg-[var(--border-hairline)]"
                        />
                        <motion.div
                          initial={prefersReducedMotion ? false : { width: '50%' }}
                          whileInView={{ width: `${clampedRatio}%` }}
                          viewport={{ once: true, amount: 0.4 }}
                          transition={{
                            duration: timing.duration * 1.25,
                            delay: idx * timing.stagger,
                            ease: timing.ease,
                          }}
                          className="h-full bg-gradient-to-r from-[var(--accent-brass)]/75 to-[var(--accent-vermilion)]/90"
                        />
                        <motion.span
                          aria-hidden="true"
                          initial={prefersReducedMotion ? false : { left: '50%' }}
                          whileInView={{ left: `${clampedRatio}%` }}
                          viewport={{ once: true, amount: 0.4 }}
                          transition={{
                            duration: timing.duration * 1.25,
                            delay: idx * timing.stagger,
                            ease: timing.ease,
                          }}
                          className={`absolute top-1/2 h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 border border-[var(--bg-canvas)] ${needleBg}`}
                        />
                      </div>

                      <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
                        <p className="editorial-measure text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                          {spectrum.take}
                        </p>
                        <button
                          type="button"
                          onClick={() => onOpenExplorer(preset)}
                          className="font-mono-tabular inline-flex shrink-0 cursor-pointer items-center gap-1 self-start border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]/75 hover:text-[var(--accent-vermilion)] sm:self-auto"
                        >
                          <span>{t.story.checkInExplorerCta}</span>
                          <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </ol>

            {/* Card-ready Editorial Pull-Quote linking straight to Cards tab */}
            <div className="mt-7 flex flex-col gap-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex min-w-0 items-start gap-3">
                <Quote
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-brass)]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
                    {locale === 'es'
                      ? 'CITA DE EDICIÓN · INCLUIDA EN TU TARJETA PNG'
                      : 'EDITION PULL-QUOTE · FEATURED ON YOUR PNG CARD'}
                  </p>
                  <p className="font-display mt-1 text-lg font-normal italic text-[var(--ink-primary)] sm:text-xl">
                    “{aiVerdict.shareQuote}”
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenCards}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-[var(--accent-vermilion)]/70 bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--accent-vermilion)] hover:text-[var(--bg-canvas)]"
              >
                <ImageDown className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>{t.story.openCardsTabCta}</span>
              </button>
            </div>
          </>
        ) : (
          <ol className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {insights.length > 0 ? (
              insights.slice(0, 4).map((insight, idx) => {
                const preset = resolveInsightExplorerPreset(insight, analysis, story);
                return (
                  <li
                    key={insight.id}
                    className="grid grid-cols-[2rem_1fr] gap-3 py-5 sm:grid-cols-[2.75rem_1fr]"
                  >
                    <span
                      className={`font-mono-tabular pt-0.5 text-xs ${
                        insight.severity === 'contradiction'
                          ? 'text-[var(--accent-vermilion)]'
                          : insight.severity === 'highlight'
                            ? 'text-[var(--accent-brass)]'
                            : 'text-[var(--ink-secondary)]'
                      }`}
                    >
                      0{idx + 1}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <h3 className="text-sm font-medium text-[var(--ink-primary)] sm:text-base">
                          {insight.title[locale]}
                        </h3>
                        <span className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                          {t.chapter5.severityLabels[insight.severity]}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <p className="editorial-measure text-sm leading-relaxed text-[var(--ink-secondary)]">
                          {insight.detail[locale]}
                        </p>
                        <button
                          type="button"
                          onClick={() => onOpenExplorer(preset)}
                          className="font-mono-tabular inline-flex shrink-0 cursor-pointer items-center gap-1 self-start border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]/75 hover:text-[var(--accent-vermilion)] sm:self-auto"
                        >
                          <span>{t.story.checkInExplorerCta}</span>
                          <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })
            ) : (
              baseVerdict.observations.map((obs, idx) => (
                <li
                  key={idx}
                  className="grid grid-cols-[2rem_1fr] gap-3 py-4 text-sm text-[var(--ink-secondary)]"
                >
                  <span className="font-mono-tabular text-xs text-[var(--accent-brass)]">
                    0{idx + 1}
                  </span>
                  <p className="editorial-measure">{obs[locale]}</p>
                </li>
              ))
            )}
          </ol>
        )}
      </EditorialBlock>

      {/* Discreet BYOK unlock note when viewing Base Mode */}
      {!isAiActive ? (
        <EditorialBlock className="mt-8" motionProfile={motionProfile}>
          <EditorialNote
            accent="brass"
            eyebrow={t.byok.modalEyebrow}
            title={t.byok.verdictBaseUnlockTitle}
          >
            <p>{t.byok.verdictBaseUnlockBody}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {isByokReady ? (
                <button
                  type="button"
                  disabled={isGeneratingAi}
                  onClick={onGenerateAi}
                  className="inline-flex cursor-pointer items-center gap-2 bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <KeyRound className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>{t.byok.generateAiCta}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenByokModal}
                  className="inline-flex cursor-pointer items-center gap-2 bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92"
                >
                  <KeyRound className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>{t.byok.connectByokCta}</span>
                </button>
              )}
              {isByokReady ? (
                <button
                  type="button"
                  onClick={onOpenByokModal}
                  className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-secondary)]/60"
                >
                  {t.byok.configureCta}
                </button>
              ) : null}
            </div>
          </EditorialNote>
        </EditorialBlock>
      ) : null}
    </section>
  );
}

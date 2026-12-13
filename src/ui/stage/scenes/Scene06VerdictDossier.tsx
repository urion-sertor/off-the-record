import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Compass,
  FolderInput,
  ImageDown,
  KeyRound,
  Quote,
  RefreshCw,
  RotateCcw,
  ScrollText,
  ShieldCheck,
} from 'lucide-react';
import type { AiMotionProfile, AiVerdictNarrative } from '../../../core/ai';
import {
  resolveInsightExplorerPreset,
  resolveSpectrumExplorerPreset,
  type ExplorerNavigationPreset,
} from '../../../core/explorer';
import type { LibraryAnalysis } from '../../../core/stats';
import type { Locale, StoryExecution, VerdictChapterData } from '../../../core/stories';
import { UI_MESSAGES } from '../../i18n/messages';
import { EditorialNote } from '../../components/EditorialNote';
import { getMotionTiming } from '../../components/motionProfiles';
import { MaskedLineReveal } from '../StagePrimitives';

interface Scene06VerdictDossierProps {
  analysis: LibraryAnalysis;
  story: StoryExecution;
  chapter: VerdictChapterData;
  aiVerdict?: AiVerdictNarrative | null;
  aiAttribution?: { providerLabel: string; model: string } | null;
  motionProfile?: AiMotionProfile | null;
  isByokReady: boolean;
  isGeneratingAi: boolean;
  locale: Locale;
  onReplay: () => void;
  onSwitchToDossier: () => void;
  onOpenExplorer: (preset?: ExplorerNavigationPreset) => void;
  onOpenCards: () => void;
  onEditFiles: () => void;
  onOpenByokModal: () => void;
  onGenerateAi: () => void;
}

export function Scene06VerdictDossier({
  analysis,
  story,
  chapter,
  aiVerdict = null,
  aiAttribution = null,
  motionProfile = null,
  isByokReady,
  isGeneratingAi,
  locale,
  onReplay,
  onSwitchToDossier,
  onOpenExplorer,
  onOpenCards,
  onEditFiles,
  onOpenByokModal,
  onGenerateAi,
}: Scene06VerdictDossierProps) {
  const t = UI_MESSAGES[locale];
  const prefersReducedMotion = useReducedMotion();
  const timing = getMotionTiming(motionProfile);
  const isAiActive = aiVerdict !== null;

  return (
    <div className="mx-auto w-full max-w-4xl py-2 sm:py-4">
      <p className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[var(--accent-vermilion)]">
        05 / {locale === 'es' ? 'VEREDICTO Y CONTRADICCIONES' : 'VERDICT & CONTRADICTIONS'}
      </p>

      <MaskedLineReveal delay={0.05} motionProfile={motionProfile} className="mt-2">
        <h2 className="font-display text-3xl font-normal leading-[1.08] tracking-tight text-[var(--ink-primary)] sm:text-4xl">
          {isAiActive ? t.byok.verdictAiFindingsTitle : t.chapter5.findingsTitle}
        </h2>
      </MaskedLineReveal>

      {/* Animated Contradiction Spectra OR Base Deterministic Findings — every item wired to Explorer */}
      {isAiActive ? (
        <ol className="mt-6 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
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
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: timing.blockDuration,
                  delay: 0.16 + idx * 0.1,
                  ease: timing.ease,
                }}
                className="py-4 transition-colors hover:bg-[var(--bg-surface)]/35 sm:px-2"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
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

                <div className="mt-3 sm:pl-7">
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
                      animate={{ width: `${clampedRatio}%` }}
                      transition={{
                        duration: 0.85,
                        delay: 0.28 + idx * 0.12,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="h-full bg-gradient-to-r from-[var(--accent-brass)]/75 to-[var(--accent-vermilion)]/90"
                    />
                    <motion.span
                      aria-hidden="true"
                      initial={prefersReducedMotion ? false : { left: '50%' }}
                      animate={{ left: `${clampedRatio}%` }}
                      transition={{
                        duration: 0.85,
                        delay: 0.28 + idx * 0.12,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`absolute top-1/2 h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 border border-[var(--bg-canvas)] ${needleBg}`}
                    />
                  </div>

                  <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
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
      ) : (
        <ol className="mt-6 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
          {chapter.insights.slice(0, 4).map((insight, idx) => {
            const preset = resolveInsightExplorerPreset(insight, analysis, story);
            return (
              <motion.li
                key={insight.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14 + idx * 0.08, duration: 0.35 }}
                className="grid grid-cols-[2.25rem_1fr] gap-3 py-4"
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
                  <div className="mt-1.5 flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
                    <p className="editorial-measure text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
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
              </motion.li>
            );
          })}
        </ol>
      )}

      {/* Share-Card Quote Preview (AI Mode) OR BYOK Unlock Invitation (Base Mode) */}
      {isAiActive ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.55 }}
          className="mt-6 flex items-start gap-3 border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 px-4 py-4 sm:px-5"
        >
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
            <p className="font-display mt-1.5 text-lg font-normal italic text-[var(--ink-primary)] sm:text-xl">
              “{aiVerdict.shareQuote}”
            </p>
          </div>
        </motion.div>
      ) : (
        <div className="mt-6">
          <EditorialNote
            accent="brass"
            eyebrow={t.byok.modalEyebrow}
            title={t.byok.verdictBaseUnlockTitle}
          >
            <p>{t.byok.verdictBaseUnlockBody}</p>
            <div className="mt-3.5 flex flex-wrap gap-2.5">
              {isByokReady ? (
                <button
                  type="button"
                  disabled={isGeneratingAi}
                  onClick={onGenerateAi}
                  className="inline-flex cursor-pointer items-center gap-2 bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92 disabled:opacity-60"
                >
                  <KeyRound className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{t.byok.generateAiCta}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenByokModal}
                  className="inline-flex cursor-pointer items-center gap-2 bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92"
                >
                  <KeyRound className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{t.byok.connectByokCta}</span>
                </button>
              )}
            </div>
          </EditorialNote>
        </div>
      )}

      {/* Final Colophon Actions (Direct to Cards Tab, Full Dossier, Explorer) */}
      <div className="mt-7 flex flex-col gap-4 border-t border-[var(--border-hairline)] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono-tabular inline-flex items-center gap-2 text-[11px] text-[var(--ink-secondary)]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--state-ok)]" strokeWidth={1.5} />
          <span>
            {isAiActive && aiAttribution
              ? t.byok.colophonAiActive(aiAttribution.providerLabel, aiAttribution.model)
              : t.chapter5.colophonPrivacy}
          </span>
        </p>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {isAiActive ? (
            <button
              type="button"
              disabled={isGeneratingAi}
              onClick={onGenerateAi}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-vermilion)]/70 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[var(--accent-vermilion)] ${isGeneratingAi ? 'animate-spin' : ''}`}
                strokeWidth={1.5}
              />
              <span>{t.byok.regenerateAiCta}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={onOpenCards}
            className="inline-flex cursor-pointer items-center gap-1.5 bg-[var(--accent-vermilion)] px-3.5 py-1.5 text-xs font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92"
          >
            <ImageDown className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{t.story.openCardsTabCta}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenExplorer()}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--accent-brass)]/70 bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-vermilion)]"
          >
            <Compass className="h-3.5 w-3.5 text-[var(--accent-brass)]" strokeWidth={1.5} />
            <span>{t.nav.viewExplorer}</span>
          </button>

          <button
            type="button"
            onClick={onSwitchToDossier}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--ink-primary)] hover:border-[var(--ink-secondary)]/60"
          >
            <ScrollText className="h-3.5 w-3.5 text-[var(--accent-brass)]" strokeWidth={1.5} />
            <span>{t.story.dossierModeLabel}</span>
          </button>

          <button
            type="button"
            onClick={onEditFiles}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <FolderInput className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{t.nav.editFiles}</span>
          </button>

          <button
            type="button"
            onClick={onReplay}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{locale === 'es' ? 'Repetir' : 'Replay'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, FolderInput, KeyRound, Quote, RefreshCw, ShieldCheck } from 'lucide-react';
import type { AiMotionProfile, AiVerdictNarrative } from '../../core/ai';
import type { Locale, VerdictChapterData } from '../../core/stories';
import { UI_MESSAGES } from '../i18n/messages';
import { ChapterHeader } from '../components/ChapterHeader';
import { ChapterReveal, EditorialBlock } from '../components/EditorialMotion';
import { EditorialNote } from '../components/EditorialNote';
import { getMotionTiming } from '../components/motionProfiles';

interface Chapter05VerdictProps {
  chapter: VerdictChapterData;
  aiVerdict?: AiVerdictNarrative | null;
  aiAttribution?: { providerLabel: string; model: string } | null;
  motionProfile?: AiMotionProfile | null;
  isByokReady: boolean;
  isGeneratingAi: boolean;
  locale: Locale;
  onEditFiles: () => void;
  onOpenByokModal: () => void;
  onGenerateAi: () => void;
}

export function Chapter05Verdict({
  chapter,
  aiVerdict = null,
  aiAttribution = null,
  motionProfile = null,
  isByokReady,
  isGeneratingAi,
  locale,
  onEditFiles,
  onOpenByokModal,
  onGenerateAi,
}: Chapter05VerdictProps) {
  const t = UI_MESSAGES[locale];
  const prefersReducedMotion = useReducedMotion();
  const timing = getMotionTiming(motionProfile);
  const { baseVerdict, insights } = chapter;
  const isAiActive = aiVerdict !== null;

  return (
    <ChapterReveal id="the_verdict" motionProfile={motionProfile}>
      <ChapterHeader spec={chapter.spec} locale={locale} />

      {/* Editorial Pull-Quote Verdict (AI or Deterministic Base) */}
      <motion.blockquote
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: timing.duration, ease: timing.ease }}
        className={`relative py-2 pl-5 sm:pl-7 ${
          isAiActive ? 'bg-[var(--bg-surface)]/55 pr-5 sm:py-5 sm:pr-6' : ''
        }`}
      >
        <motion.span
          aria-hidden="true"
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: timing.duration * 1.15, ease: timing.ease }}
          style={{ transformOrigin: 'top' }}
          className="absolute bottom-0 left-0 top-0 w-[2px] bg-[var(--accent-vermilion)]"
        />

        <p className="font-mono-tabular text-[11px] tracking-[0.18em] text-[var(--accent-brass)]">
          {isAiActive
            ? t.byok.verdictAiEyebrow(aiVerdict.archetypeTag)
            : t.chapter5.archetypeEyebrow(baseVerdict.archetypeTag[locale])}
        </p>

        <p className="font-display mt-3 text-2xl font-normal italic leading-snug tracking-tight text-[var(--ink-primary)] sm:text-4xl">
          “{isAiActive ? aiVerdict.headline : baseVerdict.headline[locale]}”
        </p>

        <p className="editorial-measure mt-4 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
          {isAiActive ? aiVerdict.summary : baseVerdict.summary[locale]}
        </p>
      </motion.blockquote>

      {/* AI Animated Contradiction Spectra OR Base Deterministic Findings */}
      <EditorialBlock className="mt-12" motionProfile={motionProfile}>
        <h3 className="font-mono-tabular text-xs font-medium uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
          {isAiActive ? t.byok.verdictAiFindingsTitle : t.chapter5.findingsTitle}
        </h3>

        {isAiActive ? (
          <>
            <ol className="mt-5 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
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

                return (
                  <motion.li
                    key={`${spectrum.title}-${idx}`}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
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
                        <h4 className="text-sm font-medium text-[var(--ink-primary)] sm:text-base">
                          {spectrum.title}
                        </h4>
                      </div>
                      <span className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                        {t.chapter5.severityLabels[spectrum.severity]}
                      </span>
                    </div>

                    {/* Animated Mastering-Console Tension Fader */}
                    <div className="mt-3.5 pl-0 sm:pl-7">
                      <div className="font-mono-tabular flex items-baseline justify-between gap-3 text-[11px]">
                        <span className="min-w-0 truncate text-[var(--accent-brass)]">
                          {spectrum.leftPole}
                        </span>
                        <span className="min-w-0 truncate text-right text-[var(--accent-vermilion)]">
                          {spectrum.rightPole}
                        </span>
                      </div>

                      <div className="relative mt-2 h-2 w-full bg-[var(--bg-surface)]">
                        {/* Center reference tick */}
                        <span
                          aria-hidden="true"
                          className="absolute bottom-0 left-1/2 top-0 w-[1px] bg-[var(--border-hairline)]"
                        />
                        {/* Animated tension fill */}
                        <motion.div
                          initial={prefersReducedMotion ? false : { width: '50%' }}
                          whileInView={{ width: `${clampedRatio}%` }}
                          viewport={{ once: true, amount: 0.4 }}
                          transition={{
                            duration: timing.duration * 1.35,
                            delay: idx * timing.stagger,
                            ease: timing.ease,
                          }}
                          className="h-full bg-gradient-to-r from-[var(--accent-brass)]/75 to-[var(--accent-vermilion)]/90"
                        />
                        {/* Sliding analog fader needle */}
                        <motion.span
                          aria-hidden="true"
                          initial={prefersReducedMotion ? false : { left: '50%' }}
                          whileInView={{ left: `${clampedRatio}%` }}
                          viewport={{ once: true, amount: 0.4 }}
                          transition={{
                            duration: timing.duration * 1.35,
                            delay: idx * timing.stagger,
                            ease: timing.ease,
                          }}
                          className={`absolute top-1/2 h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 border border-[var(--bg-canvas)] ${needleBg}`}
                        />
                      </div>

                      <p className="editorial-measure mt-3 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                        {spectrum.take}
                      </p>
                    </div>
                  </motion.li>
                );
              })}
            </ol>

            {/* Card-ready Editorial Pull-Quote Preview (bridges directly to S-05 PNG cards) */}
            <div className="mt-8 flex items-start gap-3 border border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 px-4 py-4 sm:px-5">
              <Quote
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-brass)]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
                  {locale === 'es'
                    ? 'CITA DE EDICIÓN · LISTA PARA TARJETA'
                    : 'EDITION PULL-QUOTE · CARD-READY'}
                </p>
                <p className="font-display mt-1.5 text-lg font-normal italic text-[var(--ink-primary)] sm:text-xl">
                  “{aiVerdict.shareQuote}”
                </p>
              </div>
            </div>
          </>
        ) : (
          <ol className="mt-5 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {insights.length > 0 ? (
              insights.slice(0, 4).map((insight, idx) => (
                <li
                  key={insight.id}
                  className="grid grid-cols-[2.25rem_1fr] gap-3 py-5 sm:grid-cols-[3rem_1fr]"
                >
                  <span
                    className={`font-mono-tabular pt-0.5 text-xs ${
                      insight.severity === 'contradiction'
                        ? 'text-[var(--accent-vermilion)]'
                        : insight.severity === 'highlight'
                          ? 'text-[var(--accent-brass)]'
                          : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    0{idx + 1}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h4 className="text-sm font-medium text-[var(--ink-primary)] sm:text-base">
                        {insight.title[locale]}
                      </h4>
                      <span className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                        {t.chapter5.severityLabels[insight.severity]}
                      </span>
                    </div>
                    <p className="editorial-measure mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {insight.detail[locale]}
                    </p>
                  </div>
                </li>
              ))
            ) : (
              baseVerdict.observations.map((obs, idx) => (
                <li
                  key={idx}
                  className="grid grid-cols-[2.25rem_1fr] gap-3 py-4 text-sm text-[var(--ink-secondary)]"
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

      {/* Discreet BYOK unlock invitation at end of Chapter 5 when in Base Mode */}
      {!isAiActive ? (
        <EditorialBlock className="mt-10" motionProfile={motionProfile}>
          <EditorialNote
            accent="brass"
            eyebrow={t.byok.modalEyebrow}
            title={t.byok.verdictBaseUnlockTitle}
          >
            <p>{t.byok.verdictBaseUnlockBody}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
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

      {/* Minimal Editorial Colophon */}
      <EditorialBlock
        motionProfile={motionProfile}
        className="mt-14 flex flex-col gap-6 border-t border-[var(--border-hairline)] pt-8 sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="font-mono-tabular inline-flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-[var(--state-ok)]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span>
            {isAiActive && aiAttribution
              ? t.byok.colophonAiActive(aiAttribution.providerLabel, aiAttribution.model)
              : t.chapter5.colophonPrivacy}
          </span>
        </p>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {isAiActive ? (
            <button
              type="button"
              disabled={isGeneratingAi}
              onClick={onGenerateAi}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]/70 hover:bg-[var(--bg-elevated)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[var(--accent-vermilion)] ${
                  isGeneratingAi ? 'animate-spin' : ''
                }`}
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>{t.byok.regenerateAiCta}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={onEditFiles}
            className="inline-flex cursor-pointer items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-secondary)]/60 hover:bg-[var(--bg-elevated)]"
          >
            <FolderInput
              className="h-3.5 w-3.5 text-[var(--accent-brass)]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>{t.chapter5.colophonEditCta}</span>
          </button>

          <a
            href="#story-top"
            className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
          >
            <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span>{t.chapter5.colophonTopCta}</span>
          </a>
        </div>
      </EditorialBlock>
    </ChapterReveal>
  );
}

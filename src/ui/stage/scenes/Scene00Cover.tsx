import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  KeyRound,
  Loader2,
  RefreshCw,
  ScrollText,
  X,
} from 'lucide-react';
import type { AiClientError, AiStoryNarrative } from '../../../core/ai';
import type { ExplorerNavigationPreset } from '../../../core/explorer';
import { QUADRANT_LABELS, type LibraryAnalysis } from '../../../core/stats';
import type { Locale, StoryExecution } from '../../../core/stories';
import {
  formatBpm,
  formatDb,
  formatDurationReadable,
  formatInteger,
} from '../../i18n/formatters';
import { UI_MESSAGES } from '../../i18n/messages';
import { StudioSignalCover } from '../../components/StudioSignalCover';
import { getMotionTiming } from '../../components/motionProfiles';
import type { AiStaleContext } from '../../story/StoryView';
import { AnimatedCounter, MaskedLineReveal } from '../StagePrimitives';

interface Scene00CoverProps {
  analysis: LibraryAnalysis;
  story: StoryExecution;
  spotlightScopeId: string;
  locale: Locale;
  activeAi: AiStoryNarrative | null;
  aiNarrative: AiStoryNarrative | null;
  aiAttribution: { providerLabel: string; model: string } | null;
  narrativeMode: 'ai' | 'base';
  isByokReady: boolean;
  configuredModelLabel: string | null;
  isGeneratingAi: boolean;
  aiError: AiClientError | null;
  staleContext: AiStaleContext;
  onStart: () => void;
  onSwitchToDossier: () => void;
  onOpenExplorer: (preset?: ExplorerNavigationPreset) => void;
  onOpenByokModal: () => void;
  onGenerateAi: () => void;
  onCancelAi: () => void;
  onNarrativeModeChange: (mode: 'ai' | 'base') => void;
  onDismissAiError: () => void;
}

export function Scene00Cover({
  analysis,
  story,
  spotlightScopeId,
  locale,
  activeAi,
  aiNarrative,
  aiAttribution,
  narrativeMode,
  isByokReady,
  configuredModelLabel,
  isGeneratingAi,
  aiError,
  staleContext,
  onStart,
  onSwitchToDossier,
  onOpenExplorer,
  onOpenByokModal,
  onGenerateAi,
  onCancelAi,
  onNarrativeModeChange,
  onDismissAiError,
}: Scene00CoverProps) {
  const t = UI_MESSAGES[locale];
  const { the_archive, sonic_dna } = story.byId;
  const motionProfile = activeAi?.visualDirection.motionProfile ?? null;
  const timing = getMotionTiming(motionProfile);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col justify-center py-4 sm:py-8">
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: timing.ease }}
        className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--accent-brass)]"
      >
        {t.story.coverEyebrow}
      </motion.p>

      <MaskedLineReveal delay={0.08} motionProfile={motionProfile} className="mt-4">
        <h1 className="font-display text-4xl font-normal leading-[1.04] tracking-tight text-[var(--ink-primary)] sm:text-6xl">
          {story.title[locale]}
        </h1>
      </MaskedLineReveal>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.24, ease: timing.ease }}
        className="editorial-measure mt-4 text-sm text-[var(--ink-secondary)] sm:text-base"
      >
        {story.tagline[locale]}
      </motion.p>

      {/* Hero rolling stat counters */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.34, ease: timing.ease }}
        className="mt-7 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-y border-[var(--border-hairline)] py-4"
      >
        <div>
          <AnimatedCounter
            value={analysis.global.totalTracks}
            delay={0.35}
            formatter={(val) => formatInteger(Math.round(val), locale)}
            className="text-2xl text-[var(--ink-primary)] sm:text-3xl"
          />
          <span className="font-mono-tabular ml-2 text-xs text-[var(--ink-secondary)]">
            {locale === 'es' ? 'canciones' : 'songs'}
          </span>
        </div>

        <span aria-hidden="true" className="text-[var(--border-hairline)]">
          /
        </span>

        <div className="font-mono-tabular text-sm text-[var(--ink-secondary)] sm:text-base">
          {formatDurationReadable(analysis.global.totalDurationMs, locale)}
        </div>

        {the_archive.savedAlbumsCount > 0 ? (
          <>
            <span aria-hidden="true" className="text-[var(--border-hairline)]">
              /
            </span>
            <div>
              <AnimatedCounter
                value={the_archive.savedAlbumsCount}
                delay={0.45}
                formatter={(val) => formatInteger(Math.round(val), locale)}
                className="text-xl text-[var(--accent-brass)] sm:text-2xl"
              />
              <span className="font-mono-tabular ml-2 text-xs text-[var(--ink-secondary)]">
                {locale === 'es' ? 'discos completos' : 'full albums'}
              </span>
            </div>
          </>
        ) : null}
      </motion.div>

      {/* Compact Acoustic Pulse Strip (eliminates redundant Archive + DNA scenes) */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4, ease: timing.ease }}
        className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4 text-xs"
      >
        <div className="font-mono-tabular flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[var(--ink-secondary)]">
          {sonic_dna.quadrants.dominantQuadrant ? (
            <span className="text-[var(--accent-vermilion)]">
              {QUADRANT_LABELS[sonic_dna.quadrants.dominantQuadrant][locale].toUpperCase()}
            </span>
          ) : null}
          {sonic_dna.tempo?.mean ? (
            <span>
              <strong className="font-normal text-[var(--ink-primary)]">
                {formatBpm(sonic_dna.tempo.mean, locale)}
              </strong>
            </span>
          ) : null}
          {sonic_dna.loudness?.mean ? (
            <span>{formatDb(sonic_dna.loudness.mean, locale)}</span>
          ) : null}
          {sonic_dna.tonality.dominantKeyMode ? (
            <span className="text-[var(--accent-brass)]">
              {sonic_dna.tonality.dominantKeyMode.label[locale]}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() =>
            onOpenExplorer({
              tab: 'lab',
              filters: {
                datasetScope: spotlightScopeId,
                quadrant: sonic_dna.quadrants.dominantQuadrant,
              },
              sourceLabel: {
                es: 'Express · Pulso acústico',
                en: 'Express · Sonic pulse',
              },
            })
          }
          className="font-mono-tabular inline-flex cursor-pointer items-center gap-1 text-[11px] text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent-vermilion)]"
        >
          <span>{t.story.openLabCta}</span>
          <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
        </button>
      </motion.div>

      {/* AI Reactive Studio Signal Cover */}
      {activeAi ? (
        <StudioSignalCover
          direction={activeAi.visualDirection}
          tempoMean={sonic_dna.tempo?.mean ?? null}
          loudnessMeanDb={sonic_dna.loudness?.mean ?? null}
          energyMean={sonic_dna.profile.features.energy?.mean ?? null}
          dominantKeyLabel={sonic_dna.tonality.dominantKeyMode?.label[locale] ?? null}
          dominantQuadrant={sonic_dna.quadrants.dominantQuadrant}
          locale={locale}
        />
      ) : null}

      {/* Compact BYOK Control Strip */}
      <div className="mt-5 border-b border-[var(--border-hairline)] pb-5">
        {isGeneratingAi ? (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-3 bg-[var(--bg-surface)]/80 px-4 py-3"
          >
            <div className="flex min-w-0 items-center gap-2.5 text-xs text-[var(--ink-primary)]">
              <Loader2
                className="h-4 w-4 shrink-0 animate-spin text-[var(--accent-vermilion)]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className="truncate">
                {t.byok.loadingStatus(configuredModelLabel ?? 'BYOK')}
              </span>
            </div>

            <button
              type="button"
              onClick={onCancelAi}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              <span>{t.byok.cancelRequestCta}</span>
            </button>
          </div>
        ) : aiNarrative !== null ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--accent-vermilion)]">
              {aiAttribution
                ? t.byok.storyBarEyebrowAi(aiAttribution.providerLabel, aiAttribution.model)
                : t.byok.headerModeAi}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label={t.byok.toggleAria}
                className="inline-flex border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
              >
                <button
                  type="button"
                  aria-pressed={narrativeMode === 'ai'}
                  onClick={() => onNarrativeModeChange('ai')}
                  className={`font-mono-tabular cursor-pointer px-2.5 py-1 text-[11px] uppercase tracking-wider transition-colors ${
                    narrativeMode === 'ai'
                      ? 'bg-[var(--accent-vermilion)] font-medium text-[var(--bg-canvas)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {t.byok.toggleAiLabel}
                </button>
                <button
                  type="button"
                  aria-pressed={narrativeMode === 'base'}
                  onClick={() => onNarrativeModeChange('base')}
                  className={`font-mono-tabular cursor-pointer px-2.5 py-1 text-[11px] uppercase tracking-wider transition-colors ${
                    narrativeMode === 'base'
                      ? 'bg-[var(--bg-elevated)] font-medium text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {t.byok.toggleBaseLabel}
                </button>
              </div>
              <button
                type="button"
                onClick={onGenerateAi}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]/70"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
                <span>{t.byok.regenerateAiCta}</span>
              </button>
              <button
                type="button"
                onClick={onOpenByokModal}
                className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
              >
                {t.byok.configureCta}
              </button>
            </div>
          </div>
        ) : isByokReady ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--accent-brass)]">
                {t.byok.storyBarEyebrowReady}
              </p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                {staleContext?.kind === 'locale'
                  ? t.byok.storyBarStaleLocale(staleContext.cachedLocale)
                  : staleContext?.kind === 'datasets'
                    ? t.byok.storyBarStaleDatasets
                    : t.byok.storyBarReadyHint(configuredModelLabel ?? 'BYOK')}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onGenerateAi}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--accent-vermilion)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
              >
                <KeyRound className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
                <span>{t.byok.generateAiCta}</span>
              </button>
              <button
                type="button"
                onClick={onOpenByokModal}
                className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                {t.byok.configureCta}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[var(--ink-secondary)]">{t.byok.storyBarInviteBase}</p>
            <button
              type="button"
              onClick={onOpenByokModal}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]/70"
            >
              <KeyRound className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
              <span>{t.byok.connectByokCta}</span>
            </button>
          </div>
        )}

        {aiError ? (
          <div
            role="alert"
            className="mt-4 border-l-2 border-[var(--state-error)] bg-[var(--bg-surface)] p-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-2.5 text-xs">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--state-error)]"
                  strokeWidth={1.5}
                />
                <div className="min-w-0 space-y-1">
                  <p className="font-medium text-[var(--ink-primary)]">{aiError.message[locale]}</p>
                  {aiError.hint ? (
                    <p className="text-[var(--ink-secondary)]">{aiError.hint[locale]}</p>
                  ) : null}
                  {aiError.detail ? (
                    <p className="font-mono-tabular break-words text-[11px] text-[var(--ink-secondary)]">
                      {aiError.detail}
                    </p>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                aria-label={t.landing.dismissErrorAria}
                onClick={onDismissAiError}
                className="shrink-0 cursor-pointer p-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 pl-6">
              {aiError.code !== 'MISSING_API_KEY' && aiError.code !== 'INVALID_BASE_URL' ? (
                <button
                  type="button"
                  onClick={onGenerateAi}
                  className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)]"
                >
                  {t.byok.errorRetryCta}
                </button>
              ) : null}
              <button
                type="button"
                onClick={onOpenByokModal}
                className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)]"
              >
                {t.byok.errorAdjustKeyCta}
              </button>
              <button
                type="button"
                onClick={onDismissAiError}
                className="cursor-pointer px-2 py-1 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                {t.byok.errorKeepBaseCta}
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Primary Launch Button */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.45, ease: timing.ease }}
        className="mt-7 flex flex-wrap items-center gap-3"
      >
        <button
          type="button"
          onClick={onStart}
          className="inline-flex cursor-pointer items-center gap-2.5 bg-[var(--accent-vermilion)] px-6 py-3 text-sm font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92"
        >
          <span>{locale === 'es' ? 'Empezar Express' : 'Start Express'}</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onSwitchToDossier}
          className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-secondary)]/60"
        >
          <ScrollText className="h-3.5 w-3.5 text-[var(--accent-brass)]" strokeWidth={1.5} />
          <span>{t.story.backToDossierCta}</span>
        </button>

        <span className="font-mono-tabular hidden text-[11px] text-[var(--ink-secondary)] md:inline">
          {locale === 'es'
            ? 'Usa ← → o 1–5 para navegar'
            : 'Use ← → or 1–5 to step through'}
        </span>
      </motion.div>
    </div>
  );
}

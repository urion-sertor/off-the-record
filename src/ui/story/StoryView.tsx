import { lazy, Suspense } from 'react';
import {
  AlertTriangle,
  Compass,
  FolderInput,
  ImageDown,
  KeyRound,
  Layers,
  Loader2,
  Play,
  RefreshCw,
  ScrollText,
  ShieldCheck,
  X,
} from 'lucide-react';
import { motion, MotionConfig } from 'framer-motion';
import type { AiClientError, AiStoryNarrative } from '../../core/ai';
import type { ExplorerNavigationPreset } from '../../core/explorer';
import type { LibraryAnalysis } from '../../core/stats';
import type { Locale, StoryExecution } from '../../core/stories';
import { formatBpm, formatDurationReadable, formatInteger } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';
import { StudioSignalCover } from '../components/StudioSignalCover';
import { DossierContradictions } from './DossierContradictions';
import { DossierContrast } from './DossierContrast';
import { DossierPulseEvolution } from './DossierPulseEvolution';

const StoryStage = lazy(() => import('../stage/StoryStage'));

export type AiStaleContext =
  | { kind: 'locale'; cachedLocale: Locale }
  | { kind: 'datasets' }
  | null;

export type StoryPresentationMode = 'dossier' | 'express';

interface StoryViewProps {
  analysis: LibraryAnalysis;
  story: StoryExecution;
  locale: Locale;
  presentation: StoryPresentationMode;
  onPresentationChange: (mode: StoryPresentationMode) => void;
  aiNarrative: AiStoryNarrative | null;
  aiAttribution: { providerLabel: string; model: string } | null;
  narrativeMode: 'ai' | 'base';
  isByokReady: boolean;
  configuredModelLabel: string | null;
  isGeneratingAi: boolean;
  aiError: AiClientError | null;
  staleContext: AiStaleContext;
  onEditFiles: () => void;
  onOpenExplorer: (preset?: ExplorerNavigationPreset) => void;
  onOpenCards: () => void;
  onOpenByokModal: () => void;
  onGenerateAi: () => void;
  onCancelAi: () => void;
  onNarrativeModeChange: (mode: 'ai' | 'base') => void;
  onDismissAiError: () => void;
}

export function StoryView({
  analysis,
  story,
  locale,
  presentation,
  onPresentationChange,
  aiNarrative,
  aiAttribution,
  narrativeMode,
  isByokReady,
  configuredModelLabel,
  isGeneratingAi,
  aiError,
  staleContext,
  onEditFiles,
  onOpenExplorer,
  onOpenCards,
  onOpenByokModal,
  onGenerateAi,
  onCancelAi,
  onNarrativeModeChange,
  onDismissAiError,
}: StoryViewProps) {
  const t = UI_MESSAGES[locale];
  const { the_archive, sonic_dna, the_contrast, the_verdict } = story.byId;

  const activeAi = narrativeMode === 'ai' ? aiNarrative : null;
  const activeMotionProfile = activeAi?.visualDirection.motionProfile ?? null;
  const isAiActive = activeAi !== null;

  const spotlightScopeId =
    sonic_dna.sourceRole === 'global'
      ? 'global'
      : (analysis.datasets.find((d) => d.role === sonic_dna.sourceRole)?.id ?? 'global');

  if (presentation === 'express') {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense
          fallback={
            <main
              id="main-content"
              role="status"
              aria-live="polite"
              className="mx-auto flex min-h-[60vh] max-w-4xl items-center justify-center gap-3 px-4 text-sm text-[var(--ink-secondary)]"
            >
              <Loader2
                className="h-4 w-4 animate-spin text-[var(--accent-vermilion)]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>{t.landing.readingFiles}</span>
            </main>
          }
        >
          <StoryStage
            analysis={analysis}
            story={story}
            spotlightScopeId={spotlightScopeId}
            locale={locale}
            aiNarrative={aiNarrative}
            aiAttribution={aiAttribution}
            narrativeMode={narrativeMode}
            isByokReady={isByokReady}
            configuredModelLabel={configuredModelLabel}
            isGeneratingAi={isGeneratingAi}
            aiError={aiError}
            staleContext={staleContext}
            onSwitchToDossier={() => {
              onPresentationChange('dossier');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onOpenExplorer={onOpenExplorer}
            onOpenCards={onOpenCards}
            onEditFiles={onEditFiles}
            onOpenByokModal={onOpenByokModal}
            onGenerateAi={onGenerateAi}
            onCancelAi={onCancelAi}
            onNarrativeModeChange={onNarrativeModeChange}
            onDismissAiError={onDismissAiError}
          />
        </Suspense>
      </MotionConfig>
    );
  }

  const archetypeTag = isAiActive
    ? activeAi.verdict.archetypeTag
    : the_verdict.baseVerdict.archetypeTag[locale];
  const verdictHeadline = isAiActive
    ? activeAi.verdict.headline
    : the_verdict.baseVerdict.headline[locale];
  const verdictSummary = isAiActive
    ? activeAi.verdict.summary
    : the_verdict.baseVerdict.summary[locale];

  return (
    <MotionConfig reducedMotion="user">
      <main id="main-content" className="mx-auto max-w-4xl px-4 pb-20 sm:px-8">
        {/* 01 · Connected Editorial Dossier Hero (Archetype & Verdict First) */}
        <motion.section
          id="dossier-verdict"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="scroll-mt-28 pb-10 pt-8 sm:pb-12 sm:pt-12"
        >
          {/* Top Bar: Edition Eyebrow + Dossier / Express Switch */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono-tabular text-[11px] font-medium tracking-[0.2em] text-[var(--accent-brass)]">
              01 / {t.story.coverEyebrow}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label={locale === 'es' ? 'Modo de visualización' : 'Display mode'}
                className="inline-flex border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
              >
                <button
                  type="button"
                  aria-pressed={true}
                  className="font-mono-tabular inline-flex cursor-default items-center gap-1 bg-[var(--bg-elevated)] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[var(--ink-primary)]"
                >
                  <ScrollText
                    className="h-3 w-3 text-[var(--accent-vermilion)]"
                    strokeWidth={1.5}
                  />
                  <span>{t.story.dossierModeLabel}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={false}
                  onClick={() => {
                    onPresentationChange('express');
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                  className="font-mono-tabular inline-flex cursor-pointer items-center gap-1 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                >
                  <Layers className="h-3 w-3" strokeWidth={1.5} />
                  <span>{t.story.expressModeLabel}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Archetype + Verdict Pull-Quote Hero */}
          <blockquote
            className={`relative mt-6 border-l-2 border-[var(--accent-vermilion)] py-2 pl-5 sm:pl-7 ${
              isAiActive ? 'bg-[var(--bg-surface)]/50 pr-5 sm:py-5 sm:pr-6' : ''
            }`}
          >
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[var(--accent-vermilion)]">
              {isAiActive
                ? t.byok.verdictAiEyebrow(archetypeTag)
                : t.chapter5.archetypeEyebrow(archetypeTag)}
            </p>

            <h1 className="font-display mt-3 text-3xl font-normal italic leading-[1.12] tracking-tight text-[var(--ink-primary)] sm:text-5xl">
              “{verdictHeadline}”
            </h1>

            <p className="editorial-measure mt-4 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              {verdictSummary}
            </p>
          </blockquote>

          {/* Compact Scale & Studio Telemetry Strip + Launch Express CTA */}
          <div className="mt-7 flex flex-col gap-3 border-y border-[var(--border-hairline)] py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono-tabular flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--ink-secondary)]">
              <span className="text-[var(--ink-primary)]">
                {t.story.coverTracks(formatInteger(analysis.global.totalTracks, locale))}
              </span>
              <span aria-hidden="true" className="text-[var(--ink-muted)]">
                ·
              </span>
              <span>{formatDurationReadable(analysis.global.totalDurationMs, locale)}</span>
              {the_archive.savedAlbumsCount > 0 ? (
                <>
                  <span aria-hidden="true" className="text-[var(--ink-muted)]">
                    ·
                  </span>
                  <span>
                    {t.story.coverAlbums(formatInteger(the_archive.savedAlbumsCount, locale))}
                  </span>
                </>
              ) : null}
              {sonic_dna.tempo?.mean ? (
                <>
                  <span aria-hidden="true" className="text-[var(--ink-muted)]">
                    ·
                  </span>
                  <span className="text-[var(--accent-brass)]">
                    {formatBpm(sonic_dna.tempo.mean, locale)}
                  </span>
                </>
              ) : null}
            </p>

            <button
              type="button"
              onClick={() => {
                onPresentationChange('express');
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 self-start bg-[var(--accent-vermilion)] px-3.5 py-1.5 text-xs font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92 sm:self-auto"
            >
              <Play className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{t.story.launchExpressCta}</span>
            </button>
          </div>

          {/* Editorial BYOK Control Strip */}
          <div className="border-b border-[var(--border-hairline)] py-4">
            {isGeneratingAi ? (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-wrap items-center justify-between gap-3 bg-[var(--bg-surface)]/75 px-4 py-3"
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
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
                      className={`font-mono-tabular cursor-pointer px-2.5 py-1.5 text-[11px] uppercase tracking-wider transition-colors ${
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
                      className={`font-mono-tabular cursor-pointer px-2.5 py-1.5 text-[11px] uppercase tracking-wider transition-colors ${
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
                    className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]/70 hover:bg-[var(--bg-elevated)]"
                  >
                    <RefreshCw
                      className="h-3.5 w-3.5 text-[var(--accent-vermilion)]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>{t.byok.regenerateAiCta}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenByokModal}
                    className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                  >
                    <KeyRound className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span>{t.byok.configureCta}</span>
                  </button>
                </div>
              </div>
            ) : isByokReady ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--accent-brass)]">
                    {t.byok.storyBarEyebrowReady}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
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
                    className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--accent-vermilion)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
                  >
                    <KeyRound
                      className="h-3.5 w-3.5 text-[var(--accent-vermilion)]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>{t.byok.generateAiCta}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenByokModal}
                    className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                  >
                    {t.byok.configureCta}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                    {t.byok.storyBarEyebrowBase}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {t.byok.storyBarInviteBase}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onOpenByokModal}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]/70 hover:bg-[var(--bg-elevated)]"
                >
                  <KeyRound
                    className="h-3.5 w-3.5 text-[var(--accent-vermilion)]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>{t.byok.connectByokCta}</span>
                </button>
              </div>
            )}

            {/* Inline actionable error banner with clean Base Mode fallback */}
            {aiError ? (
              <div
                role="alert"
                className="mt-4 border-l-2 border-[var(--state-error)] bg-[var(--bg-surface)] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--state-error)]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 space-y-1.5 text-xs">
                      <p className="font-medium text-[var(--ink-primary)]">
                        {aiError.message[locale]}
                      </p>
                      {aiError.hint ? (
                        <p className="leading-relaxed text-[var(--ink-secondary)]">
                          {aiError.hint[locale]}
                        </p>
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
                    className="shrink-0 cursor-pointer p-1 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center gap-2 pl-6">
                  {aiError.code !== 'MISSING_API_KEY' && aiError.code !== 'INVALID_BASE_URL' ? (
                    <button
                      type="button"
                      onClick={onGenerateAi}
                      className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]/70"
                    >
                      {t.byok.errorRetryCta}
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={onOpenByokModal}
                    className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-brass)]/70"
                  >
                    {t.byok.errorAdjustKeyCta}
                  </button>

                  <button
                    type="button"
                    onClick={onDismissAiError}
                    className="cursor-pointer px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                  >
                    {t.byok.errorKeepBaseCta}
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Reactive AI Studio Signal Cover when AI is active */}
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
        </motion.section>

        {/* 02 · Contradictions & Signals (every item wired to prefiltered Explorer) */}
        <DossierContradictions
          analysis={analysis}
          story={story}
          aiVerdict={activeAi?.verdict ?? null}
          motionProfile={activeMotionProfile}
          isByokReady={isByokReady}
          isGeneratingAi={isGeneratingAi}
          locale={locale}
          onOpenExplorer={onOpenExplorer}
          onOpenCards={onOpenCards}
          onOpenByokModal={onOpenByokModal}
          onGenerateAi={onGenerateAi}
        />

        {/* 03 · The Contrast Duel (#1 Underground vs #1 Mainstream) */}
        <DossierContrast
          chapter={the_contrast}
          spotlightScopeId={spotlightScopeId}
          aiChapter={activeAi?.chapters.the_contrast ?? null}
          motionProfile={activeMotionProfile}
          locale={locale}
          onOpenExplorer={onOpenExplorer}
        />

        {/* 04 · Compact Sonic Pulse & Evolution (Connected to Explorer) */}
        <DossierPulseEvolution
          analysis={analysis}
          story={story}
          spotlightScopeId={spotlightScopeId}
          aiArchive={activeAi?.chapters.the_archive ?? null}
          aiSonicDna={activeAi?.chapters.sonic_dna ?? null}
          aiEvolution={activeAi?.chapters.the_evolution ?? null}
          motionProfile={activeMotionProfile}
          locale={locale}
          onOpenExplorer={onOpenExplorer}
        />

        {/* Editorial Colophon & Next Doors (Direct to Cards & Explorer, zero embedded studio) */}
        <footer className="border-t border-[var(--border-hairline)] pt-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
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

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenCards}
                className="inline-flex cursor-pointer items-center gap-1.5 bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92"
              >
                <ImageDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{t.story.openCardsTabCta}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenExplorer()}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--accent-brass)]/70 bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)] hover:bg-[var(--bg-elevated)]"
              >
                <Compass
                  className="h-3.5 w-3.5 text-[var(--accent-brass)]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>{t.cards.openExplorerCta}</span>
              </button>

              <button
                type="button"
                onClick={onEditFiles}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
              >
                <FolderInput className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>{t.nav.editFiles}</span>
              </button>
            </div>
          </div>
        </footer>
      </main>
    </MotionConfig>
  );
}

export default StoryView;

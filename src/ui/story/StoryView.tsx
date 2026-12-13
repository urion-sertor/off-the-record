import {
  AlertTriangle,
  ArrowDown,
  KeyRound,
  Layers,
  Loader2,
  RefreshCw,
  ScrollText,
  X,
} from 'lucide-react';
import { motion, MotionConfig } from 'framer-motion';
import type { AiClientError, AiStoryNarrative } from '../../core/ai';
import type { LibraryAnalysis } from '../../core/stats';
import type { Locale, StoryExecution } from '../../core/stories';
import { formatDurationReadable, formatInteger } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';
import { StudioSignalCover } from '../components/StudioSignalCover';
import { StoryStage } from '../stage/StoryStage';
import { Chapter01Archive } from './Chapter01Archive';
import { Chapter02SonicDna } from './Chapter02SonicDna';
import { Chapter03Contrast } from './Chapter03Contrast';
import { Chapter04Evolution } from './Chapter04Evolution';
import { Chapter05Verdict } from './Chapter05Verdict';
import { Chapter06ShareCards } from './Chapter06ShareCards';

export type AiStaleContext =
  | { kind: 'locale'; cachedLocale: Locale }
  | { kind: 'datasets' }
  | null;

export type StoryPresentationMode = 'stage' | 'scroll';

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
  onOpenExplorer: () => void;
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
  onOpenByokModal,
  onGenerateAi,
  onCancelAi,
  onNarrativeModeChange,
  onDismissAiError,
}: StoryViewProps) {
  const t = UI_MESSAGES[locale];
  const { the_archive, sonic_dna, the_contrast, the_evolution, the_verdict } = story.byId;
  const topSavedAlbumArtist =
    analysis.global.savedAlbumsSummary?.topArtistsBySavedAlbums[0]?.artist ?? null;

  const activeAi = narrativeMode === 'ai' ? aiNarrative : null;
  const activeMotionProfile = activeAi?.visualDirection.motionProfile ?? null;

  if (presentation === 'stage') {
    return (
      <MotionConfig reducedMotion="user">
        <StoryStage
          analysis={analysis}
          story={story}
          locale={locale}
          aiNarrative={aiNarrative}
          aiAttribution={aiAttribution}
          narrativeMode={narrativeMode}
          isByokReady={isByokReady}
          configuredModelLabel={configuredModelLabel}
          isGeneratingAi={isGeneratingAi}
          aiError={aiError}
          staleContext={staleContext}
          onSwitchToScrollView={() => {
            onPresentationChange('scroll');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onOpenExplorer={onOpenExplorer}
          onEditFiles={onEditFiles}
          onOpenByokModal={onOpenByokModal}
          onGenerateAi={onGenerateAi}
          onCancelAi={onCancelAi}
          onNarrativeModeChange={onNarrativeModeChange}
          onDismissAiError={onDismissAiError}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <main id="main-content" className="mx-auto max-w-4xl px-4 pb-24 sm:px-8">
        {/* Minimal Editorial Cover */}
        <motion.section
          id="story-top"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="pb-14 pt-10 sm:pb-20 sm:pt-14"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono-tabular text-[11px] font-medium tracking-[0.2em] text-[var(--accent-brass)]">
              {t.story.coverEyebrow}
            </p>

            <div
              role="group"
              aria-label={locale === 'es' ? 'Modo de visualización' : 'Display mode'}
              className="inline-flex border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            >
              <button
                type="button"
                aria-pressed={false}
                onClick={() => {
                  onPresentationChange('stage');
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
                className="font-mono-tabular inline-flex cursor-pointer items-center gap-1 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
              >
                <Layers className="h-3 w-3 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
                <span>{locale === 'es' ? 'Escenas' : 'Stage'}</span>
              </button>
              <button
                type="button"
                aria-pressed={true}
                className="font-mono-tabular inline-flex cursor-default items-center gap-1 bg-[var(--bg-elevated)] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[var(--ink-primary)]"
              >
                <ScrollText className="h-3 w-3" strokeWidth={1.5} />
                <span>{locale === 'es' ? 'Lectura' : 'Scroll'}</span>
              </button>
            </div>
          </div>

          <h1 className="font-display mt-4 text-4xl font-normal leading-[1.08] tracking-tight text-[var(--ink-primary)] sm:text-5xl">
            {story.title[locale]}
          </h1>

          <p className="editorial-measure mt-4 text-sm text-[var(--ink-secondary)] sm:text-base">
            {story.tagline[locale]}
          </p>

          <p className="font-mono-tabular mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-[var(--border-hairline)] py-3.5 text-xs text-[var(--ink-secondary)]">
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
          </p>

          {/* Editorial BYOK Control Strip (Zero nested cards: clean surface + hairline) */}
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
                <div className="min-w-0">
                  <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--accent-vermilion)]">
                    {aiAttribution
                      ? t.byok.storyBarEyebrowAi(aiAttribution.providerLabel, aiAttribution.model)
                      : t.byok.headerModeAi}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Instant AI / Base comparison toggle */}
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
                    <RefreshCw className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" strokeWidth={1.5} aria-hidden="true" />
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
                    className="inline-flex cursor-pointer items-center gap-1.5 bg-[var(--accent-vermilion)] px-3.5 py-2 text-xs font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92"
                  >
                    <KeyRound className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>{t.byok.generateAiCta}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenByokModal}
                    className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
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
                  <KeyRound className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" strokeWidth={1.5} aria-hidden="true" />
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
                        <p className="font-mono-tabular break-words text-[11px] text-[var(--ink-muted)]">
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

          {/* Reactive AI Studio Signal Cover (BPM-synced wave + thesis) */}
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

          <div className="mt-7">
            <a
              href="#the_archive"
              className="font-mono-tabular inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[var(--accent-vermilion)] transition-opacity hover:opacity-80"
            >
              <span>{t.story.coverStartReading}</span>
              <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
        </motion.section>

        {/* Chapter 01 — The Archive */}
        <Chapter01Archive
          chapter={the_archive}
          uniqueArtistCount={analysis.global.uniqueArtistCount}
          topSavedAlbumArtist={topSavedAlbumArtist}
          aiChapter={activeAi?.chapters.the_archive ?? null}
          motionProfile={activeMotionProfile}
          locale={locale}
        />

        {/* Chapter 02 — Your Sonic DNA */}
        <Chapter02SonicDna
          chapter={sonic_dna}
          analysis={analysis}
          aiChapter={activeAi?.chapters.sonic_dna ?? null}
          motionProfile={activeMotionProfile}
          locale={locale}
        />

        {/* Chapter 03 — The Contrast */}
        <Chapter03Contrast
          chapter={the_contrast}
          aiChapter={activeAi?.chapters.the_contrast ?? null}
          motionProfile={activeMotionProfile}
          locale={locale}
        />

        {/* Chapter 04 — The Evolution */}
        <Chapter04Evolution
          chapter={the_evolution}
          aiChapter={activeAi?.chapters.the_evolution ?? null}
          motionProfile={activeMotionProfile}
          locale={locale}
        />

        {/* Chapter 05 — The Off The Record Verdict */}
        <Chapter05Verdict
          chapter={the_verdict}
          aiVerdict={activeAi?.verdict ?? null}
          aiAttribution={activeAi ? aiAttribution : null}
          motionProfile={activeMotionProfile}
          isByokReady={isByokReady}
          isGeneratingAi={isGeneratingAi}
          locale={locale}
          onOpenByokModal={onOpenByokModal}
          onGenerateAi={onGenerateAi}
        />

        {/* Chapter 06 — Shareable Editorial PNG Cards */}
        <Chapter06ShareCards
          analysis={analysis}
          story={story}
          locale={locale}
          aiNarrative={aiNarrative}
          narrativeMode={narrativeMode}
          motionProfile={activeMotionProfile}
          isByokReady={isByokReady}
          isGeneratingAi={isGeneratingAi}
          onNarrativeModeChange={onNarrativeModeChange}
          onOpenByokModal={onOpenByokModal}
          onGenerateAi={onGenerateAi}
          onOpenExplorer={onOpenExplorer}
          onEditFiles={onEditFiles}
        />
      </main>
    </MotionConfig>
  );
}

export default StoryView;

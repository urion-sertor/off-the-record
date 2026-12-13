import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Layers,
  Loader2,
  RotateCcw,
  ScrollText,
  X,
} from 'lucide-react';
import type { AiClientError, AiStoryNarrative } from '../../core/ai';
import type { ExplorerNavigationPreset } from '../../core/explorer';
import type { LibraryAnalysis } from '../../core/stats';
import type { Locale, StoryExecution } from '../../core/stories';
import { UI_MESSAGES } from '../i18n/messages';
import type { AiStaleContext } from '../story/StoryView';
import { VinylGrooveBackdrop, type StageBackdropMood } from './StagePrimitives';
import { Scene00Cover } from './scenes/Scene00Cover';
import { Scene03Contrast } from './scenes/Scene03Contrast';
import { Scene04Evolution } from './scenes/Scene04Evolution';
import { Scene05ArchetypeReveal } from './scenes/Scene05ArchetypeReveal';
import { Scene06VerdictDossier } from './scenes/Scene06VerdictDossier';

interface StoryStageProps {
  analysis: LibraryAnalysis;
  story: StoryExecution;
  spotlightScopeId: string;
  locale: Locale;
  aiNarrative: AiStoryNarrative | null;
  aiAttribution: { providerLabel: string; model: string } | null;
  narrativeMode: 'ai' | 'base';
  isByokReady: boolean;
  configuredModelLabel: string | null;
  isGeneratingAi: boolean;
  aiError: AiClientError | null;
  staleContext: AiStaleContext;
  onSwitchToDossier: () => void;
  onOpenExplorer: (preset?: ExplorerNavigationPreset) => void;
  onOpenCards: () => void;
  onEditFiles: () => void;
  onOpenByokModal: () => void;
  onGenerateAi: () => void;
  onCancelAi: () => void;
  onNarrativeModeChange: (mode: 'ai' | 'base') => void;
  onDismissAiError: () => void;
}

const TOTAL_SCENES = 5;

interface SceneMeta {
  code: string;
  label: { es: string; en: string };
}

const SCENE_LIST: readonly SceneMeta[] = [
  { code: '01', label: { es: 'Portada y Pulso', en: 'Cover & Pulse' } },
  { code: '02', label: { es: 'El Contraste', en: 'The Contrast' } },
  { code: '03', label: { es: 'La Evolución', en: 'The Evolution' } },
  { code: '04', label: { es: 'Arquetipo', en: 'Archetype' } },
  { code: '05', label: { es: 'Veredicto', en: 'Verdict' } },
];

export function StoryStage({
  analysis,
  story,
  spotlightScopeId,
  locale,
  aiNarrative,
  aiAttribution,
  narrativeMode,
  isByokReady,
  configuredModelLabel,
  isGeneratingAi,
  aiError,
  staleContext,
  onSwitchToDossier,
  onOpenExplorer,
  onOpenCards,
  onEditFiles,
  onOpenByokModal,
  onGenerateAi,
  onCancelAi,
  onNarrativeModeChange,
  onDismissAiError,
}: StoryStageProps) {
  const t = UI_MESSAGES[locale];
  const prefersReducedMotion = useReducedMotion();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const touchStartRef = useRef<{ x: number; y: number; blocked: boolean } | null>(null);

  const { sonic_dna, the_contrast, the_evolution, the_verdict } = story.byId;

  const activeAi = narrativeMode === 'ai' ? aiNarrative : null;
  const activeMotionProfile = activeAi?.visualDirection.motionProfile ?? null;

  const goToScene = useCallback((nextIndex: number) => {
    setSceneIndex((prev) => {
      const clamped = Math.max(0, Math.min(TOTAL_SCENES - 1, nextIndex));
      if (clamped === prev) return prev;
      setDirection(clamped > prev ? 1 : -1);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return clamped;
    });
  }, []);

  const goNext = useCallback(() => {
    goToScene(sceneIndex + 1);
  }, [goToScene, sceneIndex]);

  const goPrev = useCallback(() => {
    goToScene(sceneIndex - 1);
  }, [goToScene, sceneIndex]);

  // Keyboard navigation (← / → / PageUp / PageDown / 1..5)
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (document.querySelector('[role="dialog"]')) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault();
        goPrev();
      } else if (event.key >= '1' && event.key <= '5') {
        goToScene(Number(event.key) - 1);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev, goToScene]);

  function handleTouchStart(event: TouchEvent<HTMLElement>) {
    const touch = event.touches[0];
    if (!touch) return;
    const target = event.target as HTMLElement | null;
    const blocked = Boolean(target?.closest('svg, button, input, a'));
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, blocked };
  }

  function handleTouchEnd(event: TouchEvent<HTMLElement>) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || start.blocked) return;
    const touch = event.changedTouches[0];
    if (!touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 64 && Math.abs(dy) < 48) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  }

  // Scene-reactive ambient studio mood
  const dnaQuadrant =
    activeAi?.chapters.sonic_dna.focusQuadrant ?? sonic_dna.quadrants.dominantQuadrant;
  const backdropMood: StageBackdropMood =
    sceneIndex === 0
      ? dnaQuadrant === 'euphoria'
        ? 'dna_euphoria'
        : dnaQuadrant === 'melancholy'
          ? 'dna_melancholy'
          : dnaQuadrant === 'calm'
            ? 'dna_calm'
            : 'cover'
      : sceneIndex === 1
        ? 'contrast'
        : sceneIndex === 2
          ? 'evolution'
          : sceneIndex === 3
            ? 'reveal'
            : 'dossier';

  const currentMeta = SCENE_LIST[sceneIndex] ?? SCENE_LIST[0]!;
  const isFirst = sceneIndex === 0;
  const isLast = sceneIndex === TOTAL_SCENES - 1;

  const sceneVariants = {
    enter: (dir: 1 | -1) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : { opacity: 0, x: dir * 32, scale: 0.99 },
    center: { opacity: 1, x: 0, scale: 1 },
    exit: (dir: 1 | -1) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : { opacity: 0, x: dir * -32, scale: 0.99 },
  };

  return (
    <div
      className="relative flex min-h-[calc(100dvh-3.25rem)] flex-col"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <VinylGrooveBackdrop mood={backdropMood} tempoMean={sonic_dna.tempo?.mean ?? null} />

      {/* Top 5-Segment Stories Progress Bar + Compact Stage HUD */}
      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 pt-3 sm:px-8 sm:pt-4">
        <nav
          aria-label={locale === 'es' ? 'Progreso de escenas Express' : 'Express scene progress'}
          className="grid grid-cols-5 gap-1.5"
        >
          {SCENE_LIST.map((scene, idx) => {
            const isActive = idx === sceneIndex;
            const isPast = idx < sceneIndex;
            return (
              <button
                key={scene.code}
                type="button"
                onClick={() => goToScene(idx)}
                aria-current={isActive ? 'step' : undefined}
                aria-label={`${scene.code} — ${scene.label[locale]}`}
                title={`${scene.code} · ${scene.label[locale]}`}
                className="group cursor-pointer py-1.5 focus-visible:outline-offset-2"
              >
                <span className="block h-[2.5px] w-full overflow-hidden bg-[var(--border-hairline)] transition-colors group-hover:bg-[var(--ink-muted)]">
                  {isActive ? (
                    <motion.span
                      key={`fill-${sceneIndex}`}
                      initial={{ scaleX: prefersReducedMotion ? 1 : 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      style={{ transformOrigin: 'left' }}
                      className="block h-full w-full bg-[var(--accent-vermilion)]"
                    />
                  ) : isPast ? (
                    <span className="block h-full w-full bg-[var(--accent-brass)]/80" />
                  ) : null}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Compact Stage HUD: Scene label + Live AI/Base toggle + Dossier/Express switch */}
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="font-mono-tabular flex items-center gap-2 text-[var(--ink-secondary)]">
            <span className="text-[var(--accent-vermilion)]">{currentMeta.code}</span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">
              /
            </span>
            <span className="uppercase tracking-[0.14em] text-[var(--ink-primary)]">
              {currentMeta.label[locale]}
            </span>
            {isGeneratingAi && sceneIndex > 0 ? (
              <span className="ml-2 inline-flex items-center gap-1.5 text-[var(--accent-brass)]">
                <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.5} />
                <span className="hidden sm:inline">{t.byok.headerLoading}</span>
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            {aiNarrative !== null && sceneIndex > 0 ? (
              <div
                role="group"
                aria-label={t.byok.toggleAria}
                className="inline-flex border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
              >
                <button
                  type="button"
                  aria-pressed={narrativeMode === 'ai'}
                  onClick={() => onNarrativeModeChange('ai')}
                  className={`font-mono-tabular cursor-pointer px-2 py-1 text-[10px] uppercase tracking-wider transition-colors ${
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
                  className={`font-mono-tabular cursor-pointer px-2 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                    narrativeMode === 'base'
                      ? 'bg-[var(--bg-elevated)] font-medium text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {t.byok.toggleBaseLabel}
                </button>
              </div>
            ) : null}

            {/* Dossier vs Express View Switcher */}
            <div
              role="group"
              aria-label={locale === 'es' ? 'Modo de visualización' : 'Display mode'}
              className="inline-flex border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            >
              <button
                type="button"
                aria-pressed={false}
                onClick={onSwitchToDossier}
                className="font-mono-tabular inline-flex cursor-pointer items-center gap-1 px-2 py-1 text-[10px] uppercase tracking-wider text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
              >
                <ScrollText className="h-3 w-3" strokeWidth={1.5} />
                <span>{t.story.dossierModeLabel}</span>
              </button>
              <button
                type="button"
                aria-pressed={true}
                className="font-mono-tabular inline-flex cursor-default items-center gap-1 bg-[var(--bg-elevated)] px-2 py-1 text-[10px] uppercase tracking-wider text-[var(--ink-primary)]"
              >
                <Layers className="h-3 w-3 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
                <span>{t.story.expressModeLabel}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Surface AI error cleanly on scenes > 0 */}
        {aiError && sceneIndex > 0 ? (
          <div
            role="alert"
            className="mt-3 flex flex-wrap items-center justify-between gap-2 border-l-2 border-[var(--state-error)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs"
          >
            <div className="flex min-w-0 items-center gap-2">
              <AlertTriangle
                className="h-3.5 w-3.5 shrink-0 text-[var(--state-error)]"
                strokeWidth={1.5}
              />
              <span className="truncate text-[var(--ink-primary)]">{aiError.message[locale]}</span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={onOpenByokModal}
                className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] text-[var(--ink-primary)]"
              >
                {t.byok.errorAdjustKeyCta}
              </button>
              <button
                type="button"
                aria-label={t.landing.dismissErrorAria}
                onClick={onDismissAiError}
                className="cursor-pointer p-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Main Animated Scene Canvas (5 Express Scenes) */}
      <main
        id="main-content"
        className="relative z-10 flex flex-1 flex-col justify-center px-4 pb-24 pt-4 sm:px-8 sm:pb-24 sm:pt-6"
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.section
            key={`scene-${sceneIndex}-${narrativeMode}-${locale}`}
            custom={direction}
            variants={sceneVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="w-full"
          >
            {sceneIndex === 0 ? (
              <Scene00Cover
                analysis={analysis}
                story={story}
                spotlightScopeId={spotlightScopeId}
                locale={locale}
                activeAi={activeAi}
                aiNarrative={aiNarrative}
                aiAttribution={aiAttribution}
                narrativeMode={narrativeMode}
                isByokReady={isByokReady}
                configuredModelLabel={configuredModelLabel}
                isGeneratingAi={isGeneratingAi}
                aiError={aiError}
                staleContext={staleContext}
                onStart={goNext}
                onSwitchToDossier={onSwitchToDossier}
                onOpenExplorer={onOpenExplorer}
                onOpenByokModal={onOpenByokModal}
                onGenerateAi={onGenerateAi}
                onCancelAi={onCancelAi}
                onNarrativeModeChange={onNarrativeModeChange}
                onDismissAiError={onDismissAiError}
              />
            ) : sceneIndex === 1 ? (
              <Scene03Contrast
                chapter={the_contrast}
                spotlightScopeId={spotlightScopeId}
                aiChapter={activeAi?.chapters.the_contrast ?? null}
                motionProfile={activeMotionProfile}
                locale={locale}
                onOpenExplorer={onOpenExplorer}
              />
            ) : sceneIndex === 2 ? (
              <Scene04Evolution
                chapter={the_evolution}
                spotlightScopeId={spotlightScopeId}
                aiChapter={activeAi?.chapters.the_evolution ?? null}
                motionProfile={activeMotionProfile}
                locale={locale}
                onOpenExplorer={onOpenExplorer}
              />
            ) : sceneIndex === 3 ? (
              <Scene05ArchetypeReveal
                chapter={the_verdict}
                aiVerdict={activeAi?.verdict ?? null}
                motionProfile={activeMotionProfile}
                locale={locale}
                onContinue={goNext}
              />
            ) : (
              <Scene06VerdictDossier
                analysis={analysis}
                story={story}
                chapter={the_verdict}
                aiVerdict={activeAi?.verdict ?? null}
                aiAttribution={activeAi ? aiAttribution : null}
                motionProfile={activeMotionProfile}
                isByokReady={isByokReady}
                isGeneratingAi={isGeneratingAi}
                locale={locale}
                onReplay={() => goToScene(0)}
                onSwitchToDossier={onSwitchToDossier}
                onOpenExplorer={onOpenExplorer}
                onOpenCards={onOpenCards}
                onEditFiles={onEditFiles}
                onOpenByokModal={onOpenByokModal}
                onGenerateAi={onGenerateAi}
              />
            )}
          </motion.section>
        </AnimatePresence>
      </main>

      {/* Fixed Bottom Stage Navigation Dock */}
      <footer className="fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/92 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-8">
          <button
            type="button"
            disabled={isFirst}
            onClick={goPrev}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-secondary)]/60 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span>{locale === 'es' ? 'Anterior' : 'Prev'}</span>
          </button>

          <div className="font-mono-tabular flex items-center gap-2 text-[11px] text-[var(--ink-secondary)]">
            <span className="text-[var(--ink-primary)]">0{sceneIndex + 1}</span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">
              /
            </span>
            <span>0{TOTAL_SCENES}</span>
            <span aria-hidden="true" className="hidden text-[var(--ink-muted)] sm:inline">
              ·
            </span>
            <span className="hidden text-[var(--ink-secondary)] sm:inline">
              {currentMeta.label[locale]}
            </span>
          </div>

          {isLast ? (
            <button
              type="button"
              onClick={() => goToScene(0)}
              className="inline-flex cursor-pointer items-center gap-1.5 bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{locale === 'es' ? 'Repetir' : 'Replay'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex cursor-pointer items-center gap-1.5 bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92"
            >
              <span>{locale === 'es' ? 'Siguiente' : 'Next'}</span>
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

export default StoryStage;

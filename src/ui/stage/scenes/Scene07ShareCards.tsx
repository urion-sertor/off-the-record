import { Compass, RotateCcw } from 'lucide-react';
import type { AiMotionProfile, AiStoryNarrative } from '../../../core/ai';
import type { LibraryAnalysis } from '../../../core/stats';
import type { Locale, StoryExecution } from '../../../core/stories';
import { ShareCardsStudio } from '../../cards/ShareCardsStudio';
import { UI_MESSAGES } from '../../i18n/messages';
import { MaskedLineReveal } from '../StagePrimitives';

interface Scene07ShareCardsProps {
  analysis: LibraryAnalysis;
  story: StoryExecution;
  locale: Locale;
  aiNarrative: AiStoryNarrative | null;
  narrativeMode: 'ai' | 'base';
  motionProfile: AiMotionProfile | null;
  isByokReady: boolean;
  isGeneratingAi: boolean;
  onNarrativeModeChange: (mode: 'ai' | 'base') => void;
  onOpenByokModal: () => void;
  onGenerateAi: () => void;
  onOpenExplorer: () => void;
  onReplay: () => void;
}

export function Scene07ShareCards({
  analysis,
  story,
  locale,
  aiNarrative,
  narrativeMode,
  motionProfile,
  isByokReady,
  isGeneratingAi,
  onNarrativeModeChange,
  onOpenByokModal,
  onGenerateAi,
  onOpenExplorer,
  onReplay,
}: Scene07ShareCardsProps) {
  const t = UI_MESSAGES[locale];

  return (
    <div className="mx-auto w-full max-w-5xl py-2 sm:py-4">
      <p className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[var(--accent-vermilion)]">
        07 / {story.byId.share_cards.spec.title[locale].toUpperCase()}
      </p>

      <MaskedLineReveal delay={0.05} motionProfile={motionProfile} className="mt-2">
        <h2 className="font-display text-3xl font-normal leading-[1.08] tracking-tight text-[var(--ink-primary)] sm:text-4xl">
          {t.cards.stageHeadline}
        </h2>
      </MaskedLineReveal>

      <p className="editorial-measure mt-2.5 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
        {t.cards.chapterIntro}
      </p>

      <div className="mt-5">
        <ShareCardsStudio
          analysis={analysis}
          story={story}
          locale={locale}
          aiNarrative={aiNarrative}
          narrativeMode={narrativeMode}
          isByokReady={isByokReady}
          isGeneratingAi={isGeneratingAi}
          layout="wide"
          onNarrativeModeChange={onNarrativeModeChange}
          onOpenByokModal={onOpenByokModal}
          onGenerateAi={onGenerateAi}
        />
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-5">
        <button
          type="button"
          onClick={onOpenExplorer}
          className="inline-flex cursor-pointer items-center gap-2 border border-[var(--accent-brass)]/70 bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)] hover:bg-[var(--bg-elevated)]"
        >
          <Compass className="h-3.5 w-3.5 text-[var(--accent-brass)]" strokeWidth={1.5} />
          <span>{t.cards.openExplorerCta}</span>
        </button>

        <button
          type="button"
          onClick={onReplay}
          className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{locale === 'es' ? 'Repetir historia' : 'Replay story'}</span>
        </button>
      </div>
    </div>
  );
}

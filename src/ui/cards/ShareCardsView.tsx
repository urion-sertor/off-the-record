import { BookOpen, Compass } from 'lucide-react';
import type { AiStoryNarrative } from '../../core/ai';
import type { LibraryAnalysis } from '../../core/stats';
import type { Locale, StoryExecution } from '../../core/stories';
import { UI_MESSAGES } from '../i18n/messages';
import { ShareCardsStudio } from './ShareCardsStudio';

interface ShareCardsViewProps {
  analysis: LibraryAnalysis;
  story: StoryExecution;
  locale: Locale;
  aiNarrative: AiStoryNarrative | null;
  narrativeMode: 'ai' | 'base';
  isByokReady: boolean;
  isGeneratingAi: boolean;
  onNarrativeModeChange: (mode: 'ai' | 'base') => void;
  onOpenByokModal: () => void;
  onGenerateAi: () => void;
  onOpenStory: () => void;
  onOpenExplorer: () => void;
}

export function ShareCardsView({
  analysis,
  story,
  locale,
  aiNarrative,
  narrativeMode,
  isByokReady,
  isGeneratingAi,
  onNarrativeModeChange,
  onOpenByokModal,
  onGenerateAi,
  onOpenStory,
  onOpenExplorer,
}: ShareCardsViewProps) {
  const t = UI_MESSAGES[locale];

  return (
    <main id="main-content" className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-8 sm:pt-12">
      <div className="flex flex-col gap-4 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[var(--accent-brass)]">
            06 / {story.byId.share_cards.spec.title[locale].toUpperCase()}
          </p>
          <h1 className="font-display mt-2 text-3xl font-normal leading-[1.08] tracking-tight text-[var(--ink-primary)] sm:text-5xl">
            {t.cards.stageHeadline}
          </h1>
          <p className="editorial-measure mt-3 text-sm text-[var(--ink-secondary)]">
            {t.cards.chapterIntro}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenStory}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-secondary)]/60"
          >
            <BookOpen className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
            <span>{t.nav.viewStory}</span>
          </button>
          <button
            type="button"
            onClick={onOpenExplorer}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-brass)]/70"
          >
            <Compass className="h-3.5 w-3.5 text-[var(--accent-brass)]" strokeWidth={1.5} />
            <span>{t.nav.viewExplorer}</span>
          </button>
        </div>
      </div>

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
    </main>
  );
}

export default ShareCardsView;

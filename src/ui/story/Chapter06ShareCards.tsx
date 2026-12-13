import { ArrowUp, Compass, FolderInput } from 'lucide-react';
import type { AiMotionProfile, AiStoryNarrative } from '../../core/ai';
import type { LibraryAnalysis } from '../../core/stats';
import type { Locale, StoryExecution } from '../../core/stories';
import { ShareCardsStudio } from '../cards/ShareCardsStudio';
import { ChapterHeader } from '../components/ChapterHeader';
import { ChapterReveal, EditorialBlock } from '../components/EditorialMotion';
import { UI_MESSAGES } from '../i18n/messages';

interface Chapter06ShareCardsProps {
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
  onEditFiles: () => void;
}

export function Chapter06ShareCards({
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
  onEditFiles,
}: Chapter06ShareCardsProps) {
  const t = UI_MESSAGES[locale];

  return (
    <ChapterReveal id="share_cards" motionProfile={motionProfile}>
      <ChapterHeader spec={story.byId.share_cards.spec} locale={locale} />

      <EditorialBlock motionProfile={motionProfile}>
        <p className="editorial-measure mb-6 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
          {t.cards.chapterIntro}
        </p>

        <ShareCardsStudio
          analysis={analysis}
          story={story}
          locale={locale}
          aiNarrative={aiNarrative}
          narrativeMode={narrativeMode}
          isByokReady={isByokReady}
          isGeneratingAi={isGeneratingAi}
          layout="compact"
          onNarrativeModeChange={onNarrativeModeChange}
          onOpenByokModal={onOpenByokModal}
          onGenerateAi={onGenerateAi}
        />

        {/* Editorial Closing Links */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-6">
          <button
            type="button"
            onClick={onOpenExplorer}
            className="inline-flex cursor-pointer items-center gap-2 border border-[var(--accent-brass)]/70 bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)] hover:bg-[var(--bg-elevated)]"
          >
            <Compass className="h-3.5 w-3.5 text-[var(--accent-brass)]" strokeWidth={1.5} />
            <span>{t.cards.openExplorerCta}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onEditFiles}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-secondary)]/60"
            >
              <FolderInput className="h-3.5 w-3.5 text-[var(--accent-brass)]" strokeWidth={1.5} />
              <span>{t.chapter5.colophonEditCta}</span>
            </button>
            <a
              href="#story-top"
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
            >
              <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{t.chapter5.colophonTopCta}</span>
            </a>
          </div>
        </div>
      </EditorialBlock>
    </ChapterReveal>
  );
}

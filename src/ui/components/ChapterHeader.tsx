import type { Locale, StoryChapterSpec } from '../../core/stories';
import { UI_MESSAGES } from '../i18n/messages';

interface ChapterHeaderProps {
  spec: StoryChapterSpec;
  locale: Locale;
  totalChapters?: number;
}

export function ChapterHeader({
  spec,
  locale,
  totalChapters = 5,
}: ChapterHeaderProps) {
  const t = UI_MESSAGES[locale];

  return (
    <header className="mb-8 sm:mb-10">
      <div className="flex items-center gap-3">
        <span className="font-mono-tabular text-xs font-medium tracking-[0.2em] text-[var(--accent-vermilion)]">
          {t.story.chapterCounter(spec.order, totalChapters)}
        </span>
        <span className="h-[1px] w-8 bg-[var(--border-hairline)]" aria-hidden="true" />
      </div>

      <h2 className="font-display mt-3.5 text-3xl font-normal tracking-tight text-[var(--ink-primary)] sm:text-4xl">
        {spec.title[locale]}
      </h2>
    </header>
  );
}

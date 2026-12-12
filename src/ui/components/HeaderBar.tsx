import { Disc3, FolderInput } from 'lucide-react';
import type { Locale, StoryChapterId } from '../../core/stories';
import { UI_MESSAGES } from '../i18n/messages';

export type ActiveChapterId = Exclude<StoryChapterId, 'share_cards'>;

const NAV_CHAPTERS: ReadonlyArray<{ id: ActiveChapterId; code: string }> = [
  { id: 'the_archive', code: '01' },
  { id: 'sonic_dna', code: '02' },
  { id: 'the_contrast', code: '03' },
  { id: 'the_evolution', code: '04' },
  { id: 'the_verdict', code: '05' },
];

interface HeaderBarProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  view: 'landing' | 'story';
  datasetCount: number;
  activeChapter: ActiveChapterId;
  scrollProgress: number;
  onOpenLanding: () => void;
}

export function HeaderBar({
  locale,
  onLocaleChange,
  view,
  datasetCount,
  activeChapter,
  scrollProgress,
  onOpenLanding,
}: HeaderBarProps) {
  const t = UI_MESSAGES[locale];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/92 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <button
          type="button"
          onClick={view === 'story' ? onOpenLanding : undefined}
          className={`flex min-w-0 items-center gap-2.5 text-left ${
            view === 'story' ? 'cursor-pointer transition-opacity hover:opacity-80' : 'cursor-default'
          }`}
        >
          <Disc3
            className="h-4 w-4 shrink-0 text-[var(--accent-vermilion)]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span className="font-mono-tabular truncate text-xs font-medium tracking-[0.18em] text-[var(--ink-primary)]">
            {t.meta.brand}
          </span>
        </button>

        {view === 'story' && (
          <nav
            aria-label={t.nav.chaptersAria}
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_CHAPTERS.map((chapter) => {
              const isActive = activeChapter === chapter.id;
              return (
                <a
                  key={chapter.id}
                  href={`#${chapter.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={`inline-flex items-baseline gap-1.5 px-2.5 py-1 text-xs transition-colors ${
                    isActive
                      ? 'text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span
                    className={`font-mono-tabular text-[11px] ${
                      isActive ? 'text-[var(--accent-vermilion)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {chapter.code}
                  </span>
                  <span>{t.shortChapters[chapter.id]}</span>
                </a>
              );
            })}
          </nav>
        )}

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {view === 'story' && (
            <button
              type="button"
              onClick={onOpenLanding}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-secondary)]/60 hover:bg-[var(--bg-elevated)]"
            >
              <FolderInput className="h-3.5 w-3.5 text-[var(--accent-brass)]" strokeWidth={1.5} />
              <span className="hidden sm:inline">{t.nav.editFiles}</span>
              <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                {t.nav.filesCount(datasetCount)}
              </span>
            </button>
          )}

          <div
            role="group"
            aria-label={t.nav.languageAria}
            className="inline-flex border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
          >
            {(['es', 'en'] as const).map((lang) => {
              const active = locale === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onLocaleChange(lang)}
                  className={`font-mono-tabular cursor-pointer px-2.5 py-1.5 text-[11px] uppercase tracking-wider transition-colors ${
                    active
                      ? 'bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {view === 'story' && (
        <div
          aria-hidden="true"
          className="h-[1px] w-full bg-transparent"
        >
          <div
            className="h-full bg-[var(--accent-vermilion)] transition-[width] duration-150 ease-out"
            style={{ width: `${Math.max(0, Math.min(100, scrollProgress * 100))}%` }}
          />
        </div>
      )}
    </header>
  );
}

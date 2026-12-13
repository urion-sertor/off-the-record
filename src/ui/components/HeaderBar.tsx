import { BookOpen, Compass, Disc3, FolderInput, ImageDown, KeyRound, Loader2 } from 'lucide-react';
import type { Locale, StoryChapterId } from '../../core/stories';
import { UI_MESSAGES } from '../i18n/messages';

export type ActiveChapterId = StoryChapterId;
export type AppView = 'landing' | 'story' | 'explorer' | 'cards';
export type ByokHeaderStatus = 'base' | 'ready' | 'loading' | 'active';

const NAV_CHAPTERS: ReadonlyArray<{ id: ActiveChapterId; code: string }> = [
  { id: 'the_archive', code: '01' },
  { id: 'sonic_dna', code: '02' },
  { id: 'the_contrast', code: '03' },
  { id: 'the_evolution', code: '04' },
  { id: 'the_verdict', code: '05' },
  { id: 'share_cards', code: '06' },
];

interface HeaderBarProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  view: AppView;
  hasAnalysis: boolean;
  showScrollChapterNav: boolean;
  datasetCount: number;
  activeChapter: ActiveChapterId;
  scrollProgress: number;
  byokStatus: ByokHeaderStatus;
  onSelectView: (view: Exclude<AppView, 'landing'>) => void;
  onOpenByokModal: () => void;
  onOpenLanding: () => void;
}

export function HeaderBar({
  locale,
  onLocaleChange,
  view,
  hasAnalysis,
  showScrollChapterNav,
  datasetCount,
  activeChapter,
  scrollProgress,
  byokStatus,
  onSelectView,
  onOpenByokModal,
  onOpenLanding,
}: HeaderBarProps) {
  const t = UI_MESSAGES[locale];
  const isInWorkspace = view !== 'landing' && hasAnalysis;

  const byokLabel =
    byokStatus === 'loading'
      ? t.byok.headerLoading
      : byokStatus === 'active'
        ? t.byok.headerModeAi
        : byokStatus === 'ready'
          ? t.byok.headerKeyReady
          : t.byok.headerModeBase;

  const dotClass =
    byokStatus === 'active'
      ? 'bg-[var(--state-ok)]'
      : byokStatus === 'ready'
        ? 'bg-[var(--accent-brass)]'
        : 'bg-[var(--ink-muted)]';

  const viewLinks: ReadonlyArray<{
    id: Exclude<AppView, 'landing'>;
    label: string;
    icon: typeof BookOpen;
  }> = [
    { id: 'story', label: t.nav.viewStory, icon: BookOpen },
    { id: 'explorer', label: t.nav.viewExplorer, icon: Compass },
    { id: 'cards', label: t.nav.viewCards, icon: ImageDown },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/92 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:gap-3 sm:px-8">
        <button
          type="button"
          onClick={isInWorkspace ? onOpenLanding : undefined}
          className={`flex min-w-0 items-center gap-2 text-left sm:gap-2.5 ${
            isInWorkspace ? 'cursor-pointer transition-opacity hover:opacity-80' : 'cursor-default'
          }`}
        >
          <Disc3
            className="h-4 w-4 shrink-0 text-[var(--accent-vermilion)]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span className="font-mono-tabular truncate text-[11px] font-medium tracking-[0.12em] text-[var(--ink-primary)] sm:text-xs sm:tracking-[0.18em]">
            {t.meta.brand}
          </span>
        </button>

        {/* Desktop Primary View Switcher: Story | Explorer | Cards */}
        {isInWorkspace ? (
          <nav
            aria-label={t.nav.viewsAria}
            className="hidden items-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] md:inline-flex"
          >
            {viewLinks.map((item) => {
              const Icon = item.icon;
              const isActive = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onSelectView(item.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs transition-colors ${
                    isActive
                      ? 'bg-[var(--bg-elevated)] font-medium text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isActive ? 'text-[var(--accent-vermilion)]' : 'text-[var(--ink-muted)]'
                    }`}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        ) : null}

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenByokModal}
            aria-label={t.byok.headerAria}
            title={byokLabel}
            className={`inline-flex cursor-pointer items-center gap-1.5 border px-2 py-1.5 text-xs transition-colors sm:px-2.5 ${
              byokStatus === 'active'
                ? 'border-[var(--accent-vermilion)]/60 bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--ink-secondary)]/60 hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {byokStatus === 'loading' ? (
              <Loader2
                className="h-3.5 w-3.5 animate-spin text-[var(--accent-vermilion)]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            ) : (
              <KeyRound
                className={`h-3.5 w-3.5 ${
                  byokStatus === 'active'
                    ? 'text-[var(--accent-vermilion)]'
                    : byokStatus === 'ready'
                      ? 'text-[var(--accent-brass)]'
                      : 'text-[var(--ink-secondary)]'
                }`}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            )}
            <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
            <span className="font-mono-tabular hidden text-[11px] lg:inline">{byokLabel}</span>
          </button>

          {isInWorkspace ? (
            <button
              type="button"
              onClick={onOpenLanding}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-secondary)]/60 hover:bg-[var(--bg-elevated)] sm:px-2.5"
            >
              <FolderInput className="h-3.5 w-3.5 text-[var(--accent-brass)]" strokeWidth={1.5} />
              <span className="hidden sm:inline">{t.nav.editFiles}</span>
              <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                {t.nav.filesCount(datasetCount)}
              </span>
            </button>
          ) : null}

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

      {/* Mobile Primary View Switcher Rail (< md, zero crowding on 360px screens) */}
      {isInWorkspace ? (
        <nav
          aria-label={t.nav.viewsAria}
          className="grid grid-cols-3 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 md:hidden"
        >
          {viewLinks.map((item) => {
            const Icon = item.icon;
            const isActive = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectView(item.id)}
                className={`relative inline-flex cursor-pointer items-center justify-center gap-1.5 py-2 text-[11px] transition-colors ${
                  isActive
                    ? 'font-medium text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${
                    isActive ? 'text-[var(--accent-vermilion)]' : 'text-[var(--ink-muted)]'
                  }`}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-3 right-3 h-[2px] bg-[var(--accent-vermilion)]"
                  />
                ) : null}
              </button>
            );
          })}
        </nav>
      ) : null}

      {/* Scroll Mode Chapter Sub-Rail (01..06) + Reading Progress */}
      {view === 'story' && showScrollChapterNav ? (
        <>
          <nav
            aria-label={t.nav.chaptersAria}
            className="hidden border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 lg:block"
          >
            <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-8 py-1.5">
              {NAV_CHAPTERS.map((chapter) => {
                const isActive = activeChapter === chapter.id;
                return (
                  <a
                    key={chapter.id}
                    href={`#${chapter.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    className={`inline-flex items-baseline gap-1.5 px-2.5 py-0.5 text-[11px] transition-colors ${
                      isActive
                        ? 'text-[var(--ink-primary)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <span
                      className={`font-mono-tabular text-[10px] ${
                        isActive ? 'text-[var(--accent-vermilion)]' : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {chapter.code}
                    </span>
                    <span>{t.shortChapters[chapter.id]}</span>
                  </a>
                );
              })}
            </div>
          </nav>

          <div aria-hidden="true" className="h-[1px] w-full bg-transparent">
            <div
              className="h-full bg-[var(--accent-vermilion)] transition-[width] duration-150 ease-out"
              style={{ width: `${Math.max(0, Math.min(100, scrollProgress * 100))}%` }}
            />
          </div>
        </>
      ) : null}
    </header>
  );
}
